import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const templatesRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../templates"
);
const componentsDir = path.join(templatesRoot, "components");
const composablesDir = path.join(templatesRoot, "composables");

const PROVIDED_PACKAGES = new Set(["vue", "nuxt", "tailwind-merge"]);

const COMPANION_COMPOSABLES = new Set(["useInputValidation"]);
const COMPANION_COMPONENTS = { Radio: ["RadioGroup"] };

const IMPORT_PATTERN =
  /(?:import|export)\s+(?:type\s+)?([^"';]*?)\s*from\s+["']([^"']+)["']/g;

const errors = [];

function readImports(source) {
  return [...source.matchAll(IMPORT_PATTERN)].map(([, clause, from]) => ({
    from,
    names: [...clause.matchAll(/(?:type\s+)?([\w$]+)(?:\s+as\s+[\w$]+)?/g)].map(
      (match) => match[1]
    ),
  }));
}

function getPackageName(from) {
  if (/^[.~#]/.test(from)) return null;

  const [scope, name] = from.split("/");

  return from.startsWith("@") ? `${scope}/${name}` : scope;
}

function compare(owner, field, listed, used) {
  const missing = [...used].filter((name) => !listed.includes(name));
  const extra = listed.filter((name) => !used.has(name));

  if (missing.length) {
    errors.push(`${owner}: ${field} is missing ${missing.sort().join(", ")}`);
  }

  if (extra.length) {
    errors.push(`${owner}: ${field} lists unused ${extra.sort().join(", ")}`);
  }
}

async function readIndex(file) {
  const content = await fs.readFile(file, "utf8");

  return [...content.matchAll(/^export \* from "\.\/([^"]+)";$/gm)].map(
    (match) => match[1]
  );
}

async function readComposables() {
  const files = (await fs.readdir(composablesDir)).filter(
    (file) => file.endsWith(".ts") && file !== "index.ts"
  );
  const composables = new Map();

  for (const file of files) {
    const source = await fs.readFile(path.join(composablesDir, file), "utf8");
    const exported = [
      ...source.matchAll(
        /^export (?:declare )?(?:async )?(?:const|let|function|class|interface|type|enum) ([\w$]+)/gm
      ),
    ].map((match) => match[1]);

    composables.set(path.basename(file, ".ts"), {
      exported,
      imports: readImports(source),
    });
  }

  return composables;
}

function getComposablePackages(name, composables, seen = new Set()) {
  if (seen.has(name)) return new Set();

  seen.add(name);

  const packages = new Set();

  for (const { from } of composables.get(name)?.imports ?? []) {
    const packageName = getPackageName(from);

    if (packageName) packages.add(packageName);

    if (from.startsWith("./")) {
      getComposablePackages(from.slice(2), composables, seen).forEach((entry) =>
        packages.add(entry)
      );
    }
  }

  return packages;
}

async function readComponent(name) {
  const dir = path.join(componentsDir, name);
  const files = (await fs.readdir(dir)).filter((file) =>
    /\.(vue|ts)$/.test(file)
  );

  return Promise.all(
    files.map((file) => fs.readFile(path.join(dir, file), "utf8"))
  );
}

async function checkComponent(entry, composables, owners) {
  const related = new Set(COMPANION_COMPONENTS[entry.name]);
  const usedComposables = new Set();
  const packages = new Set();

  for (const source of await readComponent(entry.name)) {
    const imports = readImports(source);
    const importedNames = new Set(imports.flatMap(({ names }) => names));

    for (const { from, names } of imports) {
      const packageName = getPackageName(from);

      if (packageName) packages.add(packageName);
      if (from.startsWith("../")) related.add(from.split("/")[1]);

      if (from === "~/composables") {
        for (const importedName of names) {
          const owner = owners.get(importedName);

          if (owner) usedComposables.add(owner);
          else if (importedName !== "type") {
            errors.push(
              `${entry.name}: ~/composables does not export ${importedName}`
            );
          }
        }
      }
    }

    for (const [, called] of source.matchAll(/(?<![\w$.])(use[A-Z]\w*)\(/g)) {
      const isDeclaredHere = new RegExp(
        `(?:function|const) ${called}\\b`
      ).test(source);

      if (owners.has(called) && !importedNames.has(called) && !isDeclaredHere) {
        errors.push(`${entry.name}: ${called} is used without an import`);
      }
    }
  }

  for (const composable of usedComposables) {
    getComposablePackages(composable, composables).forEach((name) =>
      packages.add(name)
    );
  }

  PROVIDED_PACKAGES.forEach((name) => packages.delete(name));

  compare(entry.name, "related-components", entry["related-components"], related);
  compare(
    entry.name,
    "composables",
    entry.composables.filter((name) => !COMPANION_COMPOSABLES.has(name)),
    usedComposables
  );
  compare(entry.name, "packages", entry.packages, packages);
}

const { components } = await fs.readJson(
  path.join(templatesRoot, "components.json")
);
const composables = await readComposables();
const owners = new Map(
  [...composables].flatMap(([file, { exported }]) =>
    exported.map((name) => [name, file])
  )
);
const directories = (await fs.readdir(componentsDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

compare(
  "components.json",
  "components",
  components.map(({ name }) => name),
  new Set(directories)
);
compare(
  "components/index.ts",
  "exports",
  await readIndex(path.join(componentsDir, "index.ts")),
  new Set(directories)
);
compare(
  "composables/index.ts",
  "exports",
  await readIndex(path.join(composablesDir, "index.ts")),
  new Set(composables.keys())
);

for (const entry of components) {
  if (directories.includes(entry.name)) {
    await checkComponent(entry, composables, owners);
  }
}

if (errors.length) {
  console.error(errors.map((error) => `✖ ${error}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`✔ components.json matches ${components.length} components`);
}

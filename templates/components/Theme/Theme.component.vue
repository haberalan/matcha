<template>
  <slot />
</template>

<script setup lang="ts">
  import { isThemePreference, MATCHA_THEME_KEY } from "./Theme.context";
  import { createThemeScript } from "./Theme.script";
  import type {
    MtResolvedTheme,
    MtThemePreference,
    MtThemeProps,
    MtThemeSlots,
  } from "./Theme.types";

  const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

  const props = withDefaults(defineProps<MtThemeProps>(), {
    defaultTheme: "system",
    storageKey: "matcha-theme",
  });

  defineSlots<MtThemeSlots>();

  const storedPreference = useCookie<string | null | undefined>(
    props.storageKey,
    {
      maxAge: ONE_YEAR_IN_SECONDS,
      sameSite: "lax",
      path: "/",
      decode: (value) => value,
      encode: (value) => value ?? "",
    },
  );

  const preference = computed<MtThemePreference>(() =>
    isThemePreference(storedPreference.value)
      ? storedPreference.value
      : props.defaultTheme,
  );

  const systemTheme = ref<MtResolvedTheme>("light");

  const theme = computed<MtResolvedTheme>(() =>
    preference.value === "system" ? systemTheme.value : preference.value,
  );

  const setTheme = (value: MtThemePreference) => {
    if (!isThemePreference(value)) return;

    storedPreference.value = value;
  };

  if (import.meta.server) {
    const serverTheme =
      preference.value === "system" ? undefined : preference.value;

    useHead({
      htmlAttrs: serverTheme
        ? { class: serverTheme, style: `color-scheme: ${serverTheme}` }
        : {},
      script: [
        {
          key: "matcha-theme",
          innerHTML: createThemeScript(props.storageKey, props.defaultTheme),
          tagPriority: "critical",
        },
      ],
    });
  }

  const applyTheme = (value: MtResolvedTheme) => {
    const root = document.documentElement;

    root.classList.add("disable-transitions");
    root.classList.remove("light", "dark");
    root.classList.add(value);
    root.style.colorScheme = value;

    void window.getComputedStyle(root).opacity;

    root.classList.remove("disable-transitions");
  };

  let colorSchemeQuery: MediaQueryList | null = null;

  const updateSystemTheme = () => {
    systemTheme.value = colorSchemeQuery?.matches ? "dark" : "light";
  };

  onMounted(() => {
    colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    colorSchemeQuery.addEventListener("change", updateSystemTheme);
    updateSystemTheme();

    watch(theme, applyTheme, { immediate: true });
  });

  onBeforeUnmount(() => {
    colorSchemeQuery?.removeEventListener("change", updateSystemTheme);
  });

  provide(MATCHA_THEME_KEY, { preference, theme, setTheme });
</script>

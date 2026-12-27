<template>
  <nav
    v-if="items.length || !isScanned"
    v-bind="attrs"
    :class="tableOfContentsStyles(rootClass)"
    :style="rootStyle"
    :aria-labelledby="headingId"
  >
    <p :id="headingId" :class="tableOfContentsHeadingStyles()">
      {{ t.heading }}
    </p>
    <ul :class="tableOfContentsListStyles()">
      <li v-for="(item, index) in items" :key="item.id || index">
        <a
          :href="getHash(item.id)"
          :aria-current="item.id === activeId ? 'location' : undefined"
          :data-state="item.id === activeId ? 'active' : 'inactive'"
          :class="
            tableOfContentsItemStyles({
              depth: getDepth(item.level),
              active: item.id === activeId,
            })
          "
          @click="handleClick($event, item.id)"
        >
          {{ item.label }}
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
  import {
    useForwardedAttrs,
    useMessages,
    useShouldReduceMotion,
  } from "~/composables";
  import { TABLE_OF_CONTENTS_MESSAGES } from "./TableOfContents.messages";
  import {
    tableOfContentsHeadingStyles,
    tableOfContentsItemStyles,
    tableOfContentsListStyles,
    tableOfContentsStyles,
  } from "./TableOfContents.styles";
  import type {
    MtTableOfContentsLevel,
    MtTableOfContentsLink,
    MtTableOfContentsProps,
  } from "./TableOfContents.types";

  const USER_SCROLL_EVENTS = [
    "wheel",
    "touchmove",
    "pointerdown",
    "keydown",
  ] as const;

  type Depth = "0" | "1" | "2" | "3" | "4";

  const props = withDefaults(defineProps<MtTableOfContentsProps>(), {
    container: "[data-content]",
    levels: () => [2, 3, 4, 5, 6],
  });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("tableOfContents", TABLE_OF_CONTENTS_MESSAGES, () => ({
    heading: props.heading,
  }));

  const headingId = useId();
  const reduceMotion = useShouldReduceMotion();

  const scannedLinks = shallowRef<MtTableOfContentsLink[]>([]);
  const targets = shallowRef<HTMLElement[]>([]);
  const activeId = ref<string>();
  const isScanned = ref(false);
  const generatedIds = new Set<string>();

  const items = computed(() =>
    (props.links ?? scannedLinks.value).map((link) => ({
      id: link.id,
      label: link.label,
      level: link.level ?? 2,
    })),
  );

  const minLevel = computed(() =>
    Math.min(...items.value.map((item) => item.level)),
  );

  const getDepth = (level: MtTableOfContentsLevel) =>
    String(level - minLevel.value) as Depth;

  const getHash = (id: string) => `#${encodeURIComponent(id)}`;

  const decodeHash = (hash: string) => {
    try {
      return decodeURIComponent(hash.slice(1));
    } catch {
      return hash.slice(1);
    }
  };

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "");

  const getLabel = (heading: HTMLElement) =>
    heading.dataset.toc ?? heading.textContent?.trim() ?? "";

  const ensureId = (heading: HTMLElement) => {
    if (heading.id) return;

    const base = `toc-${slugify(getLabel(heading)) || "section"}`;
    let candidate = base;
    let suffix = 2;

    while (document.getElementById(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix++;
    }

    heading.id = candidate;
    generatedIds.add(candidate);
  };

  const getLevel = (heading: HTMLElement) =>
    Number(heading.tagName.slice(1)) as MtTableOfContentsLevel;

  const isSameList = (next: HTMLElement[], previous: HTMLElement[]) =>
    next.length === previous.length &&
    next.every((element, index) => element === previous[index]);

  const refresh = () => {
    if (props.links) {
      targets.value = props.links
        .map((link) => document.getElementById(link.id))
        .filter((element): element is HTMLElement => element !== null);
      return;
    }

    const container = document.querySelector(props.container);
    const selector = props.levels.map((level) => `h${level}`).join(",");
    const candidates = container
      ? Array.from(container.querySelectorAll<HTMLElement>(selector))
      : [];
    const headings = candidates.filter(
      (heading) => !heading.closest("[data-toc-ignore]"),
    );

    headings.forEach(ensureId);

    const linksChanged = headings.some(
      (heading, index) =>
        scannedLinks.value[index]?.id !== heading.id ||
        scannedLinks.value[index]?.label !== getLabel(heading),
    );

    if (isSameList(headings, targets.value) && !linksChanged) return;

    targets.value = headings;
    scannedLinks.value = headings.map((heading) => ({
      id: heading.id,
      label: getLabel(heading),
      level: getLevel(heading),
    }));
  };

  let mutationObserver: MutationObserver | null = null;
  let refreshFrame = 0;

  const scheduleRefresh = () => {
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(refresh);
  };

  const connect = () => {
    mutationObserver?.disconnect();
    refresh();
    isScanned.value = true;

    const container = document.querySelector(props.container);

    if (!container || props.links) return;

    mutationObserver = new MutationObserver(scheduleRefresh);
    mutationObserver.observe(container, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ["id", "data-toc", "data-toc-ignore"],
    });
  };

  let holdTimer: ReturnType<typeof setTimeout> | undefined;

  const releaseActive = () => {
    clearTimeout(holdTimer);
    holdTimer = undefined;
  };

  const holdActive = () => {
    clearTimeout(holdTimer);
    holdTimer = setTimeout(releaseActive, 150);
  };

  const isAtPageBottom = () =>
    window.scrollY > 0 &&
    window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;

  const updateActive = (elements: HTMLElement[], visible: Set<Element>) => {
    if (holdTimer !== undefined) return;

    if (isAtPageBottom()) {
      const lastOnScreen = elements.findLast(
        (element) => element.getBoundingClientRect().top < window.innerHeight,
      );

      if (lastOnScreen) activeId.value = lastOnScreen.id;
      return;
    }

    const firstVisible = elements.find((element) => visible.has(element));

    if (firstVisible) {
      activeId.value = firstVisible.id;
      return;
    }

    const lastPassed = elements.findLast(
      (element) => element.getBoundingClientRect().top < (props.offset ?? 0),
    );

    if (lastPassed) activeId.value = lastPassed.id;
  };

  watch(
    [targets, () => props.offset],
    ([elements, offset = 0], _previous, onCleanup) => {
      if (!elements.some((element) => element.id === activeId.value)) {
        activeId.value = undefined;
      }

      if (!elements.length) return;

      const visible = new Set<Element>();
      let scrollFrame = 0;

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              visible.add(entry.target);
            } else {
              visible.delete(entry.target);
            }
          }

          updateActive(elements, visible);
        },
        { rootMargin: `-${offset}px 0px -40% 0px` },
      );

      const handleScroll = () => {
        if (holdTimer !== undefined) {
          holdActive();
          return;
        }

        cancelAnimationFrame(scrollFrame);
        scrollFrame = requestAnimationFrame(() =>
          updateActive(elements, visible),
        );
      };

      elements.forEach((element) => observer.observe(element));
      window.addEventListener("scroll", handleScroll, { passive: true });
      USER_SCROLL_EVENTS.forEach((name) =>
        window.addEventListener(name, releaseActive, { passive: true }),
      );

      onCleanup(() => {
        observer.disconnect();
        window.removeEventListener("scroll", handleScroll);
        USER_SCROLL_EVENTS.forEach((name) =>
          window.removeEventListener(name, releaseActive),
        );
        cancelAnimationFrame(scrollFrame);
      });
    },
  );

  const scrollToTarget = (target: HTMLElement, behavior: ScrollBehavior) => {
    if (props.offset === undefined) {
      target.scrollIntoView({ block: "start", behavior });
      return;
    }

    const top = target.getBoundingClientRect().top + window.scrollY;

    window.scrollTo({ top: top - props.offset, behavior });
  };

  const scrollToHeading = (id: string) => {
    const target = document.getElementById(id);

    if (!target) return;

    holdActive();
    scrollToTarget(target, reduceMotion.value ? "auto" : "smooth");

    history.replaceState(history.state, "", getHash(id));

    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");

    target.focus({ preventScroll: true });
    activeId.value = id;
  };

  const handleClick = (event: MouseEvent, id: string) => {
    const opensElsewhere =
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey;

    if (opensElsewhere) return;

    event.preventDefault();
    scrollToHeading(id);
  };

  const route = useRoute();
  const nuxtApp = useNuxtApp();

  watch(
    () => route.path,
    () => nextTick(connect),
  );

  watch(
    () => [props.links, props.container, props.levels],
    () => connect(),
    { deep: true },
  );

  const removePageFinishHook = nuxtApp.hook("page:finish", () => {
    nextTick(connect);
  });

  const restoreGeneratedHash = () => {
    const id = decodeHash(window.location.hash);

    if (!generatedIds.has(id) || window.scrollY > 0) return;

    const target = document.getElementById(id);

    if (!target) return;

    holdActive();
    scrollToTarget(target, "instant");
    activeId.value = id;
  };

  onMounted(() => {
    connect();
    restoreGeneratedHash();
  });

  onBeforeUnmount(() => {
    removePageFinishHook();
    mutationObserver?.disconnect();
    cancelAnimationFrame(refreshFrame);
    releaseActive();
  });

  defineExpose({ refresh });
</script>

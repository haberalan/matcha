<template>
  <div :class="commandPanelStyles()">
    <div :class="commandSearchStyles()">
      <mt-icon name="search" :class="commandSearchIconStyles()" />
      <input
        ref="input"
        v-model="search"
        type="text"
        role="combobox"
        autocomplete="off"
        spellcheck="false"
        aria-autocomplete="list"
        :aria-expanded="hasResults"
        :aria-controls="listId"
        :aria-activedescendant="listbox.activeId.value"
        :aria-label="t.label"
        :placeholder="t.placeholder"
        :class="commandInputStyles()"
        @keydown="onKeydown"
      />
      <button
        v-if="props.closable"
        type="button"
        :aria-label="t.close"
        :class="commandCloseStyles()"
        @click="emit('close')"
      >
        <mt-icon name="close" class="size-4" />
      </button>
    </div>
    <div
      v-show="hasResults"
      :id="listId"
      ref="list"
      role="listbox"
      :aria-label="t.label"
      :class="commandListStyles()"
      @mousedown.prevent
    >
      <div
        v-for="(visibleGroup, groupIndex) in visibleGroups"
        :key="visibleGroup.key"
        role="presentation"
        :class="commandGroupStyles()"
      >
        <div
          :id="getGroupHeadingId(groupIndex)"
          aria-hidden="true"
          :class="commandGroupHeadingStyles()"
        >
          {{ visibleGroup.group.label }}
        </div>
        <div
          role="group"
          :aria-labelledby="getGroupHeadingId(groupIndex)"
          class="flex flex-col gap-0.5"
        >
          <component
            :is="isLinkItem(entry.item) ? MtLink : 'div'"
            v-for="{ entry, index } in visibleGroup.entries"
            :id="listbox.getOptionId(index)"
            :key="entry.key"
            v-bind="getLinkBindings(entry.item)"
            role="option"
            :aria-selected="index === listbox.activeIndex.value"
            :aria-disabled="entry.item.disabled || undefined"
            :data-highlighted="index === listbox.activeIndex.value || undefined"
            :data-disabled="entry.item.disabled || undefined"
            :class="commandItemStyles()"
            @pointermove="onItemPointerMove(index)"
            @click="onItemClick(entry, $event)"
          >
            <slot
              name="item"
              :item="entry.item"
              :group="entry.group"
              :active="index === listbox.activeIndex.value"
            >
              <mt-icon
                v-if="entry.item.icon"
                :name="entry.item.icon"
                :class="commandItemIconStyles()"
              />
              <span :class="commandItemLabelStyles()">
                {{ entry.item.label }}
              </span>
              <span
                v-if="entry.item.shortcut?.length"
                :class="commandShortcutStyles()"
              >
                <mt-kbd v-for="key in entry.item.shortcut" :key size="sm">
                  {{ key }}
                </mt-kbd>
              </span>
            </slot>
          </component>
        </div>
      </div>
    </div>
    <p v-if="!hasResults" role="status" :class="commandEmptyStyles()">
      <slot name="empty" :search>{{ t.noResults }}</slot>
    </p>
    <div v-if="slots.footer" :class="commandFooterStyles()">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useFilter, useListbox, useMessages } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MtKbd } from "../Kbd";
  import { MtLink } from "../Link";
  import { COMMAND_MESSAGES } from "./Command.messages";
  import type {
    MtCommandEntry,
    MtCommandGroup,
    MtCommandItem,
    MtCommandPanelProps,
    MtCommandSlots,
    MtCommandVisibleGroup,
  } from "./Command.types";
  import {
    commandCloseStyles,
    commandEmptyStyles,
    commandFooterStyles,
    commandGroupHeadingStyles,
    commandGroupStyles,
    commandInputStyles,
    commandItemIconStyles,
    commandItemLabelStyles,
    commandItemStyles,
    commandListStyles,
    commandPanelStyles,
    commandSearchIconStyles,
    commandSearchStyles,
    commandShortcutStyles,
  } from "./Command.styles";

  const props = defineProps<
    MtCommandPanelProps & {
      closable?: boolean;
    }
  >();

  const emit = defineEmits<{
    select: [item: MtCommandItem];
    close: [];
  }>();

  const slots = defineSlots<MtCommandSlots>();

  const search = defineModel<string>("search", { default: "" });

  const t = useMessages("command", COMMAND_MESSAGES, () => ({
    label: props.label,
    placeholder: props.placeholder,
    noResults: props.emptyText,
  }));

  const { contains } = useFilter();

  const inputRef = useTemplateRef<HTMLInputElement>("input");
  const listRef = useTemplateRef<HTMLElement>("list");

  const listId = useId();

  const getGroupKey = (group: MtCommandGroup) => group.id ?? group.label;

  const getItemKey = (group: MtCommandGroup, item: MtCommandItem) =>
    item.id ?? `${getGroupKey(group)}::${item.label}`;

  const defaultFilter = (
    item: MtCommandItem,
    query: string,
    group: MtCommandGroup,
  ) => {
    const texts = [item.label, ...(item.keywords ?? []), group.label];

    return texts.some((text) => contains(text, query));
  };

  const matches = (
    item: MtCommandItem,
    query: string,
    group: MtCommandGroup,
  ) => {
    if (!query) return true;

    return (props.filter ?? defaultFilter)(item, query, group);
  };

  const visibleGroups = computed<MtCommandVisibleGroup[]>(() => {
    const query = search.value.trim();
    const groups: MtCommandVisibleGroup[] = [];
    let index = 0;

    for (const group of props.options) {
      const entries = group.items
        .filter((item) => matches(item, query, group))
        .map((item) => ({
          entry: { key: getItemKey(group, item), item, group },
          index: index++,
        }));

      if (entries.length) {
        groups.push({ key: getGroupKey(group), group, entries });
      }
    }

    return groups;
  });

  const entries = computed<MtCommandEntry[]>(() =>
    visibleGroups.value.flatMap((group) =>
      group.entries.map(({ entry }) => entry),
    ),
  );

  const hasResults = computed(() => entries.value.length > 0);

  const listbox = useListbox({
    items: entries,
    getKey: (entry) => entry.key,
    getText: (entry) => entry.item.label,
    isDisabled: (entry) => Boolean(entry.item.disabled),
    container: listRef,
  });

  const getGroupHeadingId = (groupIndex: number) =>
    `${listId}-group-${groupIndex}`;

  const isLinkItem = (item: MtCommandItem) =>
    Boolean(item.link) && !item.disabled;

  const getLinkBindings = (item: MtCommandItem) => {
    if (!isLinkItem(item)) return {};

    return { ...item.link, raw: true, tabindex: -1 };
  };

  const activate = (entry: MtCommandEntry) => {
    if (entry.item.disabled) return;

    entry.item.onSelect?.();
    emit("select", entry.item);
  };

  const onItemClick = (entry: MtCommandEntry, event: MouseEvent) => {
    if (entry.item.disabled) {
      event.preventDefault();
      return;
    }

    activate(entry);
  };

  const onItemPointerMove = (index: number) => {
    if (listbox.activeIndex.value !== index) listbox.setActiveIndex(index);
  };

  const showFirstGroupHeading = async () => {
    if (listbox.activeIndex.value !== 0) return;

    await nextTick();

    listRef.value?.scrollTo({ top: 0 });
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.isComposing) return;

    if (listbox.onKeydown(event, { homeEnd: false })) {
      showFirstGroupHeading();
      return;
    }

    if (event.key !== "Enter") return;

    event.preventDefault();

    const activeId = listbox.activeId.value;

    if (!activeId) return;

    const { ctrlKey, metaKey, shiftKey, altKey } = event;

    document.getElementById(activeId)?.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        ctrlKey,
        metaKey,
        shiftKey,
        altKey,
      }),
    );
  };

  watch(search, () => listbox.highlightFirst());

  watch(
    () => entries.value.map((entry) => entry.key).join("\n"),
    () => {
      if (listbox.activeIndex.value === -1) listbox.highlightFirst();
    },
    { immediate: true },
  );

  defineExpose({
    focus: () => inputRef.value?.focus(),
  });
</script>

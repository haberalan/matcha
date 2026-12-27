<template>
  <command-panel
    v-if="props.inline"
    ref="panel"
    v-model:search="search"
    v-bind="{ ...attrs, ...panelProps }"
    :class="commandInlineStyles(rootClass)"
    :style="rootStyle"
    @select="onSelect"
  >
    <template v-if="slots.item" #item="itemProps">
      <slot name="item" v-bind="itemProps" />
    </template>
    <template v-if="slots.empty" #empty="emptyProps">
      <slot name="empty" v-bind="emptyProps" />
    </template>
    <template v-if="slots.footer" #footer>
      <slot name="footer" />
    </template>
  </command-panel>
  <mt-modal
    v-else
    v-model:open="open"
    v-bind="attrs"
    :persistent="props.persistent"
    :aria-label="t.label"
    :class="commandDialogStyles(rootClass)"
    :style="rootStyle"
  >
    <command-panel
      ref="panel"
      v-model:search="search"
      v-bind="panelProps"
      closable
      @select="onSelect"
      @close="open = false"
    >
      <template v-if="slots.item" #item="itemProps">
        <slot name="item" v-bind="itemProps" />
      </template>
      <template v-if="slots.empty" #empty="emptyProps">
        <slot name="empty" v-bind="emptyProps" />
      </template>
      <template v-if="slots.footer" #footer>
        <slot name="footer" />
      </template>
    </command-panel>
  </mt-modal>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useMessages } from "~/composables";
  import { MtModal } from "../Modal";
  import CommandPanel from "./CommandPanel.component.vue";
  import { COMMAND_MESSAGES } from "./Command.messages";
  import type {
    MtCommandEmits,
    MtCommandItem,
    MtCommandProps,
    MtCommandSlots,
  } from "./Command.types";
  import { commandDialogStyles, commandInlineStyles } from "./Command.styles";

  const props = withDefaults(defineProps<MtCommandProps>(), {
    closeOnSelect: true,
  });

  const emit = defineEmits<MtCommandEmits>();

  const slots = defineSlots<MtCommandSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const open = defineModel<boolean>("open", { default: false });

  const search = defineModel<string>("search", { default: "" });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("command", COMMAND_MESSAGES, () => ({
    label: props.label,
  }));

  const panelRef = useTemplateRef<InstanceType<typeof CommandPanel>>("panel");

  const panelProps = computed(() => ({
    options: props.options,
    placeholder: props.placeholder,
    emptyText: props.emptyText,
    label: props.label,
    filter: props.filter,
  }));

  const onSelect = (item: MtCommandItem) => {
    emit("select", item);

    if (!props.inline && props.closeOnSelect) open.value = false;
  };

  watch(open, (isOpen) => {
    if (!isOpen) search.value = "";
  });

  defineExpose({
    focus: () => panelRef.value?.focus(),
  });
</script>

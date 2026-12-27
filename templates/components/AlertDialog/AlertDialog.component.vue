<template>
  <mt-modal
    :open="open"
    role="alertdialog"
    :title="props.title"
    :description="props.description"
    :size="props.size"
    :loading="isConfirming"
    @update:open="onOpenChange"
    @pointer-down-outside="preventOutsideClose"
  >
    <template v-if="slots.title" #title>
      <slot name="title" />
    </template>
    <template v-if="slots.description" #description>
      <slot name="description" />
    </template>
    <slot />
    <template #footer>
      <slot name="footer" v-bind="footerProps">
        <mt-button
          variant="outline"
          autofocus
          :disabled="isConfirming"
          @click="cancel"
        >
          {{ t.cancel }}
        </mt-button>
        <mt-button
          :variant="props.destructive ? 'destructive' : 'default'"
          :loading="isConfirming"
          @click="confirm"
        >
          {{ t.confirm }}
        </mt-button>
      </slot>
    </template>
  </mt-modal>
</template>

<script setup lang="ts">
  import { useMessages } from "~/composables";
  import { MtButton } from "../Button";
  import { MtModal } from "../Modal";
  import { ALERT_DIALOG_MESSAGES } from "./AlertDialog.messages";
  import type {
    MtAlertDialogEmits,
    MtAlertDialogFooterSlotProps,
    MtAlertDialogProps,
    MtAlertDialogSlots,
  } from "./AlertDialog.types";

  const props = withDefaults(defineProps<MtAlertDialogProps>(), {
    size: "md",
  });

  const emit = defineEmits<MtAlertDialogEmits>();

  const slots = defineSlots<MtAlertDialogSlots>();

  const open = defineModel<boolean>("open", { default: false });

  const t = useMessages("alertDialog", ALERT_DIALOG_MESSAGES, () => ({
    confirm: props.confirmLabel,
    cancel: props.cancelLabel,
  }));

  const isConfirming = ref(false);

  const cancel = () => {
    if (isConfirming.value) return;

    emit("cancel");
    open.value = false;
  };

  const confirm = async () => {
    if (isConfirming.value) return;

    isConfirming.value = true;

    try {
      await props.onConfirm?.();
      open.value = false;
    } finally {
      isConfirming.value = false;
    }
  };

  const onOpenChange = (value: boolean) => {
    if (!value) emit("cancel");

    open.value = value;
  };

  const preventOutsideClose = (event: PointerEvent) => event.preventDefault();

  const footerProps = computed<MtAlertDialogFooterSlotProps>(() => ({
    confirm,
    cancel,
    loading: isConfirming.value,
  }));
</script>

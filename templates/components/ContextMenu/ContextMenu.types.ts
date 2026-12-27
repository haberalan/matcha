import type { CSSProperties } from "vue";
import type { MtTriggerRef } from "~/composables";

export interface MtContextMenuProps {
  loop?: boolean;
  disabled?: boolean;
  label?: string;
}

export interface MtContextMenuTriggerProps {
  ref: MtTriggerRef;
  "data-state": "open" | "closed";
  "data-disabled": "" | undefined;
  style: CSSProperties;
  onContextmenu: (event: MouseEvent) => void;
  onKeydown: (event: KeyboardEvent) => void;
  onPointerdown: (event: PointerEvent) => void;
  onPointermove: (event: PointerEvent) => void;
  onPointerup: (event: PointerEvent) => void;
  onPointercancel: (event: PointerEvent) => void;
}

export interface MtContextMenuTriggerSlotProps {
  props: MtContextMenuTriggerProps;
  open: boolean;
}

export interface MtContextMenuSlots {
  trigger?: (props: MtContextMenuTriggerSlotProps) => unknown;
  default?: (props: { close: () => void }) => unknown;
}

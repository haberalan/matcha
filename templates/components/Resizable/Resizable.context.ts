import type { ComputedRef, InjectionKey } from "vue";
import type { MtResizablePanelConstraints } from "./Resizable.layout";
import type { MtResizableOrientation } from "./Resizable.types";

export interface MtResizablePanelEntry {
  kind: "panel";
  id: string;
  element: () => HTMLElement | null | undefined;
  constraints: ComputedRef<MtResizablePanelConstraints>;
}

export interface MtResizableHandleEntry {
  kind: "handle";
  id: string;
  element: () => HTMLElement | null | undefined;
}

export type MtResizableEntry = MtResizablePanelEntry | MtResizableHandleEntry;

export interface MtResizableHandleState {
  controls: string | undefined;
  valueNow: number | undefined;
  valueMin: number | undefined;
  valueMax: number | undefined;
  dragging: boolean;
}

export interface MtResizableContext {
  orientation: ComputedRef<MtResizableOrientation>;
  register: (entry: MtResizableEntry) => () => void;
  refreshOrder: () => void;
  getPanelSize: (id: string) => number;
  getPanelFlex: (id: string) => string;
  resizePanel: (id: string, size: number) => void;
  collapsePanel: (id: string) => void;
  expandPanel: (id: string) => void;
  getHandleState: (id: string) => MtResizableHandleState;
  startDrag: (id: string, event: PointerEvent) => void;
  drag: (event: PointerEvent) => void;
  endDrag: () => void;
  onHandleKeydown: (id: string, event: KeyboardEvent) => void;
}

export const MATCHA_RESIZABLE_KEY: InjectionKey<MtResizableContext> =
  Symbol("MtResizable");

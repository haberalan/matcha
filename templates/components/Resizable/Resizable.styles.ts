import styles from "~/utils/styles";

export const resizablePanelGroupStyles = styles(
  "flex size-full",
  {
    orientation: {
      horizontal: "flex-row",
      vertical: "flex-col",
    },
    dragging: {
      true: "select-none",
      false: "",
    },
  },
  {
    "orientation.horizontal+dragging.true": "cursor-col-resize",
    "orientation.vertical+dragging.true": "cursor-row-resize",
  },
);

export const resizablePanelStyles = styles("overflow-hidden");

export const resizableHandleStyles = styles(
  "focus-ring relative flex shrink-0 touch-none items-center justify-center bg-border transition-colors duration-150 after:absolute after:content-[''] motion-reduce:transition-none data-[disabled]:cursor-default data-[state=drag]:bg-ring not-data-[disabled]:hover:bg-ring/60",
  {
    orientation: {
      horizontal:
        "w-px cursor-col-resize after:inset-y-0 after:left-1/2 after:w-2 after:-translate-x-1/2 pointer-coarse:after:w-6",
      vertical:
        "h-px w-full cursor-row-resize after:inset-x-0 after:top-1/2 after:h-2 after:-translate-y-1/2 pointer-coarse:after:h-6",
    },
  },
);

export const resizableGripStyles = styles(
  "z-10 flex items-center justify-center rounded-1 border border-border bg-surface text-muted-foreground",
  {
    orientation: {
      horizontal: "h-5 w-3",
      vertical: "h-3 w-5",
    },
  },
);

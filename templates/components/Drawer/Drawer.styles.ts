import styles from "~/utils/styles";

export const drawerPositionerStyles = styles("absolute", {
  side: {
    bottom: "inset-x-0 bottom-0",
    top: "inset-x-0 top-0",
    left: "inset-y-0 left-0 w-full max-w-sm",
    right: "inset-y-0 right-0 w-full max-w-sm",
  },
});

export const drawerStyles = styles(
  "relative flex flex-col gap-4 overflow-y-auto border-border bg-background p-6 text-foreground shadow-xl outline-none",
  {
    side: {
      bottom: "max-h-[85vh] rounded-t-4 border-t pt-0",
      top: "max-h-[85vh] rounded-b-4 border-b pb-0",
      left: "h-full rounded-r-4 border-r pr-10",
      right: "h-full rounded-l-4 border-l pl-10",
    },
  },
);

export const drawerHandleStyles = styles(
  "flex shrink-0 cursor-grab touch-none select-none items-center justify-center active:cursor-grabbing",
  {
    side: {
      bottom: "sticky top-0 z-10 h-8 w-full bg-background",
      top: "sticky bottom-0 z-10 order-last h-8 w-full bg-background",
      left: "absolute inset-y-0 right-0 w-8",
      right: "absolute inset-y-0 left-0 w-8",
    },
  },
);

export const drawerHandleBarStyles = styles(
  "rounded-full bg-muted-foreground/40",
  {
    axis: {
      x: "h-12 w-1.5",
      y: "h-1.5 w-12",
    },
  },
);

export const drawerHeaderStyles = styles("flex flex-col gap-1", {
  withClose: {
    true: "pe-8",
    false: "",
  },
});

export const drawerTitleStyles = styles("text-lg font-500 text-foreground");

export const drawerDescriptionStyles = styles("text-sm text-muted-foreground");

export const drawerFooterStyles = styles(
  "mt-auto flex flex-wrap items-center justify-end gap-2",
);

export const drawerCloseStyles = styles(
  "focus-ring absolute end-3 top-3 z-10 inline-flex size-7 cursor-pointer items-center justify-center rounded-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50",
);

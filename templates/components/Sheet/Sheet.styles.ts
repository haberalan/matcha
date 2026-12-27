import styles from "~/utils/styles";

export const sheetPositionerStyles = styles("absolute flex", {
  side: {
    left: "inset-y-0 left-0",
    right: "inset-y-0 right-0",
    top: "inset-x-0 top-0",
    bottom: "inset-x-0 bottom-0",
  },
});

export const sheetStyles = styles(
  "scrollbar relative flex flex-col gap-4 overflow-y-auto border-border bg-background p-6 text-foreground shadow-xl outline-none",
  {
    side: {
      left: "h-full w-screen border-r",
      right: "h-full w-screen border-l",
      top: "w-full border-b",
      bottom: "w-full border-t",
    },
    orientation: {
      horizontal: "",
      vertical: "",
    },
    size: {
      sm: "",
      md: "",
      lg: "",
    },
  },
  {
    "orientation.horizontal+size.sm": "max-w-64",
    "orientation.horizontal+size.md": "max-w-80",
    "orientation.horizontal+size.lg": "max-w-120",
    "orientation.vertical+size.sm": "max-h-[33vh]",
    "orientation.vertical+size.md": "max-h-[50vh]",
    "orientation.vertical+size.lg": "max-h-[85vh]",
  },
);

export const sheetHeaderStyles = styles("flex flex-col gap-1", {
  withClose: {
    true: "pe-8",
    false: "",
  },
});

export const sheetTitleStyles = styles("text-lg font-500 text-foreground");

export const sheetDescriptionStyles = styles("text-sm text-muted-foreground");

export const sheetFooterStyles = styles(
  "mt-auto flex flex-wrap items-center justify-end gap-2",
);

export const sheetCloseStyles = styles(
  "focus-ring absolute end-3 top-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50",
);

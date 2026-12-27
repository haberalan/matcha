import styles from "~/utils/styles";

export const tabsStyles = styles("flex", {
  orientation: {
    horizontal: "flex-col",
    vertical: "flex-row gap-4",
  },
});

export const tabsListStyles = styles(
  "flex",
  {
    variant: {
      primary: "",
      secondary: "",
    },
    orientation: {
      horizontal:
        "flex-row overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      vertical: "shrink-0 flex-col",
    },
  },
  {
    "variant.primary+orientation.horizontal":
      "shadow-[inset_0_-1px_0_var(--color-border)]",
    "variant.primary+orientation.vertical": "border-s border-border",
  },
);

export const tabsTriggerStyles = styles(
  "relative isolate inline-flex cursor-pointer select-none items-center gap-2 rounded-1 px-4 py-2 text-sm font-500 transition-colors duration-150 focus-ring-inset motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    selected: {
      true: "text-foreground",
      false: "text-muted-foreground hover:text-foreground",
    },
    variant: {
      primary: "",
      secondary: "",
    },
    orientation: {
      horizontal: "shrink-0 whitespace-nowrap",
      vertical: "justify-start text-start",
    },
  },
  {
    "variant.primary+orientation.vertical": "-ms-px",
  },
);

export const tabsTriggerLabelStyles = styles(
  "relative z-10 inline-flex items-center gap-2",
);

export const tabsIndicatorStyles = styles(
  "absolute",
  {
    variant: {
      primary: "bg-foreground",
      secondary: "inset-0 rounded-1 bg-foreground/10",
    },
    orientation: {
      horizontal: "",
      vertical: "",
    },
  },
  {
    "variant.primary+orientation.horizontal": "inset-x-0 bottom-0 h-px",
    "variant.primary+orientation.vertical": "inset-y-0 start-0 w-px",
  },
);

export const tabsPanelStyles = styles("rounded-1 focus-ring", {
  orientation: {
    horizontal: "",
    vertical: "min-w-0 flex-1",
  },
});

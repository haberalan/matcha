import styles from "~/utils/styles";

export const stepperStyles = styles("flex", {
  orientation: {
    horizontal: "w-full flex-col gap-6",
    vertical: "flex-row flex-wrap items-start gap-x-8 gap-y-6",
  },
});

export const stepperListStyles = styles("flex", {
  orientation: {
    horizontal:
      "@container -m-1 flex-row items-start gap-2 overflow-x-auto scroll-smooth p-1 [scrollbar-width:none] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden",
    vertical: "max-w-full shrink-0 flex-col",
  },
});

export const stepperContentStyles = styles("min-w-0", {
  orientation: {
    horizontal: "",
    vertical: "flex-[1_1_16rem]",
  },
});

export const stepperItemStyles = styles("relative flex", {
  orientation: {
    horizontal: "flex-auto items-start gap-2 last:flex-none",
    vertical: "min-w-0 flex-col pb-8 last:pb-0",
  },
});

export const stepperTriggerStyles = styles(
  "group/trigger focus-ring flex items-start gap-3 rounded-1 text-start enabled:cursor-pointer disabled:cursor-not-allowed data-[disabled]:opacity-50",
);

export const stepperIndicatorStyles = styles(
  "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-500 transition-[color,background-color,border-color,box-shadow] duration-200 motion-reduce:transition-none",
  {
    state: {
      completed:
        "border-primary bg-primary text-primary-foreground group-enabled/trigger:group-hover/trigger:bg-primary/85",
      active:
        "border-primary bg-surface text-foreground ring-4 ring-primary/10",
      inactive:
        "border-border bg-surface text-muted-foreground group-enabled/trigger:group-hover/trigger:border-primary group-enabled/trigger:group-hover/trigger:text-foreground",
    },
    error: {
      true: "border-destructive bg-surface text-destructive ring-destructive/15 group-enabled/trigger:group-hover/trigger:border-destructive group-enabled/trigger:group-hover/trigger:bg-destructive/10 group-enabled/trigger:group-hover/trigger:text-destructive",
      false: "",
    },
  },
);

export const stepperTextStyles = styles(
  "flex min-w-0 flex-col gap-0.5 pt-1.5 wrap-break-word",
  {
    collapse: {
      lg: "@max-lg:sr-only",
      "2xl": "@max-2xl:sr-only",
      "4xl": "@max-4xl:sr-only",
      "5xl": "@max-5xl:sr-only",
      "7xl": "@max-7xl:sr-only",
    },
  },
);

export const stepperTitleStyles = styles(
  "text-sm font-500 transition-colors duration-200 motion-reduce:transition-none",
  {
    state: {
      completed: "text-foreground",
      active: "text-foreground",
      inactive:
        "text-muted-foreground group-enabled/trigger:group-hover/trigger:text-foreground",
    },
    error: {
      true: "text-destructive group-enabled/trigger:group-hover/trigger:text-destructive",
      false: "",
    },
  },
);

export const stepperDescriptionStyles = styles("text-xs text-muted-foreground");

export const stepperSeparatorStyles = styles(
  "transition-colors duration-200 motion-reduce:transition-none",
  {
    orientation: {
      horizontal: "mt-4 min-w-4 flex-1",
      vertical: "absolute start-4 top-10 bottom-2 h-auto",
    },
    completed: {
      true: "bg-primary",
      false: "bg-border",
    },
  },
);

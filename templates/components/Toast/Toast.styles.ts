import styles from "~/utils/styles";

export const toastRegionStyles = styles(
  "pointer-events-none fixed inset-x-0 bottom-0 flex flex-col items-center px-2 pb-4 md:pb-6",
);

export const toastListStyles = styles(
  "flex w-full flex-col items-center gap-2",
);

export const toastItemStyles = styles(
  "flex w-max max-w-[min(420px,calc(100vw-1rem))] items-center gap-3 rounded-6 border border-border bg-surface py-1.5 ps-4 pe-2 text-sm text-surface-foreground shadow-md",
);

export const toastIconStyles = styles("size-4 shrink-0", {
  variant: {
    default: "text-foreground",
    success: "text-success",
    error: "text-destructive",
    warning: "text-warning",
    info: "text-foreground",
  },
});

export const toastActionStyles = styles(
  "focus-ring shrink-0 cursor-pointer rounded-4 px-2 py-0.5 text-xs font-500 text-foreground transition-colors hover:bg-accent",
);

export const toastCloseStyles = styles(
  "focus-ring inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
);

export const TOAST_VARIANT_ICONS = {
  success: "check",
  error: "alert",
  warning: "warning-box",
  info: "info-box",
} as const;

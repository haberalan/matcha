import styles from "~/utils/styles";

export const alertRegionStyles = styles(
  "pointer-events-none fixed bottom-0 end-0 flex w-full max-w-[520px] flex-col px-2 py-4 md:pb-8 md:pe-8",
);

export const alertListStyles = styles("flex flex-col justify-end gap-4");

export const alertItemStyles = styles(
  "relative flex w-full items-center justify-between gap-6 overflow-hidden rounded-2 border border-border bg-surface px-4 py-4 text-surface-foreground shadow-xs",
  {
    dismissible: {
      true: "pe-10",
      false: "",
    },
  },
);

export const alertIconStyles = styles("size-6 shrink-0", {
  variant: {
    default: "text-foreground",
    success: "text-success",
    error: "text-destructive",
    warning: "text-warning",
    info: "text-foreground",
  },
});

export const alertTitleStyles = styles("text-md font-500");

export const alertDescriptionStyles = styles("text-sm text-muted-foreground");

export const alertCloseStyles = styles(
  "focus-ring absolute end-2 top-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
);

export const alertProgressStyles = styles(
  "absolute bottom-0 start-0 h-[2px] bg-foreground",
);

export const ALERT_VARIANT_ICONS = {
  success: "check",
  error: "alert",
  warning: "warning-box",
  info: "info-box",
} as const;

import styles from "~/utils/styles";

export const modalOverlayStyles = styles(
  "absolute inset-0 bg-black/40 [html[data-matcha-gpu=on]_&]:backdrop-blur-[2px]",
);

export const modalViewportStyles = styles(
  "flex min-h-full items-center justify-center p-4",
);

export const modalStyles = styles(
  "relative w-full rounded-2 border border-border bg-surface p-6 text-foreground shadow-lg outline-none",
  {
    size: {
      sm: "max-w-xs",
      md: "max-w-md",
      lg: "max-w-2xl",
    },
  },
);

export const modalHeaderStyles = styles("mb-4 flex flex-col gap-1", {
  withClose: {
    true: "pe-8",
    false: "",
  },
});

export const modalTitleStyles = styles("text-lg font-500 text-foreground");

export const modalDescriptionStyles = styles("text-sm text-muted-foreground");

export const modalFooterStyles = styles(
  "mt-6 flex flex-wrap items-center justify-end gap-2",
);

export const modalCloseStyles = styles(
  "focus-ring absolute end-3 top-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50",
);

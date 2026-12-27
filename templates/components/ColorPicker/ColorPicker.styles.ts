import styles from "~/utils/styles";

export const colorPickerStyles = styles(
  "flex w-fit flex-col gap-4 rounded-2 border border-border bg-surface p-2 text-surface-foreground shadow-xs",
);

export const colorPickerAreaStyles = styles(
  "focus-ring relative h-48 min-w-64 touch-none overflow-hidden rounded-1 select-none [background:linear-gradient(to_top,#000,transparent),linear-gradient(to_right,#fff,hsl(var(--matcha-hue)_100%_50%))]",
  {
    disabled: {
      true: "cursor-not-allowed opacity-50",
      false: "cursor-crosshair",
    },
  },
);

export const colorPickerThumbStyles = styles(
  "pointer-events-none absolute -mt-2 -ml-2 size-4 rounded-full border-2 border-white shadow-sm ring-1 ring-black/20",
);

export const colorPickerSlidersStyles = styles("flex flex-col gap-4");

export const colorPickerSliderStyles = styles(
  "slider-color-picker focus-ring isolate h-2.5 w-full cursor-pointer appearance-none rounded-full border border-border disabled:cursor-not-allowed disabled:opacity-50",
  {
    channel: {
      hue: "bg-[linear-gradient(to_right,#f00_0%,#ff0_17%,#0f0_33%,#0ff_50%,#00f_67%,#f0f_83%,#f00_100%)]",
      alpha:
        "[background:linear-gradient(to_right,var(--matcha-alpha-from),var(--matcha-alpha-to)),repeating-conic-gradient(#d4d4d4_0%_25%,#fff_0%_50%)_50%/8px_8px]",
    },
  },
);

export const colorPickerFooterStyles = styles("flex items-center gap-2");

export const colorPickerSwatchPreviewStyles = styles(
  "size-8 shrink-0 rounded-1 border border-border [background:linear-gradient(var(--matcha-swatch),var(--matcha-swatch)),repeating-conic-gradient(#d4d4d4_0%_25%,#fff_0%_50%)_50%/8px_8px]",
  {
    disabled: {
      true: "opacity-50",
      false: "",
    },
  },
);

export const colorPickerInputStyles = styles(
  "focus-ring h-8 flex-1 rounded-1 border border-input bg-surface px-2 font-mono text-xs disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
  {
    format: {
      hex: "min-w-0",
      rgb: "min-w-50",
      hsl: "min-w-50",
    },
  },
);

export const colorPickerSwatchesStyles = styles("flex flex-wrap gap-1.5");

export const colorPickerSwatchStyles = styles(
  "focus-ring size-6 cursor-pointer rounded-1 border border-border [background:linear-gradient(var(--matcha-swatch),var(--matcha-swatch)),repeating-conic-gradient(#d4d4d4_0%_25%,#fff_0%_50%)_50%/8px_8px] disabled:cursor-not-allowed disabled:opacity-50",
  {
    selected: {
      true: "ring-2 ring-foreground ring-offset-1 ring-offset-surface",
      false: "",
    },
  },
);

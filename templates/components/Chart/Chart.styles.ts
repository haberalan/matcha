import styles from "~/utils/styles";

export const chartStyles = styles(
  "flex w-full min-w-0 flex-col gap-3 scheme-light dark:scheme-dark",
  {
    fit: {
      width: "",
      container: "h-full",
    },
  },
);

export const chartPlotStyles = styles("relative w-full", {
  fit: {
    width: "",
    container: "min-h-0 flex-1",
  },
  interactive: {
    true: "cursor-crosshair touch-pan-y",
    false: "",
  },
});

export const chartEmptyStyles = styles(
  "flex h-full min-h-24 items-center justify-center rounded-2 border border-dashed border-border text-sm text-muted-foreground",
);

export const chartPointStyles = styles(
  "pointer-events-none absolute rounded-1 focus-ring",
);

export const chartTooltipStyles = styles(
  "min-w-[168px] rounded-3 border border-solid border-border bg-surface p-1 shadow-lg",
);

export const chartTooltipTitleStyles = styles(
  "rounded-2 bg-muted px-2 py-1 text-sm font-500 text-foreground",
);

export const chartLegendStyles = styles(
  "flex flex-wrap justify-center gap-x-1 gap-y-1",
);

export const chartLegendItemStyles = styles(
  "inline-flex cursor-pointer items-center gap-1.5 rounded-1 px-1.5 py-0.5 text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground focus-ring data-[state=off]:line-through motion-reduce:transition-none",
);

export const chartSwatchStyles = styles(
  "size-2 shrink-0 rounded-full border border-solid",
  {
    hidden: {
      true: "bg-transparent",
      false: "",
    },
  },
);

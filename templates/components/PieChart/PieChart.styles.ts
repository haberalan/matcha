import styles from "~/utils/styles";

export const pieChartStyles = styles(
  "flex w-full min-w-0 flex-col items-center gap-4 scheme-light dark:scheme-dark",
  {
    fit: {
      width: "",
      container: "h-full",
    },
  },
);

export const pieChartAreaStyles = styles(
  "relative flex w-full items-center justify-center",
  {
    fit: {
      width: "aspect-square",
      container: "min-h-0 flex-1",
    },
  },
);

export const pieChartRingStyles = styles(
  "relative shrink-0 rounded-full focus-ring-within",
  {
    interactive: {
      true: "cursor-crosshair touch-pan-y",
      false: "",
    },
  },
);

export const pieChartCenterStyles = styles(
  "pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center",
);

export const pieChartLegendStyles = styles(
  "flex flex-wrap justify-center gap-x-1 gap-y-1",
);

export const pieChartLegendItemStyles = styles(
  "inline-flex cursor-pointer items-center gap-1.5 rounded-1 px-1.5 py-0.5 text-xs text-muted-foreground transition-[color,opacity] duration-150 hover:text-foreground focus-ring data-[state=off]:line-through motion-reduce:transition-none",
  {
    dimmed: {
      true: "opacity-50",
      false: "",
    },
  },
);

export const pieChartSwatchStyles = styles(
  "size-2 shrink-0 border border-solid",
  {
    hidden: {
      true: "bg-transparent",
      false: "",
    },
  },
);

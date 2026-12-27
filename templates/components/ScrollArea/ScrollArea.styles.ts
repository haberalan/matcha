import styles from "~/utils/styles";

export const scrollAreaStyles = styles("relative overflow-hidden");

export const scrollAreaViewportStyles = styles(
  "size-full rounded-[inherit] focus-ring-inset [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  {
    orientation: {
      vertical: "overflow-x-hidden overflow-y-auto",
      horizontal: "overflow-x-auto overflow-y-hidden",
      both: "overflow-auto",
    },
  },
);

export const scrollAreaContentStyles = styles("", {
  orientation: {
    vertical: "min-w-full",
    horizontal: "w-max min-w-full",
    both: "w-max min-w-full",
  },
});

export const scrollAreaScrollbarStyles = styles(
  "absolute flex touch-none select-none p-px transition-opacity duration-150 motion-reduce:transition-none",
  {
    axis: {
      vertical: "inset-y-0 end-0 w-2.5 border-s border-s-transparent",
      horizontal: "inset-x-0 bottom-0 h-2.5 border-t border-t-transparent",
    },
    visible: {
      true: "opacity-100",
      false: "pointer-events-none opacity-0",
    },
    corner: {
      true: "",
      false: "",
    },
  },
  {
    "axis.vertical+corner.true": "bottom-2.5",
    "axis.horizontal+corner.true": "end-2.5",
  },
);

export const scrollAreaRailStyles = styles("relative size-full");

export const scrollAreaThumbStyles = styles(
  "absolute start-0 top-0 rounded-full bg-muted-foreground/30 transition-colors duration-150 hover:bg-muted-foreground/60 motion-reduce:transition-none",
  {
    axis: {
      vertical: "w-full",
      horizontal: "h-full",
    },
  },
);

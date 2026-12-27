import styles from "~/utils/styles";

export const carouselStyles = styles("relative");

export const carouselViewportStyles = styles(
  "focus-ring-inset relative rounded-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  {
    orientation: {
      horizontal:
        "w-full overscroll-x-contain snap-x snap-mandatory overflow-x-auto overflow-y-hidden",
      vertical:
        "h-full overscroll-y-contain snap-y snap-mandatory overflow-y-auto overflow-x-hidden",
    },
    drag: {
      none: "",
      idle: "cursor-grab",
      active: "cursor-grabbing select-none",
    },
  },
);

export const carouselTrackStyles = styles("flex", {
  orientation: {
    horizontal: "-me-4 flex-row",
    vertical: "h-[calc(100%+1rem)] flex-col",
  },
});

export const carouselItemStyles = styles(
  "min-w-0 shrink-0 grow-0 basis-full snap-always",
  {
    orientation: {
      horizontal: "-scroll-me-4 pe-4",
      vertical: "-scroll-mb-4 pb-4",
    },
    snap: {
      start: "snap-start",
      end: "snap-end",
      none: "snap-align-none",
    },
  },
);

export const carouselControlStyles = styles(
  "absolute z-10 bg-background/80 backdrop-blur-sm",
  {
    control: {
      prev: "",
      next: "",
      rotation: "end-2 top-2",
    },
    orientation: {
      horizontal: "",
      vertical: "",
    },
  },
  {
    "control.prev+orientation.horizontal":
      "start-2 top-1/2 -translate-y-1/2 rtl:rotate-180",
    "control.next+orientation.horizontal":
      "end-2 top-1/2 -translate-y-1/2 rtl:rotate-180",
    "control.prev+orientation.vertical": "left-1/2 top-2 -translate-x-1/2",
    "control.next+orientation.vertical": "bottom-2 left-1/2 -translate-x-1/2",
  },
);

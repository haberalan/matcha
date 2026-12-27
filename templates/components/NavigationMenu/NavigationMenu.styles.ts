import styles from "~/utils/styles";

export const navigationMenuStyles = styles(
  "relative flex w-fit max-w-full items-center",
);

export const navigationMenuListStyles = styles(
  "flex list-none flex-wrap items-center gap-1",
);

export const navigationMenuItemStyles = styles("relative");

export const navigationMenuTriggerStyles = styles(
  "focus-ring group inline-flex h-9 cursor-pointer select-none items-center gap-1 whitespace-nowrap rounded-2 px-3 text-sm font-500 text-foreground outline-none transition-colors duration-100 enabled:hover:bg-accent focus-visible:bg-accent disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground motion-reduce:transition-none",
);

export const navigationMenuChevronStyles = styles(
  "size-4 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none",
);

export const navigationMenuPanelStyles = styles(
  "w-max max-w-(--matcha-available-width) text-foreground outline-none",
);

export const navigationMenuSurfaceStyles = styles(
  "absolute inset-0 rounded-2 border border-border bg-surface shadow-md",
);

export const navigationMenuViewportStyles = styles("relative overflow-clip");

export const navigationMenuContentStyles = styles(
  "scrollbar max-h-(--matcha-available-height) overflow-auto border border-transparent p-2",
);

export const navigationMenuLinkStyles = styles(
  "focus-ring flex select-none flex-col gap-1 rounded-1 px-3 py-2 text-sm text-foreground outline-none transition-colors duration-100 hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent aria-[current=page]:bg-accent aria-[current=page]:font-500 motion-reduce:transition-none",
  {
    topLevel: {
      true: "h-9 flex-row items-center whitespace-nowrap rounded-2 font-500",
      false: "",
    },
  },
);

import styles from "~/utils/styles";

export const menuContentStyles = styles(
  "scrollbar max-h-(--matcha-available-height) w-max min-w-40 max-w-(--matcha-available-width) overflow-x-hidden overflow-y-auto rounded-2 border border-border bg-surface p-1 text-sm text-foreground shadow-md outline-none data-[side=bottom]:origin-top data-[side=left]:origin-right data-[side=right]:origin-left data-[side=top]:origin-bottom",
);

export const menuTransition = {
  enterActiveClass: "transition duration-150 ease-out",
  enterFromClass: "scale-95 opacity-0",
  leaveActiveClass: "transition duration-100 ease-in",
  leaveToClass: "scale-95 opacity-0",
};

export const menuItemStyles = styles(
  "focus-ring-inset relative flex cursor-pointer select-none items-center gap-2 rounded-1 px-2 py-1.5 text-sm text-foreground outline-none transition-colors duration-100 focus:bg-accent focus:text-accent-foreground data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variant: {
      default: "",
      destructive:
        "text-destructive focus:bg-destructive/10 focus:text-destructive",
    },
    inset: {
      true: "ps-8",
      false: "",
    },
  },
);

export const menuSubTriggerStyles = styles("data-[state=open]:bg-accent");

export const menuSubChevronStyles = styles("ms-auto size-4 rtl:rotate-180");

export const menuIndicatorStyles = styles(
  "pointer-events-none absolute start-2 flex size-4 items-center justify-center",
);

export const menuRadioDotStyles = styles("size-2 rounded-full bg-current");

export const menuLabelStyles = styles(
  "px-2 py-1.5 text-xs font-500 text-muted-foreground",
  {
    inset: {
      true: "ps-8",
      false: "",
    },
  },
);

export const menuSeparatorStyles = styles("-mx-1 my-1 w-auto");

export const menuShortcutStyles = styles(
  "ms-auto border-0 bg-transparent ps-4 pe-0 text-muted-foreground",
);

import styles from "~/utils/styles";

export const sidebarProviderStyles = styles(
  "flex min-h-svh w-full bg-background text-foreground",
);

export const sidebarStyles = styles(
  "relative hidden shrink-0 overflow-x-clip transition-[width] duration-200 ease-linear motion-reduce:transition-none md:flex",
  {
    position: {
      start: "order-first justify-end",
      end: "order-last justify-start",
    },
    width: {
      expanded: "w-(--sidebar-width)",
      offcanvas: "w-0",
      icon: "w-(--sidebar-width-icon)",
      "icon-padded": "w-[calc(var(--sidebar-width-icon)+1rem)]",
    },
    animated: {
      true: "",
      false: "transition-none",
    },
  },
);

export const sidebarContainerStyles = styles(
  "sticky top-0 flex h-svh max-h-full shrink-0 self-start transition-[width] duration-200 ease-linear motion-reduce:transition-none",
  {
    variant: {
      sidebar: "",
      floating: "p-2",
      inset: "p-2",
    },
    width: {
      expanded: "w-(--sidebar-width)",
      offcanvas: "w-(--sidebar-width)",
      icon: "w-(--sidebar-width-icon)",
      "icon-padded": "w-[calc(var(--sidebar-width-icon)+1rem)]",
    },
    animated: {
      true: "",
      false: "transition-none",
    },
  },
);

export const sidebarInnerStyles = styles(
  "flex size-full min-w-0 flex-col overflow-hidden",
  {
    variant: {
      sidebar: "bg-background",
      floating: "rounded-3 border border-border bg-surface shadow-sm",
      inset: "",
    },
    side: {
      left: "",
      right: "",
    },
  },
  {
    "variant.sidebar+side.left": "border-r border-border",
    "variant.sidebar+side.right": "border-l border-border",
  },
);

export const sidebarSheetStyles = styles("max-w-72 gap-0 p-0");

export const sidebarSectionStyles = styles("flex shrink-0 flex-col gap-2 p-2");

export const sidebarContentStyles = styles("min-h-0 flex-1");

export const sidebarContentInnerStyles = styles("flex flex-col gap-2 p-2");

export const sidebarGroupStyles = styles("flex w-full min-w-0 flex-col");

export const sidebarGroupLabelStyles = styles(
  "flex h-8 w-full shrink-0 items-center gap-2 rounded-2 px-2 text-start text-xs font-500 text-muted-foreground",
  {
    collapsible: {
      true: "focus-ring-inset cursor-pointer justify-between transition-colors hover:bg-accent hover:text-accent-foreground",
      false: "",
    },
  },
);

export const sidebarGroupChevronStyles = styles(
  "size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
  {
    open: {
      true: "rotate-180",
      false: "",
    },
    animated: {
      true: "",
      false: "transition-none",
    },
  },
);

export const sidebarMenuStyles = styles("flex w-full min-w-0 flex-col", {
  sub: {
    true: "ms-3.5 w-auto gap-0.5 border-s border-border py-0.5 ps-2.5",
    false: "gap-1",
  },
});

export const sidebarMenuItemStyles = styles("relative");

export const sidebarMenuButtonStyles = styles(
  "focus-ring-inset flex w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-2 px-2 text-start text-foreground transition-[width,height,padding,background-color] duration-200 hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active]:bg-accent data-[active]:font-500 data-[active]:text-accent-foreground motion-reduce:transition-none",
  {
    size: {
      sm: "h-7 text-xs",
      md: "h-8 text-sm",
      lg: "h-12 text-sm",
    },
    iconOnly: {
      true: "size-8 p-2",
      false: "",
    },
    animated: {
      true: "",
      false: "transition-none",
    },
  },
  {
    "size.lg+iconOnly.true": "p-0",
  },
);

export const sidebarMenuButtonIconStyles = styles("size-4 shrink-0");

export const sidebarMenuButtonLabelStyles = styles("min-w-0 flex-1 truncate", {
  iconOnly: {
    true: "sr-only",
    false: "",
  },
});

export const sidebarMenuButtonTrailingStyles = styles(
  "ms-auto flex shrink-0 items-center text-xs tabular-nums",
  {
    iconOnly: {
      true: "hidden",
      false: "",
    },
  },
);

export const sidebarInsetStyles = styles(
  "relative flex min-w-0 flex-1 flex-col",
  {
    variant: {
      sidebar: "bg-surface",
      floating: "bg-background",
      inset:
        "bg-surface md:m-2 md:rounded-3 md:border md:border-border md:shadow-sm",
    },
    attached: {
      left: "md:ml-0",
      right: "md:mr-0",
      none: "",
    },
  },
);

export const sidebarTriggerStyles = styles("", {
  collapsible: {
    true: "",
    false: "md:hidden",
  },
});

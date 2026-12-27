import styles from "~/utils/styles";

export const commandDialogStyles = styles(
  "max-w-[520px] overflow-hidden p-0 shadow-md",
);

export const commandInlineStyles = styles(
  "w-full overflow-hidden rounded-2 border border-border bg-surface text-surface-foreground",
);

export const commandPanelStyles = styles("flex flex-col");

export const commandSearchStyles = styles(
  "flex items-center gap-2 border-b border-border px-3",
);

export const commandSearchIconStyles = styles(
  "size-4 shrink-0 text-muted-foreground",
);

export const commandInputStyles = styles(
  "min-w-0 flex-1 bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground",
);

export const commandCloseStyles = styles(
  "focus-ring inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-1 text-muted-foreground transition-colors duration-150 ease-in-out hover:bg-accent hover:text-accent-foreground",
);

export const commandListStyles = styles(
  "scrollbar max-h-80 overflow-y-auto overscroll-contain",
);

export const commandGroupStyles = styles(
  "flex flex-col gap-0.5 p-1.5 not-first:border-t not-first:border-border",
);

export const commandGroupHeadingStyles = styles(
  "px-2 pb-1 pt-1.5 text-xs font-500 text-muted-foreground",
);

export const commandItemStyles = styles(
  "flex cursor-pointer select-none items-center gap-2 rounded-1 px-2 py-1.5 text-sm text-foreground outline-none transition-colors duration-100 ease-in-out data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground",
);

export const commandItemIconStyles = styles("size-4 shrink-0");

export const commandItemLabelStyles = styles("min-w-0 flex-1 truncate");

export const commandShortcutStyles = styles("ms-auto flex shrink-0 gap-1");

export const commandEmptyStyles = styles(
  "px-3 py-6 text-center text-sm text-muted-foreground",
);

export const commandFooterStyles = styles(
  "border-t border-border px-3 py-2 text-xs text-muted-foreground",
);

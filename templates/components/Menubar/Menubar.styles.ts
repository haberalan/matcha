import styles from "~/utils/styles";

export const menubarStyles = styles(
  "no-scrollbar flex h-10 w-fit max-w-full items-center gap-1 rounded-2 border border-border bg-surface p-1 text-foreground overflow-x-auto",
);

export const menubarTriggerStyles = styles(
  "focus-ring-inset flex shrink-0 cursor-pointer select-none whitespace-nowrap items-center rounded-1 px-3 py-1 text-sm font-500 text-foreground outline-none transition-colors duration-100 enabled:hover:bg-accent focus-visible:bg-accent disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground motion-reduce:transition-none",
);

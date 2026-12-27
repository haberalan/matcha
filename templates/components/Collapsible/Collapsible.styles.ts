import styles from "~/utils/styles";

export const collapsibleStyles = styles("flex flex-col");

export const collapsibleTriggerStyles = styles(
  "focus-ring inline-flex cursor-pointer items-center justify-between gap-2 rounded-1 py-1 text-sm font-500 text-foreground disabled:cursor-not-allowed disabled:opacity-50",
);

export const collapsibleChevronStyles = styles(
  "size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
  {
    open: {
      true: "rotate-180",
      false: "",
    },
  },
);

export const collapsibleContentStyles = styles("", {
  settled: {
    true: "",
    false: "overflow-hidden",
  },
});

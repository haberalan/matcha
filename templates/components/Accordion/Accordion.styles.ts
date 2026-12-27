import styles from "~/utils/styles";

export const accordionStyles = styles("flex flex-col gap-2");

export const accordionItemStyles = styles("border-b border-border py-2");

export const accordionHeadingStyles = styles("flex");

export const accordionTriggerStyles = styles(
  "group flex w-full cursor-pointer select-none items-center justify-between gap-4 rounded-1 py-1 text-start text-lg font-400 focus-ring disabled:cursor-not-allowed disabled:opacity-50",
);

export const accordionLabelStyles = styles(
  "group-hover:underline group-disabled:no-underline",
);

export const accordionChevronStyles = styles(
  "flex shrink-0 items-center justify-center transition-transform duration-150 motion-reduce:transition-none group-data-[state=open]:-rotate-180",
);

export const accordionPanelStyles = styles("text-sm text-foreground/80", {
  settled: {
    true: "",
    false: "overflow-hidden",
  },
});

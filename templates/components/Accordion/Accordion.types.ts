export type MtAccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

export type MtAccordionValue = string | string[] | undefined;

export interface MtAccordionProps {
  multiple?: boolean;
  defaultValue?: string | string[];
  disabled?: boolean;
  headingLevel?: MtAccordionHeadingLevel;
}

export interface MtAccordionSlots {
  default?: () => unknown;
}

export interface MtAccordionItemProps {
  value?: string;
  header?: string;
  disabled?: boolean;
  headingLevel?: MtAccordionHeadingLevel;
}

export interface MtAccordionTriggerAttrs {
  id: string;
  type: "button";
  disabled: boolean;
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
  "data-state": "open" | "closed";
  "data-accordion-trigger": "";
}

export interface MtAccordionItemSlotProps {
  open: boolean;
  disabled: boolean;
  toggle: () => void;
  triggerAttrs: MtAccordionTriggerAttrs;
}

export interface MtAccordionItemSlots {
  header?: (props: MtAccordionItemSlotProps) => unknown;
  default?: () => unknown;
}

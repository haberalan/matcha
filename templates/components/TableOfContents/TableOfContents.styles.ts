import styles from "~/utils/styles";

export const tableOfContentsStyles = styles(
  "flex w-full max-w-[200px] flex-col gap-4",
);

export const tableOfContentsHeadingStyles = styles("text-sm font-500");

export const tableOfContentsListStyles = styles(
  "flex list-none flex-col gap-2",
);

export const tableOfContentsItemStyles = styles(
  "line-clamp-1 rounded-1 text-xs transition-[padding,color] duration-150 ease-in-out focus-ring motion-reduce:transition-none",
  {
    depth: {
      "0": "ms-0",
      "1": "ms-3",
      "2": "ms-6",
      "3": "ms-9",
      "4": "ms-12",
    },
    active: {
      true: "ps-1 font-600 text-foreground",
      false: "ps-0 text-muted-foreground hover:ps-1 hover:text-foreground",
    },
  },
);

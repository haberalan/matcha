export type MtTableOfContentsLevel = 2 | 3 | 4 | 5 | 6;

export interface MtTableOfContentsLink {
  id: string;
  label: string;
  level?: MtTableOfContentsLevel;
}

export interface MtTableOfContentsProps {
  heading?: string;
  container?: string;
  links?: MtTableOfContentsLink[];
  levels?: MtTableOfContentsLevel[];
  offset?: number;
}

export interface MtTableOfContentsExposed {
  refresh: () => void;
}

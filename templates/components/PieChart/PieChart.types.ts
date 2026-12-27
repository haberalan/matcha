import type { MtChartColor, MtChartFormat } from "~/composables";

export type MtPieChartVariant = "donut" | "pie";

export type MtPieChartFit = "width" | "container";

export type MtPieChartData = {
  label: string;
  value: number;
  color?: MtChartColor;
};

export interface MtPieChartProps {
  data: MtPieChartData[];
  variant?: MtPieChartVariant;
  resolution?: number;
  thickness?: number;
  fit?: MtPieChartFit;
  label?: string;
  description?: string;
  totalLabel?: string;
  hideLegend?: boolean;
  static?: boolean;
  disableAnimation?: boolean;
  format?: MtChartFormat;
}

export interface MtPieChartSlice {
  index: number;
  label: string;
  value: number;
  share: number;
  formattedValue: string;
  formattedShare: string;
  color: string;
  hidden: boolean;
}

export interface MtPieChartSlots {
  center?: (props: { slice: MtPieChartSlice | null; total: number }) => unknown;
  legendItem?: (props: { slice: MtPieChartSlice }) => unknown;
  empty?: () => unknown;
}

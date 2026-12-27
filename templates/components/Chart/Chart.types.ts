import type { MtChartColor, MtChartFormat } from "~/composables";

export type MtChartType = "bar" | "line" | "area";

export type MtChartFit = "width" | "container";

export type MtChartAggregate = "sum" | "average" | "max";

export type MtChartSeries = {
  label: string;
  values: number[];
  color?: MtChartColor;
  baseColor?: MtChartColor;
};

export type MtChartData = {
  label: string;
  value: number;
};

export interface MtChartProps {
  series?: MtChartSeries[];
  data?: MtChartData[];
  labels?: string[];
  axisLabels?: string[];
  type?: MtChartType;
  grouped?: boolean;
  color?: MtChartColor;
  baseColor?: MtChartColor;
  rows?: number;
  fit?: MtChartFit;
  aggregate?: MtChartAggregate;
  label?: string;
  description?: string;
  hideAxis?: boolean;
  hideLegend?: boolean;
  static?: boolean;
  disableAnimation?: boolean;
  format?: MtChartFormat;
}

export interface MtChartTooltipRow {
  label: string;
  value: string;
  color: string;
}

export interface MtChartLegendItem {
  index: number;
  label: string;
  color: string;
  hidden: boolean;
}

export interface MtChartSlots {
  tooltip?: (props: { label: string; rows: MtChartTooltipRow[] }) => unknown;
  legendItem?: (props: { item: MtChartLegendItem }) => unknown;
  empty?: () => unknown;
}

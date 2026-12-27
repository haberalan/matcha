export type MtChartColor = string | { light: string; dark: string };

export const CHART_COLOR_COUNT = 5;

export const chartTokenColor = (index: number): string =>
  `var(--chart-${(index % CHART_COLOR_COUNT) + 1})`;

export const resolveChartColor = (
  color: MtChartColor | undefined,
  index: number,
): string => {
  if (!color) return chartTokenColor(index);
  if (typeof color === "string") return color;

  return `light-dark(${color.light}, ${color.dark})`;
};

export const mixChartColors = (
  from: string,
  to: string,
  weight: number,
): string => `color-mix(in oklab, ${from} ${Math.round(weight * 100)}%, ${to})`;

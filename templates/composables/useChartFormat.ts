import { computed } from "vue";
import { useLocale } from "./useLocale";

export type MtChartFormat = (value: number) => string;

export interface UseChartFormatReturn {
  formatValue: (value: number) => string;
  formatShare: (share: number) => string;
}

export function useChartFormat(
  format?: () => MtChartFormat | undefined,
): UseChartFormatReturn {
  const { locale } = useLocale();

  const compact = computed(
    () =>
      new Intl.NumberFormat(locale.value, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
  );

  const fraction = computed(
    () => new Intl.NumberFormat(locale.value, { maximumSignificantDigits: 2 }),
  );

  const percent = computed(
    () =>
      new Intl.NumberFormat(locale.value, {
        style: "percent",
        maximumFractionDigits: 0,
      }),
  );

  const formatValue = (value: number) => {
    const custom = format?.();

    if (custom) return custom(value);

    const formatter = Math.abs(value) < 1 ? fraction : compact;

    return formatter.value.format(value);
  };

  const formatShare = (share: number) => percent.value.format(share);

  return { formatValue, formatShare };
}

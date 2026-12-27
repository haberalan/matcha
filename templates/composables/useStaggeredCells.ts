import {
  computed,
  shallowRef,
  toValue,
  triggerRef,
  type ComputedRef,
  type MaybeRefOrGetter,
  type ShallowRef,
} from "vue";
import { useShouldReduceMotion } from "./useConfig";

export interface MtStaggeredCell {
  delay: number;
}

export interface UseStaggeredCellsOptions<T extends MtStaggeredCell> {
  shape: () => string;
  create: () => T[];
  disabled?: MaybeRefOrGetter<boolean | undefined>;
}

export interface UseStaggeredCellsReturn<T extends MtStaggeredCell> {
  cells: Readonly<ShallowRef<T[]>>;
  animated: ComputedRef<boolean>;
  update: (apply: (cells: T[]) => void) => void;
}

export const staggerStep = (
  count: number,
  preferred: number,
  budget: number,
): number => Math.min(preferred, budget / Math.max(1, count));

export function useStaggeredCells<T extends MtStaggeredCell>(
  options: UseStaggeredCellsOptions<T>,
): UseStaggeredCellsReturn<T> {
  const shouldReduceMotion = useShouldReduceMotion();

  const animated = computed(
    () => !toValue(options.disabled) && !shouldReduceMotion.value,
  );

  const cells = shallowRef<T[]>([]);

  let currentShape = "";

  const update = (apply: (cells: T[]) => void) => {
    const shape = options.shape();

    if (shape !== currentShape) {
      currentShape = shape;
      cells.value = options.create();
    }

    apply(cells.value);
    triggerRef(cells);
  };

  return { cells, animated, update };
}

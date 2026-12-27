<template>
  <figure
    v-bind="attrs"
    :class="pieChartStyles({ fit: props.fit }, rootClass)"
    :style="rootStyle"
    :aria-label="t.label"
    :aria-describedby="descriptionId"
    :data-variant="props.variant"
  >
    <p :id="descriptionId" class="sr-only">{{ descriptionText }}</p>

    <div ref="areaRef" :class="pieChartAreaStyles({ fit: props.fit })">
      <div
        ref="ringRef"
        :class="pieChartRingStyles({ interactive })"
        :style="ringStyle"
        @pointermove="handlePointerMove"
        @pointerdown="handlePointerDown"
        @pointerleave="handlePointerLeave"
        @pointercancel="clearHover"
      >
        <CellLayer
          v-if="ready"
          :layer="cellSource"
          :size="size"
          :pitch="pitch"
          :cell-size="cellSize"
          :active-index="activeIndex"
          :animated="animated"
        />

        <div
          v-if="ready && (showCenter || !hasData)"
          :class="pieChartCenterStyles()"
          aria-hidden="true"
        >
          <slot
            v-if="hasData"
            name="center"
            :slice="activeSlice"
            :total="visibleTotal"
          >
            <span class="text-xs text-muted-foreground">
              {{ centerCaption }}
            </span>
            <span
              class="font-600 text-foreground tabular-nums"
              :style="{ fontSize: `${centerFontSize}px`, lineHeight: 1.15 }"
            >
              {{ centerValue }}
            </span>
            <span
              class="text-xs text-muted-foreground tabular-nums"
              :class="activeSlice ? '' : 'invisible'"
            >
              {{ activeSlice?.formattedShare ?? "–" }}
            </span>
          </slot>
          <slot v-else name="empty">
            <span class="text-xs text-muted-foreground">{{ t.noData }}</span>
          </slot>
        </div>

        <div
          v-if="interactive && ready"
          ref="slicesRef"
          role="group"
          :aria-label="t.slices"
          @keydown="handleSlicesKeydown"
          @focusout="handleSlicesFocusOut"
        >
          <span
            v-for="slice in visibleSlices"
            :key="slice.index"
            data-roving-item
            role="img"
            tabindex="-1"
            :aria-label="sliceLabel(slice)"
            class="sr-only"
            @focus="handleSliceFocus(slice.index)"
          />
        </div>
      </div>
    </div>

    <ul
      v-if="showLegend"
      :aria-label="t.legend"
      :class="pieChartLegendStyles()"
    >
      <li v-for="slice in slices" :key="slice.index">
        <button
          type="button"
          :class="pieChartLegendItemStyles({ dimmed: isDimmed(slice.index) })"
          :aria-pressed="!slice.hidden"
          :data-state="slice.hidden ? 'off' : 'on'"
          @click="toggleSlice(slice.label)"
          @pointerenter="handleLegendEnter(slice)"
          @pointerleave="clearHover"
          @focus="handleLegendEnter(slice)"
          @blur="clearHover"
        >
          <slot name="legendItem" :slice="slice">
            <span
              :class="pieChartSwatchStyles({ hidden: slice.hidden })"
              :style="{
                borderColor: slice.color,
                backgroundColor: slice.hidden ? undefined : slice.color,
              }"
            />
            <span>{{ slice.label }}</span>
            <template v-if="!slice.hidden">{{ " " }}</template>
            <span
              v-if="!slice.hidden"
              class="font-500 text-foreground tabular-nums"
            >
              {{ slice.formattedShare }}
            </span>
          </slot>
        </button>
      </li>
    </ul>

    <table v-if="tableSlices.length" class="sr-only">
      <caption>
        {{
          t.label
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ t.labelHeader }}</th>
          <th scope="col">{{ t.valueHeader }}</th>
          <th scope="col">{{ t.shareHeader }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="slice in tableSlices" :key="slice.index">
          <th scope="row">{{ slice.label }}</th>
          <td>{{ slice.formattedValue }}</td>
          <td>{{ slice.formattedShare }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>

<script setup lang="ts">
  import {
    computed,
    defineComponent,
    h,
    onMounted,
    onUnmounted,
    ref,
    useId,
    watch,
    type CSSProperties,
    type PropType,
    type ShallowRef,
  } from "vue";
  import {
    formatMessage,
    resolveChartColor,
    useChartFormat,
    useElementSize,
    useForwardedAttrs,
    useMessages,
    useRovingFocus,
    useStaggeredCells,
  } from "~/composables";
  import type {
    MtPieChartProps,
    MtPieChartSlice,
    MtPieChartSlots,
  } from "./PieChart.types";
  import { PIE_CHART_MESSAGES } from "./PieChart.messages";
  import {
    pieChartAreaStyles,
    pieChartCenterStyles,
    pieChartLegendItemStyles,
    pieChartLegendStyles,
    pieChartRingStyles,
    pieChartStyles,
    pieChartSwatchStyles,
  } from "./PieChart.styles";

  type RingCell = {
    key: string;
    seed: number;
    band: number;
    turn: number;
    radius: number;
  };

  type Band = { offset: number; count: number };

  type Cell = RingCell & {
    slice: number | null;
    filled: boolean;
    fill?: string;
    delay: number;
  };

  type Slice = MtPieChartSlice & { end: number };

  const GAP = 3;
  const MIN_RESOLUTION = 7;
  const MAX_THICKNESS_RATIO = 0.35;
  const HIT_TOLERANCE = 0.5;
  const TINY_SHARE = 0.005;

  const HIDDEN_SCALE = 0.3;

  const DISSOLVE_BUDGET = 0.6;
  const FADE_DURATION = 0.18;
  const POP_DURATION = 0.28;
  const POP_EASING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

  const CENTER_MIN_SIZE = 56;
  const CENTER_FONT_RATIO = 0.22;
  const CENTER_FONT_MIN = 14;
  const CENTER_FONT_MAX = 40;

  const props = withDefaults(defineProps<MtPieChartProps>(), {
    variant: "donut",
    resolution: 27,
    thickness: 5,
    fit: "width",
  });

  defineOptions({
    inheritAttrs: false,
  });

  defineSlots<MtPieChartSlots>();

  const hidden = defineModel<string[]>("hidden", { default: () => [] });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("pieChart", PIE_CHART_MESSAGES, () => ({
    label: props.label,
    totalLabel: props.totalLabel,
  }));

  const { formatValue, formatShare } = useChartFormat(() => props.format);

  const descriptionId = `matcha-pie-chart-description-${useId()}`;

  const areaRef = ref<HTMLElement | null>(null);
  const ringRef = ref<HTMLElement | null>(null);
  const slicesRef = ref<HTMLElement | null>(null);

  const { width: areaWidth, height: areaHeight } = useElementSize(areaRef);

  const roving = useRovingFocus(slicesRef, {
    orientation: "both",
    loop: false,
  });

  const interactive = computed(() => !props.static);

  const hoveredSlice = ref<number | null>(null);
  const focusedSlice = ref<number | null>(null);

  const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(max, value));

  const noise = (seed: number) => {
    const x = Math.sin(seed * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

  const size = computed(() =>
    Math.floor(Math.min(areaWidth.value, areaHeight.value)),
  );

  const ringStyle = computed<CSSProperties>(() => {
    const length = size.value > 0 ? `${size.value}px` : "100%";
    return { width: length, height: length };
  });

  const formatSliceShare = (share: number) => {
    if (share > 0 && share < TINY_SHARE) {
      return formatMessage(t.value.lessThanShare, {
        share: formatShare(0.01),
      });
    }

    return formatShare(share);
  };

  const isHidden = (label: string) => hidden.value.includes(label);

  const visibleTotal = computed(() =>
    props.data.reduce(
      (sum, entry) =>
        isHidden(entry.label) ? sum : sum + Math.max(0, entry.value),
      0,
    ),
  );

  const slices = computed<Slice[]>(() => {
    let end = 0;

    return props.data.map((entry, index) => {
      const sliceHidden = isHidden(entry.label);
      const value = Math.max(0, entry.value);
      const share =
        !sliceHidden && visibleTotal.value ? value / visibleTotal.value : 0;

      end += share;

      return {
        index,
        label: entry.label,
        value,
        share,
        end,
        formattedValue: formatValue(value),
        formattedShare: sliceHidden ? "" : formatSliceShare(share),
        color: resolveChartColor(entry.color, index),
        hidden: sliceHidden,
      };
    });
  });

  const visibleSlices = computed(() =>
    slices.value.filter((slice) => slice.share > 0),
  );

  const tableSlices = computed(() =>
    slices.value.filter((slice) => !slice.hidden),
  );

  const hasData = computed(() => visibleSlices.value.length > 0);

  const sliceAtTurn = (turn: number) =>
    visibleSlices.value.find((slice) => turn < slice.end) ??
    visibleSlices.value[visibleSlices.value.length - 1]!;

  const resolution = computed(() =>
    Math.max(MIN_RESOLUTION, Math.floor(props.resolution)),
  );

  const outerRadius = computed(() => resolution.value / 2);

  const thickness = computed(() => {
    if (props.variant === "pie") return Math.ceil(outerRadius.value - 0.5);

    return clamp(
      Math.round(props.thickness),
      1,
      Math.floor(resolution.value * MAX_THICKNESS_RATIO),
    );
  });

  const innerRadius = computed(() => outerRadius.value - thickness.value);

  const turnOf = (dx: number, dy: number) =>
    (Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1;

  const ring = computed(() => {
    const ringCells: RingCell[] = [];
    const bands: Band[] = [];

    for (let band = 0; band < thickness.value; band++) {
      const radius = outerRadius.value - 0.5 - band;
      const count = Math.floor(2 * Math.PI * radius);

      bands.push({ offset: ringCells.length, count });

      for (let step = 0; step < count; step++) {
        ringCells.push({
          key: `${band}-${step}`,
          seed: ringCells.length + 1,
          band,
          turn: (step + 0.5) / count,
          radius,
        });
      }
    }

    return { cells: ringCells, bands };
  });

  const searchOrder = (count: number) => {
    const offsets = [0];

    for (let distance = 1; distance <= count / 2; distance++) {
      offsets.push(distance, -distance);
    }

    return offsets;
  };

  const assignSlices = (): (number | null)[] => {
    const { cells: ringCells, bands } = ring.value;

    if (!hasData.value) return ringCells.map(() => null);

    const assignment = ringCells.map((cell) => sliceAtTurn(cell.turn).index);
    const counts = new Map<number, number>();

    assignment.forEach((index) => {
      counts.set(index, (counts.get(index) ?? 0) + 1);
    });

    const claimed = new Set<number>();
    const missing = visibleSlices.value.filter(
      (slice) => !counts.has(slice.index),
    );

    missing.forEach((slice) => {
      const middle = slice.end - slice.share / 2;

      bands.forEach(({ offset, count }) => {
        const center = Math.round(middle * count - 0.5);

        const position = searchOrder(count)
          .map((distance) => offset + ((center + distance + count) % count))
          .find(
            (candidate) =>
              !claimed.has(candidate) &&
              (counts.get(assignment[candidate]!) ?? 0) > 1,
          );

        if (position === undefined) return;

        const owner = assignment[position]!;

        counts.set(owner, counts.get(owner)! - 1);
        counts.set(slice.index, (counts.get(slice.index) ?? 0) + 1);
        assignment[position] = slice.index;
        claimed.add(position);
      });
    });

    return assignment;
  };

  const pitch = computed(() => size.value / resolution.value);
  const cellSize = computed(() => Math.max(1, pitch.value - GAP));

  const ready = computed(() => size.value > 0);

  const holeSize = computed(() => 2 * innerRadius.value * pitch.value);

  const showCenter = computed(() => holeSize.value >= CENTER_MIN_SIZE);

  const centerFontSize = computed(() =>
    clamp(
      Math.round(holeSize.value * CENTER_FONT_RATIO),
      CENTER_FONT_MIN,
      CENTER_FONT_MAX,
    ),
  );

  const activeIndex = computed(() => {
    if (!interactive.value) return null;

    const index = hoveredSlice.value ?? focusedSlice.value;
    return index !== null && slices.value[index]?.share ? index : null;
  });

  const activeSlice = computed(() =>
    activeIndex.value === null ? null : slices.value[activeIndex.value]!,
  );

  const isDimmed = (index: number | null) =>
    activeIndex.value !== null && index !== activeIndex.value;

  const { cells, animated, update } = useStaggeredCells<Cell>({
    shape: () => `${resolution.value}/${thickness.value}`,
    create: () =>
      ring.value.cells.map((cell) => ({
        ...cell,
        slice: null,
        filled: false,
        delay: 0,
      })),
    disabled: () => props.disableAnimation,
  });

  const syncCells = () => {
    if (!ready.value) return;

    const assignment = assignSlices();

    update((list) => {
      list.forEach((cell, position) => {
        const index = assignment[position] ?? null;
        const filled = index !== null;
        const fill = index === null ? cell.fill : slices.value[index]!.color;

        const unchanged =
          filled === cell.filled && index === cell.slice && fill === cell.fill;

        if (unchanged) return;

        cell.delay = noise(cell.seed) * DISSOLVE_BUDGET;
        cell.filled = filled;
        cell.slice = index;
        cell.fill = fill;
      });
    });
  };

  watch([slices, ring, ready], syncCells, { immediate: true, flush: "post" });

  const cellSource = { cells };

  const CellLayer = defineComponent({
    name: "MtPieChartCells",
    props: {
      layer: {
        type: Object as PropType<{ cells: Readonly<ShallowRef<Cell[]>> }>,
        required: true,
      },
      size: { type: Number, required: true },
      pitch: { type: Number, required: true },
      cellSize: { type: Number, required: true },
      activeIndex: { type: Number as PropType<number | null>, default: null },
      animated: { type: Boolean, default: false },
    },
    setup(layerProps) {
      const transforms = computed(() => {
        const center = layerProps.size / 2;

        return layerProps.layer.cells.value.map(({ turn, radius }) => {
          const angle = turn * 2 * Math.PI;
          const x = center + Math.sin(angle) * radius * layerProps.pitch;
          const y = center - Math.cos(angle) * radius * layerProps.pitch;

          return `translate(${x} ${y}) rotate(${turn * 360})`;
        });
      });

      const cellStyle = (cell: Cell): CSSProperties => ({
        fill: cell.fill,
        opacity: cell.filled ? 1 : 0,
        scale: cell.filled ? 1 : HIDDEN_SCALE,
        animationDelay: layerProps.animated ? `${cell.delay}s` : undefined,
        transition: layerProps.animated
          ? [
              `opacity ${FADE_DURATION}s ease-out ${cell.delay}s`,
              `scale ${POP_DURATION}s ${POP_EASING} ${cell.delay}s`,
              `fill 0s linear ${cell.delay}s`,
              `transform ${POP_DURATION}s ${POP_EASING}`,
            ].join(", ")
          : "none",
      });

      const cellStyles = computed(() =>
        layerProps.layer.cells.value.map(cellStyle),
      );

      const cellClass = (cell: Cell) => {
        const dimmed =
          layerProps.activeIndex !== null &&
          cell.slice !== layerProps.activeIndex;

        return [
          "matcha-pie-chart-cell",
          layerProps.animated && "matcha-pie-chart-cell-in",
          dimmed && "matcha-pie-chart-cell-dimmed",
        ];
      };

      return () => {
        const { size: length, cellSize: side } = layerProps;
        const half = -side / 2;
        const list = layerProps.layer.cells.value;
        const geometry = transforms.value;
        const styles = cellStyles.value;

        return h(
          "svg",
          {
            width: length,
            height: length,
            viewBox: `0 0 ${length} ${length}`,
            "aria-hidden": "true",
            class: "pointer-events-none block select-none",
          },
          list.map((cell, index) =>
            h("g", { key: cell.key, transform: geometry[index] }, [
              h("rect", {
                x: half,
                y: half,
                width: side,
                height: side,
                class: "fill-muted",
              }),
              h("rect", {
                x: half,
                y: half,
                width: side,
                height: side,
                class: cellClass(cell),
                style: styles[index],
              }),
            ]),
          ),
        );
      };
    },
  });

  const centerCaption = computed(
    () => activeSlice.value?.label ?? t.value.totalLabel,
  );

  const centerValue = computed(() =>
    formatValue(activeSlice.value?.value ?? visibleTotal.value),
  );

  const sliceLabel = (slice: Slice) =>
    formatMessage(t.value.slice, {
      label: slice.label,
      value: slice.formattedValue,
      share: slice.formattedShare,
    });

  const descriptionText = computed(() => {
    if (props.description) return props.description;
    if (!hasData.value) return t.value.noData;

    return formatMessage(t.value.summary, {
      count: visibleSlices.value.length,
      total: formatValue(visibleTotal.value),
    });
  });

  const showLegend = computed(() => !props.hideLegend && slices.value.length);

  const sliceAt = (clientX: number, clientY: number) => {
    const rect = ringRef.value!.getBoundingClientRect();
    const scale = rect.width / size.value || 1;
    const dx = (clientX - rect.left - rect.width / 2) / scale;
    const dy = (clientY - rect.top - rect.height / 2) / scale;
    const distance = Math.hypot(dx, dy) / pitch.value;

    const inside =
      distance >= innerRadius.value - HIT_TOLERANCE &&
      distance <= outerRadius.value + HIT_TOLERANCE;

    if (!inside) return null;

    const band = clamp(
      Math.floor(outerRadius.value - distance),
      0,
      thickness.value - 1,
    );
    const { offset, count } = ring.value.bands[band]!;

    if (!count) return null;

    const step = Math.min(count - 1, Math.floor(turnOf(dx, dy) * count));
    return cells.value[offset + step]?.slice ?? null;
  };

  const clearHover = () => {
    hoveredSlice.value = null;
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!interactive.value || !ready.value) return;
    hoveredSlice.value = sliceAt(event.clientX, event.clientY);
  };

  const handlePointerDown = (event: PointerEvent) => {
    focusedSlice.value = null;
    handlePointerMove(event);
  };

  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "touch") clearHover();
  };

  const handleLegendEnter = (slice: Slice) => {
    if (!interactive.value) return;

    focusedSlice.value = null;
    hoveredSlice.value = slice.share > 0 ? slice.index : null;
  };

  const handleOutsidePointerDown = (event: PointerEvent) => {
    if (!areaRef.value?.parentElement?.contains(event.target as Node))
      clearHover();
  };

  const handleSliceFocus = (index: number) => {
    focusedSlice.value = index;
  };

  const handleSlicesFocusOut = (event: FocusEvent) => {
    if (!slicesRef.value?.contains(event.relatedTarget as Node | null))
      focusedSlice.value = null;
  };

  const handleSlicesKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      clearHover();
      focusedSlice.value = null;
      return;
    }

    roving.onKeydown(event);

    if (!event.defaultPrevented) return;

    const position = roving
      .getItems()
      .indexOf(document.activeElement as HTMLElement);

    clearHover();
    focusedSlice.value = visibleSlices.value[position]?.index ?? null;
  };

  const toggleSlice = (label: string) => {
    hidden.value = isHidden(label)
      ? hidden.value.filter((entry) => entry !== label)
      : [...hidden.value, label];
  };

  watch(
    () => props.data,
    (entries) => {
      if (import.meta.dev && entries.some((entry) => entry.value < 0))
        console.warn("[MtPieChart] Negative values are drawn as 0.");
    },
    { immediate: true },
  );

  onMounted(() => {
    document.addEventListener("pointerdown", handleOutsidePointerDown);
  });

  onUnmounted(() => {
    document.removeEventListener("pointerdown", handleOutsidePointerDown);
  });
</script>

<style>
  .matcha-pie-chart-cell {
    transform: scale(1);
  }

  .matcha-pie-chart-cell-dimmed {
    transform: scale(0.55);
  }

  .matcha-pie-chart-cell-in {
    animation: matcha-pie-chart-cell-in 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)
      backwards;
  }

  @keyframes matcha-pie-chart-cell-in {
    from {
      opacity: 0;
      scale: 0.3;
    }
  }
</style>

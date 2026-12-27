<template>
  <figure
    v-bind="attrs"
    :class="chartStyles({ fit: props.fit }, rootClass)"
    :style="rootStyle"
    :aria-label="t.label"
    :aria-describedby="descriptionId"
    :data-type="props.type"
  >
    <p :id="descriptionId" class="sr-only">{{ descriptionText }}</p>

    <div
      ref="plotRef"
      :class="chartPlotStyles({ fit: props.fit, interactive })"
      :style="plotStyle"
      @pointermove="handlePointerMove"
      @pointerdown="handlePointerDown"
      @pointerleave="handlePointerLeave"
      @pointercancel="clearHover"
    >
      <div v-if="isEmpty" :class="chartEmptyStyles()">
        <slot name="empty">{{ t.noData }}</slot>
      </div>

      <svg
        v-if="ready"
        :width="chartWidth"
        :height="chartHeight"
        :viewBox="`0 0 ${chartWidth} ${chartHeight}`"
        aria-hidden="true"
        direction="ltr"
        class="absolute top-0 left-0 block overflow-visible select-none"
      >
        <defs>
          <pattern
            :id="patternId"
            patternUnits="userSpaceOnUse"
            :x="gridX"
            :y="gridY"
            :width="pitch"
            :height="pitch"
          >
            <rect
              :width="cellSize"
              :height="cellSize"
              class="fill-muted"
              shape-rendering="crispEdges"
            />
          </pattern>
        </defs>

        <rect
          :x="gridX"
          :y="gridY"
          :width="gridWidth"
          :height="gridHeight"
          :fill="`url(#${patternId})`"
        />

        <g v-if="!props.hideAxis" class="pointer-events-none">
          <template v-for="tick in yTicks" :key="tick.value">
            <text
              :x="yLabelX"
              :y="tick.y"
              text-anchor="end"
              dominant-baseline="middle"
              class="fill-muted-foreground text-[11px] font-500 tabular-nums"
            >
              {{ tick.label }}
            </text>
            <rect
              :x="yDotX - 1"
              :y="tick.y - 1"
              width="2"
              height="2"
              class="fill-muted-foreground/50"
              shape-rendering="crispEdges"
            />
          </template>
        </g>

        <g v-if="interactive" class="pointer-events-none" :style="followStyle">
          <rect
            :x="-(groupSpan + GAP) / 2"
            :y="gridY"
            :width="groupSpan + GAP"
            :height="gridHeight"
            class="fill-foreground/5"
          />
        </g>

        <CellLayer
          :layer="cellSource"
          :grid-x="gridX"
          :grid-bottom="gridBottom"
          :pitch="pitch"
          :cell-size="cellSize"
          :highlighted="highlighted"
          :animated="animated"
        />

        <g v-if="interactive" class="pointer-events-none" :style="followStyle">
          <line
            x1="0"
            x2="0"
            :y1="gridY"
            :y2="gridBottom"
            stroke-width="1"
            stroke-dasharray="2 4"
            class="stroke-muted-foreground"
          />
          <g :style="markerStyle">
            <circle
              r="4.5"
              stroke-width="2"
              class="fill-foreground stroke-surface"
            />
          </g>
        </g>

        <g v-if="!props.hideAxis" class="pointer-events-none">
          <text
            v-for="tick in xTicks"
            :key="tick.start"
            :x="tick.x"
            :y="xLabelY"
            text-anchor="middle"
            dominant-baseline="middle"
            class="text-[11px] font-500 tracking-[0.08em] transition-[fill] duration-150 motion-reduce:transition-none"
            :class="tick.active ? 'fill-foreground' : 'fill-muted-foreground'"
          >
            {{ tick.label }}
          </text>
          <rect
            v-for="x in xSeparators"
            :key="x"
            :x="x - 1"
            :y="xLabelY - 1"
            width="2"
            height="2"
            class="fill-muted-foreground/50"
            shape-rendering="crispEdges"
          />
        </g>
      </svg>

      <div
        v-if="interactive && ready"
        ref="pointsRef"
        role="group"
        :aria-label="t.points"
        class="pointer-events-none absolute inset-0"
        @keydown="handlePointsKeydown"
        @focusout="handlePointsFocusOut"
      >
        <div
          v-for="point in points"
          :key="point.index"
          v-memo="[point]"
          data-roving-item
          role="img"
          tabindex="-1"
          :aria-label="point.label"
          :class="chartPointStyles()"
          :style="point.style"
          @focus="handlePointFocus(point.index)"
        />
      </div>

      <div
        v-if="interactive"
        ref="tooltipRef"
        class="pointer-events-none absolute top-0 left-0 z-10 origin-top-left"
        :style="tooltipStyle"
        aria-hidden="true"
      >
        <slot name="tooltip" :label="tooltipTitle" :rows="tooltipRows">
          <div :class="chartTooltipStyles()">
            <div :class="chartTooltipTitleStyles()">
              {{ tooltipTitle }}
            </div>

            <div class="flex flex-col gap-1 px-2 py-2">
              <div
                v-for="row in tooltipRows"
                :key="row.label"
                class="flex items-center gap-2"
              >
                <span
                  class="size-1.5 shrink-0 rounded-full"
                  :style="{ backgroundColor: row.color }"
                />
                <span class="text-sm text-muted-foreground">
                  {{ row.label }}
                </span>
                <span
                  class="ms-auto text-sm font-600 text-foreground tabular-nums"
                >
                  {{ row.value }}
                </span>
              </div>
            </div>
          </div>
        </slot>
      </div>
    </div>

    <ul v-if="showLegend" :aria-label="t.legend" :class="chartLegendStyles()">
      <li v-for="item in legendItems" :key="item.index">
        <button
          type="button"
          :class="chartLegendItemStyles()"
          :aria-pressed="!item.hidden"
          :data-state="item.hidden ? 'off' : 'on'"
          @click="toggleSeries(item.label)"
          @pointerenter="highlightSeries(item.index)"
          @pointerleave="highlightSeries(null)"
          @focus="highlightSeries(item.index)"
          @blur="highlightSeries(null)"
        >
          <slot name="legendItem" :item="item">
            <span
              :class="chartSwatchStyles({ hidden: item.hidden })"
              :style="{
                borderColor: item.color,
                backgroundColor: item.hidden ? undefined : item.color,
              }"
            />
            {{ item.label }}
          </slot>
        </button>
      </li>
    </ul>

    <table v-if="!isEmpty" class="sr-only">
      <caption>
        {{
          t.label
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ t.category }}</th>
          <th v-for="entry in visibleSeries" :key="entry.index" scope="col">
            {{ entry.label }}
          </th>
        </tr>
      </thead>
      <tbody v-memo="[tableRows]">
        <tr v-for="(row, index) in tableRows" :key="index">
          <th scope="row">{{ row.label }}</th>
          <td v-for="(value, position) in row.values" :key="position">
            {{ value }}
          </td>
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
    chartTokenColor,
    formatMessage,
    mixChartColors,
    resolveChartColor,
    staggerStep,
    useChartFormat,
    useElementSize,
    useForwardedAttrs,
    useMessages,
    useRovingFocus,
    useStaggeredCells,
  } from "~/composables";
  import type {
    MtChartLegendItem,
    MtChartProps,
    MtChartSeries,
    MtChartSlots,
    MtChartTooltipRow,
  } from "./Chart.types";
  import { CHART_MESSAGES } from "./Chart.messages";
  import {
    chartEmptyStyles,
    chartLegendItemStyles,
    chartLegendStyles,
    chartPlotStyles,
    chartPointStyles,
    chartStyles,
    chartSwatchStyles,
    chartTooltipStyles,
    chartTooltipTitleStyles,
  } from "./Chart.styles";

  type Point = { x: number; y: number };

  type Paint = { fill: string; series: number };

  type Cell = {
    key: string;
    col: number;
    row: number;
    filled: boolean;
    fill?: string;
    series: number | null;
    delay: number;
  };

  type VisibleSeries = MtChartSeries & { index: number };

  type Scale = { steps: number; step: number; max: number };

  type LabelRun = { label: string; start: number; end: number };

  type ColumnLayout = { paints: (Paint | null)[][]; tops: number[] };

  const GAP = 2;
  const MIN_CELL = 4;
  const FADE_ROWS = 2;
  const TOP_HEADROOM = 0.08;
  const TICK_PRECISION = 12;

  const COLUMN_STEP = 0.05;
  const COLUMN_BUDGET = 0.6;
  const ROW_STEP = 0.04;
  const ROW_BUDGET = 0.3;
  const REVEAL_DURATION = 0.18;

  const MOVE_TRANSITION = "transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)";
  const FADE_TRANSITION = "opacity 0.12s ease-out";
  const SCALE_TRANSITION = "scale 0.12s ease-out";

  const CHAR_WIDTH = 6.6;
  const X_AXIS_HEIGHT = 26;
  const X_LABEL_OFFSET = 16;
  const X_LABEL_PADDING = 24;
  const Y_LABEL_GAP = 16;
  const Y_DOT_GAP = 8;
  const Y_TICK_MIN_SPACING = 26;

  const TOOLTIP_OFFSET = 14;
  const TOOLTIP_MARGIN = 4;
  const TOOLTIP_FALLBACK = { width: 168, height: 92 };

  const SSR_MAX_COLUMNS = 120;
  const PAGE_STEPS = 10;

  const props = withDefaults(defineProps<MtChartProps>(), {
    type: "bar",
    rows: 8,
    fit: "width",
    aggregate: "average",
  });

  defineOptions({
    inheritAttrs: false,
  });

  defineSlots<MtChartSlots>();

  const hidden = defineModel<string[]>("hidden", { default: () => [] });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("chart", CHART_MESSAGES, () => ({
    label: props.label,
  }));

  const { formatValue } = useChartFormat(() => props.format);

  const id = useId();
  const patternId = `matcha-chart-grid-${id}`;
  const descriptionId = `matcha-chart-description-${id}`;

  const plotRef = ref<HTMLElement | null>(null);
  const pointsRef = ref<HTMLElement | null>(null);
  const tooltipRef = ref<HTMLElement | null>(null);

  const { width: chartWidth, height: plotBoxHeight } = useElementSize(plotRef);
  const { width: tooltipWidth, height: tooltipHeight } =
    useElementSize(tooltipRef);

  const roving = useRovingFocus(pointsRef, {
    orientation: "both",
    loop: false,
  });

  const interactive = computed(
    () => !props.static && visibleSeries.value.length > 0,
  );

  const hoveredGroup = ref<number | null>(null);
  const focusedGroup = ref<number | null>(null);
  const highlighted = ref<number | null>(null);

  const crosshairAt = ref<Point>({ x: 0, y: 0 });
  const tooltipAt = ref<Point>({ x: 0, y: 0 });
  const instant = ref(true);

  const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(max, value));

  const valueOf = (values: number[], index: number) =>
    Math.max(0, values[index] ?? 0);

  const allSeries = computed<MtChartSeries[]>(() => {
    if (props.series?.length) {
      return props.series.map((entry) => ({
        ...entry,
        values: [...entry.values],
      }));
    }

    if (props.data?.length) {
      return [
        {
          label: t.value.defaultSeries,
          values: props.data.map((entry) => entry.value),
        },
      ];
    }

    return [];
  });

  const visibleSeries = computed<VisibleSeries[]>(() =>
    allSeries.value
      .map((entry, index) => ({ ...entry, index }))
      .filter((entry) => !hidden.value.includes(entry.label)),
  );

  const labels = computed<string[]>(() => {
    if (props.labels?.length) return props.labels;
    if (props.data?.length) return props.data.map((entry) => entry.label);
    return [];
  });

  const rawCount = computed(() =>
    Math.max(0, ...allSeries.value.map((entry) => entry.values.length)),
  );

  const isEmpty = computed(() => rawCount.value === 0);

  const rows = computed(() => Math.max(1, Math.floor(props.rows)));

  const stacked = computed(
    () => props.type === "area" || (props.type === "bar" && !props.grouped),
  );

  const grouped = computed(
    () =>
      props.type === "bar" && props.grouped && visibleSeries.value.length > 1,
  );

  const fadeBars = computed(
    () => props.type === "bar" && allSeries.value.length === 1,
  );

  const columnsPerGroup = computed(() =>
    grouped.value ? visibleSeries.value.length : 1,
  );

  const groupStride = computed(() =>
    grouped.value ? columnsPerGroup.value + 1 : 1,
  );

  const spacerColumns = computed(
    () => groupStride.value - columnsPerGroup.value,
  );

  const rawLabel = (index: number) => labels.value[index] ?? `#${index + 1}`;

  const tableRows = computed(() =>
    Array.from({ length: rawCount.value }, (_, index) => ({
      label: rawLabel(index),
      values: visibleSeries.value.map((entry) =>
        formatValue(entry.values[index] ?? 0),
      ),
    })),
  );

  const peakOf = (valuesBySeries: number[][], count: number) => {
    let peak = 0;

    for (let column = 0; column < count; column++) {
      let height = 0;

      for (const values of valuesBySeries) {
        const value = valueOf(values, column);

        height = stacked.value ? height + value : Math.max(height, value);
      }

      peak = Math.max(peak, height);
    }

    return peak;
  };

  const niceStep = (raw: number) => {
    if (raw <= 0) return 1;

    const magnitude = 10 ** Math.floor(Math.log10(raw));
    const fraction = raw / magnitude;

    if (fraction <= 1) return magnitude;
    if (fraction <= 2) return 2 * magnitude;
    if (fraction <= 5) return 5 * magnitude;
    return 10 * magnitude;
  };

  const scaleFor = (peak: number): Scale => {
    const target = peak * (1 + TOP_HEADROOM) || 1;
    let best: Scale = { steps: 0, step: 0, max: Infinity };

    for (const steps of [3, 4, 5, 6]) {
      const step = niceStep(target / steps);
      const max = step * steps;

      if (max < best.max || (max === best.max && steps > best.steps)) {
        best = { steps, step, max };
      }
    }

    return best;
  };

  const tickValuesOf = (scale: Scale) =>
    Array.from({ length: scale.steps + 1 }, (_, index) =>
      Number((index * scale.step).toPrecision(TICK_PRECISION)),
    );

  const axisWidthOf = (scale: Scale) => {
    if (props.hideAxis) return 0;

    const longest = Math.max(
      ...tickValuesOf(scale).map((value) => formatValue(value).length),
    );

    return Math.ceil(longest * CHAR_WIDTH) + Y_LABEL_GAP;
  };

  const rawPeak = computed(() =>
    peakOf(
      visibleSeries.value.map((entry) => entry.values),
      rawCount.value,
    ),
  );

  const maxGroups = computed(() => {
    const space = Math.max(
      0,
      chartWidth.value - axisWidthOf(scaleFor(rawPeak.value)),
    );
    const maxColumns = Math.floor((space + GAP) / (MIN_CELL + GAP));

    return Math.max(
      1,
      Math.floor((maxColumns + spacerColumns.value) / groupStride.value),
    );
  });

  const bucketSize = computed(() =>
    rawCount.value > maxGroups.value
      ? Math.ceil(rawCount.value / maxGroups.value)
      : 1,
  );

  const groupCount = computed(() =>
    Math.ceil(rawCount.value / bucketSize.value),
  );

  const bucketRange = (group: number) => ({
    start: group * bucketSize.value,
    end: Math.min(rawCount.value, (group + 1) * bucketSize.value),
  });

  const aggregateValues = (values: number[], start: number, end: number) => {
    let total = 0;
    let max = 0;

    for (let index = start; index < end; index++) {
      const value = valueOf(values, index);
      total += value;
      max = Math.max(max, value);
    }

    if (props.aggregate === "sum") return total;
    if (props.aggregate === "max") return max;
    return total / Math.max(1, end - start);
  };

  const groupValues = computed(() =>
    visibleSeries.value.map((entry) =>
      Array.from({ length: groupCount.value }, (_, group) => {
        const { start, end } = bucketRange(group);
        return aggregateValues(entry.values, start, end);
      }),
    ),
  );

  const yScale = computed(() =>
    scaleFor(peakOf(groupValues.value, groupCount.value)),
  );

  const gridColumns = computed(
    () => groupCount.value * groupStride.value - spacerColumns.value,
  );

  const yAxisWidth = computed(() => axisWidthOf(yScale.value));
  const xAxisHeight = computed(() => (props.hideAxis ? 0 : X_AXIS_HEIGHT));

  const fitCells = (space: number, count: number) =>
    Math.floor((space - (count - 1) * GAP) / count);

  const plotWidth = computed(() =>
    Math.max(0, chartWidth.value - yAxisWidth.value),
  );

  const naturalHeight = computed(() => {
    if (!gridColumns.value) return 0;

    const size = Math.max(1, fitCells(plotWidth.value, gridColumns.value));
    return rows.value * size + (rows.value - 1) * GAP + xAxisHeight.value;
  });

  const chartHeight = computed(() =>
    props.fit === "container" ? plotBoxHeight.value : naturalHeight.value,
  );

  const plotHeight = computed(() =>
    Math.max(0, chartHeight.value - xAxisHeight.value),
  );

  const ready = computed(
    () => chartWidth.value > 0 && chartHeight.value > 0 && !isEmpty.value,
  );

  const cellSize = computed(() => {
    if (!gridColumns.value) return 0;

    return Math.max(
      1,
      Math.min(
        fitCells(plotWidth.value, gridColumns.value),
        fitCells(plotHeight.value, rows.value),
      ),
    );
  });

  const pitch = computed(() => cellSize.value + GAP);

  const spanOf = (count: number) => count * cellSize.value + (count - 1) * GAP;

  const gridWidth = computed(() => spanOf(gridColumns.value));
  const gridHeight = computed(() => spanOf(rows.value));
  const groupSpan = computed(() => spanOf(columnsPerGroup.value));

  const gridX = computed(
    () =>
      yAxisWidth.value +
      Math.max(0, Math.round((plotWidth.value - gridWidth.value) / 2)),
  );

  const gridY = computed(() =>
    Math.max(0, plotHeight.value - gridHeight.value),
  );

  const gridBottom = computed(() => gridY.value + gridHeight.value);

  const cellX = (col: number) => gridX.value + col * pitch.value;

  const cellY = (row: number) =>
    gridBottom.value - (row + 1) * cellSize.value - row * GAP;

  const groupStart = (group: number) => group * groupStride.value;

  const groupCenter = (group: number) =>
    cellX(groupStart(group)) + groupSpan.value / 2;

  const customColorOf = (entry: VisibleSeries) =>
    entry.color ?? (entry.index === 0 ? props.color : undefined);

  const seriesColor = (entry: VisibleSeries) =>
    resolveChartColor(customColorOf(entry), entry.index);

  const fadeColors = computed(() => {
    const first = allSeries.value[0];
    const custom = first?.color ?? props.color;
    const customBase = first?.baseColor ?? props.baseColor;
    const tip = custom ? resolveChartColor(custom, 0) : chartTokenColor(1);

    let base = chartTokenColor(0);
    if (customBase) base = resolveChartColor(customBase, 0);
    else if (custom) base = mixChartColors(tip, "black", 0.6);

    return { tip, base };
  });

  const fadedFill = (depth: number) => {
    const { tip, base } = fadeColors.value;

    if (depth <= 0) return tip;
    if (depth > FADE_ROWS) return base;
    return mixChartColors(base, tip, depth / (FADE_ROWS + 1));
  };

  const legendColor = (entry: VisibleSeries) =>
    fadeBars.value ? fadeColors.value.base : seriesColor(entry);

  const cellsFor = (value: number) =>
    value > 0
      ? clamp(
          Math.round((value / yScale.value.max) * rows.value),
          1,
          rows.value,
        )
      : 0;

  const emptyColumn = (): (Paint | null)[] =>
    Array.from({ length: rows.value }, () => null);

  const stackedLayout = (): ColumnLayout => {
    const paints: (Paint | null)[][] = [];
    const tops: number[] = [];

    for (let group = 0; group < groupCount.value; group++) {
      const column = emptyColumn();
      let total = 0;
      let height = 0;

      visibleSeries.value.forEach((entry, position) => {
        const value = groupValues.value[position]![group]!;
        total += value;

        let end = Math.round((total / yScale.value.max) * rows.value);
        if (value > 0 && end <= height) end = height + 1;
        end = Math.min(rows.value, end);

        const color = seriesColor(entry);

        for (let row = height; row < end; row++) {
          const isAreaBody = props.type === "area" && row < end - 1;

          if (isAreaBody && (group + row) % 2 === 1) continue;

          const fill = fadeBars.value ? fadedFill(end - 1 - row) : color;
          column[row] = { fill, series: entry.index };
        }

        height = Math.max(height, end);
      });

      paints.push(column);
      tops.push(height - 1);
    }

    return { paints, tops };
  };

  const groupedLayout = (): ColumnLayout => {
    const paints: (Paint | null)[][] = [];
    const tops: number[] = [];

    for (let group = 0; group < groupCount.value; group++) {
      let top = -1;

      visibleSeries.value.forEach((entry, position) => {
        const column = emptyColumn();
        const height = cellsFor(groupValues.value[position]![group]!);
        const fill = seriesColor(entry);

        for (let row = 0; row < height; row++) {
          column[row] = { fill, series: entry.index };
        }

        paints.push(column);
        top = Math.max(top, height - 1);
      });

      if (group < groupCount.value - 1) paints.push(emptyColumn());
      tops.push(top);
    }

    return { paints, tops };
  };

  const reachToward = (from: number, to: number): [number, number] => {
    if (Math.abs(to - from) <= 1) return [from, from];

    const middle = (from + to) / 2;
    return to > from ? [from, Math.floor(middle)] : [Math.ceil(middle), from];
  };

  const lineLayout = (): ColumnLayout => {
    const paints = Array.from({ length: groupCount.value }, emptyColumn);
    const tops = Array.from({ length: groupCount.value }, () => -1);

    visibleSeries.value.forEach((entry, position) => {
      const fill = seriesColor(entry);
      const lineTops = groupValues.value[position]!.map((value) =>
        Math.max(0, cellsFor(value) - 1),
      );

      lineTops.forEach((top, group) => {
        const previous = lineTops[group - 1] ?? top;
        const next = lineTops[group + 1] ?? top;
        const [lowBefore, highBefore] = reachToward(top, previous);
        const [lowAfter, highAfter] = reachToward(top, next);

        for (
          let row = Math.min(lowBefore, lowAfter);
          row <= Math.max(highBefore, highAfter);
          row++
        ) {
          paints[group]![row] = { fill, series: entry.index };
        }

        tops[group] = Math.max(tops[group]!, top);
      });
    });

    return { paints, tops };
  };

  const columns = computed<ColumnLayout>(() => {
    if (props.type === "line") return lineLayout();
    if (grouped.value) return groupedLayout();
    return stackedLayout();
  });

  const { cells, animated, update } = useStaggeredCells<Cell>({
    shape: () => `${gridColumns.value}x${rows.value}`,
    create: () =>
      Array.from({ length: gridColumns.value * rows.value }, (_, index) => {
        const col = Math.floor(index / rows.value);
        const row = index % rows.value;

        return {
          key: `${col}-${row}`,
          col,
          row,
          filled: false,
          series: null,
          delay: 0,
        };
      }),
    disabled: () => props.disableAnimation,
  });

  const isUnchanged = (cell: Cell, paint: Paint | null) => {
    if (cell.filled !== !!paint) return false;
    if (!paint) return true;
    return paint.fill === cell.fill && paint.series === cell.series;
  };

  const syncCells = () => {
    if (!ready.value) return;

    const { paints } = columns.value;
    const rowCount = rows.value;

    update((list) => {
      const changed: { col: number; rising: boolean }[] = [];

      paints.forEach((column, col) => {
        const first = col * rowCount;
        let filledBefore = 0;
        let filledAfter = 0;
        let hasChange = false;

        column.forEach((paint, row) => {
          const cell = list[first + row]!;

          if (cell.filled) filledBefore++;
          if (paint) filledAfter++;
          if (!isUnchanged(cell, paint)) hasChange = true;
        });

        if (hasChange)
          changed.push({ col, rising: filledAfter >= filledBefore });
      });

      const columnStep = staggerStep(
        changed.length,
        COLUMN_STEP,
        COLUMN_BUDGET,
      );
      const rowStep = staggerStep(rowCount, ROW_STEP, ROW_BUDGET);

      changed.forEach(({ col, rising }, wave) => {
        paints[col]!.forEach((paint, row) => {
          const cell = list[col * rowCount + row]!;

          if (isUnchanged(cell, paint)) return;

          const step = rising ? row : rowCount - 1 - row;

          cell.delay = wave * columnStep + step * rowStep;
          cell.filled = !!paint;

          if (paint) {
            cell.fill = paint.fill;
            cell.series = paint.series;
          }
        });
      });
    });
  };

  watch([columns, ready], syncCells, { immediate: true, flush: "post" });

  const cellSource = { cells };

  const CellLayer = defineComponent({
    name: "MtChartCells",
    props: {
      layer: {
        type: Object as PropType<{ cells: Readonly<ShallowRef<Cell[]>> }>,
        required: true,
      },
      gridX: { type: Number, required: true },
      gridBottom: { type: Number, required: true },
      pitch: { type: Number, required: true },
      cellSize: { type: Number, required: true },
      highlighted: { type: Number as PropType<number | null>, default: null },
      animated: { type: Boolean, default: false },
    },
    setup(layerProps) {
      const cellStyle = (cell: Cell): CSSProperties => ({
        fill: cell.fill,
        opacity: cell.filled ? 1 : 0,
        animationDelay: layerProps.animated ? `${cell.delay}s` : undefined,
        transition: layerProps.animated
          ? `opacity ${REVEAL_DURATION}s ease-out ${cell.delay}s, fill 0s linear ${cell.delay}s, fill-opacity 0.15s ease-out`
          : "none",
      });

      const cellStyles = computed(() =>
        layerProps.layer.cells.value.map(cellStyle),
      );

      const cellClass = (cell: Cell) => {
        const dimmed =
          layerProps.highlighted !== null &&
          cell.series !== layerProps.highlighted;

        return [
          layerProps.animated && "matcha-chart-cell-in",
          dimmed && "matcha-chart-cell-dimmed",
        ];
      };

      return () => {
        const {
          gridX: left,
          gridBottom: bottom,
          pitch: step,
          cellSize: side,
        } = layerProps;
        const styles = cellStyles.value;

        return h(
          "g",
          {
            class: "pointer-events-none",
            "shape-rendering": "crispEdges",
            transform: `translate(${left} ${bottom})`,
          },
          layerProps.layer.cells.value.map((cell, index) =>
            h("rect", {
              key: cell.key,
              x: cell.col * step,
              y: -(cell.row * step + side),
              width: side,
              height: side,
              class: cellClass(cell),
              style: styles[index],
            }),
          ),
        );
      };
    },
  });

  const yLabelX = computed(() => gridX.value - Y_LABEL_GAP);
  const yDotX = computed(() => gridX.value - Y_DOT_GAP);
  const xLabelY = computed(() => gridBottom.value + X_LABEL_OFFSET);

  const yTicks = computed(() => {
    const spacing = gridHeight.value / yScale.value.steps;
    const every = Math.max(
      1,
      Math.ceil(Y_TICK_MIN_SPACING / Math.max(1, spacing)),
    );

    return tickValuesOf(yScale.value)
      .filter((_, index) => index % every === 0)
      .map((value) => ({
        value,
        label: formatValue(value),
        y: gridBottom.value - (value / yScale.value.max) * gridHeight.value,
      }));
  });

  const rawLabelRuns = computed<LabelRun[]>(() => {
    const source = props.axisLabels?.length ? props.axisLabels : labels.value;
    const count = rawCount.value;

    if (!source.length || !count) return [];

    if (source.length !== count) {
      return source
        .map((label, index) => ({
          label,
          start: Math.round((index * count) / source.length),
          end: Math.round(((index + 1) * count) / source.length),
        }))
        .filter((run) => run.end > run.start);
    }

    const runs: LabelRun[] = [];

    source.forEach((label, index) => {
      const previous = runs[runs.length - 1];

      if (previous?.label === label) previous.end = index + 1;
      else runs.push({ label, start: index, end: index + 1 });
    });

    return runs;
  });

  const labelRuns = computed<LabelRun[]>(() => {
    const runs: LabelRun[] = [];
    let previousEnd = 0;

    rawLabelRuns.value.forEach((run) => {
      const start = Math.max(
        previousEnd,
        Math.floor(run.start / bucketSize.value),
      );
      const end = Math.ceil(run.end / bucketSize.value);

      if (end <= start) return;

      runs.push({ label: run.label, start, end });
      previousEnd = end;
    });

    return runs;
  });

  const activeGroup = computed(() => {
    if (!interactive.value) return null;

    const group = hoveredGroup.value ?? focusedGroup.value;
    return group !== null && group < groupCount.value ? group : null;
  });

  const xTicks = computed(() => {
    const runs = labelRuns.value;
    if (!runs.length) return [];

    const widest = Math.max(
      ...runs.map((run) => run.label.length * CHAR_WIDTH + X_LABEL_PADDING),
    );
    const every = Math.max(
      1,
      Math.ceil(widest / Math.max(1, gridWidth.value / runs.length)),
    );
    const visible = runs.filter((_, index) => index % every === 0);
    const active = activeGroup.value;

    return visible.map((run, index) => {
      const until = visible[index + 1]?.start ?? groupCount.value;

      return {
        label: run.label,
        start: run.start,
        x: (groupCenter(run.start) + groupCenter(run.end - 1)) / 2,
        active: active !== null && active >= run.start && active < until,
      };
    });
  });

  const xSeparators = computed(() =>
    xTicks.value
      .slice(1)
      .map((tick, index) => (xTicks.value[index]!.x + tick.x) / 2),
  );

  const groupTitle = (group: number) => {
    const { start, end } = bucketRange(group);
    const first = rawLabel(start);
    const last = rawLabel(end - 1);

    if (first === last) return first;
    return formatMessage(t.value.range, { start: first, end: last });
  };

  const rowsAt = (group: number): MtChartTooltipRow[] =>
    visibleSeries.value.map((entry, position) => ({
      label: entry.label,
      value: formatValue(groupValues.value[position]![group]!),
      color: legendColor(entry),
    }));

  const pointLabel = (group: number) =>
    formatMessage(t.value.point, {
      label: groupTitle(group),
      values: rowsAt(group)
        .map((row) =>
          formatMessage(t.value.seriesValue, {
            series: row.label,
            value: row.value,
          }),
        )
        .join(", "),
    });

  const points = computed(() => {
    if (!interactive.value || !ready.value) return [];

    return Array.from({ length: groupCount.value }, (_, group) => ({
      index: group,
      label: pointLabel(group),
      style: {
        left: `${cellX(groupStart(group)) - GAP / 2}px`,
        top: `${gridY.value - GAP / 2}px`,
        width: `${groupSpan.value + GAP}px`,
        height: `${gridHeight.value + GAP}px`,
      },
    }));
  });

  const tooltipTitle = computed(() =>
    activeGroup.value === null ? "" : groupTitle(activeGroup.value),
  );

  const tooltipRows = computed(() =>
    activeGroup.value === null ? [] : rowsAt(activeGroup.value),
  );

  const legendItems = computed<MtChartLegendItem[]>(() =>
    allSeries.value.map((entry, index) => ({
      index,
      label: entry.label,
      color: legendColor({ ...entry, index }),
      hidden: hidden.value.includes(entry.label),
    })),
  );

  const showLegend = computed(
    () => !props.hideLegend && allSeries.value.length > 1,
  );

  const descriptionText = computed(() => {
    if (props.description) return props.description;
    if (isEmpty.value || !visibleSeries.value.length) return t.value.noData;

    return formatMessage(t.value.summary, {
      type: t.value[props.type],
      count: rawCount.value,
      series: visibleSeries.value.map((entry) => entry.label).join(", "),
      peak: formatValue(rawPeak.value),
    });
  });

  const plotStyle = computed<CSSProperties | undefined>(() => {
    if (props.fit === "container" || isEmpty.value) return undefined;
    if (ready.value) return { height: `${chartHeight.value}px` };

    const columns = Math.min(
      rawCount.value * groupStride.value - spacerColumns.value,
      SSR_MAX_COLUMNS,
    );

    return { aspectRatio: `${columns} / ${rows.value}` };
  });

  const crosshair = computed<Point | null>(() => {
    const group = activeGroup.value;
    if (group === null || !ready.value) return null;

    const top = columns.value.tops[group] ?? -1;

    return {
      x: groupCenter(group),
      y: top >= 0 ? cellY(top) : gridBottom.value,
    };
  });

  const movingTransition = (...parts: string[]) =>
    animated.value ? parts.join(", ") : "none";

  const followStyle = computed(() => ({
    transform: `translateX(${crosshairAt.value.x}px)`,
    opacity: crosshair.value ? 1 : 0,
    transition: instant.value
      ? movingTransition(FADE_TRANSITION)
      : movingTransition(MOVE_TRANSITION, FADE_TRANSITION),
  }));

  const markerStyle = computed(() => ({
    transform: `translateY(${crosshairAt.value.y}px)`,
    transition: instant.value ? "none" : movingTransition(MOVE_TRANSITION),
  }));

  const tooltipStyle = computed(() => ({
    transform: `translate3d(${tooltipAt.value.x}px, ${tooltipAt.value.y}px, 0)`,
    scale: crosshair.value ? 1 : 0.96,
    opacity: crosshair.value ? 1 : 0,
    transition: instant.value
      ? movingTransition(FADE_TRANSITION, SCALE_TRANSITION)
      : movingTransition(MOVE_TRANSITION, FADE_TRANSITION, SCALE_TRANSITION),
  }));

  const tooltipSize = computed(() => ({
    width: tooltipWidth.value || TOOLTIP_FALLBACK.width,
    height: tooltipHeight.value || TOOLTIP_FALLBACK.height,
  }));

  const placeTooltip = ({ x, y }: Point) => {
    const { width, height } = tooltipSize.value;
    const right = x + TOOLTIP_OFFSET + width;
    const flipped = right > chartWidth.value - TOOLTIP_MARGIN;

    return {
      flipped,
      x: clamp(
        flipped ? x - TOOLTIP_OFFSET - width : x + TOOLTIP_OFFSET,
        TOOLTIP_MARGIN,
        chartWidth.value - width - TOOLTIP_MARGIN,
      ),
      y: clamp(
        y - TOOLTIP_OFFSET,
        TOOLTIP_MARGIN,
        chartHeight.value - height - TOOLTIP_MARGIN,
      ),
    };
  };

  let instantFrame = 0;
  let tooltipFlipped = false;

  const skipTransition = () => {
    instant.value = true;

    cancelAnimationFrame(instantFrame);
    instantFrame = requestAnimationFrame(() => {
      instantFrame = requestAnimationFrame(() => {
        instant.value = false;
      });
    });
  };

  watch(
    crosshair,
    (next, previous) => {
      if (!next) return;

      const { flipped, x, y } = placeTooltip(next);
      if (!previous || flipped !== tooltipFlipped) skipTransition();

      tooltipFlipped = flipped;
      crosshairAt.value = next;
      tooltipAt.value = { x, y };
    },
    { flush: "sync" },
  );

  const groupAt = (clientX: number) => {
    const left = plotRef.value!.getBoundingClientRect().left;
    const x = clientX - left - gridX.value + GAP / 2;
    const groupWidth = groupStride.value * pitch.value;
    const spacerWidth = spacerColumns.value * pitch.value;

    return clamp(
      Math.floor((x + spacerWidth / 2) / groupWidth),
      0,
      groupCount.value - 1,
    );
  };

  const clearHover = () => {
    hoveredGroup.value = null;
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!interactive.value || !ready.value) return;
    hoveredGroup.value = groupAt(event.clientX);
  };

  const handlePointerDown = (event: PointerEvent) => {
    focusedGroup.value = null;
    handlePointerMove(event);
  };

  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "touch") clearHover();
  };

  const handleOutsidePointerDown = (event: PointerEvent) => {
    if (!plotRef.value?.contains(event.target as Node)) clearHover();
  };

  const handlePointFocus = (group: number) => {
    focusedGroup.value = group;
  };

  const handlePointsFocusOut = (event: FocusEvent) => {
    if (!pointsRef.value?.contains(event.relatedTarget as Node | null))
      focusedGroup.value = null;
  };

  const focusedIndex = () =>
    roving.getItems().indexOf(document.activeElement as HTMLElement);

  const handlePointsKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      clearHover();
      focusedGroup.value = null;
      return;
    }

    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();

      const step = Math.ceil(groupCount.value / PAGE_STEPS);
      const direction = event.key === "PageDown" ? 1 : -1;

      roving.focusItem(
        clamp(focusedIndex() + direction * step, 0, groupCount.value - 1),
      );
    } else {
      roving.onKeydown(event);
    }

    if (!event.defaultPrevented) return;

    clearHover();
    focusedGroup.value = focusedIndex();
  };

  const highlightSeries = (index: number | null) => {
    if (!interactive.value) return;

    highlighted.value = index;
  };

  const toggleSeries = (label: string) => {
    hidden.value = hidden.value.includes(label)
      ? hidden.value.filter((entry) => entry !== label)
      : [...hidden.value, label];
  };

  watch(
    allSeries,
    (entries) => {
      const hasNegative = entries.some((entry) =>
        entry.values.some((value) => value < 0),
      );

      if (import.meta.dev && hasNegative)
        console.warn("[MtChart] Negative values are drawn as 0.");
    },
    { immediate: true },
  );

  onMounted(() => {
    document.addEventListener("pointerdown", handleOutsidePointerDown);
  });

  onUnmounted(() => {
    document.removeEventListener("pointerdown", handleOutsidePointerDown);
    cancelAnimationFrame(instantFrame);
  });
</script>

<style>
  .matcha-chart-cell-in {
    animation: matcha-chart-cell-in 0.18s ease-out backwards;
  }

  .matcha-chart-cell-dimmed {
    fill-opacity: 0.25;
  }

  @keyframes matcha-chart-cell-in {
    from {
      opacity: 0;
    }
  }
</style>

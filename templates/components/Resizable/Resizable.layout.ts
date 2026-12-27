export interface MtResizablePanelConstraints {
  defaultSize: number | undefined;
  minSize: number;
  maxSize: number;
  collapsible: boolean;
  collapsedSize: number;
}

const PRECISION = 1000;

const round = (value: number) => Math.round(value * PRECISION) / PRECISION;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const isCollapsed = (
  constraints: MtResizablePanelConstraints,
  size: number,
) => constraints.collapsible && size <= constraints.collapsedSize;

const getReachableMin = (
  { collapsible, collapsedSize, minSize }: MtResizablePanelConstraints,
  lowerLimit: number,
) =>
  collapsible && collapsedSize >= lowerLimit
    ? collapsedSize
    : Math.max(minSize, lowerLimit);

export const constrainSize = (
  constraints: MtResizablePanelConstraints,
  size: number,
) => {
  const { minSize, maxSize, collapsible, collapsedSize } = constraints;

  if (collapsible && size < minSize) {
    const threshold = (collapsedSize + minSize) / 2;

    return size < threshold ? collapsedSize : minSize;
  }

  return clamp(size, minSize, maxSize);
};

export const normalizeLayout = (layout: number[]) => {
  const total = layout.reduce((sum, size) => sum + size, 0);

  if (total === 0) return layout.map(() => round(100 / layout.length));

  return layout.map((size) => round((size / total) * 100));
};

export const createDefaultLayout = (panels: MtResizablePanelConstraints[]) => {
  const knownTotal = panels.reduce(
    (sum, panel) => sum + (panel.defaultSize ?? 0),
    0,
  );
  const unknownCount = panels.filter(
    (panel) => panel.defaultSize === undefined,
  ).length;
  const sharedSize =
    unknownCount > 0 ? Math.max(100 - knownTotal, 0) / unknownCount : 0;

  return panels.map((panel) =>
    round(clamp(panel.defaultSize ?? sharedSize, 0, panel.maxSize)),
  );
};

const replacePair = (
  layout: number[],
  handleIndex: number,
  beforeSize: number,
  total: number,
) => {
  const next = [...layout];

  next[handleIndex] = round(beforeSize);
  next[handleIndex + 1] = round(total - beforeSize);

  return next;
};

export const resizeAtHandle = (
  layout: number[],
  panels: MtResizablePanelConstraints[],
  handleIndex: number,
  delta: number,
) => {
  const before = panels[handleIndex];
  const after = panels[handleIndex + 1];
  const beforeSize = layout[handleIndex];
  const afterSize = layout[handleIndex + 1];

  if (
    !before ||
    !after ||
    beforeSize === undefined ||
    afterSize === undefined
  ) {
    return layout;
  }

  const total = beforeSize + afterSize;
  const proposedBefore = constrainSize(before, beforeSize + delta);
  const nextAfter = constrainSize(after, total - proposedBefore);
  const nextBefore = total - nextAfter;
  const fitsBefore =
    Math.abs(constrainSize(before, nextBefore) - nextBefore) < 0.001;

  if (fitsBefore) return replacePair(layout, handleIndex, nextBefore, total);

  const min = Math.max(before.minSize, total - after.maxSize);
  const max = Math.min(before.maxSize, total - after.minSize);

  if (min > max) return layout;

  return replacePair(
    layout,
    handleIndex,
    clamp(proposedBefore, min, max),
    total,
  );
};

export const getHandleRange = (
  layout: number[],
  panels: MtResizablePanelConstraints[],
  handleIndex: number,
) => {
  const before = panels[handleIndex];
  const after = panels[handleIndex + 1];
  const total = (layout[handleIndex] ?? 0) + (layout[handleIndex + 1] ?? 0);

  if (!before || !after) return { min: 0, max: 100 };

  return {
    min: getReachableMin(before, total - after.maxSize),
    max: Math.min(
      before.maxSize,
      total - getReachableMin(after, total - before.maxSize),
    ),
  };
};

const getCollapseStep = (
  constraints: MtResizablePanelConstraints,
  size: number,
  change: number,
) => {
  if (!constraints.collapsible || size + change >= constraints.minSize) {
    return null;
  }

  if (change > 0) return constraints.minSize - size;
  if (size > constraints.minSize) return constraints.minSize - size;

  return constraints.collapsedSize - size;
};

export const adjustKeyboardDelta = (
  layout: number[],
  panels: MtResizablePanelConstraints[],
  handleIndex: number,
  delta: number,
) => {
  const before = panels[handleIndex];
  const after = panels[handleIndex + 1];

  if (!before || !after) return delta;

  const beforeStep = getCollapseStep(before, layout[handleIndex] ?? 0, delta);

  if (beforeStep !== null) return beforeStep;

  const afterStep = getCollapseStep(
    after,
    layout[handleIndex + 1] ?? 0,
    -delta,
  );

  return afterStep === null ? delta : -afterStep;
};

import { nextTick, type Ref } from "vue";

export interface MtNavigationMenuMotion {
  enter: (panel: Element, done: () => void) => void;
  leave: (panel: Element, done: () => void) => void;
}

interface PendingPanel {
  panel: HTMLElement;
  done: () => void;
}

const SLIDE_PX = 24;
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

const MOVE: KeyframeAnimationOptions = { duration: 280, easing: EASE_OUT };
const OPEN: KeyframeAnimationOptions = { duration: 150, easing: "ease-out" };
const CLOSE: KeyframeAnimationOptions = {
  duration: 100,
  easing: "ease-in",
  fill: "forwards",
};
const FADE_OUT: KeyframeAnimationOptions = {
  duration: 140,
  easing: "ease-out",
  fill: "forwards",
};

const getPart = (panel: HTMLElement, part: string) =>
  panel.querySelector<HTMLElement>(`[data-navigation-menu-${part}]`)!;

const getInset = (outer: DOMRect, inner: DOMRect) =>
  [
    inner.top - outer.top,
    outer.right - inner.right,
    outer.bottom - inner.bottom,
    inner.left - outer.left,
  ]
    .map((value) => `${value}px`)
    .join(" ");

const runUntilDone = (animation: Animation, done: () => void) => {
  animation.onfinish = done;
  animation.oncancel = done;
};

const open = ({ panel, done }: PendingPanel) =>
  runUntilDone(
    panel.animate(
      { opacity: [0, 1], transform: ["translateY(-4px)", "none"] },
      OPEN,
    ),
    done,
  );

const close = ({ panel, done }: PendingPanel) =>
  runUntilDone(
    panel.animate({ opacity: 0, transform: "translateY(-4px)" }, CLOSE),
    done,
  );

const move = (previous: PendingPanel, next: PendingPanel) => {
  const previousSurface = getPart(previous.panel, "surface");
  const nextSurface = getPart(next.panel, "surface");

  const from = previousSurface.getBoundingClientRect();
  const to = next.panel.getBoundingClientRect();
  const previousBox = previous.panel.getBoundingClientRect();

  const previousItem = previous.panel.parentElement!.getBoundingClientRect();
  const nextItem = next.panel.parentElement!.getBoundingClientRect();
  const slide = nextItem.left >= previousItem.left ? SLIDE_PX : -SLIDE_PX;

  const radius = getComputedStyle(nextSurface).borderRadius;
  const clip = (outer: DOMRect, inner: DOMRect) =>
    `inset(${getInset(outer, inner)} round ${radius})`;

  nextSurface.animate({ inset: [getInset(to, from), "0px"] }, MOVE);
  getPart(next.panel, "viewport").animate(
    { clipPath: [clip(to, from), clip(to, to)] },
    MOVE,
  );
  runUntilDone(
    getPart(next.panel, "content").animate(
      { opacity: [0, 1], transform: [`translateX(${slide}px)`, "none"] },
      MOVE,
    ),
    next.done,
  );

  previousSurface.style.visibility = "hidden";
  previous.panel.style.zIndex = `${Number(next.panel.style.zIndex) + 1}`;

  getPart(previous.panel, "viewport").animate(
    { clipPath: [clip(previousBox, from), clip(previousBox, to)] },
    MOVE,
  );
  runUntilDone(
    getPart(previous.panel, "content").animate(
      { opacity: 0, transform: `translateX(${-slide}px)` },
      FADE_OUT,
    ),
    previous.done,
  );
};

export function createNavigationMenuMotion(
  shouldReduceMotion: Readonly<Ref<boolean>>,
): MtNavigationMenuMotion {
  let entering: PendingPanel | null = null;
  let leaving: PendingPanel | null = null;
  let isScheduled = false;

  const run = () => {
    const next = entering;
    const previous = leaving;

    entering = null;
    leaving = null;
    isScheduled = false;

    if (shouldReduceMotion.value) {
      previous?.done();
      next?.done();
    } else if (previous && next) {
      move(previous, next);
    } else if (next) {
      open(next);
    } else if (previous) {
      close(previous);
    }
  };

  const schedule = () => {
    if (isScheduled) return;

    isScheduled = true;
    nextTick(run);
  };

  return {
    enter: (panel, done) => {
      entering = { panel: panel as HTMLElement, done };
      schedule();
    },
    leave: (panel, done) => {
      leaving?.done();
      leaving = { panel: panel as HTMLElement, done };
      leaving.panel.style.pointerEvents = "none";
      schedule();
    },
  };
}

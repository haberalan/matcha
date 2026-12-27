import { ref } from "vue";

interface DragSample {
  time: number;
  position: number;
}

export interface UseCarouselDragOptions {
  canDrag: () => boolean;
  getPointer: (event: PointerEvent) => number;
  getPosition: (viewport: HTMLElement) => number;
  setPosition: (viewport: HTMLElement, position: number) => void;
  onStart: () => void;
  onEnd: (projectedPosition: number, direction: -1 | 0 | 1) => void;
}

const DRAG_THRESHOLD = 5;
const SAMPLE_WINDOW_MS = 100;
const PROJECTION_MS = 200;
const FLICK_VELOCITY = 0.3;
const IGNORED_SELECTOR =
  "input, textarea, select, [role='slider'], [role='textbox'], [draggable='true'], [contenteditable]:not([contenteditable='false'])";

export function useCarouselDrag(options: UseCarouselDragOptions) {
  const isDragging = ref(false);

  let pressedPointer: number | null = null;
  let pointerStart = 0;
  let positionStart = 0;
  let samples: DragSample[] = [];
  let suppressClick = false;

  const isIgnored = (target: EventTarget | null, viewport: HTMLElement) =>
    !(target instanceof Element) ||
    Boolean(target.closest(IGNORED_SELECTOR)) ||
    target.closest("[data-carousel-viewport]") !== viewport;

  const onPointerdown = (event: PointerEvent) => {
    const viewport = event.currentTarget as HTMLElement;

    suppressClick = false;
    pressedPointer = null;

    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if (event.defaultPrevented || !options.canDrag()) return;
    if (isIgnored(event.target, viewport)) return;

    pressedPointer = event.pointerId;
    pointerStart = options.getPointer(event);
  };

  const start = (event: PointerEvent, viewport: HTMLElement) => {
    viewport.setPointerCapture(event.pointerId);
    document.getSelection()?.removeAllRanges();

    isDragging.value = true;
    suppressClick = true;
    pointerStart = options.getPointer(event);
    positionStart = options.getPosition(viewport);
    samples = [{ time: event.timeStamp, position: positionStart }];

    options.onStart();
  };

  const onPointermove = (event: PointerEvent) => {
    if (event.pointerId !== pressedPointer) return;

    const viewport = event.currentTarget as HTMLElement;

    if (!isDragging.value) {
      if ((event.buttons & 1) === 0) {
        pressedPointer = null;
        return;
      }

      const distance = Math.abs(options.getPointer(event) - pointerStart);

      if (distance >= DRAG_THRESHOLD) start(event, viewport);

      return;
    }

    const position = positionStart - (options.getPointer(event) - pointerStart);

    options.setPosition(viewport, position);
    samples = [
      ...samples.filter(
        ({ time }) => event.timeStamp - time <= SAMPLE_WINDOW_MS,
      ),
      { time: event.timeStamp, position },
    ];
  };

  const getVelocity = (now: number) => {
    const recent = samples.filter(({ time }) => now - time <= SAMPLE_WINDOW_MS);
    const first = recent[0];
    const last = recent.at(-1);

    if (!first || !last || last.time === first.time) return 0;

    return (last.position - first.position) / (last.time - first.time);
  };

  const onPointerup = (event: PointerEvent) => {
    if (event.pointerId !== pressedPointer) return;

    pressedPointer = null;

    if (!isDragging.value) return;

    const viewport = event.currentTarget as HTMLElement;
    const velocity = getVelocity(event.timeStamp);
    const isFlick = Math.abs(velocity) >= FLICK_VELOCITY;

    isDragging.value = false;
    setTimeout(() => {
      suppressClick = false;
    });

    options.onEnd(
      options.getPosition(viewport) + velocity * PROJECTION_MS,
      isFlick ? (velocity > 0 ? 1 : -1) : 0,
    );
  };

  const onDragstart = (event: DragEvent) => {
    if (pressedPointer !== null) event.preventDefault();
  };

  const onClickCapture = (event: MouseEvent) => {
    if (!suppressClick) return;

    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return {
    isDragging,
    dragListeners: {
      pointerdown: onPointerdown,
      pointermove: onPointermove,
      pointerup: onPointerup,
      pointercancel: onPointerup,
      lostpointercapture: onPointerup,
      dragstart: onDragstart,
    },
    onClickCapture,
  };
}

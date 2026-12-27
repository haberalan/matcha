import {
  onMounted,
  onScopeDispose,
  toValue,
  watch,
  type MaybeRefOrGetter,
} from "vue";

interface ScrollLockState {
  count: number;
  scroller: HTMLElement;
  overflowX: string;
  overflowY: string;
  paddingRight: string;
}

let clientState: ScrollLockState | null = null;

const SCROLLBAR_WIDTH_VAR = "--matcha-scrollbar-width";

const getViewportScroller = (): HTMLElement => {
  const { body, documentElement } = document;
  const { overflowX, overflowY } = window.getComputedStyle(documentElement);

  return overflowX === "visible" && overflowY === "visible"
    ? body
    : documentElement;
};

const lockBody = () => {
  if (typeof document === "undefined") return;

  const { body, documentElement } = document;

  clientState ??= {
    count: 0,
    scroller: body,
    overflowX: "",
    overflowY: "",
    paddingRight: "",
  };
  clientState.count += 1;

  if (clientState.count > 1) return;

  const widthBefore = documentElement.offsetWidth;
  const currentPadding = Number.parseFloat(
    window.getComputedStyle(body).paddingRight,
  );

  const scroller = getViewportScroller();

  clientState.scroller = scroller;
  clientState.overflowX = scroller.style.overflowX;
  clientState.overflowY = scroller.style.overflowY;
  clientState.paddingRight = body.style.paddingRight;

  scroller.style.overflow = "hidden";

  const scrollbarWidth = documentElement.offsetWidth - widthBefore;

  documentElement.style.setProperty(SCROLLBAR_WIDTH_VAR, `${scrollbarWidth}px`);

  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${(currentPadding || 0) + scrollbarWidth}px`;
  }
};

const unlockBody = () => {
  if (typeof document === "undefined" || !clientState) return;

  clientState.count = Math.max(0, clientState.count - 1);

  if (clientState.count > 0) return;

  const { body, documentElement } = document;
  const { scroller, overflowX, overflowY, paddingRight } = clientState;

  scroller.style.overflowX = overflowX;
  scroller.style.overflowY = overflowY;
  body.style.paddingRight = paddingRight;
  documentElement.style.removeProperty(SCROLLBAR_WIDTH_VAR);
};

export function useScrollLock(enabled: MaybeRefOrGetter<boolean | undefined>) {
  let isLocked = false;

  const sync = (shouldLock: boolean) => {
    if (shouldLock === isLocked) return;

    isLocked = shouldLock;

    if (shouldLock) lockBody();
    else unlockBody();
  };

  onMounted(() => sync(Boolean(toValue(enabled))));

  watch(() => Boolean(toValue(enabled)), sync);

  onScopeDispose(() => sync(false));
}

import {
  computed,
  onMounted,
  onScopeDispose,
  shallowRef,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type ShallowRef,
} from "vue";

export type MtNotificationPauseReason = "pointer" | "focus" | "hidden";

export interface MtNotificationItem {
  id: string;
  duration?: number;
}

export interface MtNotificationQueue<TItem extends MtNotificationItem> {
  items: Readonly<ShallowRef<TItem[]>>;
  isPaused: ComputedRef<boolean>;
  push: (options: Omit<TItem, "id">) => string;
  update: (id: string, patch: Partial<Omit<TItem, "id">>) => void;
  close: (id: string) => void;
  clear: () => void;
  pause: (reason: MtNotificationPauseReason) => void;
  resume: (reason: MtNotificationPauseReason) => void;
  setDefaultDuration: (duration: number) => void;
}

interface ItemTimer {
  timeout: ReturnType<typeof setTimeout> | undefined;
  remaining: number;
  startedAt: number;
}

export function createNotificationQueue<TItem extends MtNotificationItem>(
  idPrefix: string,
  defaultDuration: number,
): MtNotificationQueue<TItem> {
  const items = shallowRef<TItem[]>([]);
  const pauseReasons = shallowRef<MtNotificationPauseReason[]>([]);
  const timers = new Map<string, ItemTimer>();

  let counter = 0;
  let fallbackDuration = defaultDuration;

  const isPaused = computed(() => pauseReasons.value.length > 0);

  const close = (id: string) => {
    clearTimeout(timers.get(id)?.timeout);
    timers.delete(id);
    items.value = items.value.filter((item) => item.id !== id);
  };

  const runTimer = (id: string, timer: ItemTimer) => {
    if (isPaused.value || !Number.isFinite(timer.remaining)) return;

    timer.startedAt = Date.now();
    timer.timeout = setTimeout(() => close(id), timer.remaining);
  };

  const stopTimer = (timer: ItemTimer) => {
    if (timer.timeout === undefined) return;

    clearTimeout(timer.timeout);
    timer.timeout = undefined;
    timer.remaining -= Date.now() - timer.startedAt;
  };

  const startTimer = (item: TItem) => {
    clearTimeout(timers.get(item.id)?.timeout);

    const timer: ItemTimer = {
      timeout: undefined,
      remaining: item.duration ?? fallbackDuration,
      startedAt: Date.now(),
    };

    timers.set(item.id, timer);
    runTimer(item.id, timer);
  };

  const push = (options: Omit<TItem, "id">): string => {
    counter += 1;

    const item = { ...options, id: `${idPrefix}-${counter}` } as TItem;

    items.value = [...items.value, item];
    startTimer(item);

    return item.id;
  };

  const update = (id: string, patch: Partial<Omit<TItem, "id">>) => {
    const current = items.value.find((item) => item.id === id);

    if (!current) return;

    const updated: TItem = { ...current, ...patch, id };

    items.value = items.value.map((item) => (item.id === id ? updated : item));
    startTimer(updated);
  };

  const clear = () => {
    timers.forEach((timer) => clearTimeout(timer.timeout));
    timers.clear();
    items.value = [];
  };

  const pause = (reason: MtNotificationPauseReason) => {
    if (pauseReasons.value.includes(reason)) return;

    const wasPaused = isPaused.value;

    pauseReasons.value = [...pauseReasons.value, reason];

    if (!wasPaused) timers.forEach(stopTimer);
  };

  const resume = (reason: MtNotificationPauseReason) => {
    if (!pauseReasons.value.includes(reason)) return;

    pauseReasons.value = pauseReasons.value.filter((item) => item !== reason);

    if (!isPaused.value) timers.forEach((timer, id) => runTimer(id, timer));
  };

  const setDefaultDuration = (duration: number) => {
    fallbackDuration = duration;
  };

  return {
    items,
    isPaused,
    push,
    update,
    close,
    clear,
    pause,
    resume,
    setDefaultDuration,
  };
}

export interface MtNotificationAnnouncement {
  id: number;
  text: string;
}

export interface UseNotificationRegionOptions<
  TItem extends MtNotificationItem,
> {
  queue: MtNotificationQueue<TItem> | null;
  duration: MaybeRefOrGetter<number>;
  isUrgent: (item: TItem) => boolean;
  describe: (item: TItem) => string;
}

export interface UseNotificationRegionReturn<TItem extends MtNotificationItem> {
  items: ComputedRef<TItem[]>;
  isPaused: ComputedRef<boolean>;
  politeAnnouncements: Readonly<ShallowRef<MtNotificationAnnouncement[]>>;
  urgentAnnouncements: Readonly<ShallowRef<MtNotificationAnnouncement[]>>;
  listeners: {
    onPointerenter: (event: PointerEvent) => void;
    onPointerleave: () => void;
    onFocusin: (event: FocusEvent) => void;
    onFocusout: (event: FocusEvent) => void;
  };
  onExitComplete: () => void;
}

const ANNOUNCEMENT_LIFETIME_MS = 2000;

export function useNotificationRegion<TItem extends MtNotificationItem>(
  options: UseNotificationRegionOptions<TItem>,
): UseNotificationRegionReturn<TItem> {
  const { queue } = options;

  const items = computed(() => queue?.items.value ?? []);
  const isPaused = computed(() => queue?.isPaused.value ?? false);

  const politeAnnouncements = shallowRef<MtNotificationAnnouncement[]>([]);
  const urgentAnnouncements = shallowRef<MtNotificationAnnouncement[]>([]);
  const cleanupTimers = new Set<ReturnType<typeof setTimeout>>();

  let announcementCount = 0;

  const announce = (item: TItem) => {
    const target = options.isUrgent(item)
      ? urgentAnnouncements
      : politeAnnouncements;

    announcementCount += 1;

    const announcement = {
      id: announcementCount,
      text: options.describe(item),
    };

    target.value = [...target.value, announcement];

    const timer = setTimeout(() => {
      cleanupTimers.delete(timer);
      target.value = target.value.filter((entry) => entry !== announcement);
    }, ANNOUNCEMENT_LIFETIME_MS);

    cleanupTimers.add(timer);
  };

  watch(items, (current, previous = []) => {
    const previousById = new Map(previous.map((item) => [item.id, item]));

    current.forEach((item) => {
      const before = previousById.get(item.id);

      if (!before || options.describe(before) !== options.describe(item)) {
        announce(item);
      }
    });
  });

  watch(
    () => toValue(options.duration),
    (duration) => queue?.setDefaultDuration(duration),
    { immediate: true },
  );

  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") queue?.pause("hidden");
    else queue?.resume("hidden");
  };

  onMounted(() => {
    document.addEventListener("visibilitychange", onVisibilityChange);
    onVisibilityChange();
  });

  onScopeDispose(() => {
    cleanupTimers.forEach(clearTimeout);
    queue?.resume("pointer");
    queue?.resume("focus");
    queue?.resume("hidden");

    if (typeof document === "undefined") return;

    document.removeEventListener("visibilitychange", onVisibilityChange);
  });

  let list: HTMLElement | null = null;

  const pauseFrom = (event: Event, reason: MtNotificationPauseReason) => {
    list = event.currentTarget as HTMLElement | null;
    queue?.pause(reason);
  };

  const listeners = {
    onPointerenter: (event: PointerEvent) => pauseFrom(event, "pointer"),
    onPointerleave: () => queue?.resume("pointer"),
    onFocusin: (event: FocusEvent) => pauseFrom(event, "focus"),
    onFocusout: (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;

      if (!list?.contains(next)) queue?.resume("focus");
    },
  };

  const onExitComplete = () => {
    if (!list?.contains(document.activeElement)) queue?.resume("focus");
    if (!list?.matches(":hover")) queue?.resume("pointer");
  };

  return {
    items,
    isPaused,
    politeAnnouncements,
    urgentAnnouncements,
    listeners,
    onExitComplete,
  };
}

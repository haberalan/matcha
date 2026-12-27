import {
  createNotificationQueue,
  type MtNotificationQueue,
} from "~/composables";
import type { MtToastApi, MtToastEntry } from "../Toast.types";

export const TOAST_DURATION = 8000;

let clientQueue: MtNotificationQueue<MtToastEntry> | null = null;

export const getToastQueue = () => {
  if (typeof window === "undefined") return null;

  clientQueue ??= createNotificationQueue<MtToastEntry>(
    "toast",
    TOAST_DURATION,
  );

  return clientQueue;
};

export const useToast = (): MtToastApi => ({
  push: (toast) => getToastQueue()?.push(toast) ?? "",
  update: (id, patch) => getToastQueue()?.update(id, patch),
  close: (id) => getToastQueue()?.close(id),
  clear: () => getToastQueue()?.clear(),
});

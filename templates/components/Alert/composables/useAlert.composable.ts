import {
  createNotificationQueue,
  type MtNotificationQueue,
} from "~/composables";
import type { MtAlertApi, MtAlertEntry } from "../Alert.types";

export const ALERT_DURATION = 8000;

let clientQueue: MtNotificationQueue<MtAlertEntry> | null = null;

export const getAlertQueue = () => {
  if (typeof window === "undefined") return null;

  clientQueue ??= createNotificationQueue<MtAlertEntry>(
    "alert",
    ALERT_DURATION,
  );

  return clientQueue;
};

export const useAlert = (): MtAlertApi => ({
  push: (alert) => getAlertQueue()?.push(alert) ?? "",
  update: (id, patch) => getAlertQueue()?.update(id, patch),
  close: (id) => getAlertQueue()?.close(id),
  clear: () => getAlertQueue()?.clear(),
});

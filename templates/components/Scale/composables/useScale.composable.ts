import { inject, onScopeDispose } from "vue";
import { MATCHA_SCALE_KEY } from "../Scale.types";

export interface UseScaleReturn {
  acquire: () => void;
  release: () => void;
}

export const useScale = (): UseScaleReturn => {
  const context = inject(MATCHA_SCALE_KEY, null);

  let isHeld = false;

  const acquire = () => {
    if (!context || isHeld) return;

    isHeld = true;
    context.acquire();
  };

  const release = () => {
    if (!context || !isHeld) return;

    isHeld = false;
    context.release();
  };

  onScopeDispose(release);

  return { acquire, release };
};

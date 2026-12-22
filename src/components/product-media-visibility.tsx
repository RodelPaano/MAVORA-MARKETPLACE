import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";
import type { RefObject } from "react";
import type { ViewInstance } from "react-native";

/** Extra space around the screen so cards near the fold start ready. */
const VISIBILITY_MARGIN = 120;

export type MediaScrollTracker = {
  getScrollY: () => number;
  setScrollY: (scrollY: number) => void;
  subscribe: (listener: () => void) => () => void;
};

/** Small mutable tracker so scroll events do not re-render the whole list. */
export function createMediaScrollTracker(): MediaScrollTracker {
  let scrollY = 0;
  const listeners = new Set<() => void>();

  return {
    getScrollY: () => scrollY,
    setScrollY: (next) => {
      if (next === scrollY) return;
      scrollY = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export const MediaScrollContext = createContext<MediaScrollTracker | null>(null);

/**
 * Tracks whether a card is inside the vertical viewport of its scroll screen.
 * Cards outside a provider stay visible so other screens keep working.
 */
export function useMediaOnScreen(ref: RefObject<ViewInstance | null>) {
  const tracker = useContext(MediaScrollContext);
  const { height: viewportHeight } = useWindowDimensions();
  const [isVisible, setIsVisible] = useState(true);
  const box = useRef({ top: 0, height: 0, measured: false });

  const update = useCallback(() => {
    if (!tracker) {
      setIsVisible(true);
      return;
    }
    const { top, height, measured } = box.current;
    if (!measured) return;

    const scrollY = tracker.getScrollY();
    const next =
      top + height > scrollY - VISIBILITY_MARGIN &&
      top < scrollY + viewportHeight + VISIBILITY_MARGIN;
    setIsVisible((previous) => (previous === next ? previous : next));
  }, [tracker, viewportHeight]);

  const measure = useCallback(() => {
    const node = ref.current;
    if (!tracker) {
      setIsVisible(true);
      return;
    }
    if (!node) return;

    node.measureInWindow((_x, y, _width, height) => {
      box.current = {
        top: y + tracker.getScrollY(),
        height,
        measured: height > 0,
      };
      update();
    });
  }, [ref, tracker, update]);

  useEffect(() => {
    if (!tracker) return;
    return tracker.subscribe(update);
  }, [tracker, update]);

  useEffect(() => {
    measure();
  }, [measure]);

  const onLayout = useCallback(() => {
    measure();
  }, [measure]);

  return { isVisible, onLayout };
}

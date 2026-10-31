import { useEffect, useRef } from "react";
import { normalizeRefs, resolveElement } from "./normalizeRefs";
import type { ClickOutsideEvent, ClickOutsideEventName, ElementRefInput, UseClickOutsideOptions } from "./types";

const DEFAULT_EVENTS: ClickOutsideEventName[] = ["mousedown", "touchstart"];

export function useClickOutside<T extends HTMLElement = HTMLElement>(
  refs: ElementRefInput<T>,
  handler: (event: ClickOutsideEvent) => void,
  options: UseClickOutsideOptions<T> = {},
): void {
  const latestHandler = useRef(handler);
  const events = options.events ?? DEFAULT_EVENTS;
  const enabled = options.enabled ?? true;
  const ownerDocument = options.ownerDocument ?? (typeof document !== "undefined" ? document : undefined);

  latestHandler.current = handler;

  useEffect(() => {
    if (!enabled || !ownerDocument) {
      return undefined;
    }

    const listener = (event: Event) => {
      const target = event.target;
      const NodeConstructor = ownerDocument.defaultView?.Node;
      if (!NodeConstructor || !(target instanceof NodeConstructor)) {
        return;
      }

      if (isInsideAny(target, refs) || isInsideAny(target, options.ignore)) {
        return;
      }

      latestHandler.current(event as ClickOutsideEvent);
    };

    for (const eventName of events) {
      ownerDocument.addEventListener(eventName, listener, true);
    }

    return () => {
      for (const eventName of events) {
        ownerDocument.removeEventListener(eventName, listener, true);
      }
    };
  }, [enabled, events, ownerDocument, options.ignore, refs]);
}

function isInsideAny<T extends HTMLElement>(target: Node, refs: ElementRefInput<T> | undefined): boolean {
  return normalizeRefs(refs).some((ref) => {
    const element = resolveElement(ref);
    return Boolean(element && (element === target || element.contains(target)));
  });
}

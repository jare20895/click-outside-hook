import type { RefCallback } from "react";
import type { ElementRef, ElementRefInput } from "./types";

const callbackNodes = new WeakMap<Function, HTMLElement>();

export function normalizeRefs<T extends HTMLElement>(input: ElementRefInput<T> | undefined): Array<ElementRef<T>> {
  if (!input) {
    return [];
  }
  return Array.isArray(input) ? input : [input];
}

export function resolveElement<T extends HTMLElement>(ref: ElementRef<T>): T | null {
  if (!ref) {
    return null;
  }
  if (typeof ref === "function") {
    return (callbackNodes.get(ref) as T | undefined) ?? null;
  }
  if ("current" in ref) {
    return ref.current;
  }
  return ref;
}

export function trackCallbackRef<T extends HTMLElement>(ref: RefCallback<T>): RefCallback<T> {
  const tracked: RefCallback<T> = (node) => {
    if (node) {
      callbackNodes.set(ref, node);
      callbackNodes.set(tracked, node);
    } else {
      callbackNodes.delete(ref);
      callbackNodes.delete(tracked);
    }
    ref(node);
  };
  return tracked;
}

import type { RefCallback, RefObject } from "react";

export type ClickOutsideEventName = keyof DocumentEventMap;
export type ClickOutsideEvent = DocumentEventMap[ClickOutsideEventName];

export type ElementRef<T extends HTMLElement = HTMLElement> =
  | RefObject<T | null>
  | RefCallback<T>
  | T
  | null;

export type ElementRefInput<T extends HTMLElement = HTMLElement> =
  | ElementRef<T>
  | Array<ElementRef<T>>;

export type UseClickOutsideOptions<T extends HTMLElement = HTMLElement> = {
  events?: ClickOutsideEventName[];
  enabled?: boolean;
  ignore?: ElementRefInput<T>;
  ownerDocument?: Document;
};

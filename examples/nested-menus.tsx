import { useRef } from "react";
import { useClickOutside } from "click-outside-hook";

export function NestedMenusExample({ close }: { close: () => void }) {
  const parentMenuRef = useRef<HTMLDivElement>(null);
  const portalSubmenuRef = useRef<HTMLDivElement>(null);

  useClickOutside(parentMenuRef, close, {
    ignore: portalSubmenuRef,
  });

  return (
    <>
      <div ref={parentMenuRef}>Parent menu</div>
      <div ref={portalSubmenuRef}>Portal-rendered submenu</div>
    </>
  );
}

import { useRef, useState } from "react";
import { useClickOutside } from "click-outside-hook";

export function DropdownExample() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useClickOutside(menuRef, () => setOpen(false), { enabled: open });

  return (
    <div ref={menuRef}>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Toggle menu
      </button>
      {open ? <div role="menu">Account settings</div> : null}
    </div>
  );
}

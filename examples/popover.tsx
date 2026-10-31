import { useRef, useState } from "react";
import { useClickOutside } from "click-outside-hook";

export function PopoverExample() {
  const [open, setOpen] = useState(true);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useClickOutside<HTMLElement>([triggerRef, panelRef], () => setOpen(false), { enabled: open });

  return (
    <>
      <button ref={triggerRef} type="button" onClick={() => setOpen(true)}>
        Details
      </button>
      {open ? <div ref={panelRef}>Popover content</div> : null}
    </>
  );
}

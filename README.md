# click-outside-hook

`click-outside-hook` exports a single React hook for detecting outside mouse and touch interactions around dropdowns, popovers, menus, and modals.

## Install

Build the GitHub source release with Node.js 22.12 or later (validated on Node.js 24.13.0):

```bash
git clone https://github.com/jare20895/click-outside-hook
cd click-outside-hook
npm ci
npm run check
npm pack
```

In your React application, install the generated archive:

```bash
npm install /absolute/path/to/click-outside-hook/click-outside-hook-0.1.0.tgz
```

React is a peer dependency; release tests use React 19. No npm registry publication is assumed.

## Usage

```tsx
import { useRef, useState } from "react";
import { useClickOutside } from "click-outside-hook";

export function Dropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useClickOutside(ref, () => setOpen(false), { enabled: open });

  return <div ref={ref}>{open ? "Menu" : null}</div>;
}
```

## API

```ts
useClickOutside(refs, handler, options?)
// For mixed element types such as a button and a div:
useClickOutside<HTMLElement>([triggerRef, panelRef], handler, options?)
```

- `refs`: one ref, element, tracked callback ref, or an array of refs/elements.
- `handler`: called with the native DOM event when the interaction starts outside every tracked element.
- `options.events`: defaults to `["mousedown", "touchstart"]`.
- `options.enabled`: when `false`, listeners are not attached.
- `options.ignore`: refs or elements that should be treated as inside, useful for portal roots or nested menus.
- `options.ownerDocument`: optional document override for tests or embedded documents.

Callback refs can be tracked with `trackCallbackRef`:

```tsx
const callbackRef = trackCallbackRef<HTMLDivElement>((node) => {
  // optional local callback ref work
});

useClickOutside(callbackRef, close);
```

## Edge Cases

- Uses capture-phase document listeners so stopped React bubble handlers do not hide outside interactions.
- Supports multiple refs and ignored portal roots.
- Uses `mousedown` and `touchstart` by default so drag release outside does not create a delayed close signal.
- If a referenced element has been removed, the hook safely ignores that ref.
- Iframe clicks do not bubble to the parent document; `ownerDocument` attaches listeners to one same-origin embedded document. It does not monitor both documents or bypass cross-origin restrictions.
- Server rendering does not attach listeners and does not require a global `document`.
- Portal roots are not detected automatically: pass them in `refs` or `ignore`.
- This hook does not implement Escape dismissal, focus management, keyboard navigation, or accessible names.
- Shadow DOM composed paths and real-device touch behavior are not validated.

## Bundle Size

See [validation.md](validation.md) for the measured release bundle size, tests, and audit results. Size is not a runtime performance benchmark.

The source is MIT licensed.

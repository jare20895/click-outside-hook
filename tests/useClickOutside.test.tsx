import { fireEvent, render, screen } from "@testing-library/react";
import { createPortal } from "react-dom";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRef, useState } from "react";
import { trackCallbackRef, useClickOutside } from "../src";

afterEach(() => {
  document.body.innerHTML = "";
});

function SingleRefHarness({
  enabled = true,
  onOutside,
}: {
  enabled?: boolean;
  onOutside: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, onOutside, { enabled });
  return (
    <>
      <div data-testid="inside" ref={ref}>
        menu
      </div>
      <button type="button">outside</button>
    </>
  );
}

describe("useClickOutside", () => {
  it("fires when mousedown happens outside the target ref", () => {
    const onOutside = vi.fn();
    render(<SingleRefHarness onOutside={onOutside} />);

    fireEvent.mouseDown(screen.getByRole("button"));

    expect(onOutside).toHaveBeenCalledTimes(1);
  });

  it("does not fire when mousedown happens inside the target ref", () => {
    const onOutside = vi.fn();
    render(<SingleRefHarness onOutside={onOutside} />);

    fireEvent.mouseDown(screen.getByTestId("inside"));

    expect(onOutside).not.toHaveBeenCalled();
  });

  it("supports multiple refs", () => {
    const onOutside = vi.fn();

    function Harness() {
      const first = useRef<HTMLDivElement>(null);
      const second = useRef<HTMLDivElement>(null);
      useClickOutside([first, second], onOutside);
      return (
        <>
          <div data-testid="first" ref={first} />
          <div data-testid="second" ref={second} />
          <button type="button">outside</button>
        </>
      );
    }

    render(<Harness />);

    fireEvent.mouseDown(screen.getByTestId("second"));
    fireEvent.mouseDown(screen.getByRole("button"));

    expect(onOutside).toHaveBeenCalledTimes(1);
  });

  it("respects enabled false", () => {
    const onOutside = vi.fn();
    render(<SingleRefHarness enabled={false} onOutside={onOutside} />);

    fireEvent.mouseDown(screen.getByRole("button"));

    expect(onOutside).not.toHaveBeenCalled();
  });

  it("treats ignored refs as inside, including portal roots", () => {
    const onOutside = vi.fn();
    const portalRoot = document.createElement("div");
    document.body.appendChild(portalRoot);

    function Harness() {
      const menuRef = useRef<HTMLDivElement>(null);
      const portalRef = useRef<HTMLDivElement>(null);
      useClickOutside(menuRef, onOutside, { ignore: portalRef });
      return (
        <>
          <div data-testid="menu" ref={menuRef} />
          {createPortal(<div data-testid="portal-content" ref={portalRef} />, portalRoot)}
          <button type="button">outside</button>
        </>
      );
    }

    render(<Harness />);

    fireEvent.mouseDown(screen.getByTestId("portal-content"));
    fireEvent.mouseDown(screen.getByRole("button"));

    expect(onOutside).toHaveBeenCalledTimes(1);
  });

  it("updates handler without reattaching listeners", () => {
    const addSpy = vi.spyOn(document, "addEventListener");
    const removeSpy = vi.spyOn(document, "removeEventListener");
    const first = vi.fn();
    const second = vi.fn();

    function Harness() {
      const ref = useRef<HTMLDivElement>(null);
      const [handler, setHandler] = useState(() => first);
      useClickOutside(ref, handler);
      return (
        <>
          <div ref={ref} />
          <button type="button" onClick={() => setHandler(() => second)}>
            swap
          </button>
          <span data-testid="outside">outside</span>
        </>
      );
    }

    render(<Harness />);
    const addCount = addSpy.mock.calls.length;
    fireEvent.click(screen.getByRole("button"));
    fireEvent.mouseDown(screen.getByTestId("outside"));

    expect(addSpy.mock.calls.length).toBe(addCount);
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it("removes listeners on unmount", () => {
    const addSpy = vi.spyOn(document, "addEventListener");
    const removeSpy = vi.spyOn(document, "removeEventListener");

    const { unmount } = render(<SingleRefHarness onOutside={vi.fn()} />);
    unmount();

    expect(removeSpy.mock.calls.length).toBeGreaterThanOrEqual(addSpy.mock.calls.length);
    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it("supports tracked callback refs", () => {
    const onOutside = vi.fn();

    function Harness() {
      const callback = trackCallbackRef<HTMLDivElement>(() => undefined);
      useClickOutside(callback, onOutside);
      return (
        <>
          <div data-testid="inside" ref={callback} />
          <button type="button">outside</button>
        </>
      );
    }

    render(<Harness />);

    fireEvent.mouseDown(screen.getByTestId("inside"));
    fireEvent.mouseDown(screen.getByRole("button"));

    expect(onOutside).toHaveBeenCalledTimes(1);
  });
});


describe("release regressions", () => {
  it("renders on the server without a global document", () => {
    vi.stubGlobal("document", undefined);
    Reflect.deleteProperty(globalThis, "document");
    try {
      expect(() => renderToString(<SingleRefHarness onOutside={vi.fn()} />)).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("recognizes targets in the configured iframe document", () => {
    const iframe = document.createElement("iframe");
    document.body.appendChild(iframe);
    const embedded = iframe.contentDocument!;
    const inside = embedded.createElement("div");
    const outside = embedded.createElement("button");
    embedded.body.append(inside, outside);
    const onOutside = vi.fn();
    function Harness() {
      useClickOutside(inside, onOutside, { ownerDocument: embedded });
      return null;
    }
    const { unmount } = render(<Harness />);
    fireEvent.mouseDown(inside);
    expect(onOutside).not.toHaveBeenCalled();
    fireEvent.mouseDown(outside);
    expect(onOutside).toHaveBeenCalledTimes(1);
    fireEvent.mouseDown(document.body);
    expect(onOutside).toHaveBeenCalledTimes(1);
    unmount();
    fireEvent.mouseDown(outside);
    expect(onOutside).toHaveBeenCalledTimes(1);
  });

  it("detects outside touch interactions but ignores inside touches", () => {
    const onOutside = vi.fn();
    render(<SingleRefHarness onOutside={onOutside} />);
    fireEvent.touchStart(screen.getByTestId("inside"));
    expect(onOutside).not.toHaveBeenCalled();
    fireEvent.touchStart(screen.getByRole("button"));
    expect(onOutside).toHaveBeenCalledTimes(1);
  });

  it("observes outside events before a bubble listener stops propagation", () => {
    const onOutside = vi.fn();
    render(<SingleRefHarness onOutside={onOutside} />);
    const outside = screen.getByRole("button");
    outside.addEventListener("mousedown", (event) => event.stopPropagation());
    fireEvent.mouseDown(outside);
    expect(onOutside).toHaveBeenCalledTimes(1);
  });
});

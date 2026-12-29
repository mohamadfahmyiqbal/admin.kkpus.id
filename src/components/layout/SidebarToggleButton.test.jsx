import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import SidebarToggleButton from "./SidebarToggleButton";

describe("SidebarToggleButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders toggle button with correct ARIA attributes when closed", () => {
    const onClick = vi.fn();
    render(<SidebarToggleButton sidebarShown={false} onClick={onClick} />);

    const btn = screen.getByRole("button", { name: "Toggle sidebar" });
    expect(btn).toHaveAttribute("aria-controls", "sidebar-drawer");
    expect(btn).toHaveAttribute("aria-expanded", "false");
    expect(btn).not.toHaveClass("is-open");
  });

  it("renders toggle button with correct ARIA attributes when open", () => {
    const onClick = vi.fn();
    render(<SidebarToggleButton sidebarShown={true} onClick={onClick} />);

    const btn = screen.getByRole("button", { name: "Toggle sidebar" });
    expect(btn).toHaveAttribute("aria-expanded", "true");
    expect(btn).toHaveClass("is-open");
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn();
    render(<SidebarToggleButton sidebarShown={false} onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: "Toggle sidebar" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders icon SVG when closed and when open", () => {
    const { container, rerender } = render(
      <SidebarToggleButton sidebarShown={false} onClick={vi.fn()} />,
    );

    // Phosphor-react icons render as SVG elements inside the button
    expect(container.querySelector("svg")).not.toBeNull();

    rerender(<SidebarToggleButton sidebarShown={true} onClick={vi.fn()} />);
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(0);
  });

  it("has type button and is not a submit button", () => {
    render(<SidebarToggleButton sidebarShown={false} onClick={vi.fn()} />);

    const btn = screen.getByRole("button", { name: "Toggle sidebar" });
    expect(btn).toHaveAttribute("type", "button");
  });
});

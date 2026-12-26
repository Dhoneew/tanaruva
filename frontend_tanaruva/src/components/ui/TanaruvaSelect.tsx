"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface TanaruvaSelectOption {
  readonly value: string;
  readonly label: string;
}

export interface TanaruvaSelectProps {
  id?: string;
  name?: string;
  ariaLabel?: string;
  options: readonly TanaruvaSelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: "field" | "inline";
  className?: string;
  menuMinWidth?: number;
  disabled?: boolean;
}

const POPOVER_EASE = [0.16, 1, 0.3, 1] as const;

interface MenuPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  openUpward: boolean;
}

function emptySubscribe() {
  return () => {};
}
function getClientTrue() {
  return true;
}
function getServerFalse() {
  return false;
}

/**
 * TanaruvaSelect — Dropdown custom yang mempertahankan 100% bentuk trigger & form parity (<input type="hidden">),
 * sekaligus mengganti popup & hover state biru jadul bawaan OS dengan popover krem (#FFFBF5) borderless
 * dan hover hijau sage lembut (#DCEEC9 / teks #1E4D16) sesuai Design System Tanaruva.
 */
export function TanaruvaSelect({
  id,
  name,
  ariaLabel,
  options,
  value,
  defaultValue,
  onChange,
  variant = "field",
  className = "",
  menuMinWidth = 200,
  disabled = false,
}: TanaruvaSelectProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    getClientTrue,
    getServerFalse
  );
  const listboxId = React.useId();

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState<string>(
    () => defaultValue ?? options[0]?.value ?? ""
  );
  const currentValue = isControlled ? value : internalValue;

  const [open, setOpen] = React.useState(false);
  const [highlightedIdx, setHighlightedIdx] = React.useState<number>(0);
  const [menuPos, setMenuPos] = React.useState<MenuPosition | null>(null);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const selectedIndex = React.useMemo(() => {
    const idx = options.findIndex((o) => o.value === currentValue);
    return idx >= 0 ? idx : 0;
  }, [currentValue, options]);

  const selectedOption = options[selectedIndex] ?? options[0];

  const computeMenuPosition = React.useCallback((): MenuPosition | null => {
    const trigger = triggerRef.current;
    if (!trigger) return null;
    const rect = trigger.getBoundingClientRect();
    const estimatedH = Math.min(268, options.length * 42 + 12);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUpward = spaceBelow < estimatedH && spaceAbove > spaceBelow;

    const width =
      variant === "field"
        ? Math.max(rect.width, 180)
        : Math.max(rect.width + 24, menuMinWidth);

    const maxLeft = Math.max(12, window.innerWidth - width - 12);
    const left = Math.max(12, Math.min(rect.left, maxLeft));

    if (openUpward) {
      return {
        bottom: window.innerHeight - rect.top + 6,
        left,
        width,
        openUpward: true,
      };
    }

    return {
      top: rect.bottom + 6,
      left,
      width,
      openUpward: false,
    };
  }, [menuMinWidth, options.length, variant]);

  const openMenu = React.useCallback(() => {
    if (disabled) return;
    const pos = computeMenuPosition();
    if (!pos) return;
    setMenuPos(pos);
    setHighlightedIdx(selectedIndex);
    setOpen(true);
  }, [computeMenuPosition, disabled, selectedIndex]);

  const closeMenu = React.useCallback(() => {
    setOpen(false);
  }, []);

  const commitValue = React.useCallback(
    (nextVal: string) => {
      if (!isControlled) {
        setInternalValue(nextVal);
      }
      onChange?.(nextVal);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [isControlled, onChange]
  );

  // Tutup saat klik di luar, Escape, resize, atau scroll halaman (bukan scroll internal daftar opsi)
  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
    };

    const handleScroll = (e: Event) => {
      const target = e.target as Node | null;
      if (target && menuRef.current?.contains(target)) {
        return;
      }
      closeMenu();
    };

    const handleResize = () => {
      const pos = computeMenuPosition();
      if (pos) setMenuPos(pos);
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [closeMenu, computeMenuPosition, open]);

  // Gulir item aktif ke dalam pandangan saat menu dibuka atau dinavigasi keyboard
  React.useEffect(() => {
    if (!open || !menuRef.current) return;
    const activeEl = menuRef.current.querySelector<HTMLElement>(
      `[data-option-index="${highlightedIdx}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [highlightedIdx, open]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (
        e.key === "Enter" ||
        e.key === " " ||
        e.key === "ArrowDown" ||
        e.key === "ArrowUp"
      ) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlightedIdx(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHighlightedIdx(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const picked = options[highlightedIdx];
      if (picked) commitValue(picked.value);
    } else if (e.key === "Tab") {
      closeMenu();
    }
  };

  const triggerClasses =
    variant === "field"
      ? [
          "flex min-h-12 w-full items-center justify-between gap-3 rounded-[14px] bg-surface-soft px-4 text-left text-sm font-medium text-ink transition-colors hover:bg-surface-sage focus-visible:outline-2 focus-visible:outline-forest cursor-pointer disabled:pointer-events-none disabled:opacity-50",
          className,
        ]
          .filter(Boolean)
          .join(" ")
      : [
          "inline-flex min-h-9 items-center gap-1.5 rounded-full bg-transparent pr-0.5 text-left text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest cursor-pointer disabled:pointer-events-none disabled:opacity-50",
          className,
        ]
          .filter(Boolean)
          .join(" ");

  const menuPortal = isClient
    ? createPortal(
        <AnimatePresence>
          {open && menuPos ? (
            <motion.div
              ref={menuRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : {
                      opacity: 0,
                      y: menuPos.openUpward ? 6 : -6,
                      scale: 0.98,
                    }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: menuPos.openUpward ? 4 : -4,
                      scale: 0.98,
                    }
              }
              transition={
                prefersReduced
                  ? { duration: 0.08 }
                  : { duration: 0.18, ease: POPOVER_EASE }
              }
              style={{
                position: "fixed",
                top: menuPos.top,
                bottom: menuPos.bottom,
                left: menuPos.left,
                width: menuPos.width,
              }}
              className="z-[90] max-h-[264px] overflow-y-auto rounded-[16px] bg-surface p-1.5 shadow-popover"
            >
                {options.map((opt, idx) => {
                  const isSelected = opt.value === currentValue;
                  const isHighlighted = idx === highlightedIdx;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      data-option-index={idx}
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        commitValue(opt.value);
                      }}
                      className={[
                        "flex min-h-10 w-full items-center justify-between gap-2.5 rounded-[11px] px-3 py-2 text-left text-sm transition-colors duration-150 cursor-pointer",
                        isHighlighted
                          ? "bg-sage text-forest font-semibold"
                          : isSelected
                            ? "bg-aman-soft text-forest font-semibold"
                            : "bg-transparent text-ink font-medium",
                      ].join(" ")}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected ? (
                        <Check
                          className="h-4 w-4 shrink-0 text-forest"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </motion.div>
            ) : null}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      {name ? <input type="hidden" name={name} value={currentValue} /> : null}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listboxId : undefined}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={triggerClasses}
      >
        <span className="truncate">{selectedOption?.label ?? ""}</span>
        <ChevronDown
          aria-hidden="true"
          className={[
            "h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200",
            open ? "rotate-180 text-forest" : "",
          ].join(" ")}
        />
      </button>
      {menuPortal}
    </>
  );
}

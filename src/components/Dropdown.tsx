import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import "../css/Dropdown.css";

type DropdownOption = {
  value: string;
  label: string;
};

type DropdownProps = {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
};

function Dropdown({ label, value, options, onChange }: DropdownProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: "", time: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [popup, setPopup] = useState({ above: false, height: 320 });
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = options[selectedIndex];
  const active = Math.max(0, Math.min(activeIndex, options.length - 1));

  function close() {
    setIsOpen(false);
    typeahead.current.text = "";
  }

  function open() {
    setActiveIndex(Math.max(0, selectedIndex));
    setIsOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (option && option.value !== value) onChange(option.value);
    close();
  }

  useEffect(() => {
    if (!isOpen) return;
    function handleOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsOpen(false);
        typeahead.current.text = "";
      }
    }
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    function positionMenu() {
      if (!triggerRef.current) return;
      const bounds = triggerRef.current.getBoundingClientRect();
      const below = window.innerHeight - bounds.bottom - 12;
      const above = bounds.top - 12;
      const openAbove = below < 240 && above > below;
      const height = Math.max(48, Math.min(320, openAbove ? above : below));
      setPopup((previous) => previous.above === openAbove && previous.height === height
        ? previous
        : { above: openAbove, height });
    }
    positionMenu();
    window.addEventListener("resize", positionMenu);
    window.addEventListener("scroll", positionMenu, true);
    return () => {
      window.removeEventListener("resize", positionMenu);
      window.removeEventListener("scroll", positionMenu, true);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen || !listRef.current) return;
    const option = document.getElementById(`${listId}-${active}`);
    if (!option) return;
    const listBounds = listRef.current.getBoundingClientRect();
    const optionBounds = option.getBoundingClientRect();
    if (optionBounds.top < listBounds.top + 6) {
      listRef.current.scrollTop += optionBounds.top - listBounds.top - 6;
    } else if (optionBounds.bottom > listBounds.bottom - 6) {
      listRef.current.scrollTop += optionBounds.bottom - listBounds.bottom + 6;
    }
  }, [isOpen, active, listId, popup.height]);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.ctrlKey || event.metaKey || options.length === 0) return;
    const last = options.length - 1;
    if (event.key === "Tab") {
      if (isOpen) choose(active);
      return;
    }
    if (event.key === "Escape") {
      if (isOpen) event.preventDefault();
      close();
      return;
    }
    if (event.altKey && event.key === "ArrowUp") {
      event.preventDefault();
      if (isOpen) choose(active);
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End", "PageDown", "PageUp"].includes(event.key)) {
      event.preventDefault();
      const current = isOpen ? active : Math.max(0, selectedIndex);
      let next = current;
      if (event.key === "ArrowDown" && isOpen) next = Math.min(last, current + 1);
      if (event.key === "ArrowUp") next = isOpen ? Math.max(0, current - 1) : 0;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = last;
      if (event.key === "PageDown") next = Math.min(last, current + 10);
      if (event.key === "PageUp") next = Math.max(0, current - 10);
      setActiveIndex(next);
      setIsOpen(true);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (isOpen) choose(active);
      else open();
      return;
    }
    if (event.key.length === 1 && !event.altKey) {
      event.preventDefault();
      const now = Date.now();
      const text = (now - typeahead.current.time < 650 ? typeahead.current.text : "") + event.key.toLowerCase();
      typeahead.current = { text, time: now };
      const repeated = [...text].every((letter) => letter === text[0]);
      const query = repeated ? text[0] : text;
      const start = query.length === 1 ? (isOpen ? active : selectedIndex) + 1 : 0;
      for (let offset = 0; offset < options.length; offset += 1) {
        const index = (start + offset + options.length) % options.length;
        if (options[index].label.toLowerCase().startsWith(query)) {
          setActiveIndex(index);
          break;
        }
      }
      setIsOpen(true);
    }
  }

  return (
    <div
      className="dropdown"
      ref={rootRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <span className="dropdown-label" id={labelId}>{label}</span>
      <div className="dropdown-control">
        <button
          type="button"
          className="dropdown-trigger"
          ref={triggerRef}
          role="combobox"
          aria-labelledby={labelId}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listId : undefined}
          aria-activedescendant={isOpen ? `${listId}-${active}` : undefined}
          disabled={options.length === 0}
          onClick={() => isOpen ? close() : open()}
          onKeyDown={handleKeyDown}
        >
          <span className="dropdown-value">
            <span className="dropdown-dot" data-type={value || undefined} aria-hidden="true" />
            {selectedOption?.label ?? "Select an option"}
          </span>
          <svg className="dropdown-chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {isOpen && (
          <ul
            className="dropdown-menu"
            id={listId}
            ref={listRef}
            role="listbox"
            aria-labelledby={labelId}
            data-above={popup.above}
            style={{ maxHeight: popup.height }}
          >
            {options.map((option, index) => (
              <li
                className="dropdown-option"
                id={`${listId}-${index}`}
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                data-active={index === active}
                data-type={option.value || undefined}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  choose(index);
                  triggerRef.current?.focus();
                }}
              >
                <span className="dropdown-dot" aria-hidden="true" />
                <span>{option.label}</span>
                {option.value === value && <span className="dropdown-check" aria-hidden="true">✓</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dropdown;

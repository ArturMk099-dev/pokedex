import { useId, useLayoutEffect, useEffect, useRef, useState } from "react";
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
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [opensAbove, setOpensAbove] = useState(false);
  const [menuHeight, setMenuHeight] = useState(320);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = options[selectedIndex];
  function open() {
    setActiveIndex(Math.max(0, selectedIndex));
    setIsOpen(true);
  }
  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent) {
      if (
        rootRef.current &&
        event.target instanceof Node &&
        !rootRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, options.length - 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const option = options[activeIndex];
        if (option) {
          onChange(option.value);
          setIsOpen(false);
        }
      }
      if (event.key === "Home") {
        event.preventDefault();
        setActiveIndex(0);
      }
      if (event.key === "End") {
        event.preventDefault();
        setActiveIndex(options.length - 1);
      }
      if (event.key === "Tab") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, activeIndex, options, onChange]);
  useLayoutEffect(() => {
    if (!isOpen) return;

    function positionMenu() {
      const button = triggerRef.current;
      if (!button) return;

      const bounds = button.getBoundingClientRect();
      const above = bounds.top - 12;
      const below = window.innerHeight - bounds.bottom - 12;

      const shouldOpenAbove = below < 320 && above > below;
      const availableHeight = shouldOpenAbove ? above : below;

      setOpensAbove(shouldOpenAbove);
      setMenuHeight(Math.max(0, Math.min(320, availableHeight)));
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
    const list = listRef.current;
    const option = list?.children[activeIndex];
    if (!isOpen || !list || !option) return;
    const listBounds = list.getBoundingClientRect();
    const optionBounds = option.getBoundingClientRect();
    const topLimit = listBounds.top + 6;
    const bottomLimit = listBounds.bottom - 6;

    if (optionBounds.top < topLimit) {
      list.scrollTop -= topLimit - optionBounds.top;
    } else if (optionBounds.bottom > bottomLimit) {
      list.scrollTop += optionBounds.bottom - bottomLimit;
    }
  }, [isOpen, activeIndex, menuHeight]);
  return (
    <div
      className="dropdown"
      ref={rootRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <span className="dropdown-label" id={labelId}>
        {label}
      </span>
      <div className="dropdown-control">
        <button
          ref={triggerRef}
          type="button"
          className="dropdown-trigger"
          role="combobox"
          aria-labelledby={labelId}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listId : undefined}
          aria-activedescendant={
            isOpen ? `${listId}-${activeIndex}` : undefined
          }
          disabled={options.length === 0}
          onClick={() => {
            if (isOpen) setIsOpen(false);
            else open();
          }}
          onKeyDown={(event) => {
            if (
              !isOpen &&
              (event.key === "ArrowDown" || event.key === "ArrowUp")
            ) {
              event.preventDefault();
              event.stopPropagation();
              open();
            }
          }}
        >
          <span className="dropdown-value">
            {selectedOption?.label ?? "Select an option"}
          </span>
          <span className="dropdown-chevron" aria-hidden="true">
            ▾
          </span>
        </button>
        {isOpen && (
          <ul
            className="dropdown-menu"
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={labelId}
            data-above={opensAbove}
            style={{ maxHeight: menuHeight }}
          >
            {options.map((option, index) => (
              <li
                className="dropdown-option"
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={option.value === value}
                data-active={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                {option.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dropdown;

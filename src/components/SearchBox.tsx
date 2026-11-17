"use client";

import { useEffect, useId, useRef, useState } from "react";

type SearchBoxProps<T extends { id: string }> = {
  label: string;
  listLabel: string;
  errorMessage: string;
  emptyMessage: string;
  optionLabel: (item: T) => string;
  searchAction: (text: string) => Promise<T[]>;
  value: T | null;
  onSelect: (item: T | null) => void;
  disabled?: boolean;
  searchOnFocus?: boolean;
  noneLabel?: string;
};

export function SearchBox<T extends { id: string }>({
  label, listLabel, errorMessage, emptyMessage, optionLabel, searchAction, value, onSelect, disabled = false,
  searchOnFocus = false, noneLabel,
}: SearchBoxProps<T>) {
  const listId = useId();
  const selectedId = value?.id ?? "";
  const selectedLabel = value ? optionLabel(value) : "";
  const [previousSelectedLabel, setPreviousSelectedLabel] = useState(selectedLabel);
  const [previousSelectedId, setPreviousSelectedId] = useState(selectedId);
  const [text, setText] = useState(selectedLabel);
  const [matches, setMatches] = useState<T[]>([]);
  const [searchEmpty, setSearchEmpty] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [listOpen, setListOpen] = useState(false);
  const clearingSelection = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const requestCounter = useRef(0);

  useEffect(() => () => {
    clearTimeout(timer.current);
    requestCounter.current += 1;
  }, []);

  useEffect(() => {
    clearTimeout(timer.current);
    requestCounter.current += 1;
  }, [disabled]);

  useEffect(() => {
    if (clearingSelection.current && !selectedId) {
      clearingSelection.current = false;
      return;
    }
    clearingSelection.current = false;
    clearTimeout(timer.current);
    requestCounter.current += 1;
  }, [selectedLabel, selectedId]);

  if (previousSelectedLabel !== selectedLabel || previousSelectedId !== selectedId) {
    setPreviousSelectedId(selectedId);
    setPreviousSelectedLabel(selectedLabel);
    setText(selectedLabel);
    setMatches([]);
    setActiveIndex(-1);
    setSearchError(false);
    setSearchEmpty(false);
    setListOpen(false);
  }

  function changeText(value: string, clearSelection = true): void {
    if (disabled) return;
    setText(value);
    setMatches([]);
    setActiveIndex(-1);
    setSearchError(false);
    setSearchEmpty(false);
    setListOpen(false);
    clearTimeout(timer.current);
    const request = ++requestCounter.current;
    if (!value.trim()) {
      if (clearSelection) {
        clearingSelection.current = searchOnFocus && Boolean(selectedId);
        onSelect(null);
      }
      if (!searchOnFocus) return;
    }

    timer.current = setTimeout(async () => {
      try {
        const results = await searchAction(value.trim() ? value : "");
        if (request === requestCounter.current) {
          setMatches(results);
          setSearchEmpty(results.length === 0);
          setListOpen(true);
        }
      } catch {
        if (request === requestCounter.current) {
          setSearchError(true);
          setListOpen(Boolean(noneLabel));
        }
      }
    }, value.trim() ? 300 : 0);
  }

  function selectItem(item: T | null): void {
    clearTimeout(timer.current);
    requestCounter.current += 1;
    setText(item ? optionLabel(item) : noneLabel === undefined && value ? optionLabel(value) : "");
    setMatches([]);
    setActiveIndex(-1);
    setSearchError(false);
    setSearchEmpty(false);
    setListOpen(false);
    onSelect(item);
  }

  const options: (T | null)[] = noneLabel === undefined ? matches : [null, ...matches];
  const expanded = !disabled && listOpen && options.length > 0;

  return (
    <div className="relative min-w-0">
      <label htmlFor={`${listId}-input`} className="mb-2 block text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={`${listId}-input`}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          disabled={disabled}
          autoComplete="off"
          maxLength={100}
          value={text}
          onChange={(event) => changeText(event.target.value)}
          onFocus={() => {
            if (searchOnFocus && !text.trim()) changeText("", false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              clearTimeout(timer.current);
              requestCounter.current += 1;
              setMatches([]);
              setActiveIndex(-1);
              setSearchEmpty(false);
              setListOpen(false);
            }
            if (!expanded) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) => (index + 1) % options.length);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => (index <= 0 ? options.length : index) - 1);
            }
            if (event.key === "Enter" && activeIndex >= 0) {
              event.preventDefault();
              selectItem(options[activeIndex]);
            }
          }}
          className="min-h-11 w-full min-w-0 rounded-full border border-border bg-muted px-4 py-2.5 pr-12 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        />
        {(value || text) && (
          <button
            disabled={disabled}
            type="button"
            aria-label={`Clear ${label.toLowerCase()}`}
            title={`Clear ${label.toLowerCase()}`}
            onClick={() => searchOnFocus ? changeText("") : selectItem(null)}
            className="group absolute right-1 top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <span className="flex size-8 items-center justify-center rounded-full group-hover:bg-border">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </span>
          </button>
        )}
      </div>
      {expanded && (
        <ul id={listId} role="listbox" aria-label={listLabel} className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-3xl border border-border bg-card shadow-md">
          {options.map((item, index) => (
            <li key={item ? `item-${item.id}` : "none"} role="presentation">
              <button
                id={`${listId}-${index}`}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                tabIndex={-1}
                onClick={() => selectItem(item)}
                className={`min-h-11 w-full cursor-pointer break-all px-4 py-3 text-left text-sm hover:bg-muted ${index === activeIndex ? "bg-muted" : ""}`}
              >
                {item ? optionLabel(item) : noneLabel}
              </button>
            </li>
          ))}
        </ul>
      )}
      {searchEmpty && emptyMessage && <p role="status" className="mt-2 text-sm text-muted-foreground">{emptyMessage}</p>}
      {searchError && <p role="status" className="mt-2 text-sm text-muted-foreground">{errorMessage}</p>}
    </div>
  );
}

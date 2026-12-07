import React, { useEffect, useId, useRef, useState } from 'react';

/**
 * Modern custom dropdown (replaces the native <select>).
 * options: [{ value, label, meta? }]
 * Keyboard: Enter/Space/ArrowDown opens, Arrow keys move, Enter selects, Esc closes.
 */
export default function GlassSelect({ value, onChange, options, labelledBy }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const trigger = useRef(null);
  const listId = useId();

  const index = Math.max(0, options.findIndex(o => o.value === value));
  const current = options[index];

  useEffect(() => {
    if (!open) return undefined;
    const away = e => {
      if (root.current && !root.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const pick = i => {
    onChange(options[i].value);
    setOpen(false);
    trigger.current?.focus();
  };

  const onKeyDown = e => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setActive(index);
        setOpen(true);
      } else {
        const step = e.key === 'ArrowDown' ? 1 : -1;
        setActive(a => (a + step + options.length) % options.length);
      }
    } else if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      pick(active);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div className={`gs${open ? ' open' : ''}`} ref={root} onKeyDown={onKeyDown}>
      <button
        ref={trigger}
        type="button"
        className="gs-trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelledBy}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => {
          setActive(index);
          setOpen(o => !o);
        }}
      >
        <span className="gs-value">
          <b>{current.label}</b>
          {current.meta && <em>· {current.meta}</em>}
        </span>
        <svg className="gs-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul id={listId} role="listbox" className="gs-list" aria-labelledby={labelledBy}>
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.value === value}
              className={`gs-opt${i === active ? ' active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              <span className="gs-txt">
                <b>{o.label}</b>
                {o.meta && <small>{o.meta}</small>}
              </span>
              <svg className="gs-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
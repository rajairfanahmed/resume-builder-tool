/**
 * HelpHint — small info icon with a tooltip on hover/focus.
 *
 * Usage:
 *   <HelpHint text="Modes change which sections lead the resume." />
 */

import { useId, useState } from 'react';
import { HelpCircle } from 'lucide-react';

const HelpHint = ({ text, size = 13, side = 'top' }) => {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <span
      className="help-hint"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <button
        type="button"
        className="help-hint-trigger"
        aria-describedby={open ? id : undefined}
        aria-label="More information"
        tabIndex={0}
        onClick={(e) => {
          e.preventDefault();
          setOpen((v) => !v);
        }}
      >
        <HelpCircle size={size} />
      </button>
      {open && (
        <span id={id} role="tooltip" className={`help-hint-tip help-hint-tip-${side}`}>
          {text}
        </span>
      )}
    </span>
  );
};

export default HelpHint;

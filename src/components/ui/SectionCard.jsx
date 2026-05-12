/**
 * SectionCard — Collapsible resume section wrapper.
 *
 * Improvements:
 *   - Cleaner header with icon, title, optional description, count badge
 *   - Subtle completion check (does not yell at users)
 *   - Accessible via keyboard, button role, aria-expanded / aria-controls
 *   - Smooth slide-down for content
 */

import { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';

const SectionCard = ({
  id,
  title,
  description,
  icon: Icon,
  children,
  defaultOpen = true,
  badge,
  isCompleted,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const handleHeaderKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen((v) => !v);
    }
  };

  const showCheck = isCompleted || (typeof badge === 'number' && badge > 0);

  return (
    <section id={id} className="clean-card animate-fade-in" style={{ overflow: 'hidden' }}>
      <header
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '0.875rem 1.125rem',
          background: isOpen ? '#f8fafc' : 'transparent',
          borderBottom: isOpen ? '1px solid var(--color-border-subtle)' : '1px solid transparent',
          transition: 'background var(--transition-fast), border-color var(--transition-fast)',
        }}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsOpen((v) => !v)}
          onKeyDown={handleHeaderKeyDown}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flex: 1,
            cursor: 'pointer',
            userSelect: 'none',
            minWidth: 0,
          }}
          aria-expanded={isOpen}
          aria-controls={`${id}-content`}
        >
          {Icon && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 30,
                height: 30,
                borderRadius: 8,
                background: 'var(--color-accent-soft)',
                color: 'var(--color-accent-secondary)',
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              <Icon size={15} />
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3
                style={{
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: 'var(--color-text-primary)',
                  letterSpacing: '-0.01em',
                }}
              >
                {title}
              </h3>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    background: 'var(--color-bg-tertiary)',
                    color: 'var(--color-text-secondary)',
                    padding: '1px 7px',
                    borderRadius: 'var(--radius-full)',
                  }}
                >
                  {badge}
                </span>
              )}
              {showCheck && (
                <CheckCircle2
                  size={14}
                  style={{ color: 'var(--color-success)' }}
                  aria-label="Section complete"
                />
              )}
            </div>
            {description && (
              <p
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--color-text-tertiary)',
                  marginTop: 2,
                  lineHeight: 1.4,
                }}
              >
                {description}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? `Collapse ${title} section` : `Expand ${title} section`}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: 6,
            borderRadius: 6,
            color: 'var(--color-text-tertiary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'background var(--transition-fast), color var(--transition-fast)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-bg-tertiary)'; e.currentTarget.style.color = 'var(--color-text-primary)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text-tertiary)'; }}
        >
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </header>

      {isOpen && (
        <div id={`${id}-content`} className="animate-slide-down" style={{ padding: '1rem 1.125rem 1.125rem 1.125rem' }}>
          {children}
        </div>
      )}
    </section>
  );
};

export default SectionCard;

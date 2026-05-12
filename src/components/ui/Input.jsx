/**
 * Input — Styled text input with label, optional icon, helper hint and error.
 */

const Input = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  hint,
  icon: Icon,
  className = '',
  ...props
}) => {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--color-error)' }}> *</span>}
          {required && <span className="sr-only"> (required)</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--color-text-muted)' }}
            aria-hidden="true"
          >
            <Icon size={15} />
          </div>
        )}
        <input
          id={id}
          type={type}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          className="input-base"
          style={Icon ? { paddingLeft: '2.25rem' } : undefined}
          {...props}
        />
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs" style={{ color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs" role="alert" style={{ color: 'var(--color-error)' }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;

/**
 * TextArea — Styled multi-line text input with label and character count.
 */

const TextArea = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength,
  required = false,
  error,
  hint,
  className = '',
  ...props
}) => {
  const charCount = value ? value.length : 0;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {label}
          {required && <span style={{ color: 'var(--color-error)' }}> *</span>}
        </label>
      )}
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        className="input-base resize-y"
        style={{ minHeight: '4rem' }}
        {...props}
      />
      <div className="flex justify-between items-center">
        {hint && (
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {hint}
          </p>
        )}
        {maxLength && (
          <p
            className="text-xs ml-auto"
            style={{
              color:
                charCount > maxLength * 0.9
                  ? 'var(--color-warning)'
                  : 'var(--color-text-muted)',
            }}
          >
            {charCount}/{maxLength}
          </p>
        )}
      </div>
      {error && (
        <p className="text-xs" style={{ color: 'var(--color-error)' }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default TextArea;

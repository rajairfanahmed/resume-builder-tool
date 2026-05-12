/**
 * Button — Styled button with variant support.
 * Variants: primary, secondary, ghost, danger
 * Sizes: default, sm, xs
 */

const Button = ({
  children,
  variant = 'secondary',
  size,
  icon: Icon,
  iconRight: IconRight,
  className = '',
  ...props
}) => {
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'xs' ? 'btn-xs' : '';
  const variantClass = `btn-${variant}`;
  const isIconOnly = !children && (Icon || IconRight);

  return (
    <button
      className={`btn ${variantClass} ${sizeClass} ${isIconOnly ? 'btn-icon' : ''} ${className}`}
      {...props}
    >
      {Icon && <Icon size={size === 'xs' ? 13 : size === 'sm' ? 14 : 16} />}
      {children}
      {IconRight && <IconRight size={size === 'xs' ? 13 : size === 'sm' ? 14 : 16} />}
    </button>
  );
};

export default Button;

import React from "react";
import PropTypes from "prop-types";
import "./SegmentedControl.css";

const renderIcon = (icon) => {
  if (!icon) return null;
  if (React.isValidElement(icon)) return icon;
  if (typeof icon === "function" || (typeof icon === "object" && icon.$$typeof)) {
    const Icon = icon;
    return <Icon size={16} aria-hidden="true" />;
  }
  return null;
};

/**
 * Shared segmented control / tab strip.
 *
 * variant="tabs"      -> role=tablist with roving tabindex and arrow keys.
 *                        Use for switching content sections or categories.
 * variant="segmented" -> role=group with aria-pressed toggles.
 *                        Use for mutually exclusive status filters.
 */
export default function SegmentedControl({
  options = [],
  value,
  onChange,
  ariaLabel,
  variant = "tabs",
  className = "",
}) {
  const itemRefs = React.useRef([]);
  const isTabs = variant === "tabs";
  const activeIndex = options.findIndex((option) => option.value === value);

  const handleKeyDown = (event) => {
    if (!isTabs || options.length === 0) return;
    const current = activeIndex < 0 ? 0 : activeIndex;
    let nextIndex = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (current + 1) % options.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (current - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = options.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    onChange(options[nextIndex].value);
    itemRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      className={`k-segmented k-segmented--${variant} ${className}`.trim()}
      role={isTabs ? "tablist" : "group"}
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
    >
      {options.map((option, index) => {
        const isActive = option.value === value;
        const isTabbable = isTabs
          ? isActive || (activeIndex < 0 && index === 0)
          : true;
        return (
          <button
            key={option.value}
            ref={(element) => {
              itemRefs.current[index] = element;
            }}
            type="button"
            role={isTabs ? "tab" : undefined}
            aria-selected={isTabs ? isActive : undefined}
            aria-pressed={isTabs ? undefined : isActive}
            tabIndex={isTabs ? (isTabbable ? 0 : -1) : undefined}
            className={`k-segmented__item${isActive ? " is-active" : ""}`}
            onClick={() => onChange(option.value)}
          >
            {option.icon && (
              <span className="k-segmented__icon">{renderIcon(option.icon)}</span>
            )}
            <span className="k-segmented__label">{option.label}</span>
            {option.badge !== undefined &&
              option.badge !== null &&
              option.badge !== 0 && (
                <span className="k-segmented__badge">{option.badge}</span>
              )}
          </button>
        );
      })}
    </div>
  );
}

SegmentedControl.propTypes = {
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
      label: PropTypes.node.isRequired,
      icon: PropTypes.oneOfType([PropTypes.element, PropTypes.elementType]),
      badge: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }),
  ).isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  ariaLabel: PropTypes.string,
  variant: PropTypes.oneOf(["tabs", "segmented"]),
  className: PropTypes.string,
};

SegmentedControl.defaultProps = {
  value: null,
  ariaLabel: "",
  variant: "tabs",
  className: "",
};

export default React.memo(SegmentedControl);
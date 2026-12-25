import React from "react";

// Label, control, hint and error for one field. The child is the input itself.
export default function FormField({ name, label, hint, error, optional, wide, children }) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  return (
    <div className={"form-field" + (wide ? " is-wide" : "") + (error ? " has-error" : "")}>
      <label htmlFor={name}>
        {label} {optional && <span>(optional)</span>}
      </label>
      {React.cloneElement(children, {
        id: name,
        name,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy,
      })}
      {error ? (
        <p className="form-error" id={`${name}-error`}>{error}</p>
      ) : (
        hint && <p className="form-hint" id={`${name}-hint`}>{hint}</p>
      )}
    </div>
  );
}

// A set of options where any number can be picked
export function ChoiceGroup({ name, label, options, selected, onToggle, error, children }) {
  return (
    <fieldset className={"form-field is-wide" + (error ? " has-error" : "")}>
      <legend>{label}</legend>
      <div className="form-choices">
        {options.map(({ value, label: text }, index) => (
          <label key={value}>
            <input
              type="checkbox"
              id={index === 0 ? name : undefined}
              checked={selected.includes(value)}
              onChange={() => onToggle(value)}
              aria-describedby={error ? `${name}-error` : undefined}
            />
            {text}
          </label>
        ))}
        {children}
      </div>
      {error && <p className="form-error" id={`${name}-error`}>{error}</p>}
    </fieldset>
  );
}

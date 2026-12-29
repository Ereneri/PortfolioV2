// Small shared pieces of the visual system.

// Render as any element/component via `as`.
export function Btn({ as: Tag = "button", solid = false, children, ...props }) {
  return <Tag className={`btn${solid ? " btn--solid" : ""}`} {...props}>{children}</Tag>;
}

export const Status = () => <span className="status">In development</span>;

export const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

# 01 · Reusable UI primitives

**Use when** the same Button / Badge / Card / Field appears on several screens, or the codebase has a
component the design should mirror.

**Read first:** `paper_get_guide({topic:'components/creating'})` and `components/using`.
For a codebase mirror also read `components/extracting` and the linking section of creating.

## Contract

- One **definition** (`paper_write_jsx_component`), many **instances** (`paper_write_jsx` importing
  `paper:components/<componentId>`).
- Variants come from **props**: an enum union for size/tone, booleans for flags. Don't fork a new
  component per variant.
- Caller-supplied content is a **slot**: `children?: JSX.Element` plus named slots such as
  `icon?: JSX.Element`. Give them real JSX defaults.
- Settings are value props (`string`, `number`, enum, boolean, color via `@control color`).
- No `onClick`, no hooks. A "pressed" or "selected" look is a boolean/enum prop.
- Change all instances → edit the source (keep `$id`s); one instance → `paper_update_props`;
  one-off → an override only.

## Steps

1. `paper_get_basic_info` → `components`. If a similar component exists, `paper_get_jsx_component`
   and extend it instead of making a parallel one.
2. Author one module: exactly one function component, inline prop types, all props optional, good
   defaults so the thumbnail reads without props.
3. `paper_write_jsx_component` → `createdComponents[0].id`.
4. Place examples with `paper_write_jsx`, e.g.
   `import Button from 'paper:components/<id>';` then `<Button size="sm" icon={<svg …/>}>Save</Button>`.
5. Screenshot each variant (use the variant-gallery recipe if there are more than two).
6. `paper_finish_working_on_nodes`.

## Skeleton

```tsx
export default function Button({
  label = "Save changes",
  size = "md",
  tone = "primary",
  icon,
  children,
}: {
  label?: string;
  /** @option sm Small @option md Medium @option lg Large */
  size?: "sm" | "md" | "lg";
  tone?: "primary" | "secondary" | "danger";
  icon?: JSX.Element;
  children?: JSX.Element;
}) {
  return (
    <button style={{ display: "flex", alignItems: "center", gap: 8, padding: size === "sm" ? "6px 10px" : "10px 16px", borderRadius: 10, background: tone === "primary" ? "var(--color-primary)" : "#ffffff", color: tone === "primary" ? "#ffffff" : "#111111" }}>
      {icon}
      <span>{children ?? label}</span>
    </button>
  );
}
```

- Keep the same element and `$id` across variants (change styles/content, don't conditionally create
  a differently-shaped root).
- Vertical lanes: fixed-width slots with `flexShrink: 0` for icon + trailing action.
- Text defaults worth having: a long-label case.

## Checklist

- [ ] inserted with no props it is recognisable, not blank
- [ ] every enum value and boolean branch screenshotted
- [ ] slots: default content + supplied content both exist and stay layers
- [ ] no rendered layer hand-edited (no accidental overrides)
- [ ] prop docs: `@control color/image`, `@option`, `@min/@max`, `@unit` where relevant
- [ ] response errors checked (isError can be false with `errors`)

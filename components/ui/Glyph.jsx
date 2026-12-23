/**
 * Draws one icon from lucide-react at the size of the surrounding text.
 * Browser code (menus, forms, sliders) imports the few icons it needs and uses
 * this directly; `Icon` looks icons up by name and would bring in all of them.
 *
 * tone: "accent"  brand orange, for light backgrounds (default)
 *       "bright"  lighter brand orange, for dark backgrounds and photos
 *       "inherit" the surrounding text colour
 */
export default function Glyph({ icon: Shape, tone = "accent", className = "", strokeWidth = 1.75, ...rest }) {
  const toneClass = tone === "inherit" ? "" : `ds-icon--${tone}`;
  return (
    <Shape
      size="1em"
      strokeWidth={strokeWidth}
      aria-hidden="true"
      focusable="false"
      className={`ds-icon ${toneClass} ${className}`.trim()}
      {...rest}
    />
  );
}

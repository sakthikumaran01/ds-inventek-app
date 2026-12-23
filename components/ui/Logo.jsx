import { LOGO } from "@/lib/logo.mjs";

/**
 * The logo as part of the page, not as a picture file: it is there at the first
 * paint, and theme.css gives it the right colour for the area it stands on (the
 * dark top of Home in the light theme too). The header draws it; the footer
 * repeats that drawing (`copy`), so the page carries it once.
 * The link around it names it "DS Inventek".
 */
export default function Logo({ copy = false, className }) {
  return (
    <svg viewBox={`0 0 ${LOGO.width} ${LOGO.height}`} width={LOGO.width} height={LOGO.height} className={className} aria-hidden="true" focusable="false">
      {copy ? <use href="#ds-logo" /> : (
        <g id="ds-logo" fillRule="evenodd">
          <path fill="var(--logo-ink)" d={LOGO.inkPath} />
          <path fill={LOGO.orange} d={LOGO.orangePath} />
        </g>
      )}
    </svg>
  );
}

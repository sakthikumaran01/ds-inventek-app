/**
 * The site's one icon set (lucide-react). Replaces the emoji that used to
 * stand in for icons, which rendered differently on every device — on
 * Windows the 🇮🇳 flag showed up as the letters "IN".
 *
 * Icons are referenced by name, both in code and in data/content.json
 * (e.g. "icon": "trophy"). They size to the surrounding font-size (1em),
 * so existing CSS that sized the old emoji keeps working.
 *
 * For server-rendered parts: it writes a plain <svg> from lucide's shape data,
 * so nothing is sent to the browser besides that svg. (Lucide's own components
 * always run in the browser too.) In a "use client" file use `Glyph` instead.
 */
import { createElement } from "react";
import { __iconData as arrowRight } from "lucide-react/icons/arrow-right";
import { __iconData as atom } from "lucide-react/icons/atom";
import { __iconData as award } from "lucide-react/icons/award";
import { __iconData as badgeCheck } from "lucide-react/icons/badge-check";
import { __iconData as battery } from "lucide-react/icons/battery";
import { __iconData as bookOpen } from "lucide-react/icons/book-open";
import { __iconData as bot } from "lucide-react/icons/bot";
import { __iconData as brainCircuit } from "lucide-react/icons/brain-circuit";
import { __iconData as calendar } from "lucide-react/icons/calendar";
import { __iconData as car } from "lucide-react/icons/car";
import { __iconData as chevronDown } from "lucide-react/icons/chevron-down";
import { __iconData as chevronLeft } from "lucide-react/icons/chevron-left";
import { __iconData as chevronRight } from "lucide-react/icons/chevron-right";
import { __iconData as circleAlert } from "lucide-react/icons/circle-exclamation-point";
import { __iconData as circleCheck } from "lucide-react/icons/circle-check";
import { __iconData as circuitBoard } from "lucide-react/icons/circuit-board";
import { __iconData as clock } from "lucide-react/icons/clock";
import { __iconData as cog } from "lucide-react/icons/cog";
import { __iconData as cpu } from "lucide-react/icons/cpu";
import { __iconData as dog } from "lucide-react/icons/dog";
import { __iconData as download } from "lucide-react/icons/download";
import { __iconData as drone } from "lucide-react/icons/drone";
import { __iconData as fileText } from "lucide-react/icons/file-text";
import { __iconData as gamepad } from "lucide-react/icons/gamepad-2";
import { __iconData as gauge } from "lucide-react/icons/gauge";
import { __iconData as globe } from "lucide-react/icons/globe";
import { __iconData as graduationCap } from "lucide-react/icons/graduation-cap";
import { __iconData as hand } from "lucide-react/icons/hand";
import { __iconData as joystick } from "lucide-react/icons/joystick";
import { __iconData as landmark } from "lucide-react/icons/landmark";
import { __iconData as layers } from "lucide-react/icons/layers";
import { __iconData as lightbulb } from "lucide-react/icons/lightbulb";
import { __iconData as listOrdered } from "lucide-react/icons/list-ordered";
import { __iconData as lock } from "lucide-react/icons/lock";
import { __iconData as lockOpen } from "lucide-react/icons/lock-open";
import { __iconData as mail } from "lucide-react/icons/mail";
import { __iconData as mapPin } from "lucide-react/icons/map-pin";
import { __iconData as medal } from "lucide-react/icons/medal";
import { __iconData as messageCircle } from "lucide-react/icons/message-circle";
import { __iconData as microchip } from "lucide-react/icons/microchip";
import { __iconData as moon } from "lucide-react/icons/moon";
import { __iconData as orbit } from "lucide-react/icons/orbit";
import { __iconData as packageBox } from "lucide-react/icons/package";
import { __iconData as partyPopper } from "lucide-react/icons/party-popper";
import { __iconData as phone } from "lucide-react/icons/phone";
import { __iconData as puzzle } from "lucide-react/icons/puzzle";
import { __iconData as radar } from "lucide-react/icons/radar";
import { __iconData as rocket } from "lucide-react/icons/rocket";
import { __iconData as route } from "lucide-react/icons/route";
import { __iconData as satellite } from "lucide-react/icons/satellite";
import { __iconData as scanEye } from "lucide-react/icons/scan-eye";
import { __iconData as school } from "lucide-react/icons/school";
import { __iconData as shieldCheck } from "lucide-react/icons/shield-check";
import { __iconData as smartphone } from "lucide-react/icons/smartphone";
import { __iconData as sparkles } from "lucide-react/icons/sparkles";
import { __iconData as sprout } from "lucide-react/icons/sprout";
import { __iconData as star } from "lucide-react/icons/star";
import { __iconData as sun } from "lucide-react/icons/sun";
import { __iconData as swords } from "lucide-react/icons/swords";
import { __iconData as target } from "lucide-react/icons/target";
import { __iconData as trendingUp } from "lucide-react/icons/trending-up";
import { __iconData as trophy } from "lucide-react/icons/trophy";
import { __iconData as truck } from "lucide-react/icons/truck";
import { __iconData as users } from "lucide-react/icons/users";
import { __iconData as wifi } from "lucide-react/icons/wifi";
import { __iconData as wrench } from "lucide-react/icons/wrench";
import { __iconData as zap } from "lucide-react/icons/zap";

export const ICONS = {
  "arrow-right": arrowRight,
  atom,
  award,
  "badge-check": badgeCheck,
  battery,
  "book-open": bookOpen,
  bot,
  "brain-circuit": brainCircuit,
  calendar,
  car,
  "chevron-down": chevronDown,
  "chevron-left": chevronLeft,
  "chevron-right": chevronRight,
  "circle-alert": circleAlert,
  "circle-check": circleCheck,
  "circuit-board": circuitBoard,
  clock,
  cog,
  cpu,
  dog,
  download,
  drone,
  "file-text": fileText,
  gamepad,
  gauge,
  globe,
  "graduation-cap": graduationCap,
  hand,
  joystick,
  landmark,
  layers,
  lightbulb,
  "list-ordered": listOrdered,
  lock,
  "lock-open": lockOpen,
  mail,
  "map-pin": mapPin,
  medal,
  "message-circle": messageCircle,
  microchip,
  moon,
  orbit,
  package: packageBox,
  "party-popper": partyPopper,
  phone,
  puzzle,
  radar,
  rocket,
  route,
  satellite,
  "scan-eye": scanEye,
  school,
  "shield-check": shieldCheck,
  smartphone,
  sparkles,
  sprout,
  star,
  sun,
  swords,
  target,
  "trending-up": trendingUp,
  trophy,
  truck,
  users,
  wifi,
  wrench,
  zap,
};

/** `tone`: "accent" (default), "bright" or "inherit"; see Glyph. */
export default function Icon({ name, tone = "accent", className = "", strokeWidth = 1.75, ...rest }) {
  const shape = ICONS[name];
  if (!shape) {
    // Unknown name: show it as text rather than nothing, so a typo in
    // content.json is visible instead of silently dropping the icon.
    return name ? <span className={className}>{name}</span> : null;
  }

  const toneClass = tone === "inherit" ? "" : `ds-icon--${tone}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={["ds-icon", toneClass, className].filter(Boolean).join(" ")}
      {...rest}
    >
      {shape.node.map(([tag, { key, ...attrs }]) => createElement(tag, { key, ...attrs }))}
    </svg>
  );
}

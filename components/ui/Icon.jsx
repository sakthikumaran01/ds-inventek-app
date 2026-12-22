/**
 * The site's one icon set (lucide-react). Replaces the emoji that used to
 * stand in for icons, which rendered differently on every device — on
 * Windows the 🇮🇳 flag showed up as the letters "IN".
 *
 * Icons are referenced by name, both in code and in data/content.json
 * (e.g. "icon": "trophy"). They size to the surrounding font-size (1em),
 * so existing CSS that sized the old emoji keeps working.
 *
 * tone: "accent"  brand orange, for light backgrounds (default)
 *       "bright"  lighter brand orange, for dark backgrounds and photos
 *       "inherit" the surrounding text colour
 *
 * Works in both server and client components (no hooks).
 */
import {
  Award,
  BadgeCheck,
  BookOpen,
  Bot,
  CircleAlert,
  CircleCheck,
  Clock,
  Cpu,
  Globe,
  GraduationCap,
  Landmark,
  Lightbulb,
  ListOrdered,
  Lock,
  Mail,
  MapPin,
  Medal,
  Package,
  PartyPopper,
  Phone,
  Rocket,
  Sparkles,
  Sprout,
  TrendingUp,
  Trophy,
  Users,
  Wrench,
  LockOpen,
  Download,
  ArrowRight,
  ShieldCheck,
  CircuitBoard,
  BrainCircuit,
  ScanEye,
  Joystick,
  Swords,
  Gauge,
  Radar,
  Drone,
  Hand,
  Target,
  Zap,
  Cog,
  Satellite,
  Route,
  Orbit,
  Dog,
  Car,
  Atom,
  Wifi,
  Microchip,
  Puzzle,
  FileText,
  Calendar,
  Star,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  MessageCircle,
  School,
  Battery,
  Gamepad2,
  Truck,
  Layers,
  Sun,
  Moon,
  Smartphone,
} from "lucide-react";

export const ICONS = {
  "lock-open": LockOpen,
  download: Download,
  "arrow-right": ArrowRight,
  "shield-check": ShieldCheck,
  "circuit-board": CircuitBoard,
  "brain-circuit": BrainCircuit,
  "scan-eye": ScanEye,
  joystick: Joystick,
  swords: Swords,
  gauge: Gauge,
  radar: Radar,
  drone: Drone,
  hand: Hand,
  target: Target,
  zap: Zap,
  cog: Cog,
  satellite: Satellite,
  route: Route,
  orbit: Orbit,
  dog: Dog,
  car: Car,
  atom: Atom,
  wifi: Wifi,
  microchip: Microchip,
  puzzle: Puzzle,
  "file-text": FileText,
  calendar: Calendar,
  star: Star,
  "chevron-down": ChevronDown,
  "chevron-right": ChevronRight,
  "chevron-left": ChevronLeft,
  "message-circle": MessageCircle,
  school: School,
  battery: Battery,
  gamepad: Gamepad2,
  truck: Truck,
  layers: Layers,
  sun: Sun,
  moon: Moon,
  smartphone: Smartphone,
  award: Award,
  "badge-check": BadgeCheck,
  "book-open": BookOpen,
  bot: Bot,
  "circle-alert": CircleAlert,
  "circle-check": CircleCheck,
  clock: Clock,
  cpu: Cpu,
  globe: Globe,
  "graduation-cap": GraduationCap,
  landmark: Landmark,
  lightbulb: Lightbulb,
  "list-ordered": ListOrdered,
  lock: Lock,
  mail: Mail,
  "map-pin": MapPin,
  medal: Medal,
  package: Package,
  "party-popper": PartyPopper,
  phone: Phone,
  rocket: Rocket,
  sparkles: Sparkles,
  sprout: Sprout,
  "trending-up": TrendingUp,
  trophy: Trophy,
  users: Users,
  wrench: Wrench,
};

export default function Icon({ name, tone = "accent", className = "", strokeWidth = 1.75, ...rest }) {
  const Glyph = ICONS[name];
  if (!Glyph) {
    // Unknown name: show it as text rather than nothing, so a typo in
    // content.json is visible instead of silently dropping the icon.
    return name ? <span className={className}>{name}</span> : null;
  }

  const toneClass = tone === "inherit" ? "" : `ds-icon--${tone}`;
  return (
    <Glyph
      size="1em"
      strokeWidth={strokeWidth}
      aria-hidden="true"
      focusable="false"
      className={`ds-icon ${toneClass} ${className}`.trim()}
      {...rest}
    />
  );
}

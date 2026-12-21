// Shared icon registry — pages store icon names as strings in the CMS (so the
// JSON stays serialisable), then resolve them here on render.

import {
  Shield, ShieldCheck, FlaskConical, FileCheck2, GraduationCap, TrendingUp,
  Package, Microscope, BellRing, CalendarDays, ClipboardCheck, CheckCircle2,
  Award, Lightbulb, Heart, Users, Building2, Globe, Target, Beaker, Tablet,
  Atom, TestTube, Pill, Star, Quote, MapPin, Clock, Globe2, Layers3, Mail, Phone, Truck,
  Leaf, HandHeart, Factory, Stethoscope, BadgeCheck,
} from 'lucide-react'

export const ICONS = {
  shield: Shield,
  shieldcheck: ShieldCheck,
  flask: FlaskConical,
  file: FileCheck2,
  grad: GraduationCap,
  trend: TrendingUp,
  package: Package,
  microscope: Microscope,
  bell: BellRing,
  calendar: CalendarDays,
  clipboard: ClipboardCheck,
  check: CheckCircle2,
  award: Award,
  bulb: Lightbulb,
  heart: Heart,
  users: Users,
  building: Building2,
  globe: Globe,
  target: Target,
  beaker: Beaker,
  tablet: Tablet,
  atom: Atom,
  testtube: TestTube,
  pill: Pill,
  star: Star,
  quote: Quote,
  map: MapPin,
  clock: Clock,
  mail: Mail,
  phone: Phone,
  layers: Layers3,
  earth: Globe2,
  truck: Truck,
  leaf: Leaf,
  care: HandHeart,
  factory: Factory,
  medical: Stethoscope,
  badge: BadgeCheck,
}

export const Icon = ({ name, ...props }) => {
  const Cmp = ICONS[name] || Pill
  return <Cmp {...props} />
}

// Real icons (Lucide), rendered to inline SVG strings. Only the icons we use
// are imported, so the bundle stays small.
import {
    Wallet, HeartCrack, Briefcase, Activity, Users, Layers, Sun, RadioTower, SignalZero, Wifi,
    Flower2, TrendingDown, HeartPulse, PlaneTakeoff, ShieldCheck, GraduationCap, Store, Gem, Baby,
    PlaneLanding, HeartHandshake, House, Sprout, CalendarDays, Hourglass, Handshake, Heart, HandHeart,
    Church, Globe, PersonStanding, Moon, Hammer, Headphones, Laugh, Utensils, Bed, NotebookPen, Shield,
    Soup, CookingPot, Wheat, Flame, Cookie, Leaf, Sunrise, Footprints, CloudRain, Banknote, Glasses,
    Lock, Share2, Link, Copy, ArrowRight, ArrowLeft, RotateCcw, X, Check, BookOpen, Pause, Zap,
    ArrowDown, Volume2, VolumeX, Play, Rewind
} from 'lucide';

const set = {
    wallet: Wallet, 'heart-crack': HeartCrack, briefcase: Briefcase, activity: Activity, users: Users,
    layers: Layers, sun: Sun, 'radio-tower': RadioTower, 'signal-zero': SignalZero, wifi: Wifi,
    flower: Flower2, 'trending-down': TrendingDown, 'heart-pulse': HeartPulse, 'plane-takeoff': PlaneTakeoff,
    'shield-check': ShieldCheck, 'graduation-cap': GraduationCap, store: Store, gem: Gem, baby: Baby,
    'plane-landing': PlaneLanding, 'heart-handshake': HeartHandshake, house: House, sprout: Sprout,
    calendar: CalendarDays, hourglass: Hourglass, handshake: Handshake, heart: Heart, 'hand-heart': HandHeart,
    church: Church, globe: Globe, 'person-standing': PersonStanding, moon: Moon, hammer: Hammer,
    headphones: Headphones, laugh: Laugh, utensils: Utensils, bed: Bed, 'notebook-pen': NotebookPen,
    shield: Shield, soup: Soup, 'cooking-pot': CookingPot, wheat: Wheat, flame: Flame, cookie: Cookie,
    leaf: Leaf, sunrise: Sunrise, footprints: Footprints, 'cloud-rain': CloudRain, banknote: Banknote,
    glasses: Glasses, lock: Lock, share: Share2, link: Link, copy: Copy, 'arrow-right': ArrowRight,
    'arrow-left': ArrowLeft, 'rotate-ccw': RotateCcw, x: X, check: Check, 'book-open': BookOpen,
    pause: Pause, zap: Zap, 'arrow-down': ArrowDown, volume: Volume2, 'volume-x': VolumeX, play: Play, rewind: Rewind
};

const attr = (o) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');

export function icon(name, { size = 20, stroke = 2, cls = '' } = {}) {
    const node = set[name];
    if (!node) return '';
    return `<svg class="ico ${cls}" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${node.map(([tag, a]) => `<${tag} ${attr(a)}/>`).join('')}</svg>`;
}

// Replace <i data-icon="name"></i> placeholders in static HTML.
export function hydrateIcons(root = document) {
    root.querySelectorAll('i[data-icon]').forEach((el) => {
        el.outerHTML = icon(el.dataset.icon, { size: Number(el.dataset.size) || 20, stroke: Number(el.dataset.stroke) || 2 });
    });
}

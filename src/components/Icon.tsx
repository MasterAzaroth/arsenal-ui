import {
  Annoyed, Archive, ArrowLeftRight, ArrowRight, ArrowUp, Ban, Barcode, BookOpen, Brain, Calendar, CalendarDays, Camera, ChartColumn, ChartGantt, Check, ChevronDown, ChevronLeft,
  ChevronRight, ChevronUp, Circle, CircleCheck, ClipboardPaste, Clock, CloudFog, Coins, Copy, Crown, Delete, Download, Droplet, Dumbbell, Ellipsis, Flame, Frown, GitFork, GripVertical, Guitar, Hammer, HeartPulse, Hexagon, House, Inbox,
  Info, Laugh, Layers, LayoutTemplate, Leaf, Link, List, ListFilter, ListIndentDecrease, ListIndentIncrease, LocateFixed, Lock, Map as MapSheet, Meh, Minus, Moon, NotebookText, Palette, Pause, Pencil, Pin, Play, Plus, Repeat, Ruler, Scale, Search, Settings, Share,
  SkipForward, Smile, Sparkles, Split, Square, Star, SwitchCamera, Target, Trash2, TreeDeciduous, TriangleAlert, Trophy, Undo2, Upload, User, Users, Utensils, Volume2, X, type LucideIcon,
} from 'lucide-react';
import { ICON_STROKE, type iconSizes } from '../tokens.ts';

/** One set for all apps. Named after what they mean here, so a picture can change in one place. */
const ICONS = {
  add: Plus, alert: TriangleAlert, archive: Archive, arrowRight: ArrowRight, back: ChevronLeft, backspace: Delete, barcode: Barcode, block: Ban, body: HeartPulse, book: BookOpen,
  calendar: Calendar, camera: Camera, cards: Layers, chart: ChartColumn, check: Check, chevronLeft: ChevronLeft, chevronRight: ChevronRight, circle: Circle, clock: Clock, close: X, copy: Copy, craft: Hammer, creative: Palette,
  crown: Crown, dots: Ellipsis, down: ChevronDown, drop: Droplet, dumbbell: Dumbbell, edit: Pencil, filter: ListFilter, flame: Flame, flip: SwitchCamera, fog: CloudFog, fork: Utensils, forward: ChevronRight,
  gear: Settings, grip: GripVertical, guitar: Guitar, here: LocateFixed, home: House, inbox: Inbox, indent: ListIndentIncrease, info: Info, link: Link, list: List, lock: Lock, map: MapSheet, mind: Brain, minus: Minus, money: Coins, more: Ellipsis,
  moon: Moon,
  mood1: Frown, mood2: Annoyed, mood3: Meh, mood4: Smile, mood5: Laugh, nature: Leaf, next: ArrowUp, note: NotebookText, open: Upload, outdent: ListIndentDecrease, paste: ClipboardPaste, pause: Pause, people: Users, person: User, pin: Pin, plan: CalendarDays, play: Play,
  plus: Plus, repeat: Repeat, save: Download, ruler: Ruler, scale: Scale, search: Search, share: Share, skills: GitFork, skip: SkipForward, sound: Volume2, sparkle: Sparkles, split: Split,
  star: Star, status: Hexagon, stop: Square, swap: ArrowLeftRight, target: Target, template: LayoutTemplate, timeline: ChartGantt, today: CircleCheck, trash: Trash2, tree: TreeDeciduous,
  trophy: Trophy, undo: Undo2, up: ChevronUp, warning: TriangleAlert,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];
export type IconSize = (typeof iconSizes)[number];

/** Decoration: the control around it carries the name. Takes the colour of the text. */
export function Icon({ name, size = 20, className = '' }: { name: IconName; size?: IconSize; className?: string }) {
  const Picture = ICONS[name];
  // The stroke scales with the drawing, so small icons don't turn thin.
  return <Picture width={size} height={size} strokeWidth={size === 16 ? 2 : ICON_STROKE} className={`ui-icon ${className}`} aria-hidden="true" focusable="false" />;
}

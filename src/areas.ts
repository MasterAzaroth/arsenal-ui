/**
 * The life areas, shared by all three apps. Each app turns on the ones that are used there and can have areas of its own besides.
 * The key is what an app stores and what links the apps later: never change one. Name, colour and icon come from here, never from
 * the app's own record, so a life area is the same everywhere. No area shares its colour with another.
 */
import type { AreaColour } from './tokens.ts';

export const LIFE_AREAS = [
  { key: 'body', name: 'Body', colour: 'orange' },
  { key: 'mind', name: 'Mind', colour: 'violet' },
  { key: 'creative', name: 'Creative', colour: 'pink' },
  { key: 'people', name: 'People', colour: 'teal' },
  { key: 'home', name: 'Home', colour: 'blue' },
  { key: 'craft', name: 'Craft', colour: 'red' },
  { key: 'money', name: 'Money', colour: 'yellow' },
  { key: 'nature', name: 'Nature', colour: 'green' },
] as const satisfies readonly { key: string; name: string; colour: AreaColour }[];

/** Also the name of its icon. */
export type LifeAreaKey = (typeof LIFE_AREAS)[number]['key'];
export interface LifeArea { key: LifeAreaKey; name: string; colour: AreaColour }

/** What an app stored. A key it doesn't know, from a newer version perhaps, is an area of one's own. */
export const lifeArea = (key: string | null | undefined): LifeArea | undefined => LIFE_AREAS.find(a => a.key === key);
/** The life area with this name, however it was typed. */
export const lifeAreaNamed = (name: string): LifeArea | undefined => { const n = name.trim().toLowerCase(); return LIFE_AREAS.find(a => a.name.toLowerCase() === n); };
export const areaVar = (colour: AreaColour): string => `var(--area-${colour})`;

/** "12 tasks, 2 goals" from what an app counted. Nothing that isn't there. */
export function usesText(uses: readonly (readonly [count: number, one: string, many: string])[]): string {
  return uses.filter(([n]) => n > 0).map(([n, one, many]) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`).join(', ');
}

/** An area of one's own goes into a life area. */
export interface AreaMatch { id: string; key: LifeAreaKey }

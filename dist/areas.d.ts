/**
 * The life areas, shared by all three apps. Each app turns on the ones that are used there and can have areas of its own besides.
 * The key is what an app stores and what links the apps later: never change one. Name, colour and icon come from here, never from
 * the app's own record, so a life area is the same everywhere. No area shares its colour with another.
 */
import type { AreaColour } from './tokens.ts';
export declare const LIFE_AREAS: readonly [{
    readonly key: "body";
    readonly name: "Body";
    readonly colour: "orange";
}, {
    readonly key: "mind";
    readonly name: "Mind";
    readonly colour: "violet";
}, {
    readonly key: "creative";
    readonly name: "Creative";
    readonly colour: "pink";
}, {
    readonly key: "people";
    readonly name: "People";
    readonly colour: "teal";
}, {
    readonly key: "home";
    readonly name: "Home";
    readonly colour: "blue";
}, {
    readonly key: "craft";
    readonly name: "Craft";
    readonly colour: "red";
}, {
    readonly key: "money";
    readonly name: "Money";
    readonly colour: "yellow";
}, {
    readonly key: "nature";
    readonly name: "Nature";
    readonly colour: "green";
}];
/** Also the name of its icon. */
export type LifeAreaKey = (typeof LIFE_AREAS)[number]['key'];
export interface LifeArea {
    key: LifeAreaKey;
    name: string;
    colour: AreaColour;
}
/** What an app stored. A key it doesn't know, from a newer version perhaps, is an area of one's own. */
export declare const lifeArea: (key: string | null | undefined) => LifeArea | undefined;
/** The life area with this name, however it was typed. */
export declare const lifeAreaNamed: (name: string) => LifeArea | undefined;
export declare const areaVar: (colour: AreaColour) => string;
/** "12 tasks, 2 goals" from what an app counted. Nothing that isn't there. */
export declare function usesText(uses: readonly (readonly [count: number, one: string, many: string])[]): string;
/** An area of one's own goes into a life area. */
export interface AreaMatch {
    id: string;
    key: LifeAreaKey;
}

import { type ReactNode } from 'react';
import { type Draft, type DraftStore, type GuidePlace } from '../drafts.ts';
interface GuideNow<T> {
    place: GuidePlace;
    at: string | null;
    fields: T;
    text: string;
}
export interface GuideState<T> extends GuideNow<T> {
    set: (next: Partial<T> | ((now: T) => T)) => void;
    setText: (text: string) => void;
    go: (place: GuidePlace, at?: string | null) => void;
    /** Several things at once. */
    put: (next: Partial<GuideNow<T>>) => void;
    /** A draft from before that is waiting for "Continue" or "Start over". */
    waiting: Draft<T> | null;
    resume: () => void;
    startOver: () => void;
    /** Saved: the draft goes. */
    finish: () => void;
    /** Is anything filled in? */
    touched: boolean;
    /** Short flows begin with their first step. */
    first: GuidePlace;
}
/**
 * The state of one guided flow. Every change goes into the draft, so leaving loses nothing. `start` gives the fields of a new one.
 * `first`: where it opens without a draft; `steps` for short flows.
 */
export declare function useGuide<T extends object>({ store, start, first }: {
    store: DraftStore<T>;
    start: () => T;
    first?: GuidePlace;
}): GuideState<T>;
export interface GuideStep {
    /** Unique in this flow. The draft remembers it. */
    key: string;
    /** The piece of the bar it belongs to. Steps in a row with the same name share one. */
    name: string;
    /** What it asks, in large letters. */
    title: string;
    hint?: ReactNode;
    /** "Day 1 of 3". */
    eyebrow?: ReactNode;
    body: ReactNode;
    /** What is missing before it goes on, said when Next is tapped. Empty or null: nothing. */
    missing?: string | null;
    /** Instead of "Next", for example "Skip". */
    next?: string;
    /** In the bar, but passed over: there is nothing to ask yet. So the bar doesn't change its length on the way. */
    skip?: boolean;
}
export interface GuideTemplate {
    id: string;
    name: string;
    sub?: ReactNode;
    onPick: () => void;
    onDelete?: () => void;
}
export interface GuideMessage {
    line: number;
    text: string;
}
export interface GuideCheck<T> {
    fields: T | null;
    errors: GuideMessage[];
    notes?: GuideMessage[];
}
export interface GuidePaste<T> {
    /** What the field is called: "Plan as text". */
    label: string;
    placeholder: string;
    /** The whole text for Claude, with what is filled in already. */
    prompt: string;
    /** Has to be quick, also with a huge text. */
    check: (text: string, now: T) => GuideCheck<T>;
    /** What has to be decided first, as `GuideNotice`s. They come before everything that is only good to know. */
    questions?: ReactNode;
    /** What would be saved. Shown as soon as something could be read. */
    preview: ReactNode;
    /** Why it can't be saved yet although there are no errors. */
    missing?: string | null;
}
interface Props<T> {
    guide: GuideState<T>;
    title: string;
    /** One line on the start screen: what it asks. */
    intro: string;
    steps: GuideStep[];
    onClose: () => void;
    /** Resolves to whether it was saved. The flow forgets its draft then; closing it is up to the app. */
    onSave: () => Promise<boolean>;
    /** What is filled in, in a few words, for the draft on the start screen. */
    about?: (draft: Draft<T>) => string;
    /** What the door to them is called, in an app where "template" means something else. */
    templatesTitle?: string;
    templatesSub?: string;
    starters?: GuideTemplate[];
    mine?: GuideTemplate[];
    paste?: GuidePaste<T>;
    onEditor?: () => void;
    saveLabel?: string;
}
/** The inside of a `Mode` for adding something step by step, from a template or from a text. See GUIDE.md. */
export declare function Guide<T extends object>({ guide, title, intro, steps, onClose, onSave, about, templatesTitle, templatesSub, starters, mine, paste, onEditor, saveLabel }: Props<T>): import("react").JSX.Element;
/** A question in the preview, with its answers: an exercise that isn't known, a name that exists already, an area that is off. */
export declare function GuideNotice({ title, children, choices, open: asked }: {
    open?: boolean;
    title: ReactNode;
    children?: ReactNode;
    choices?: {
        label: string;
        selected?: boolean;
        onPress: () => void;
    }[];
}): import("react").JSX.Element;
/** On the first tab of an empty app: one thing to begin with. `source` makes the flow grow out of its button. See `useSetUpCard`. */
export declare function SetUpCard({ title, children, action, source, onPress, onDismiss }: {
    title: string;
    children: ReactNode;
    action: string;
    source?: string;
    onPress: () => void;
    onDismiss: () => void;
}): import("react").JSX.Element;
export {};

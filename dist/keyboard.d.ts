/** The part of the screen the on-screen keyboard leaves free, in pixels from the top of the page's window. */
export interface FreeArea {
    top: number;
    height: number;
}
/** What is left of the screen while the keyboard is open, else null. */
export declare function useKeyboardArea(): FreeArea | null;

import { create } from "zustand";

/**
 * State representing RGB lighting settings of the keyboard.
 */
interface RGBState {
    /** Brightness level of backlighting, usually from 0 to 255 */
    brightness: number;
    /** Code/ID representing the active lighting animation or solid color mode */
    effect: number;
    /** Speed level of dynamic lighting animations, usually from 0 to 255 */
    speed: number;
    /** Selected primary color for static modes (hex string representation) */
    color: string;
    
    /** Sets the brightness value */
    setBrightness: (brightness: number) => void;
    /** Sets the active lighting effect index */
    setEffect: (effect: number) => void;
    /** Sets the animation speed value */
    setSpeed: (speed: number) => void;
    /** Sets the primary custom color */
    setColor: (color: string) => void;
}

/**
 * Zustand store to manage RGB backlight modes, colors, brightness, and speeds.
 */
export const useRGBStore = create<RGBState>((set) => ({
    brightness: 128,
    effect: 0,
    speed: 128,
    color: "#ff00ea",
    
    setBrightness: (brightness) => set({ brightness }),
    setEffect: (effect) => set({ effect }),
    setSpeed: (speed) => set({ speed }),
    setColor: (color) => set({ color }),
}));

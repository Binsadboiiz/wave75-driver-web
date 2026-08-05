import { create } from "zustand";

/**
 * State representing keyboard mapping, layers, and configuration options.
 */
interface KeyboardState {
    /** Total number of layers supported by the keyboard */
    layers: number;
    /** Currently selected/active layer index for configuration */
    activeLayer: number;
    /** Selected visual physical layout descriptor (e.g. 'ANSI 75%', 'ISO 75%') */
    layout: string;
    /** In-memory representation of mapping from row/col to keycode names */
    keymap: Record<string, string>;
    
    /** Sets the active configuration layer */
    setActiveLayer: (layer: number) => void;
    /** Changes the visual layout style */
    setLayout: (layout: string) => void;
}

/**
 * Zustand store to manage keyboard layers, keymaps, and physical layouts.
 */
export const useKeyboardStore = create<KeyboardState>((set) => ({
    layers: 4,
    activeLayer: 0,
    layout: "ANSI 75%",
    keymap: {},
    
    setActiveLayer: (layer) => set({ activeLayer: layer }),
    setLayout: (layout) => set({ layout }),
}));

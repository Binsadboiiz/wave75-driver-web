import { create } from "zustand";

/**
 * State representing driver application settings.
 */
interface SettingState {
    /** Application UI theme selection ('dark' or 'light') */
    theme: "dark" | "light";
    /** Preferred interface language code ('en' or 'vi') */
    language: "en" | "vi";
    /** Flag to toggle visibility of raw packet logs and dev console */
    debugMode: boolean;
    
    /** Switches active theme */
    toggleTheme: () => void;
    /** Sets the interface language code */
    setLanguage: (lang: "en" | "vi") => void;
    /** Toggles the raw packet console visibility */
    setDebugMode: (debug: boolean) => void;
}

/**
 * Zustand store to manage user preferences and developer console settings.
 */
export const useSettingStore = create<SettingState>((set) => ({
    theme: "dark",
    language: "en",
    debugMode: true, // Default to true to showcase raw HID packet exchanges
    
    toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
    setLanguage: (language) => set({ language }),
    setDebugMode: (debugMode) => set({ debugMode }),
}));

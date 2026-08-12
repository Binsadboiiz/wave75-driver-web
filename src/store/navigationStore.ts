import { create } from "zustand";

export type Page = "dashboard" | "keymap" | "macro" | "rgb" | "setting";

interface NavigationState {
    /** The currently active tab/page */
    activePage: Page;
    /** Action to update the active tab/page */
    setActivePage: (page: Page) => void;
}

/**
 * Zustand store to manage active page selection across navigation headers and layout wrappers.
 */
export const useNavigationStore = create<NavigationState>((set) => ({
    activePage: "dashboard",
    setActivePage: (activePage) => set({ activePage }),
}));

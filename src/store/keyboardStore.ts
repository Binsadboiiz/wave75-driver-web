import { create } from "zustand";
import { WAVE75_LAYOUT } from "../constants/layout";
import { getViaClient, useConnectionStore, type PacketLog } from "./connectionStore";

/**
 * State representing keyboard mapping, layers, and synchronization actions.
 */
interface KeyboardState {
    /** Total number of layers supported by the keyboard */
    layers: number;
    /** Currently selected/active layer index for configuration */
    activeLayer: number;
    /** Selected visual physical layout descriptor (e.g. 'ANSI 75%', 'ISO 75%') */
    layout: string;
    /** In-memory representation of mapping from 'layer_row_col' to 16-bit keycode value */
    keymap: Record<string, number>;
    /** Tracks which layers have already been fetched from the device */
    loadedLayers: Record<number, boolean>;
    /** Progress percentage of current loading operation (0 - 100) */
    loadProgress: number;
    /** Flag indicating background read operations are executing */
    isLoadingKeymap: boolean;
    /** Flag indicating save transaction is pending */
    isSavingKeymap: boolean;
    
    /** Sets the active configuration layer */
    setActiveLayer: (layer: number) => void;
    /** Changes the visual layout style */
    setLayout: (layout: string) => void;
    /** Queries the keymap matrix bindings from the device or fills mock defaults */
    loadKeymap: (connected: boolean, forceReload?: boolean) => Promise<void>;
    /** Loads multiple layers at once (e.g. Layer 1 and 3) */
    loadLayersData: (connected: boolean, targetLayers: number[], forceReload?: boolean) => Promise<void>;
    /** Updates a single matrix cell keycode */
    updateKeycode: (layer: number, row: number, col: number, keycode: number, connected: boolean) => Promise<void>;
    /** Restores all layout cells to factory config presets */
    resetKeymapToDefault: (connected: boolean) => Promise<void>;
}

/**
 * Generates a mock 32-byte packet array for logging purposes.
 */
function createMockPacket(command: number, bytes: number[]): number[] {
    const arr = new Array(32).fill(0);
    arr[0] = command;
    for (let i = 0; i < bytes.length; i++) {
        if (i + 1 < 32) {
            arr[i + 1] = bytes[i];
        }
    }
    return arr;
}

/**
 * Pushes a simulated packet entry to the connection store packet log drawer.
 */
function logMockPacket(direction: "sent" | "received", command: number, bytes: number[]) {
    const logEntry: PacketLog = {
        id: Math.random().toString(36).substring(2, 9),
        direction,
        timestamp: Date.now(),
        bytes: createMockPacket(command, bytes)
    };
    useConnectionStore.setState((state) => ({
        // Keep only last 50 entries to prevent memory bloat
        packetLogs: [logEntry, ...state.packetLogs].slice(0, 50)
    }));
}

// Detect operating system to set default layer (Windows = Layer 2, Mac = Layer 0)
const isWindowsOS = typeof navigator !== "undefined" && navigator.userAgent.includes("Windows");

/**
 * Zustand store to manage keyboard layers, keymaps, and physical layouts.
 */
export const useKeyboardStore = create<KeyboardState>((set, get) => ({
    layers: 4,
    activeLayer: isWindowsOS ? 2 : 0,
    layout: "ANSI 75%",
    keymap: {},
    loadedLayers: {},
    loadProgress: 0,
    isLoadingKeymap: false,
    isSavingKeymap: false,
    
    setActiveLayer: (layer) => set({ activeLayer: layer }),
    setLayout: (layout) => set({ layout }),

    loadKeymap: async (connected, forceReload = false) => {
        const { activeLayer, loadedLayers, keymap } = get();
        
        // Skip if already loaded and reload is not forced
        if (!forceReload && loadedLayers[activeLayer] && Object.keys(keymap).length > 0) {
            return;
        }

        set({ isLoadingKeymap: true, loadProgress: 0 });
        useConnectionStore.getState().setLoggingPaused(true);
        
        try {
            if (connected) {
                const client = getViaClient();
                const newKeymap = { ...get().keymap };
                const totalKeys = WAVE75_LAYOUT.length;
                const batchSize = 10;
                let processedCount = 0;

                // Load keys for the active layer with individual try-catch blocks to prevent timeout crashes
                for (const key of WAVE75_LAYOUT) {
                    try {
                        const code = await client.getKeycode(activeLayer, key.row, key.col);
                        newKeymap[`${activeLayer}_${key.row}_${key.col}`] = code;
                    } catch (keyError) {
                        console.warn(`Failed to read key at row ${key.row}, col ${key.col}:`, keyError);
                        // Fallback to layout default
                        newKeymap[`${activeLayer}_${key.row}_${key.col}`] = key.defaultKeycodes[activeLayer] ?? 0x0001;
                    }
                    
                    processedCount++;

                    // Update UI progressively in batches of 10 keys
                    if (processedCount % batchSize === 0 || processedCount === totalKeys) {
                        set({
                            keymap: { ...newKeymap },
                            loadProgress: Math.round((processedCount / totalKeys) * 100)
                        });
                    }
                }

                // Mark this layer as loaded
                set((state) => ({
                    loadedLayers: { ...state.loadedLayers, [activeLayer]: true }
                }));
            } else {
                // Simulation mode: populate defaults for active layer
                const mockKeymap = { ...get().keymap };
                
                logMockPacket("sent", 0x12, [activeLayer, 0, WAVE75_LAYOUT.length]);
                await new Promise((resolve) => setTimeout(resolve, 150));
                logMockPacket("received", 0x12, [activeLayer, 0, WAVE75_LAYOUT.length]);
                
                for (const key of WAVE75_LAYOUT) {
                    const defaultVal = key.defaultKeycodes[activeLayer] ?? 0x0001;
                    mockKeymap[`${activeLayer}_${key.row}_${key.col}`] = defaultVal;
                }
                
                // Set layout immediately and progress to 100%
                set((state) => ({
                    keymap: mockKeymap,
                    loadProgress: 100,
                    loadedLayers: { ...state.loadedLayers, [activeLayer]: true }
                }));
            }
        } catch (err) {
            console.error("Failed to load keymap:", err);
            // Fallback load defaults on failure
            const fallbackKeymap = { ...get().keymap };
            for (const key of WAVE75_LAYOUT) {
                fallbackKeymap[`${activeLayer}_${key.row}_${key.col}`] = key.defaultKeycodes[activeLayer] ?? 0x0001;
            }
            set((state) => ({
                keymap: fallbackKeymap,
                loadedLayers: { ...state.loadedLayers, [activeLayer]: true }
            }));
        } finally {
            useConnectionStore.getState().setLoggingPaused(false);
            set({ isLoadingKeymap: false });
        }
    },

    loadLayersData: async (connected, targetLayers, forceReload = false) => {
        const { loadedLayers, layers } = get();
        // Only load layers that are supported by the active device firmware configuration
        const layersToLoad = targetLayers
            .filter(l => l < layers)
            .filter(l => forceReload || !loadedLayers[l]);
        if (layersToLoad.length === 0) return;

        set({ isLoadingKeymap: true, loadProgress: 0 });
        useConnectionStore.getState().setLoggingPaused(true);
        
        try {
            if (connected) {
                const client = getViaClient();
                const newKeymap = { ...get().keymap };
                const totalKeys = WAVE75_LAYOUT.length * layersToLoad.length;
                let processedCount = 0;

                for (const layer of layersToLoad) {
                    for (const key of WAVE75_LAYOUT) {
                        try {
                            const code = await client.getKeycode(layer, key.row, key.col);
                            newKeymap[`${layer}_${key.row}_${key.col}`] = code;
                        } catch (keyError) {
                            console.warn(`Failed to read key at layer ${layer}, row ${key.row}, col ${key.col}:`, keyError);
                            // Fallback to default
                            newKeymap[`${layer}_${key.row}_${key.col}`] = key.defaultKeycodes[layer] ?? 0x0001;
                        }
                        processedCount++;

                        if (processedCount % 15 === 0 || processedCount === totalKeys) {
                            set({
                                keymap: { ...newKeymap },
                                loadProgress: Math.round((processedCount / totalKeys) * 100)
                            });
                        }
                    }
                    
                    set((state) => ({
                        loadedLayers: { ...state.loadedLayers, [layer]: true }
                    }));
                }
            } else {
                // Simulation mode: populate defaults for target layers
                const mockKeymap = { ...get().keymap };
                for (const layer of layersToLoad) {
                    for (const key of WAVE75_LAYOUT) {
                        const defaultVal = key.defaultKeycodes[layer] ?? 0x0001;
                        mockKeymap[`${layer}_${key.row}_${key.col}`] = defaultVal;
                    }
                    set((state) => ({
                        loadedLayers: { ...state.loadedLayers, [layer]: true }
                    }));
                }
                set({
                    keymap: mockKeymap,
                    loadProgress: 100
                });
            }
        } catch (err) {
            console.error("Failed to load target layers:", err);
        } finally {
            useConnectionStore.getState().setLoggingPaused(false);
            set({ isLoadingKeymap: false });
        }
    },

    updateKeycode: async (layer, row, col, keycode, connected) => {
        set({ isSavingKeymap: true });
        const keyPath = `${layer}_${row}_${col}`;
        
        try {
            if (connected) {
                const client = getViaClient();
                await client.setKeycode(layer, row, col, keycode);
            } else {
                // Simulation mode: log raw USB bytes packets to developer console
                const msb = (keycode >> 8) & 0xFF;
                const lsb = keycode & 0xFF;
                
                logMockPacket("sent", 0x05, [layer, row, col, msb, lsb]);
                await new Promise((resolve) => setTimeout(resolve, 50));
                logMockPacket("received", 0x05, [layer, row, col, msb, lsb]);
            }
            
            // Update in-memory state
            set((state) => ({
                keymap: {
                    ...state.keymap,
                    [keyPath]: keycode
                }
            }));
        } catch (err) {
            console.error("Failed to set keycode:", err);
            throw err;
        } finally {
            set({ isSavingKeymap: false });
        }
    },

    resetKeymapToDefault: async (connected) => {
        set({ isLoadingKeymap: true, loadProgress: 0 });
        useConnectionStore.getState().setLoggingPaused(true);
        const { activeLayer } = get();
        try {
            const newKeymap = { ...get().keymap };
            
            if (connected) {
                const client = getViaClient();
                const totalKeys = WAVE75_LAYOUT.length;
                let count = 0;
                
                for (const key of WAVE75_LAYOUT) {
                    const defaultVal = key.defaultKeycodes[activeLayer] ?? 0x0001;
                    await client.setKeycode(activeLayer, key.row, key.col, defaultVal);
                    newKeymap[`${activeLayer}_${key.row}_${key.col}`] = defaultVal;
                    count++;
                    
                    if (count % 10 === 0 || count === totalKeys) {
                        set({
                            keymap: { ...newKeymap },
                            loadProgress: Math.round((count / totalKeys) * 100)
                        });
                    }
                }
            } else {
                // Simulation mode: reset active layer
                logMockPacket("sent", 0x06, [activeLayer]);
                await new Promise((resolve) => setTimeout(resolve, 150));
                logMockPacket("received", 0x06, [activeLayer]);
                
                for (const key of WAVE75_LAYOUT) {
                    newKeymap[`${activeLayer}_${key.row}_${key.col}`] = key.defaultKeycodes[activeLayer] ?? 0x0001;
                }
                
                set({
                    keymap: newKeymap,
                    loadProgress: 100
                });
            }
        } catch (err) {
            console.error("Failed to reset keymap:", err);
        } finally {
            useConnectionStore.getState().setLoggingPaused(false);
            set({ isLoadingKeymap: false });
        }
    }
}));
export { isWindowsOS };

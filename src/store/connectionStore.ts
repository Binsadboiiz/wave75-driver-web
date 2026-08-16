import { create } from "zustand";
import { 
    isSupported, 
    requestDevice, 
    openDevice, 
    closeDevice, 
    getFirmwareInfo, 
    type FirmwareInfo, 
    HIDTransport
} from "../hid";
import { ViaProtocolClient, type ProtocolVersion } from "../protocol/via";
import { useKeyboardStore } from "./keyboardStore";

/**
 * Log entry representing a raw 32-byte packet transfer over WebHID.
 */
export interface PacketLog {
    /** Unique ID for lists */
    id: string;
    /** Direction of packet: 'sent' (host -> device) or 'received' (device -> host) */
    direction: "sent" | "received";
    /** Timestamp of transfer in ms */
    timestamp: number;
    /** The raw 32 bytes */
    bytes: number[];
}

/**
 * State and actions for managing WebHID connection.
 */
interface ConnectionState {
    /** Whether WebHID is supported in the browser */
    supported: boolean;
    /** Current active HIDDevice, if connected */
    device: HIDDevice | null;
    /** Connection status */
    isConnected: boolean;
    /** Connecting phase flag */
    isConnecting: boolean;
    /** Error message from last operation */
    error: string | null;
    /** Metadata extracted from device descriptor */
    firmwareInfo: FirmwareInfo | null;
    /** VIA protocol metadata */
    protocolVersion: ProtocolVersion | null;
    /** History of raw packet exchanges */
    packetLogs: PacketLog[];
    /** Suppresses log updates to prevent React render queue overflow during bulk transfers */
    isLoggingPaused: boolean;
    
    /** Prompts user to pair, opens device, and initializes VIA client */
    connect: () => Promise<void>;
    /** Closes active device session and resets state */
    disconnect: () => Promise<void>;
    /** Clears raw packet history */
    clearPacketLogs: () => void;
    /** Scans previously paired devices and sets up USB unplug event listeners */
    initialize: () => void;
    /** Pauses or resumes packet exchange logging */
    setLoggingPaused: (paused: boolean) => void;
}

// Module-level singletons for client/transport instances (not stored directly in state
// to avoid React re-render conflicts on complex non-serializable objects)
let activeClient: ViaProtocolClient | null = null;

/**
 * Gets the current active VIA Protocol Client.
 * Throws an error if the keyboard is not connected.
 */
export function getViaClient(): ViaProtocolClient {
    if (!activeClient) {
        throw new Error("Keyboard client is not initialized. Connect keyboard first.");
    }
    return activeClient;
}

/**
 * Zustand store to manage the WebHID connection lifecycle.
 */
export const useConnectionStore = create<ConnectionState>((set, get) => ({
    supported: isSupported(),
    device: null,
    isConnected: false,
    isConnecting: false,
    error: null,
    firmwareInfo: null,
    protocolVersion: null,
    packetLogs: [],
    isLoggingPaused: false,

    connect: async () => {
        if (!get().supported) {
            set({ error: "WebHID is not supported in this browser." });
            return;
        }

        set({ isConnecting: true, error: null });
        try {
            const device = await requestDevice();
            await openDevice(device);

            // Instantiate transport and attach packet logger (bypassing if logging is paused)
            const transport = new HIDTransport(device);
            transport.setPacketExchangeListener((direction, packet) => {
                if (get().isLoggingPaused) return;

                const logEntry: PacketLog = {
                    id: Math.random().toString(36).substring(2, 9),
                    direction,
                    timestamp: Date.now(),
                    bytes: Array.from(packet.data)
                };
                set((state) => ({
                    // Keep only last 50 entries to prevent memory bloat
                    packetLogs: [logEntry, ...state.packetLogs].slice(0, 50)
                }));
            });

            // Instantiate VIA protocol parser
            const client = new ViaProtocolClient(transport);

            // Set keyboard matrix dimensions for buffer-based EEPROM offset calculation
            // Wave75/RD75 uses a 6-row × 16-column matrix
            client.setMatrixDimensions(6, 16);

            const protocolVersion = await client.getProtocolVersion();
            const firmwareInfo = getFirmwareInfo(device);

            // Query dynamic layer count supported by the keyboard firmware
            let layerCount = 4;
            try {
                const fetchedCount = await client.getLayerCount();
                layerCount = fetchedCount > 0 ? fetchedCount : 4;
                console.log(`Keyboard supports ${layerCount} dynamic layers.`);
            } catch (layerErr) {
                console.warn("Failed to read layer count, falling back to 4:", layerErr);
            }

            activeClient = client;

            // Update keyboard store layers
            useKeyboardStore.setState({ layers: layerCount });

            set({
                device,
                isConnected: true,
                isConnecting: false,
                firmwareInfo,
                protocolVersion,
                error: null
            });
        } catch (err) {
            console.error("Connection failed:", err);
            set({
                isConnecting: false,
                error: err instanceof Error ? err.message : "Failed to connect."
            });
        }
    },

    disconnect: async () => {
        const { device } = get();
        if (device) {
            try {
                await closeDevice(device);
            } catch (err) {
                console.error("Error during disconnect:", err);
            }
        }

        activeClient = null;

        set({
            device: null,
            isConnected: false,
            firmwareInfo: null,
            protocolVersion: null,
            packetLogs: []
        });
    },

    clearPacketLogs: () => set({ packetLogs: [] }),

    initialize: () => {
        if (typeof window === "undefined" || !("hid" in navigator)) {
            return;
        }

        // Set up event listeners for physical insertion and removal
        navigator.hid.addEventListener("disconnect", (event) => {
            const activeDevice = get().device;
            if (activeDevice && event.device === activeDevice) {
                console.log("Active keyboard unplugged.");
                get().disconnect();
                set({ error: "Device unplugged." });
            }
        });

        navigator.hid.addEventListener("connect", (event) => {
            console.log("Device plugged in:", event.device);
        });

        // Scan if there are already paired devices
        navigator.hid.getDevices().then(async (devices) => {
            if (devices.length === 0) return;
            
            // Find the device matching VIA usage page/usage
            const viaDevice = devices.find((d) =>
                d.collections.some((c) => c.usagePage === 0xff60 && c.usage === 0x01)
            ) ?? devices.find((d) =>
                d.collections.some((c) => c.usagePage === 0xff60)
            );

            if (viaDevice) {
                console.log("Auto-connecting to previously paired device:", viaDevice);
                set({ isConnecting: true });
                try {
                    await openDevice(viaDevice);
                    const transport = new HIDTransport(viaDevice);
                    transport.setPacketExchangeListener((direction, packet) => {
                        if (get().isLoggingPaused) return;

                        const logEntry: PacketLog = {
                            id: Math.random().toString(36).substring(2, 9),
                            direction,
                            timestamp: Date.now(),
                            bytes: Array.from(packet.data)
                        };
                        set((state) => ({
                            packetLogs: [logEntry, ...state.packetLogs].slice(0, 50)
                        }));
                    });

                    const client = new ViaProtocolClient(transport);
                    const protocolVersion = await client.getProtocolVersion();
                    const firmwareInfo = getFirmwareInfo(viaDevice);

                    // Query dynamic layer count supported by the keyboard firmware
                    let layerCount = 4;
                    try {
                        const fetchedCount = await client.getLayerCount();
                        layerCount = fetchedCount > 0 ? fetchedCount : 4;
                        console.log(`Keyboard supports ${layerCount} dynamic layers.`);
                    } catch (layerErr) {
                        console.warn("Failed to read layer count, falling back to 4:", layerErr);
                    }

                    activeClient = client;
                    useKeyboardStore.setState({ layers: layerCount });

                    set({
                        device: viaDevice,
                        isConnected: true,
                        isConnecting: false,
                        firmwareInfo,
                        protocolVersion
                    });
                } catch (err) {
                    console.error("Auto-connect failed:", err);
                    set({ isConnecting: false });
                }
            }
        });
    },

    setLoggingPaused: (paused) => set({ isLoggingPaused: paused })
}));

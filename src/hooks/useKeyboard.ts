import { useEffect, useState } from "react";
import * as HID from "../hid";

/**
 * Custom React hook for managing WebHID keyboard connection state.
 */
export function useKeyboard() {
    const [connected, setConnected] = useState<boolean>(false);
    const [device, setDevice] = useState<HIDDevice | null>(null);

    /**
     * Initiates connection to the HID keyboard device.
     */
    async function connect(): Promise<void> {
        try {
            const connectedDevice = await HID.connect();
            setConnected(true);
            setDevice(connectedDevice);
        } catch (error) {
            alert(error instanceof Error ? error.message : "Failed to connect keyboard.");
        }
    }

    /**
     * Disconnects the active HID keyboard device.
     */
    async function disconnect(): Promise<void> {
        await HID.disconnect();
        setConnected(false);
        setDevice(null);
    }

    // Sync initial state if device is already connected
    useEffect(() => {
        if (HID.isConnected()) {
            setConnected(true);
            try {
                setDevice(HID.getDevice());
            } catch {
                setDevice(null);
            }
        }
    }, []);

    return {
        connected,
        device,
        connect,
        disconnect,
    };
}

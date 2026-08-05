import { useEffect } from "react";
import { useConnectionStore } from "../store/connectionStore";

/**
 * Custom React hook for managing WebHID keyboard connection state.
 * Connects directly to `useConnectionStore` and runs automatic initialization
 * for USB insertion/removal event listeners and previously paired devices on mount.
 */
export function useKeyboard() {
    const {
        isConnected,
        device,
        isConnecting,
        error,
        firmwareInfo,
        protocolVersion,
        packetLogs,
        connect,
        disconnect,
        initialize,
        clearPacketLogs,
    } = useConnectionStore();

    // Initialize connection states and HID event listeners once when mounted
    useEffect(() => {
        initialize();
    }, [initialize]);

    return {
        /** True if the keyboard is successfully connected and session is open */
        connected: isConnected,
        /** Active HIDDevice instance */
        device,
        /** True if a connection prompt is pending or device metadata is loading */
        isConnecting,
        /** Latest connection error message */
        error,
        /** Firmware and manufacturer properties extracted from USB descriptor */
        firmwareInfo,
        /** Protocol version parsed from VIA handshake response */
        protocolVersion,
        /** History of raw packet exchanges */
        packetLogs,
        /** Triggers WebHID browser selection dialog to establish connection */
        connect,
        /** Closes session and resets connection state */
        disconnect,
        /** Clears logs of raw packet bytes */
        clearPacketLogs,
    };
}


import type { Packet } from "./packet";

/**
 * Represents general metadata about a connected HID keyboard device.
 */
export interface KeyboardDeviceInfo {
    /** Vendor ID of the device (e.g. 0x0483) */
    vendorId: number;
    /** Product ID of the device */
    productId: number;
    /** Name of the product as reported by the hardware */
    productName: string;
    /** Manufacturer name of the device */
    manufacturerName: string;
    /** Whether the connection session is open and active */
    opened: boolean;
}

/**
 * Result returned after attempting to connect to an HID device.
 */
export interface ConnectResult {
    /** True if the device was successfully connected and opened */
    success: boolean;
    /** The active HIDDevice instance on success */
    device?: HIDDevice;
    /** Error message in case of failure */
    message?: string;
}

/**
 * Interface representing a packet-based transport channel.
 * Decouples high-level QMK/VIA protocol parsing from raw WebHID devices.
 */
export interface ITransport {
    /**
     * Sends a command Packet to the device and waits for a response Packet.
     * 
     * @param packet The outgoing command packet.
     * @param timeout Maximum duration in milliseconds to wait for a response.
     * @returns A Promise resolving to the received response Packet.
     */
    request(packet: Packet, timeout?: number): Promise<Packet>;
}
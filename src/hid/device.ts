import { HID_USAGE, HID_USAGE_PAGE } from "./constant";

/**
 * Active HID device instance connected to the application.
 */
let device: HIDDevice | null = null;

/**
 * Checks if the WebHID API is supported in the current browser environment.
 * @returns {boolean} True if WebHID is supported, false otherwise.
 */
export function isSupported(): boolean {
    return "hid" in navigator;
}

/**
 * Requests and connects to a matching HID keyboard device.
 * Filters and selects the specific VIA Raw HID interface (Usage Page 0xFF60).
 * @returns {Promise<HIDDevice>} Resolves with the connected HIDDevice.
 * @throws {Error} If WebHID is unsupported, or no device was selected, or connection fails.
 */
export async function connect(): Promise<HIDDevice> {
    if (!isSupported()) {
        throw new Error("WebHID is not supported in this browser.");
    }

    // Prompt user to select a device matching VIA usage page & usage
    const devices = await navigator.hid.requestDevice({
        filters: [
            {
                usagePage: HID_USAGE_PAGE,
                usage: HID_USAGE,
            },
            {
                usagePage: HID_USAGE_PAGE,
            },
        ],
    });

    if (devices.length === 0) {
        throw new Error("No HID device selected.");
    }

    // Select the interface handle specifically matching VIA Raw HID (0xFF60 / 0x61)
    const viaDevice = devices.find((d) =>
        d.collections.some((c) => c.usagePage === HID_USAGE_PAGE && c.usage === HID_USAGE)
    ) ?? devices.find((d) =>
        d.collections.some((c) => c.usagePage === HID_USAGE_PAGE)
    ) ?? devices[0];

    device = viaDevice;

    // Open the device session if not already opened
    if (!device.opened) {
        await device.open();
    }

    return device;
}

/**
 * Disconnects the active HID device session.
 */
export async function disconnect(): Promise<void> {
    if (!device) {
        return;
    }

    if (device.opened) {
        await device.close();
    }

    device = null;
}

/**
 * Checks if a valid HID device is currently connected and opened.
 * @returns {boolean} True if device is connected and open.
 */
export function isConnected(): boolean {
    return device !== null && device.opened;
}

/**
 * Retrieves the active HID device instance.
 * @returns {HIDDevice} The connected HIDDevice.
 * @throws {Error} If no device is currently connected.
 */
export function getDevice(): HIDDevice {
    if (!device) {
        throw new Error("Keyboard is not connected.");
    }

    return device;
}
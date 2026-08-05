import { HID_USAGE, HID_USAGE_PAGE } from "./constant";

/**
 * Checks if the WebHID API is supported in the current browser environment.
 * WebHID is supported in most modern Chromium-based browsers (Chrome, Edge, Opera).
 * 
 * @returns {boolean} True if WebHID is supported, false otherwise.
 */
export function isSupported(): boolean {
    return typeof navigator !== "undefined" && "hid" in navigator;
}

/**
 * Prompts the user to select an HID device matching QMK/VIA filters.
 * Iterates through the collections of the selected device to find the correct
 * Raw HID interface (Usage Page 0xFF60, Usage 0x01).
 * 
 * @returns {Promise<HIDDevice>} Resolves with the selected HIDDevice.
 * @throws {Error} If WebHID is unsupported, or no device was selected.
 */
export async function requestDevice(): Promise<HIDDevice> {
    if (!isSupported()) {
        throw new Error("WebHID is not supported in this browser.");
    }

    // Request device with VIA filters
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
        throw new Error("No HID device was selected.");
    }

    // Select the interface that matches VIA Raw HID. 
    // If not found, fall back to the first collection with the VIA usage page, or the first device.
    const viaDevice = devices.find((d) =>
        d.collections.some((c) => c.usagePage === HID_USAGE_PAGE && c.usage === HID_USAGE)
    ) ?? devices.find((d) =>
        d.collections.some((c) => c.usagePage === HID_USAGE_PAGE)
    ) ?? devices[0];

    return viaDevice;
}

/**
 * Opens an active session with the selected HID device.
 * 
 * @param {HIDDevice} device - The device to open.
 * @returns {Promise<void>} Resolves when the device session is open.
 */
export async function openDevice(device: HIDDevice): Promise<void> {
    if (!device.opened) {
        await device.open();
    }
}

/**
 * Closes the active session with the specified HID device.
 * 
 * @param {HIDDevice} device - The device to close.
 * @returns {Promise<void>} Resolves when the device is closed.
 */
export async function closeDevice(device: HIDDevice): Promise<void> {
    if (device.opened) {
        await device.close();
    }
}
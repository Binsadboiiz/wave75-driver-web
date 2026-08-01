import { getDevice, isConnected } from "./device";

/**
 * Firmware information retrieved from the connected HID device.
 */
export interface FirmwareInfo {
    vendorId: number;
    productId: number;
    productName: string;
    manufacturerName: string;
    serialNumber: string;
    collections: HIDCollectionInfo[];
}

/**
 * Retrieves firmware metadata from the currently connected HID device.
 * @returns {FirmwareInfo | null} FirmwareInfo object if device is connected, or null otherwise.
 */
export function getFirmwareInfo(): FirmwareInfo | null {
    if (!isConnected()) {
        return null;
    }

    try {
        const device = getDevice();
        return {
            vendorId: device.vendorId,
            productId: device.productId,
            productName: device.productName,
            manufacturerName: (device as { manufacturerName?: string }).manufacturerName ?? "Unknown",
            serialNumber: (device as { serialNumber?: string }).serialNumber ?? "Unknown",
            collections: device.collections as HIDCollectionInfo[],
        };
    } catch {
        return null;
    }
}

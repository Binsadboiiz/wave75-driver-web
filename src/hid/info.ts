/**
 * Firmware information retrieved from the connected HID device.
 */
export interface FirmwareInfo {
    /** The 16-bit Vendor ID */
    vendorId: number;
    /** The 16-bit Product ID */
    productId: number;
    /** The product description string */
    productName: string;
    /** The manufacturer name string */
    manufacturerName: string;
    /** Unique serial number string */
    serialNumber: string;
    /** HID Collections describing the device's usage interfaces */
    collections: HIDCollectionInfo[];
}

/**
 * Retrieves firmware metadata from the provided HID device.
 * 
 * @param {HIDDevice} device - The active HID device instance.
 * @returns {FirmwareInfo} FirmwareInfo object containing keyboard details.
 */
export function getFirmwareInfo(device: HIDDevice): FirmwareInfo {
    return {
        vendorId: device.vendorId,
        productId: device.productId,
        productName: device.productName,
        manufacturerName: (device as { manufacturerName?: string }).manufacturerName ?? "Unknown",
        serialNumber: (device as { serialNumber?: string }).serialNumber ?? "Unknown",
        collections: device.collections as HIDCollectionInfo[],
    };
}


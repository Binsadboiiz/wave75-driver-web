export interface KeyboardDeviceInfo {
    vendorId: number;
    productId: number;
    productName: string;
    manufacturerName: string;
    opened: boolean;
}

export interface ConnectResult {
    success: boolean;
    device?: HIDDevice;
    message?: string;
}
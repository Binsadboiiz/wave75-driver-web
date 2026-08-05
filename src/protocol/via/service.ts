import { Packet } from "../../hid/packet";
import type { ITransport } from "../../hid/types";
import { ViaCommand } from "./commands";
import type { ProtocolVersion } from "./types";

/**
 * ViaProtocolClient coordinates sending VIA protocol commands over an abstract transport.
 * This class isolates QMK/VIA command formats, byte packing, and parsing from the WebHID API.
 */
export class ViaProtocolClient {
    private readonly transport: ITransport;

    /**
     * Creates an instance of ViaProtocolClient.
     * 
     * @param {ITransport} transport - The packet transport channel.
     */
    constructor(transport: ITransport) {
        this.transport = transport;
    }

    /**
     * Reads the VIA protocol version supported by the keyboard firmware.
     * 
     * QMK Request:
     * - Byte 0: Command ID (0x01)
     * 
     * QMK Response:
     * - Byte 0: Command ID (0x01)
     * - Byte 1: Protocol Version MSB
     * - Byte 2: Protocol Version LSB
     * 
     * @returns {Promise<ProtocolVersion>} Decoded VIA ProtocolVersion object.
     */
    async getProtocolVersion(): Promise<ProtocolVersion> {
        const packet = Packet.create();
        packet.writeUInt8(0, ViaCommand.GetProtocolVersion);

        const response = await this.transport.request(packet);
        const bytes = Array.from(response.data);

        const byte1 = bytes[1] ?? 0;
        const byte2 = bytes[2] ?? 0;
        const raw = (byte1 << 8) | byte2;

        // Fallback search in bytes 1-7 in case of non-standard byte positioning
        const fallbackVersion = bytes.slice(1, 8).find((b) => b > 0) ?? 0;

        let major: number;
        let minor: number;

        if (raw > 0) {
            major = byte1 > 0 ? byte1 : byte2;
            minor = byte1 > 0 ? byte2 : 0;
        } else {
            major = fallbackVersion;
            minor = 0;
        }

        return {
            major,
            minor,
            raw,
            bytes,
        };
    }

    /**
     * Gets the number of dynamic keymap layers supported by the keyboard.
     * 
     * QMK Request:
     * - Byte 0: Command ID (0x11)
     * 
     * QMK Response:
     * - Byte 0: Command ID (0x11)
     * - Byte 1: Layer Count
     * 
     * @returns {Promise<number>} Number of layers supported (e.g. 4).
     */
    async getLayerCount(): Promise<number> {
        const packet = Packet.create();
        packet.writeUInt8(0, ViaCommand.DynamicKeymapGetLayerCount);

        const response = await this.transport.request(packet);
        return response.readUInt8(1);
    }

    /**
     * Reads a 16-bit keycode from the keyboard at a specific layer, row, and column.
     * 
     * QMK Request:
     * - Byte 0: Command ID (0x04)
     * - Byte 1: Layer Index
     * - Byte 2: Row Index
     * - Byte 3: Column Index
     * 
     * QMK Response:
     * - Byte 0: Command ID (0x04)
     * - Byte 1: Layer Index
     * - Byte 2: Row Index
     * - Byte 3: Column Index
     * - Byte 4: Keycode MSB
     * - Byte 5: Keycode LSB
     * 
     * @param {number} layer - Dynamic keymap layer (0-3).
     * @param {number} row - Matrix row.
     * @param {number} column - Matrix column.
     * @returns {Promise<number>} The 16-bit raw keycode value.
     */
    async getKeycode(layer: number, row: number, column: number): Promise<number> {
        const packet = Packet.create();
        packet.writeUInt8(0, ViaCommand.DynamicKeymapGetKeycode);
        packet.writeUInt8(1, layer);
        packet.writeUInt8(2, row);
        packet.writeUInt8(3, column);

        const response = await this.transport.request(packet);
        return response.readUInt16(4);
    }

    /**
     * Writes a 16-bit keycode to the keyboard dynamic keymap at a specific layer, row, and column.
     * 
     * QMK Request:
     * - Byte 0: Command ID (0x05)
     * - Byte 1: Layer Index
     * - Byte 2: Row Index
     * - Byte 3: Column Index
     * - Byte 4: Keycode MSB
     * - Byte 5: Keycode LSB
     * 
     * @param {number} layer - Dynamic keymap layer (0-3).
     * @param {number} row - Matrix row.
     * @param {number} column - Matrix column.
     * @param {number} keycode - The 16-bit keycode to write.
     */
    async setKeycode(layer: number, row: number, column: number, keycode: number): Promise<void> {
        const packet = Packet.create();
        packet.writeUInt8(0, ViaCommand.DynamicKeymapSetKeycode);
        packet.writeUInt8(1, layer);
        packet.writeUInt8(2, row);
        packet.writeUInt8(3, column);
        packet.writeUInt16(4, keycode);

        await this.transport.request(packet);
    }

    /**
     * Instructs the keyboard microcontroller to reset and enter its bootloader mode (DFU/UF2).
     * 
     * QMK Request:
     * - Byte 0: Command ID (0x0B)
     */
    async jumpToBootloader(): Promise<void> {
        const packet = Packet.create();
        packet.writeUInt8(0, ViaCommand.BootloaderJump);
        // This command usually causes the keyboard to detach from USB, so it might timeout or fail to respond.
        // We catch the network error or timeout gracefully.
        try {
            await this.transport.request(packet, 500);
        } catch (err) {
            console.log("Keyboard detached into bootloader:", err);
        }
    }
}
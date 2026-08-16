import { Packet } from "../../hid/packet";
import type { ITransport } from "../../hid/types";
import { ViaCommand } from "./commands";
import type { ProtocolVersion } from "./types";

/**
 * ViaProtocolClient coordinates sending VIA protocol commands over an abstract transport.
 * 
 * IMPORTANT: This client uses BUFFER-based commands (0x12/0x13) for reading and writing
 * keycodes instead of the per-key commands (0x04/0x05). This is because some keyboard
 * firmwares (including PMO Wave75/Womier RD75) have the `via_command_kb()` override that
 * intercepts or silently rejects per-key set/get commands, while buffer commands write
 * directly to EEPROM and always work.
 * 
 * The EEPROM offset for a keycode is calculated as:
 *   offset = (layer * MATRIX_ROWS * MATRIX_COLS + row * MATRIX_COLS + col) * 2
 */
export class ViaProtocolClient {
    private readonly transport: ITransport;

    /** Matrix dimensions - auto-detected or defaults for Wave75 (6 rows x 16 cols) */
    private matrixRows = 6;
    private matrixCols = 16;

    constructor(transport: ITransport) {
        this.transport = transport;
    }

    /**
     * Sets the matrix dimensions for EEPROM offset calculation.
     * Must be called before using buffer-based keycode commands.
     */
    setMatrixDimensions(rows: number, cols: number): void {
        this.matrixRows = rows;
        this.matrixCols = cols;
        console.log(`[VIA] Matrix dimensions set to ${rows}x${cols}`);
    }

    /**
     * Calculates the EEPROM byte offset for a keycode at the given position.
     * Each keycode is 2 bytes (16-bit), stored in row-major order per layer.
     */
    private keycodeOffset(layer: number, row: number, col: number): number {
        return (layer * this.matrixRows * this.matrixCols + row * this.matrixCols + col) * 2;
    }

    /**
     * Reads the VIA protocol version supported by the keyboard firmware.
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
     */
    async getLayerCount(): Promise<number> {
        const packet = Packet.create();
        packet.writeUInt8(0, ViaCommand.DynamicKeymapGetLayerCount);

        const response = await this.transport.request(packet);
        const count = response.readUInt8(1);
        return count > 0 ? count : 4;
    }

    /**
     * Reads a 16-bit keycode using per-key command (0x04) with fallback to buffer command (0x12).
     */
    async getKeycode(layer: number, row: number, column: number): Promise<number> {
        // Strategy 1: Standard VIA per-key command (0x04)
        try {
            const packet = Packet.create();
            packet.writeUInt8(0, ViaCommand.DynamicKeymapGetKeycode);
            packet.writeUInt8(1, layer);
            packet.writeUInt8(2, row);
            packet.writeUInt8(3, column);

            const response = await this.transport.request(packet);
            const val = response.readUInt16(4);
            if (val > 0) {
                return val;
            }
        } catch (err) {
            console.warn(`[VIA] Per-key GetKeycode (0x04) failed for L${layer} R${row} C${column}, trying GetBuffer (0x12):`, err);
        }

        // Strategy 2: Buffer-based command (0x12)
        const offset = this.keycodeOffset(layer, row, column);

        const packet = Packet.create();
        packet.writeUInt8(0, ViaCommand.DynamicKeymapGetBuffer);
        packet.writeUInt16(1, offset);   // EEPROM offset (big-endian)
        packet.writeUInt8(3, 2);         // Read 2 bytes (one keycode)

        const response = await this.transport.request(packet);
        // Response data starts at byte 4 (after cmd, offset_hi, offset_lo, size)
        return response.readUInt16(4);
    }

    /**
     * Writes a 16-bit keycode with dual strategy verification:
     * 1. Try per-key command (0x05) and verify via 0x04.
     * 2. If 0x05 fails, try buffer command (0x13) and verify via 0x12.
     */
    async setKeycode(layer: number, row: number, column: number, keycode: number): Promise<void> {
        // Strategy 1: Standard VIA per-key command (0x05)
        try {
            console.log(`[VIA] Trying SetKeycode (0x05) for L${layer} R${row} C${column} = 0x${keycode.toString(16).padStart(4, '0')}`);
            const packet05 = Packet.create();
            packet05.writeUInt8(0, ViaCommand.DynamicKeymapSetKeycode);
            packet05.writeUInt8(1, layer);
            packet05.writeUInt8(2, row);
            packet05.writeUInt8(3, column);
            packet05.writeUInt16(4, keycode);

            await this.transport.request(packet05);
            await new Promise(resolve => setTimeout(resolve, 50));

            // Verify via per-key GetKeycode (0x04)
            const verifyPacket04 = Packet.create();
            verifyPacket04.writeUInt8(0, ViaCommand.DynamicKeymapGetKeycode);
            verifyPacket04.writeUInt8(1, layer);
            verifyPacket04.writeUInt8(2, row);
            verifyPacket04.writeUInt8(3, column);

            const resp04 = await this.transport.request(verifyPacket04);
            const verify04 = resp04.readUInt16(4);

            if (verify04 === keycode) {
                console.log(`[VIA] Write verified OK via SetKeycode (0x05) for L${layer} R${row} C${column}: 0x${keycode.toString(16).padStart(4, '0')}`);
                return;
            }
        } catch (err05) {
            console.warn(`[VIA] SetKeycode (0x05) attempt threw:`, err05);
        }

        // Strategy 2: Buffer-based command (0x13)
        const offset = this.keycodeOffset(layer, row, column);
        console.log(`[VIA] Trying SetBuffer (0x13) for offset=0x${offset.toString(16).padStart(4, '0')} (L${layer} R${row} C${column})`);

        const packet13 = Packet.create();
        packet13.writeUInt8(0, ViaCommand.DynamicKeymapSetBuffer);
        packet13.writeUInt16(1, offset);   // EEPROM offset (big-endian)
        packet13.writeUInt8(3, 2);         // Write 2 bytes (one keycode)
        packet13.writeUInt16(4, keycode);  // The 16-bit keycode value

        await this.transport.request(packet13);
        await new Promise(resolve => setTimeout(resolve, 50));

        // Verify via GetBuffer (0x12)
        const verifyPacket12 = Packet.create();
        verifyPacket12.writeUInt8(0, ViaCommand.DynamicKeymapGetBuffer);
        verifyPacket12.writeUInt16(1, offset);
        verifyPacket12.writeUInt8(3, 2);

        const resp12 = await this.transport.request(verifyPacket12);
        const verify12 = resp12.readUInt16(4);

        if (verify12 === keycode) {
            console.log(`[VIA] Write verified OK via SetBuffer (0x13) for L${layer} R${row} C${column}: 0x${keycode.toString(16).padStart(4, '0')}`);
            return;
        }

        // If both strategies failed
        console.warn(
            `[VIA] Write verification FAILED for L${layer} R${row} C${column}: ` +
            `sent 0x${keycode.toString(16).padStart(4, '0')}, ` +
            `read back 0x${verify12.toString(16).padStart(4, '0')} (offset=0x${offset.toString(16).padStart(4, '0')})`
        );

        throw new Error(
            `Ghi keycode thất bại! Đã gửi 0x${keycode.toString(16).padStart(4, '0')} nhưng bàn phím trả về 0x${verify12.toString(16).padStart(4, '0')}.\n` +
            `Vui lòng kiểm tra:\n` +
            `1. Gạt công tắc vật lý dưới đáy/sau bàn phím về nấc USB/OFF (chế độ cáp).\n` +
            `2. Nhấn tổ hợp phím FN + 5 trên bàn phím để kích hoạt kênh dữ liệu USB Wired.\n` +
            `3. Đảm bảo dùng cáp dữ liệu USB cắm trực tiếp vào máy tính.`
        );
    }

    /**
     * Instructs the keyboard microcontroller to reset and enter its bootloader mode (DFU/UF2).
     */
    async jumpToBootloader(): Promise<void> {
        const packet = Packet.create();
        packet.writeUInt8(0, ViaCommand.BootloaderJump);
        try {
            await this.transport.request(packet, 500);
        } catch (err) {
            console.log("Keyboard detached into bootloader:", err);
        }
    }
}
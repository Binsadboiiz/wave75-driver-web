import { Packet, request } from "../../hid";
import { ViaCommand } from "./commands";
import type { ProtocolVersion } from "./types";

/**
 * Reads the VIA protocol version from the firmware.
 *
 * QMK request:
 * Byte 0 : Command ID (0x01)
 *
 * QMK response:
 * Byte 0 : Command ID (0x01)
 * Byte 1 : Version High Byte (MSB)
 * Byte 2 : Version Low Byte (LSB)
 */
export async function GetProtocolVersion(): Promise<ProtocolVersion> {
    // Create an empty 32-byte HID packet
    const packet = Packet.create();

    // Write the VIA command: GetProtocolVersion (0x01)
    packet.writeUInt8(0, ViaCommand.GetProtocolVersion);

    // Send packet and wait for response
    const response = await request(packet);

    const bytes = Array.from(response.data);

    // Log raw response bytes in Hex format for debugging
    const hexString = bytes
        .slice(0, 16)
        .map((b) => "0x" + b.toString(16).padStart(2, "0"))
        .join(" ");
    console.log("Response bytes (first 16 bytes):", hexString);

    const byte1 = bytes[1] ?? 0;
    const byte2 = bytes[2] ?? 0;
    const raw = (byte1 << 8) | byte2;

    // Handle QMK VIA protocol 16-bit uint (0x0009 -> v9, 0x000C -> v12)
    // as well as fallback version byte searching if offset differs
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
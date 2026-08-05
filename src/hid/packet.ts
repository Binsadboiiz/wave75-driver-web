import { PACKET_SIZE } from "./constant";

/**
 * Represents a fixed-size (32-byte) byte packet used in VIA HID protocol communications.
 * QMK/VIA communicates via raw HID reports, which are padded to a fixed length of 32 bytes.
 * This class provides utility methods to easily write and read numbers of various sizes 
 * and byte sequences at specific byte offsets.
 */
export class Packet {
    /** The raw bytes underlying the packet */
    private readonly buffer: Uint8Array;

    /**
     * Initializes a new, empty 32-byte packet filled with zeroes.
     */
    constructor() {
        this.buffer = new Uint8Array(PACKET_SIZE);
    }

    /**
     * Factory method to create a new empty Packet instance.
     * 
     * @returns {Packet} A new Packet instance initialized with zeroes.
     */
    static create(): Packet {
        return new Packet();
    }

    /**
     * Creates a Packet instance from an existing buffer, Uint8Array, or DataView.
     * It copies the data from the source up to the standard PACKET_SIZE (32 bytes).
     * If the source is smaller than 32 bytes, the remaining space is padded with zeroes.
     * 
     * @param {ArrayBufferLike | Uint8Array | DataView} source - The raw buffer or array source.
     * @returns {Packet} A Packet loaded with source data.
     */
    static from(source: ArrayBufferLike | Uint8Array | DataView): Packet {
        const packet = new Packet();
        let srcBytes: Uint8Array;

        if (source instanceof DataView) {
            srcBytes = new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
        } else if (source instanceof Uint8Array) {
            srcBytes = source;
        } else {
            srcBytes = new Uint8Array(source);
        }

        packet.buffer.set(srcBytes.subarray(0, PACKET_SIZE));
        return packet;
    }

    /**
     * Writes an 8-bit unsigned integer (1 byte) at the specified byte offset.
     * 
     * @param {number} offset - The zero-based byte index in the buffer (0 to 31).
     * @param {number} value - The 8-bit integer value (0-255). Values outside this range will be masked.
     */
    writeUInt8(offset: number, value: number): void {
        this.buffer[offset] = value & 0xff;
    }

    /**
     * Writes a 16-bit unsigned integer (2 bytes) in Big-Endian order at the specified byte offset.
     * Big-Endian is the standard network byte order used by QMK/VIA protocols.
     * 
     * @param {number} offset - The target starting byte index (0 to 30).
     * @param {number} value - The 16-bit integer value (0-65535).
     */
    writeUInt16(offset: number, value: number): void {
        this.buffer[offset] = (value >> 8) & 0xff;
        this.buffer[offset + 1] = value & 0xff;
    }

    /**
     * Copies a sequence of bytes into the packet buffer starting at the given offset.
     * If the bytes go beyond the 32-byte packet boundary, they will be truncated.
     * 
     * @param {number} offset - The target starting byte index in the packet buffer.
     * @param {Uint8Array} bytes - The array of bytes to copy.
     */
    writeBytes(offset: number, bytes: Uint8Array): void {
        this.buffer.set(bytes.subarray(0, PACKET_SIZE - offset), offset);
    }

    /**
     * Reads an 8-bit unsigned integer (1 byte) from the specified offset.
     * 
     * @param {number} offset - The zero-based byte index to read from.
     * @returns {number} The 8-bit unsigned integer value (0-255).
     */
    readUInt8(offset: number): number {
        return this.buffer[offset] & 0xff;
    }

    /**
     * Reads a 16-bit unsigned integer (2 bytes) in Big-Endian order starting from the specified offset.
     * 
     * @param {number} offset - The target starting byte index to read from.
     * @returns {number} The 16-bit unsigned integer value (0-65535).
     */
    readUInt16(offset: number): number {
        return (this.buffer[offset] << 8) | this.buffer[offset + 1];
    }

    /**
     * Returns the underlying raw Uint8Array buffer data.
     * Changes to this array will mutate the packet content directly.
     */
    get data(): Uint8Array {
        return this.buffer;
    }
}
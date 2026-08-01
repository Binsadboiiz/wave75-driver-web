import { PACKET_SIZE } from "./constant";

/**
 * Represents a fixed-size byte packet used in VIA HID protocol communications.
 */
export class Packet {
    private readonly buffer: Uint8Array;

    constructor() {
        this.buffer = new Uint8Array(PACKET_SIZE);
    }

    /**
     * Factory method to create a new empty Packet instance.
     * @returns {Packet} A new Packet initialized with zeroes.
     */
    static create(): Packet {
        return new Packet();
    }

    /**
     * Creates a Packet instance from an existing buffer, Uint8Array, or DataView.
     * @param {ArrayBufferLike | Uint8Array | DataView} source - The raw buffer source.
     * @returns {Packet} A Packet loaded with source buffer data.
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
     * Writes an 8-bit unsigned integer at the specified byte offset.
     * @param {number} offset - The zero-based buffer offset.
     * @param {number} value - The 8-bit integer value (0-255).
     */
    writeUInt8(offset: number, value: number): void {
        this.buffer[offset] = value & 0xff;
    }

    /**
     * Writes a 16-bit unsigned integer in big-endian order at the specified byte offset.
     * @param {number} offset - The zero-based buffer offset.
     * @param {number} value - The 16-bit integer value (0-65535).
     */
    writeUInt16(offset: number, value: number): void {
        this.buffer[offset] = (value >> 8) & 0xff;
        this.buffer[offset + 1] = value & 0xff;
    }

    /**
     * Writes a sequence of bytes into the packet buffer at the given offset.
     * @param {number} offset - The target starting offset.
     * @param {Uint8Array} bytes - The bytes to copy into the buffer.
     */
    writeBytes(offset: number, bytes: Uint8Array): void {
        this.buffer.set(bytes, offset);
    }

    /**
     * Reads an 8-bit unsigned integer from the specified offset.
     * @param {number} offset - The byte offset to read from.
     * @returns {number} The 8-bit unsigned integer value.
     */
    readUInt8(offset: number): number {
        return this.buffer[offset] & 0xff;
    }

    /**
     * Reads a 16-bit unsigned integer in big-endian order from the specified offset.
     * @param {number} offset - The byte offset to read from.
     * @returns {number} The 16-bit unsigned integer value.
     */
    readUInt16(offset: number): number {
        return (this.buffer[offset] << 8) | this.buffer[offset + 1];
    }

    /**
     * Gets the raw Uint8Array buffer data.
     */
    get data(): Uint8Array {
        return this.buffer;
    }
}
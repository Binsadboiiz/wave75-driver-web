/**
 * Represents the parsed VIA protocol version returned from the keyboard firmware.
 */
export interface ProtocolVersion {
    /** Major version number of the VIA protocol (e.g. 9 or 12) */
    major: number;
    /** Minor version number of the VIA protocol (usually 0) */
    minor: number;
    /** Raw 16-bit integer version representation combined from MSB and LSB */
    raw: number;
    /** The complete raw 32-byte response packet received from the device for reference */
    bytes?: number[];
}
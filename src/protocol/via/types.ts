/**
 * VIA protocol version.
 */
export interface ProtocolVersion {
    major: number;
    minor: number;
    raw: number;
    bytes?: number[];
}
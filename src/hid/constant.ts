/**
 * Constants used for WebHID communication with the keyboard.
 */

/**
 * Usage page for VIA HID protocol (0xFF60).
 */
export const HID_USAGE_PAGE = 0xff60;

/**
 * Usage ID for VIA HID protocol (0x61).
 */
export const HID_USAGE = 0x61;

/**
 * Default HID report ID used for data transfer.
 */
export const REPORT_ID = 0;

/**
 * Standard packet size (in bytes) for VIA HID communications.
 */
export const PACKET_SIZE = 32;

/**
 * Request timeout in milliseconds (2 seconds).
 */
export const REQUEST_TIMEOUT = 2000;
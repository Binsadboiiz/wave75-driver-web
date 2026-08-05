/**
 * VIA protocol command identifiers.
 * 
 * These values must match the command IDs defined in QMK's `via.h` firmware file.
 * Communication packets sent to the keyboard must start with one of these command IDs 
 * as the first byte (byte 0), and the keyboard will respond with the same command ID 
 * in its response packet.
 */
export const ViaCommand = {
    /** Returns the VIA protocol version supported by the firmware */
    GetProtocolVersion: 0x01,

    /** Reads specific keyboard properties (e.g. layout options, custom settings) */
    GetKeyboardValue: 0x02,

    /** Writes/sets specific keyboard properties */
    SetKeyboardValue: 0x03,

    /** Reads a single 16-bit keycode from a specific layer, row, and column */
    DynamicKeymapGetKeycode: 0x04,

    /** Writes a single 16-bit keycode to a specific layer, row, and column in EEPROM */
    DynamicKeymapSetKeycode: 0x05,

    /** Restores the persistent dynamic keymap to its default compilation state */
    DynamicKeymapReset: 0x06,

    /** Sets a custom keyboard value defined by user code */
    CustomSetValue: 0x07,

    /** Gets a custom keyboard value defined by user code */
    CustomGetValue: 0x08,

    /** Instructs the keyboard to persist custom settings to EEPROM */
    CustomSave: 0x09,

    /** Clears the EEPROM storage, resetting all modifications */
    EEPROMReset: 0x0A,

    /** Commands the keyboard microcontroller to reboot into its bootloader (DLS/DFU mode) */
    BootloaderJump: 0x0B,

    /** Gets the count of user macros stored in the firmware */
    DynamicKeymapMacroGetCount: 0x0C,

    /** Gets the total size in bytes of the macro storage buffer */
    DynamicKeymapMacroGetBufferSize: 0x0D,

    /** Reads a chunk of the macro definition buffer */
    DynamicKeymapMacroGetBuffer: 0x0E,

    /** Writes a chunk of the macro definition buffer */
    DynamicKeymapMacroSetBuffer: 0x0F,

    /** Resets the macro buffer to empty state */
    DynamicKeymapMacroReset: 0x10,

    /** Gets the number of keymap layers supported by the keyboard */
    DynamicKeymapGetLayerCount: 0x11,

    /** Reads a chunk of the keymap definition buffer (for fast loading) */
    DynamicKeymapGetBuffer: 0x12,

    /** Writes a chunk of the keymap definition buffer (for fast flashing) */
    DynamicKeymapSetBuffer: 0x13,

    /** Reads encoder mapping configuration */
    DynamicKeymapGetEncoder: 0x14,

    /** Writes encoder mapping configuration */
    DynamicKeymapSetEncoder: 0x15,
} as const;

export type ViaCommand = (typeof ViaCommand)[keyof typeof ViaCommand];
// src/protocol/via/commands.ts

/**
 * VIA protocol command identifiers.
 *
 * These values must match QMK's via.h.
 */
export const ViaCommand = {

    /** Returns VIA protocol version */
    GetProtocolVersion: 0x01,

    /** Reads keyboard information */
    GetKeyboardValue: 0x02,

    /** Writes keyboard information */
    SetKeyboardValue: 0x03,

    /** Reads a single keycode */
    DynamicKeymapGetKeycode: 0x04,

    /** Writes a single keycode */
    DynamicKeymapSetKeycode: 0x05,

    /** Restores the default keymap */
    DynamicKeymapReset: 0x06,

    CustomSetValue: 0x07,

    CustomGetValue: 0x08,

    CustomSave: 0x09,

    EEPROMReset: 0x0A,

    BootloaderJump: 0x0B,

    DynamicKeymapMacroGetCount: 0x0C,

    DynamicKeymapMacroGetBufferSize: 0x0D,

    DynamicKeymapMacroGetBuffer: 0x0E,

    DynamicKeymapMacroSetBuffer: 0x0F,

    DynamicKeymapMacroReset: 0x10,

    DynamicKeymapGetLayerCount: 0x11,

    DynamicKeymapGetBuffer: 0x12,

    DynamicKeymapSetBuffer: 0x13,

    DynamicKeymapGetEncoder: 0x14,

    DynamicKeymapSetEncoder: 0x15,
} as const;

export type ViaCommand = (typeof ViaCommand)[keyof typeof ViaCommand];
export interface KeycodeDef {
    code: number;
    name: string;
    label: string; // short name for keycap display
    description: string;
    category: "basic" | "modifier" | "fn" | "layer" | "media" | "special";
}

/**
 * Standard QMK/VIA keycode database categorized for UI rendering.
 */
export const KEYCODE_LIST: KeycodeDef[] = [
    // === BASIC CATEGORY ===
    // Letters
    { code: 0x0004, name: "KC_A", label: "A", description: "Letter A", category: "basic" },
    { code: 0x0005, name: "KC_B", label: "B", description: "Letter B", category: "basic" },
    { code: 0x0006, name: "KC_C", label: "C", description: "Letter C", category: "basic" },
    { code: 0x0007, name: "KC_D", label: "D", description: "Letter D", category: "basic" },
    { code: 0x0008, name: "KC_E", label: "E", description: "Letter E", category: "basic" },
    { code: 0x0009, name: "KC_F", label: "F", description: "Letter F", category: "basic" },
    { code: 0x000A, name: "KC_G", label: "G", description: "Letter G", category: "basic" },
    { code: 0x000B, name: "KC_H", label: "H", description: "Letter H", category: "basic" },
    { code: 0x000C, name: "KC_I", label: "I", description: "Letter I", category: "basic" },
    { code: 0x000D, name: "KC_J", label: "J", description: "Letter J", category: "basic" },
    { code: 0x000E, name: "KC_K", label: "K", description: "Letter K", category: "basic" },
    { code: 0x000F, name: "KC_L", label: "L", description: "Letter L", category: "basic" },
    { code: 0x0010, name: "KC_M", label: "M", description: "Letter M", category: "basic" },
    { code: 0x0011, name: "KC_N", label: "N", description: "Letter N", category: "basic" },
    { code: 0x0012, name: "KC_O", label: "O", description: "Letter O", category: "basic" },
    { code: 0x0013, name: "KC_P", label: "P", description: "Letter P", category: "basic" },
    { code: 0x0014, name: "KC_Q", label: "Q", description: "Letter Q", category: "basic" },
    { code: 0x0015, name: "KC_R", label: "R", description: "Letter R", category: "basic" },
    { code: 0x0016, name: "KC_S", label: "S", description: "Letter S", category: "basic" },
    { code: 0x0017, name: "KC_T", label: "T", description: "Letter T", category: "basic" },
    { code: 0x0018, name: "KC_U", label: "U", description: "Letter U", category: "basic" },
    { code: 0x0019, name: "KC_V", label: "V", description: "Letter V", category: "basic" },
    { code: 0x001A, name: "KC_W", label: "W", description: "Letter W", category: "basic" },
    { code: 0x001B, name: "KC_X", label: "X", description: "Letter X", category: "basic" },
    { code: 0x001C, name: "KC_Y", label: "Y", description: "Letter Y", category: "basic" },
    { code: 0x001D, name: "KC_Z", label: "Z", description: "Letter Z", category: "basic" },

    // Numbers
    { code: 0x001E, name: "KC_1", label: "1", description: "Number 1 and !", category: "basic" },
    { code: 0x001F, name: "KC_2", label: "2", description: "Number 2 and @", category: "basic" },
    { code: 0x0020, name: "KC_3", label: "3", description: "Number 3 and #", category: "basic" },
    { code: 0x0021, name: "KC_4", label: "4", description: "Number 4 and $", category: "basic" },
    { code: 0x0022, name: "KC_5", label: "5", description: "Number 5 and %", category: "basic" },
    { code: 0x0023, name: "KC_6", label: "6", description: "Number 6 and ^", category: "basic" },
    { code: 0x0024, name: "KC_7", label: "7", description: "Number 7 and &", category: "basic" },
    { code: 0x0025, name: "KC_8", label: "8", description: "Number 8 and *", category: "basic" },
    { code: 0x0026, name: "KC_9", label: "9", description: "Number 9 and (", category: "basic" },
    { code: 0x0027, name: "KC_0", label: "0", description: "Number 0 and )", category: "basic" },

    // Symbols & Edit
    { code: 0x0028, name: "KC_ENT", label: "Enter", description: "Return / Enter", category: "basic" },
    { code: 0x0029, name: "KC_ESC", label: "Esc", description: "Escape", category: "basic" },
    { code: 0x002A, name: "KC_BSPC", label: "⌫", description: "Backspace", category: "basic" },
    { code: 0x002B, name: "KC_TAB", label: "Tab", description: "Tabulator", category: "basic" },
    { code: 0x002C, name: "KC_SPC", label: "Space", description: "Spacebar", category: "basic" },
    { code: 0x002D, name: "KC_MINS", label: "-", description: "Minus and Underline", category: "basic" },
    { code: 0x002E, name: "KC_EQL", label: "=", description: "Equal and Plus", category: "basic" },
    { code: 0x002F, name: "KC_LBRC", label: "[", description: "Left Bracket and Curly Brace", category: "basic" },
    { code: 0x0030, name: "KC_RBRC", label: "]", description: "Right Bracket and Curly Brace", category: "basic" },
    { code: 0x0031, name: "KC_BSLS", label: "\\", description: "Backslash and Pipe", category: "basic" },
    { code: 0x0033, name: "KC_SCLN", label: ";", description: "Semicolon and Colon", category: "basic" },
    { code: 0x0034, name: "KC_QUOT", label: "'", description: "Single Quote and Double Quote", category: "basic" },
    { code: 0x0035, name: "KC_GRV", label: "`", description: "Grave Accent and Tilde", category: "basic" },
    { code: 0x0036, name: "KC_COMM", label: ",", description: "Comma and Less Than", category: "basic" },
    { code: 0x0037, name: "KC_DOT", label: ".", description: "Period and Greater Than", category: "basic" },
    { code: 0x0038, name: "KC_SLSH", label: "/", description: "Slash and Question Mark", category: "basic" },
    { code: 0x0039, name: "KC_CAPS", label: "Caps Lock", description: "Caps Lock toggle", category: "basic" },

    // === MODIFIERS CATEGORY ===
    { code: 0x00E0, name: "KC_LCTL", label: "LCtrl", description: "Left Control", category: "modifier" },
    { code: 0x00E1, name: "KC_LSFT", label: "LShift", description: "Left Shift", category: "modifier" },
    { code: 0x00E2, name: "KC_LALT", label: "LAlt", description: "Left Alt / Option", category: "modifier" },
    { code: 0x00E3, name: "KC_LGUI", label: "LWin", description: "Left GUI (Windows / Command key)", category: "modifier" },
    { code: 0x00E4, name: "KC_RCTL", label: "RCtrl", description: "Right Control", category: "modifier" },
    { code: 0x00E5, name: "KC_RSFT", label: "RShift", description: "Right Shift", category: "modifier" },
    { code: 0x00E6, name: "KC_RALT", label: "RAlt", description: "Right Alt / Option", category: "modifier" },
    { code: 0x00E7, name: "KC_RGUI", label: "RWin", description: "Right GUI (Windows / Command key)", category: "modifier" },

    // === FUNCTION KEYS CATEGORY ===
    { code: 0x003A, name: "KC_F1", label: "F1", description: "F1", category: "fn" },
    { code: 0x003B, name: "KC_F2", label: "F2", description: "F2", category: "fn" },
    { code: 0x003C, name: "KC_F3", label: "F3", description: "F3", category: "fn" },
    { code: 0x003D, name: "KC_F4", label: "F4", description: "F4", category: "fn" },
    { code: 0x003E, name: "KC_F5", label: "F5", description: "F5", category: "fn" },
    { code: 0x003F, name: "KC_F6", label: "F6", description: "F6", category: "fn" },
    { code: 0x0040, name: "KC_F7", label: "F7", description: "F7", category: "fn" },
    { code: 0x0041, name: "KC_F8", label: "F8", description: "F8", category: "fn" },
    { code: 0x0042, name: "KC_F9", label: "F9", description: "F9", category: "fn" },
    { code: 0x0043, name: "KC_F10", label: "F10", description: "F10", category: "fn" },
    { code: 0x0044, name: "KC_F11", label: "F11", description: "F11", category: "fn" },
    { code: 0x0045, name: "KC_F12", label: "F12", description: "F12", category: "fn" },

    // === NAVIGATION & EDITING CATEGORY ===
    { code: 0x0046, name: "KC_PSCR", label: "PrtSc", description: "Print Screen", category: "basic" },
    { code: 0x0047, name: "KC_SCRL", label: "ScrLk", description: "Scroll Lock", category: "basic" },
    { code: 0x0048, name: "KC_PAUS", label: "Pause", description: "Pause / Break", category: "basic" },
    { code: 0x0049, name: "KC_INS", label: "Ins", description: "Insert", category: "basic" },
    { code: 0x004A, name: "KC_HOME", label: "Home", description: "Home", category: "basic" },
    { code: 0x004B, name: "KC_PGUP", label: "PgUp", description: "Page Up", category: "basic" },
    { code: 0x004C, name: "KC_DEL", label: "Del", description: "Delete", category: "basic" },
    { code: 0x004D, name: "KC_END", label: "End", description: "End", category: "basic" },
    { code: 0x004E, name: "KC_PGDN", label: "PgDn", description: "Page Down", category: "basic" },
    { code: 0x004F, name: "KC_RGHT", label: "→", description: "Right Arrow", category: "basic" },
    { code: 0x0050, name: "KC_LEFT", label: "←", description: "Left Arrow", category: "basic" },
    { code: 0x0051, name: "KC_DOWN", label: "↓", description: "Down Arrow", category: "basic" },
    { code: 0x0052, name: "KC_UP", label: "↑", description: "Up Arrow", category: "basic" },

    // === MEDIA CATEGORY ===
    { code: 0x007F, name: "KC_MUTE", label: "Mute", description: "Audio Mute", category: "media" },
    { code: 0x0080, name: "KC_VOLU", label: "Vol+", description: "Audio Volume Up", category: "media" },
    { code: 0x0081, name: "KC_VOLD", label: "Vol-", description: "Audio Volume Down", category: "media" },
    { code: 0x00B5, name: "KC_MNXT", label: "Next", description: "Media Next Track", category: "media" },
    { code: 0x00B6, name: "KC_MPRV", label: "Prev", description: "Media Previous Track", category: "media" },
    { code: 0x00CD, name: "KC_MPLY", label: "Play", description: "Media Play/Pause", category: "media" },
    { code: 0x00D9, name: "KC_BRIU", label: "Bright+", description: "Screen Brightness Up", category: "media" },
    { code: 0x00DA, name: "KC_BRID", label: "Bright-", description: "Screen Brightness Down", category: "media" },

    // === LAYERS CATEGORY ===
    { code: 0x5200, name: "MO(0)", label: "MO(0)", description: "Momentarily activates layer 0 while held", category: "layer" },
    { code: 0x5201, name: "MO(1)", label: "MO(1)", description: "Momentarily activates layer 1 while held", category: "layer" },
    { code: 0x5202, name: "MO(2)", label: "MO(2)", description: "Momentarily activates layer 2 while held", category: "layer" },
    { code: 0x5203, name: "MO(3)", label: "MO(3)", description: "Momentarily activates layer 3 while held", category: "layer" },
    { code: 0x5001, name: "TG(1)", label: "TG(1)", description: "Toggles layer 1 activation on/off", category: "layer" },
    { code: 0x5002, name: "TG(2)", label: "TG(2)", description: "Toggles layer 2 activation on/off", category: "layer" },
    { code: 0x5003, name: "TG(3)", label: "TG(3)", description: "Toggles layer 3 activation on/off", category: "layer" },
    { code: 0x5101, name: "TO(1)", label: "TO(1)", description: "Directly switches active session to layer 1", category: "layer" },
    { code: 0x5102, name: "TO(2)", label: "TO(2)", description: "Directly switches active session to layer 2", category: "layer" },
    { code: 0x5103, name: "TO(3)", label: "TO(3)", description: "Directly switches active session to layer 3", category: "layer" },

    // === SPECIAL / CUSTOM CATEGORY ===
    { code: 0x0000, name: "KC_NO", label: "None", description: "Empty Key / Ignored Keycode", category: "special" },
    { code: 0x0001, name: "KC_TRNS", label: "▽", description: "Transparent (Pass-through to lower layer)", category: "special" },
    { code: 0x000B, name: "RESET", label: "Reset", description: "Jump to DFU Bootloader mode for flashing", category: "special" },
];

/**
 * Searches the name or description of a keycode corresponding to a 16-bit value.
 * Dynamically resolves complex layer operations (MO/TG/TO/etc.) if not explicitly registered.
 */
export function lookupKeycode(code: number): KeycodeDef {
    const found = KEYCODE_LIST.find((k) => k.code === code);
    if (found) return found;

    // Handle dynamic layer MO(X) where value is 0x5200 + X
    if ((code & 0xFFF0) === 0x5200) {
        const layer = code & 0x000F;
        return { code, name: `MO(${layer})`, label: `MO(${layer})`, description: `Momentarily activates layer ${layer} while held`, category: "layer" };
    }
    // TG(X) where value is 0x5000 + X
    if ((code & 0xFFF0) === 0x5000) {
        const layer = code & 0x000F;
        return { code, name: `TG(${layer})`, label: `TG(${layer})`, description: `Toggles layer ${layer} activation on/off`, category: "layer" };
    }
    // TO(X) where value is 0x5100 + X
    if ((code & 0xFFF0) === 0x5100) {
        const layer = code & 0x000F;
        return { code, name: `TO(${layer})`, label: `TO(${layer})`, description: `Directly switches active session to layer ${layer}`, category: "layer" };
    }

    // Default return for custom or unknown keycodes
    return {
        code,
        name: `0x${code.toString(16).toUpperCase()}`,
        label: `0x${code.toString(16).toUpperCase()}`,
        description: `Raw 16-bit keycode value (0x${code.toString(16).toUpperCase()})`,
        category: "special"
    };
}

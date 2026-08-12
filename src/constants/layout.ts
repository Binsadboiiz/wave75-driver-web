export interface KeyboardKeyDef {
    id: string;
    label: string;
    x: number;
    y: number;
    w?: number;
    h?: number;
    row: number;
    col: number;
    defaultKeycodes: number[]; // Array of 4 keycodes (Layer 0, 1, 2, 3)
}

/**
 * Official PMO Wave75 / Womier RD75 (75% ANSI layout) electrical key matrix (7x16)
 * and default keycode bindings per QMK layer matching manufacturer specifications.
 * 
 * Matrix positions extracted from official VIA JSON definitions.
 */
export const WAVE75_LAYOUT: KeyboardKeyDef[] = [
    // --- ROW 0 (Function Row) ---
    { id: "esc", label: "ESC", x: 0, y: 0, row: 0, col: 0, defaultKeycodes: [0x0029, 0x0029, 0x0029, 0x0029] },
    { id: "f1", label: "F1", x: 2, y: 0, row: 0, col: 1, defaultKeycodes: [0x003A, 0x00DA, 0x0001, 0x0001] }, // F1 -> Brightness Down on L1
    { id: "f2", label: "F2", x: 3, y: 0, row: 0, col: 2, defaultKeycodes: [0x003B, 0x00D9, 0x0001, 0x0001] }, // F2 -> Brightness Up on L1
    { id: "f3", label: "F3", x: 4, y: 0, row: 0, col: 3, defaultKeycodes: [0x003C, 0x0001, 0x0001, 0x0001] },
    { id: "f4", label: "F4", x: 5, y: 0, row: 0, col: 4, defaultKeycodes: [0x003D, 0x0001, 0x0001, 0x0001] },
    { id: "f5", label: "F5", x: 6.5, y: 0, row: 0, col: 5, defaultKeycodes: [0x003E, 0x0001, 0x0001, 0x0001] },
    { id: "f6", label: "F6", x: 7.5, y: 0, row: 0, col: 6, defaultKeycodes: [0x003F, 0x0001, 0x0001, 0x0001] },
    { id: "f7", label: "F7", x: 8.5, y: 0, row: 0, col: 7, defaultKeycodes: [0x0040, 0x00B6, 0x0001, 0x0001] }, // F7 -> Prev Track on L1
    { id: "f8", label: "F8", x: 9.5, y: 0, row: 0, col: 8, defaultKeycodes: [0x0041, 0x00CD, 0x0001, 0x0001] }, // F8 -> Play/Pause on L1
    { id: "f9", label: "F9", x: 11, y: 0, row: 0, col: 9, defaultKeycodes: [0x0042, 0x00B5, 0x0001, 0x0001] }, // F9 -> Next Track on L1
    { id: "f10", label: "F10", x: 12, y: 0, row: 0, col: 10, defaultKeycodes: [0x0043, 0x007F, 0x0001, 0x0001] }, // F10 -> Mute on L1
    { id: "f11", label: "F11", x: 13, y: 0, row: 0, col: 11, defaultKeycodes: [0x0044, 0x0081, 0x0001, 0x0001] }, // F11 -> Vol Down on L1
    { id: "f12", label: "F12", x: 14, y: 0, row: 0, col: 12, defaultKeycodes: [0x0045, 0x0080, 0x0001, 0x0001] }, // F12 -> Vol Up on L1
    { id: "prt", label: "PrtSc", x: 15.25, y: 0, row: 2, col: 14, defaultKeycodes: [0x0046, 0x0046, 0x0001, 0x0001] },
    { id: "del", label: "Del", x: 16.25, y: 0, row: 1, col: 15, defaultKeycodes: [0x004C, 0x0000, 0x0001, 0x0001] }, // Del -> Toggle lights on L1

    // --- ROW 1 (Number Row) ---
    { id: "grave", label: "` ~", x: 0, y: 1, row: 1, col: 0, defaultKeycodes: [0x0035, 0x0035, 0x0001, 0x0001] },
    { id: "1", label: "1", x: 1, y: 1, row: 1, col: 1, defaultKeycodes: [0x001E, 0x0001, 0x0001, 0x0001] },
    { id: "2", label: "2", x: 2, y: 1, row: 1, col: 2, defaultKeycodes: [0x001F, 0x0001, 0x0001, 0x0001] },
    { id: "3", label: "3", x: 3, y: 1, row: 1, col: 3, defaultKeycodes: [0x0020, 0x0001, 0x0001, 0x0001] },
    { id: "4", label: "4", x: 4, y: 1, row: 1, col: 4, defaultKeycodes: [0x0021, 0x0001, 0x0001, 0x0001] },
    { id: "5", label: "5", x: 5, y: 1, row: 1, col: 5, defaultKeycodes: [0x0022, 0x0001, 0x0001, 0x0001] },
    { id: "6", label: "6", x: 6, y: 1, row: 1, col: 6, defaultKeycodes: [0x0023, 0x0001, 0x0001, 0x0001] },
    { id: "7", label: "7", x: 7, y: 1, row: 1, col: 7, defaultKeycodes: [0x0024, 0x0001, 0x0001, 0x0001] },
    { id: "8", label: "8", x: 8, y: 1, row: 1, col: 8, defaultKeycodes: [0x0025, 0x0001, 0x0001, 0x0001] },
    { id: "9", label: "9", x: 9, y: 1, row: 1, col: 9, defaultKeycodes: [0x0026, 0x0001, 0x0001, 0x0001] },
    { id: "0", label: "0", x: 10, y: 1, row: 1, col: 10, defaultKeycodes: [0x0027, 0x0001, 0x0001, 0x0001] },
    { id: "minus", label: "- _", x: 11, y: 1, row: 1, col: 11, defaultKeycodes: [0x002D, 0x0001, 0x0001, 0x0001] },
    { id: "equal", label: "= +", x: 12, y: 1, row: 1, col: 12, defaultKeycodes: [0x002E, 0x0001, 0x0001, 0x0001] },
    { id: "backspace", label: "Backspace", x: 13, y: 1, w: 2, row: 1, col: 13, defaultKeycodes: [0x002A, 0x0001, 0x0001, 0x0001] },
    { id: "pgup", label: "PgUp", x: 15.25, y: 1, row: 2, col: 15, defaultKeycodes: [0x004B, 0x0001, 0x0001, 0x0001] },

    // --- ROW 2 (QWERTY Row) ---
    { id: "tab", label: "Tab", x: 0, y: 2, w: 1.5, row: 2, col: 0, defaultKeycodes: [0x002B, 0x002B, 0x0001, 0x0001] },
    { id: "q", label: "Q", x: 1.5, y: 2, row: 2, col: 1, defaultKeycodes: [0x0014, 0x0014, 0x0001, 0x0001] },
    { id: "w", label: "W", x: 2.5, y: 2, row: 2, col: 2, defaultKeycodes: [0x001A, 0x001A, 0x0001, 0x0001] },
    { id: "e", label: "E", x: 3.5, y: 2, row: 2, col: 3, defaultKeycodes: [0x0015, 0x0015, 0x0001, 0x0001] },
    { id: "r", label: "R", x: 4.5, y: 2, row: 2, col: 4, defaultKeycodes: [0x0016, 0x0016, 0x0001, 0x0001] },
    { id: "t", label: "T", x: 5.5, y: 2, row: 2, col: 5, defaultKeycodes: [0x0017, 0x0017, 0x0001, 0x0001] },
    { id: "y", label: "Y", x: 6.5, y: 2, row: 2, col: 6, defaultKeycodes: [0x001C, 0x001C, 0x0001, 0x0001] },
    { id: "u", label: "U", x: 7.5, y: 2, row: 2, col: 7, defaultKeycodes: [0x0018, 0x0046, 0x0001, 0x0001] }, // U -> PrtSc on L1 (User request!)
    { id: "i", label: "I", x: 8.5, y: 2, row: 2, col: 8, defaultKeycodes: [0x000C, 0x000C, 0x0001, 0x0001] },
    { id: "o", label: "O", x: 9.5, y: 2, row: 2, col: 9, defaultKeycodes: [0x0012, 0x0012, 0x0001, 0x0001] },
    { id: "p", label: "P", x: 10.5, y: 2, row: 2, col: 10, defaultKeycodes: [0x0013, 0x0013, 0x0001, 0x0001] },
    { id: "lbracket", label: "[ {", x: 11.5, y: 2, row: 2, col: 11, defaultKeycodes: [0x002F, 0x0001, 0x0001, 0x0001] },
    { id: "rbracket", label: "] }", x: 12.5, y: 2, row: 2, col: 12, defaultKeycodes: [0x0030, 0x0001, 0x0001, 0x0001] },
    { id: "backslash", label: "\\ |", x: 13.5, y: 2, w: 1.5, row: 2, col: 13, defaultKeycodes: [0x0031, 0x0031, 0x0001, 0x0001] },
    { id: "pgdn", label: "PgDn", x: 15.25, y: 2, row: 3, col: 14, defaultKeycodes: [0x004E, 0x0001, 0x0001, 0x0001] },

    // --- ROW 3 (Home Row) ---
    { id: "capslock", label: "Caps Lock", x: 0, y: 3, w: 1.75, row: 3, col: 0, defaultKeycodes: [0x0039, 0x0039, 0x0001, 0x0001] },
    { id: "a", label: "A", x: 1.75, y: 3, row: 3, col: 1, defaultKeycodes: [0x0004, 0x0001, 0x0001, 0x0001] }, // A -> Win Mode on L1
    { id: "s", label: "S", x: 2.75, y: 3, row: 3, col: 2, defaultKeycodes: [0x0016, 0x0001, 0x0001, 0x0001] }, // S -> Mac Mode on L1
    { id: "d", label: "D", x: 3.75, y: 3, row: 3, col: 3, defaultKeycodes: [0x0007, 0x0007, 0x0001, 0x0001] },
    { id: "f", label: "F", x: 4.75, y: 3, row: 3, col: 4, defaultKeycodes: [0x0009, 0x0009, 0x0001, 0x0001] },
    { id: "g", label: "G", x: 5.75, y: 3, row: 3, col: 5, defaultKeycodes: [0x000A, 0x000A, 0x0001, 0x0001] },
    { id: "h", label: "H", x: 6.75, y: 3, row: 3, col: 6, defaultKeycodes: [0x000B, 0x000B, 0x0001, 0x0001] },
    { id: "j", label: "J", x: 7.75, y: 3, row: 3, col: 7, defaultKeycodes: [0x000D, 0x000D, 0x0001, 0x0001] },
    { id: "k", label: "K", x: 8.75, y: 3, row: 3, col: 8, defaultKeycodes: [0x000E, 0x000E, 0x0001, 0x0001] },
    { id: "l", label: "L", x: 9.75, y: 3, row: 3, col: 9, defaultKeycodes: [0x000F, 0x000F, 0x0001, 0x0001] },
    { id: "semicolon", label: "; :", x: 10.75, y: 3, row: 3, col: 10, defaultKeycodes: [0x0033, 0x0001, 0x0001, 0x0001] },
    { id: "quote", label: "' \"", x: 11.75, y: 3, row: 3, col: 11, defaultKeycodes: [0x0034, 0x0001, 0x0001, 0x0001] },
    { id: "enter", label: "Enter", x: 12.75, y: 3, w: 2.25, row: 3, col: 13, defaultKeycodes: [0x0028, 0x0028, 0x0001, 0x0001] },
    { id: "end", label: "End", x: 15.25, y: 3, row: 3, col: 15, defaultKeycodes: [0x004D, 0x000A, 0x0001, 0x0001] }, // End -> Restore Default on L1

    // --- ROW 4 (Bottom-Middle Row) ---
    { id: "lshift", label: "LShift", x: 0, y: 4, w: 2.25, row: 4, col: 0, defaultKeycodes: [0x00E1, 0x00E1, 0x00E1, 0x00E1] },
    { id: "z", label: "Z", x: 2.25, y: 4, row: 4, col: 2, defaultKeycodes: [0x001B, 0x001B, 0x0001, 0x0001] },
    { id: "x", label: "X", x: 3.25, y: 4, row: 4, col: 3, defaultKeycodes: [0x001C, 0x001C, 0x0001, 0x0001] },
    { id: "c", label: "C", x: 4.25, y: 4, row: 4, col: 4, defaultKeycodes: [0x0006, 0x0006, 0x0001, 0x0001] },
    { id: "v", label: "V", x: 5.25, y: 4, row: 4, col: 5, defaultKeycodes: [0x0019, 0x0019, 0x0001, 0x0001] },
    { id: "b", label: "B", x: 6.25, y: 4, row: 4, col: 6, defaultKeycodes: [0x0005, 0x0005, 0x0001, 0x0001] },
    { id: "n", label: "N", x: 7.25, y: 4, row: 4, col: 7, defaultKeycodes: [0x0011, 0x0011, 0x0001, 0x0001] },
    { id: "m", label: "M", x: 8.25, y: 4, row: 4, col: 8, defaultKeycodes: [0x0010, 0x0010, 0x0001, 0x0001] },
    { id: "comma", label: ", <", x: 9.25, y: 4, row: 4, col: 9, defaultKeycodes: [0x0036, 0x0036, 0x0001, 0x0001] },
    { id: "dot", label: ". >", x: 10.25, y: 4, row: 4, col: 10, defaultKeycodes: [0x0037, 0x0037, 0x0001, 0x0001] },
    { id: "slash", label: "/ ?", x: 11.25, y: 4, row: 4, col: 11, defaultKeycodes: [0x0038, 0x0038, 0x0001, 0x0001] },
    { id: "rshift", label: "RShift", x: 12.25, y: 4, w: 1.75, row: 4, col: 13, defaultKeycodes: [0x00E5, 0x00E5, 0x00E5, 0x00E5] }, // RShift -> Logo color on L1
    { id: "up", label: "↑", x: 14.125, y: 4.125, row: 4, col: 14, defaultKeycodes: [0x0052, 0x0001, 0x0001, 0x0001] }, // Up -> Backlight brightness + on L1

    // --- ROW 5 (Bottom Modifiers) ---
    { id: "lctrl", label: "LCtrl", x: 0, y: 5.25, w: 1.25, row: 5, col: 0, defaultKeycodes: [0x00E0, 0x00E0, 0x0001, 0x0001] },
    { id: "lwin", label: "LWin", x: 1.25, y: 5.25, w: 1.25, row: 5, col: 1, defaultKeycodes: [0x00E3, 0x00E3, 0x0001, 0x0001] },
    { id: "lalt", label: "LAlt", x: 2.5, y: 5.25, w: 1.25, row: 5, col: 2, defaultKeycodes: [0x00E2, 0x00E2, 0x0001, 0x0001] },
    { id: "space", label: "Spacebar", x: 3.75, y: 5.25, w: 6.25, row: 5, col: 5, defaultKeycodes: [0x002C, 0x0001, 0x0001, 0x0001] }, // Space -> Logo effect on L1
    { id: "ralt", label: "RAlt", x: 10, y: 5.25, w: 1.25, row: 5, col: 9, defaultKeycodes: [0x00E6, 0x00E6, 0x0001, 0x0001] },
    { id: "fn", label: "FN", x: 11.25, y: 5.25, w: 1.25, row: 5, col: 10, defaultKeycodes: [0x5201, 0x0001, 0x0001, 0x0001] }, // FN -> MO(1) on Layer 0
    { id: "left", label: "←", x: 13.125, y: 5.25, row: 5, col: 13, defaultKeycodes: [0x0050, 0x0001, 0x0001, 0x0001] }, // Left -> Backlight speed - on L1
    { id: "down", label: "↓", x: 14.125, y: 5.25, row: 5, col: 14, defaultKeycodes: [0x0051, 0x0001, 0x0001, 0x0001] }, // Down -> Backlight brightness - on L1
    { id: "right", label: "→", x: 15.125, y: 5.25, row: 5, col: 15, defaultKeycodes: [0x004F, 0x0001, 0x0001, 0x0001] } // Right -> Backlight speed + on L1
];

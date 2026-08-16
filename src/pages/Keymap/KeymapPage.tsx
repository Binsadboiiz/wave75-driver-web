import { useState, useEffect } from "react";
import { useKeyboard } from "../../hooks/useKeyboard";
import { useKeyboardStore } from "../../store/keyboardStore";
import { WAVE75_LAYOUT, type KeyboardKeyDef } from "../../constants/layout";
import { KEYCODE_LIST, lookupKeycode, type KeycodeDef } from "../../constants/keycodes";
import { 
    Info, 
    RefreshCw, 
    RotateCcw, 
    Search, 
    HelpCircle, 
    Check, 
    AlertTriangle,
    Keyboard,
    Settings,
    FileText
} from "lucide-react";
import { motion } from "framer-motion";

interface FnShortcutDef {
    shortcut: string;
    keyId: string;
    defaultName: string;
    category: "System" | "Media" | "LED Effects" | "Keyboard Mode";
}

// Manufacturer default shortcuts mapped to physical keys in WAVE75_LAYOUT on Layer 1
const FN_SHORTCUTS_LIST: FnShortcutDef[] = [
    { shortcut: "FN + F1", keyId: "f1", defaultName: "Decrease Screen Brightness", category: "System" },
    { shortcut: "FN + F2", keyId: "f2", defaultName: "Increase Screen Brightness", category: "System" },
    { shortcut: "FN + F3", keyId: "f3", defaultName: "Open Search (Windows) / Control Center (Mac)", category: "System" },
    { shortcut: "FN + F4", keyId: "f4", defaultName: "Open Mail (Windows) / Launchpad (Mac)", category: "System" },
    { shortcut: "FN + F5", keyId: "f5", defaultName: "Open My Computer (Windows) / Decrease Backlight (Mac)", category: "System" },
    { shortcut: "FN + F6", keyId: "f6", defaultName: "Open Music Player (Windows) / Increase Backlight (Mac)", category: "System" },
    { shortcut: "FN + Backspace", keyId: "backspace", defaultName: "Check Battery Level", category: "System" },
    { shortcut: "FN + End", keyId: "end", defaultName: "Factory Reset (Reset EEPROM)", category: "System" },

    { shortcut: "FN + F7", keyId: "f7", defaultName: "Previous Track", category: "Media" },
    { shortcut: "FN + F8", keyId: "f8", defaultName: "Play / Pause", category: "Media" },
    { shortcut: "FN + F9", keyId: "f9", defaultName: "Next Track", category: "Media" },
    { shortcut: "FN + F10", keyId: "f10", defaultName: "Mute / Unmute", category: "Media" },
    { shortcut: "FN + F11", keyId: "f11", defaultName: "Volume Down", category: "Media" },
    { shortcut: "FN + F12", keyId: "f12", defaultName: "Volume Up", category: "Media" },

    { shortcut: "FN + ↑", keyId: "up", defaultName: "Increase Backlight Brightness", category: "LED Effects" },
    { shortcut: "FN + ↓", keyId: "down", defaultName: "Decrease Backlight Brightness", category: "LED Effects" },
    { shortcut: "FN + ←", keyId: "left", defaultName: "Decrease Backlight Speed", category: "LED Effects" },
    { shortcut: "FN + →", keyId: "right", defaultName: "Increase Backlight Speed", category: "LED Effects" },
    { shortcut: "FN + Enter", keyId: "enter", defaultName: "Toggle Backlight Color", category: "LED Effects" },
    { shortcut: "FN + Delete", keyId: "del", defaultName: "Toggle All LEDs", category: "LED Effects" },
    { shortcut: "FN + PgUp", keyId: "pgup", defaultName: "Increase Backlight Saturation", category: "LED Effects" },
    { shortcut: "FN + PgDn", keyId: "pgdn", defaultName: "Decrease Backlight Saturation", category: "LED Effects" },
    { shortcut: "FN + Space", keyId: "space", defaultName: "Toggle Logo LED Effect", category: "LED Effects" },
    { shortcut: "FN + Right Shift", keyId: "rshift", defaultName: "Toggle Logo LED Color", category: "LED Effects" },
    { shortcut: "FN + [", keyId: "lbracket", defaultName: "Decrease Logo LED Speed", category: "LED Effects" },
    { shortcut: "FN + ]", keyId: "rbracket", defaultName: "Increase Logo LED Speed", category: "LED Effects" },
    { shortcut: "FN + -", keyId: "minus", defaultName: "Decrease Logo LED Brightness", category: "LED Effects" },
    { shortcut: "FN + =", keyId: "equal", defaultName: "Increase Logo LED Brightness", category: "LED Effects" },

    { shortcut: "FN + A", keyId: "a", defaultName: "Switch to Windows Mode", category: "Keyboard Mode" },
    { shortcut: "FN + S", keyId: "s", defaultName: "Switch to macOS Mode", category: "Keyboard Mode" }
];

// Presets list for easy select mapping
const PRESET_FUNCTIONS = [
    { code: 0x0001, label: "▽ Transparent (No Shortcut)" },
    { code: 0x0000, label: "🚫 Disable this Shortcut" },
    // Media
    { code: 0x007F, label: "🔊 Mute" },
    { code: 0x0080, label: "🔊 Volume Up" },
    { code: 0x0081, label: "🔊 Volume Down" },
    { code: 0x00CD, label: "⏯️ Play / Pause Music" },
    { code: 0x00B5, label: "⏭️ Next Track" },
    { code: 0x00B6, label: "⏮️ Previous Track" },
    // System
    { code: 0x0046, label: "📸 Screenshot (PrtSc)" },
    { code: 0x00D9, label: "☀️ Increase Screen Brightness" },
    { code: 0x00DA, label: "☀️ Decrease Screen Brightness" },
    { code: 0x000B, label: "⚙️ Jump to DFU (Flash Firmware)" },
    // Common keys
    { code: 0x0039, label: "🔠 Caps Lock Key" },
    { code: 0x002A, label: "⌫ Backspace Key" },
    { code: 0x004C, label: "🗑️ Delete Key" },
    { code: 0x0028, label: "⏎ Enter Key" },
    { code: 0x002C, label: "␣ Spacebar Key" },
    { code: 0x0029, label: "⎋ Escape Key" },
    { code: 0x0049, label: "📥 Insert Key" },
    { code: 0x004A, label: "🏠 Home Key" },
    { code: 0x004D, label: "🔚 End Key" },
];

export function KeymapPage() {
    const { connected } = useKeyboard();
    const {
        activeLayer,
        layers,
        keymap,
        loadProgress,
        isLoadingKeymap,
        isSavingKeymap,
        setActiveLayer,
        loadKeymap,
        loadLayersData,
        updateKeycode,
        resetKeymapToDefault
    } = useKeyboardStore();

    const [viewMode, setViewMode] = useState<"visual" | "shortcuts">("visual");
    const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<KeycodeDef["category"]>("basic");
    const [hoveredPaletteKey, setHoveredPaletteKey] = useState<KeycodeDef | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    
    // Category filter for the shortcuts list view
    const [selectedShortcutCat, setSelectedShortcutCat] = useState<string>("All");

    // Auto load keymap on mount, connection status, or active layer changes (lazy loading)
    useEffect(() => {
        if (viewMode === "visual") {
            loadKeymap(connected);
        } else if (viewMode === "shortcuts") {
            loadLayersData(connected, [1, 3]); // Load both FN layers (Layer 1 for Mac, Layer 3 for Win)
        }
    }, [connected, activeLayer, viewMode, loadKeymap, loadLayersData]);

    // Handle selection and assignment of keycode
    const handleKeySelect = (keyId: string) => {
        setSelectedKeyId(keyId === selectedKeyId ? null : keyId);
    };

    const handleAssignKeycode = async (keycodeDef: KeycodeDef) => {
        if (!selectedKeyId) return;
        
        const physicalKey = WAVE75_LAYOUT.find((k) => k.id === selectedKeyId);
        if (!physicalKey) return;

        try {
            await updateKeycode(
                activeLayer, 
                physicalKey.row, 
                physicalKey.col, 
                keycodeDef.code, 
                connected
            );
            
            // Show brief flash success
            setSuccessMessage(`Mapped ${physicalKey.label} to ${keycodeDef.label}`);
            setTimeout(() => setSuccessMessage(null), 2500);
        } catch (err) {
            console.error(err);
            setSuccessMessage(`Key mapping error: ${err instanceof Error ? err.message : String(err)}`);
            setTimeout(() => setSuccessMessage(null), 5000);
        }
    };

    // Handler to modify keycode directly from shortcut row
    const handleShortcutSelectChange = async (keyId: string, newCode: number) => {
        const key = WAVE75_LAYOUT.find((k) => k.id === keyId);
        if (!key) return;

        try {
            // Write to Layer 1, and also to Layer 3 if supported by the keyboard firmware config
            await updateKeycode(1, key.row, key.col, newCode, connected);
            if (layers > 3) {
                await updateKeycode(3, key.row, key.col, newCode, connected);
            }
            setSuccessMessage(`Updated FN shortcut for ${key.label}`);
            setTimeout(() => setSuccessMessage(null), 2500);
        } catch (err) {
            console.error(err);
            setSuccessMessage(`Error writing shortcut: ${err instanceof Error ? err.message : String(err)}`);
            setTimeout(() => setSuccessMessage(null), 5000);
        }
    };

    const handleReadFromDevice = () => {
        loadKeymap(connected, true); // Force reload
    };

    const handleRestoreDefaults = async () => {
        if (confirm("Restore current layout configurations to default dynamic keymap presets?")) {
            await resetKeymapToDefault(connected);
        }
    };

    // Filter keycodes based on search and category
    const filteredKeycodes = KEYCODE_LIST.filter((keycode) => {
        const matchesSearch = 
            keycode.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            keycode.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
            keycode.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesCategory = keycode.category === activeCategory;
        
        return matchesSearch ? (searchQuery ? true : matchesCategory) : false;
    });

    // Helper to get key cap color schemes (GMK-like theme coloring)
    const getKeycapColors = (key: KeyboardKeyDef, isSelected: boolean) => {
        if (isSelected) {
            return "bg-indigo-600 text-white ring-2 ring-indigo-400 ring-offset-2 ring-offset-[#080d19] scale-95 shadow-[0_0_15px_rgba(99,102,241,0.5)] z-10";
        }

        const id = key.id;
        // Escape / Enter
        if (id === "esc" || id === "enter") {
            return "bg-[#8b5cf6]/20 hover:bg-[#8b5cf6]/35 border-purple-500/30 hover:border-purple-500/60 text-purple-200 shadow-purple-950/10";
        }
        // Spacebar
        if (id === "space") {
            return "bg-[#1f293d]/60 hover:bg-[#27354f] border-slate-700/40 text-slate-100 shadow-indigo-950/5";
        }
        // Modifiers & Arrows
        if (
            id.includes("ctrl") || 
            id.includes("shift") || 
            id.includes("alt") || 
            id.includes("win") || 
            id === "fn" || 
            id === "backspace" || 
            id === "tab" || 
            id === "capslock" ||
            id === "prt" ||
            id === "del" ||
            id === "pgup" ||
            id === "pgdn" ||
            id === "home" ||
            id === "end" ||
            ["up", "down", "left", "right"].includes(id)
        ) {
            return "bg-[#161d2d] hover:bg-[#1f293e] border-slate-800/80 hover:border-slate-700 text-slate-300 shadow-black/20";
        }

        // Standard Alpha keys
        return "bg-[#1c2538] hover:bg-[#25324c] border-slate-800/60 hover:border-slate-700/80 text-gray-200 shadow-black/10";
    };

    // Find the currently selected physical key instance
    const selectedPhysicalKey = WAVE75_LAYOUT.find((k) => k.id === selectedKeyId);
    
    // Find the current keycode mapping for the selected key on this layer
    const getMappedKeycode = (key: KeyboardKeyDef, targetLayer: number = activeLayer): KeycodeDef => {
        const codeVal = keymap[`${targetLayer}_${key.row}_${key.col}`];
        return lookupKeycode(codeVal ?? key.defaultKeycodes[targetLayer] ?? 0x0001);
    };

    const selectedKeyMappedValue = selectedPhysicalKey ? getMappedKeycode(selectedPhysicalKey) : null;

    // Filter shortcuts for shortcuts list view
    const filteredShortcuts = FN_SHORTCUTS_LIST.filter((s) => {
        if (selectedShortcutCat === "All") return true;
        return s.category === selectedShortcutCat;
    });

    return (
        <section className="flex flex-col space-y-6">
            {/* Top Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0d111e]/60 border border-gray-800/80 p-4 rounded-2xl backdrop-blur-sm shadow-lg">
                {/* View switcher & Layer selector */}
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex p-1 bg-gray-950/60 rounded-xl border border-gray-800/50">
                        <button 
                            onClick={() => setViewMode("visual")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                                viewMode === "visual" 
                                    ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20" 
                                    : "text-gray-400 hover:text-gray-200"
                            }`}
                        >
                            <Keyboard className="w-3.5 h-3.5" />
                            <span>Virtual Keyboard</span>
                        </button>
                        <button 
                            onClick={() => setViewMode("shortcuts")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                                viewMode === "shortcuts" 
                                    ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20" 
                                    : "text-gray-400 hover:text-gray-200"
                            }`}
                        >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Manage FN Shortcuts</span>
                        </button>
                    </div>

                    {/* Render active layer selector only in visual mode */}
                    {viewMode === "visual" && (
                        <div className="flex items-center space-x-2 bg-gray-950/40 px-3 py-1 rounded-xl border border-gray-800/50">
                            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Layer:</span>
                            <div className="flex space-x-1">
                                {[0, 1, 2, 3].map((layer) => (
                                    <button
                                        key={layer}
                                        onClick={() => {
                                            setActiveLayer(layer);
                                            setSelectedKeyId(null);
                                        }}
                                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                                            activeLayer === layer 
                                                ? "bg-indigo-500/20 border border-indigo-500/40 text-indigo-400" 
                                                : "text-gray-500 hover:text-gray-300 border border-transparent"
                                        }`}
                                    >
                                        {layer === 0 ? "L0 (Mac Base)" :
                                         layer === 1 ? "L1 (FN Layer)" :
                                         layer === 2 ? "L2 (Win Base)" :
                                         "L3 (Fallback/FN)"}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* Active Loading indicator */}
                    {(isLoadingKeymap || isSavingKeymap) && (
                        <div className="flex items-center space-x-2 text-xs text-indigo-400 mr-2 bg-indigo-500/5 px-2.5 py-1 rounded-lg border border-indigo-500/10">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>{isLoadingKeymap ? `Reading Layer ${activeLayer} (${loadProgress}%)...` : "Writing EEPROM..."}</span>
                        </div>
                    )}

                    <button
                        onClick={handleReadFromDevice}
                        disabled={isLoadingKeymap || isSavingKeymap}
                        className="px-3 py-1.5 bg-gray-900 border border-gray-800 hover:border-gray-700 text-gray-300 rounded-xl text-xs font-semibold flex items-center space-x-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Read Layout</span>
                    </button>
                    
                    <button
                        onClick={handleRestoreDefaults}
                        disabled={isLoadingKeymap || isSavingKeymap}
                        className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 hover:border-red-500/30 text-red-400 rounded-xl text-xs font-semibold flex items-center space-x-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore Defaults</span>
                    </button>
                </div>
            </div>

            {/* Offline simulation notice */}
            {!connected && (
                <div className="flex items-center justify-between gap-3 text-amber-400 bg-amber-950/15 border border-amber-900/30 px-4 py-3 rounded-xl text-xs">
                    <div className="flex items-center space-x-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-500" />
                        <span>
                            <strong>Demo Mode</strong>: Driver is disconnected. Changes are simulated in-memory and raw USB communication logs are written to the console.
                        </span>
                    </div>
                </div>
            )}

            {viewMode === "visual" ? (
                <>
                    {/* Visual Keyboard Frame */}
                    <div className="glass-panel rounded-2xl p-6 relative shadow-2xl flex flex-col items-center">
                        {/* Keyboard case layout */}
                        <div className="w-full overflow-x-auto pb-2 scrollbar-thin">
                            <div className="relative bg-[#080d19] border-4 border-[#121b2d] rounded-3xl p-5 shadow-2xl mx-auto w-[852px] h-[335px]">
                                
                                {/* Non-blocking top progress bar */}
                                {isLoadingKeymap && (
                                    <div className="absolute top-0 left-0 right-0 h-1 bg-gray-900 overflow-hidden rounded-t-2xl z-20">
                                        <motion.div 
                                            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                                            style={{ width: `${loadProgress}%` }}
                                            initial={{ width: "0%" }}
                                            animate={{ width: `${loadProgress}%` }}
                                            transition={{ duration: 0.1 }}
                                        />
                                    </div>
                                )}

                                {/* Rendering 82 keys at larger 47 scale */}
                                {WAVE75_LAYOUT.map((key) => {
                                    const mappedCode = getMappedKeycode(key);
                                    const isSelected = selectedKeyId === key.id;
                                    
                                    // Coordinate math at scale 47
                                    const scale = 47;
                                    const width = key.w ? key.w * scale - 4 : scale - 4;
                                    const height = key.h ? key.h * scale - 4 : scale - 4;
                                    const left = key.x * scale;
                                    const top = key.y * scale;

                                    return (
                                        <button
                                            key={key.id}
                                            onClick={() => handleKeySelect(key.id)}
                                            className={`absolute transition-all duration-200 rounded-lg text-left border flex flex-col justify-between p-1.5 select-none active:scale-95 shadow-md group cursor-pointer ${getKeycapColors(key, isSelected)}`}
                                            style={{
                                                left: `${left}px`,
                                                top: `${top}px`,
                                                width: `${width}px`,
                                                height: `${height}px`,
                                            }}
                                        >
                                            {/* Primary Legend */}
                                            <span className="text-[10px] md:text-[11px] font-bold tracking-tight opacity-90 line-clamp-1 pointer-events-none">
                                                {key.label}
                                            </span>
                                            
                                            {/* Secondary mapping Legend */}
                                            <span className="text-[8px] font-mono tracking-tight font-bold text-indigo-400/90 group-hover:text-indigo-300 block text-right self-end pointer-events-none line-clamp-1 uppercase">
                                                {mappedCode.label === key.label ? "—" : mappedCode.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Legend Hints */}
                        <div className="flex space-x-6 text-[10px] text-gray-500 mt-4 self-start px-2">
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#8b5cf6]/20 border border-purple-500/30 block" /> Action keys</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#161d2d] border border-slate-800 block" /> Modifiers</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#1c2538] border border-slate-800 block" /> Alphanumerics</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-600 block animate-pulse" /> Active selection</span>
                        </div>
                    </div>

                    {/* Keycode Palette & Mapper */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Left side: Selection details & Layers Guide (Stacked) */}
                        <div className="lg:col-span-4 xl:col-span-3 flex flex-col space-y-6">
                            {/* Active Assignment Details */}
                            <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between min-h-[220px]">
                                <div>
                                    <h3 className="font-bold text-white text-sm mb-4 flex items-center gap-1.5">
                                        <HelpCircle className="w-4 h-4 text-indigo-400" /> Active Assignment
                                    </h3>

                                    {selectedPhysicalKey ? (
                                        <div className="space-y-4">
                                            <div className="p-4 bg-gray-950/50 rounded-xl border border-gray-800/80">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">Selected Key</span>
                                                        <span className="text-xl font-bold text-white">{selectedPhysicalKey.label}</span>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">Matrix Cell</span>
                                                        <code className="text-xs text-gray-300 font-mono">Row {selectedPhysicalKey.row}, Col {selectedPhysicalKey.col}</code>
                                                    </div>
                                                </div>
                                                <div className="h-px bg-gray-900 my-3" />
                                                <div>
                                                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-1">Current Assignment</span>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm font-bold text-white bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
                                                            {selectedKeyMappedValue?.name}
                                                        </span>
                                                        <span className="font-mono text-xs text-indigo-300/80">
                                                            0x{selectedKeyMappedValue?.code.toString(16).toUpperCase().padStart(4, "0")}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">
                                                        {selectedKeyMappedValue?.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center py-10 bg-gray-950/20 border border-dashed border-gray-800 rounded-xl px-4">
                                            <Keyboard className="w-8 h-8 text-gray-600 mb-2" />
                                            <p className="text-xs text-gray-500 leading-relaxed">
                                                Select a keycap on the interactive layout above, then choose a keycode to assign.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {successMessage && (
                                    <div className="mt-4 flex items-center space-x-2 text-emerald-400 bg-emerald-950/15 border border-emerald-900/30 px-3.5 py-2 rounded-xl text-xs animate-pulse">
                                        <Check className="w-4 h-4 flex-shrink-0" />
                                        <span>{successMessage}</span>
                                    </div>
                                )}
                            </div>

                            {/* QMK Layers & FN Combination Guide */}
                            <div className="glass-panel rounded-2xl p-5 border border-indigo-500/10 bg-indigo-950/5">
                                <h3 className="font-bold text-white text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5 text-indigo-400">
                                    <Info className="w-3.5 h-3.5" /> FN Key Combination Guide
                                </h3>
                                <p className="text-[11px] text-gray-400 leading-relaxed mb-3">
                                    Mechanical keyboards use <strong>Layers</strong> for shortcuts instead of static macros.
                                </p>
                                <div className="space-y-2 text-[10px] text-gray-300">
                                    <div className="bg-black/30 p-2 rounded-lg border border-gray-900/50">
                                        <span className="font-bold text-indigo-400 block mb-0.5">1. Identify Physical Keyboard Mode</span>
                                        Press <strong>FN + A</strong> for Windows mode (runs layer 2, holding FN activates layer 3). Press <strong>FN + S</strong> for macOS mode (runs layer 0, holding FN activates layer 1).
                                    </div>
                                    <div className="bg-black/30 p-2 rounded-lg border border-gray-900/50">
                                        <span className="font-bold text-indigo-400 block mb-0.5">2. Quick Assign (Recommended)</span>
                                        Switch to the <strong>Manage FN Shortcuts</strong> tab. Find the combination to change and select the new feature. It will be mapped directly.
                                    </div>
                                    <div className="bg-black/30 p-2 rounded-lg border border-gray-900/50">
                                        <span className="font-bold text-indigo-400 block mb-0.5">3. Manual Assign via Virtual Keyboard</span>
                                        Open the <strong>Virtual Keyboard</strong> tab. If using Windows, select <strong>L3 (Fallback/FN)</strong>. Select the key on the virtual keyboard, then choose the keycode below.
                                    </div>
                                    <div className="bg-indigo-950/60 p-2.5 rounded-lg border border-indigo-900/40 text-indigo-200 leading-relaxed text-[9.5px]">
                                        <strong>💡 Note:</strong> For Print Screen on Windows 11, you may need to enable "Use the Print screen button to open screen snipping" in Settings.
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right side: Keycode picker palette */}
                        <div className="lg:col-span-8 xl:col-span-9 glass-panel rounded-2xl p-5 flex flex-col space-y-4">
                            {/* Search & Category Tabs */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-850 pb-4">
                                <div className="flex overflow-x-auto pb-1 gap-1 max-w-full scrollbar-none">
                                    {(["basic", "modifier", "fn", "media", "layer", "special"] as const).map((cat) => (
                                        <button
                                            key={cat}
                                            onClick={() => {
                                                setActiveCategory(cat);
                                                setSearchQuery("");
                                            }}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer ${
                                                activeCategory === cat && !searchQuery
                                                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                                                    : "text-gray-400 hover:text-gray-200 bg-gray-900/40 border border-transparent"
                                            }`}
                                        >
                                            {cat === "fn" ? "F-Keys" : cat}
                                        </button>
                                    ))}
                                </div>

                                {/* Search bar */}
                                <div className="relative">
                                    <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                                    <input
                                        type="text"
                                        placeholder="Search keycodes..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full sm:w-44 bg-gray-950/60 border border-gray-800 rounded-xl py-1.5 pl-8 pr-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Keycode Grid */}
                            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 xl:grid-cols-10 gap-2 max-h-[320px] overflow-y-auto pr-1 pb-2 scrollbar-thin">
                                {filteredKeycodes.length > 0 ? (
                                    filteredKeycodes.map((keycode) => (
                                        <button
                                            key={keycode.code}
                                            onClick={() => handleAssignKeycode(keycode)}
                                            disabled={!selectedKeyId || isLoadingKeymap || isSavingKeymap}
                                            onMouseEnter={() => setHoveredPaletteKey(keycode)}
                                            onMouseLeave={() => setHoveredPaletteKey(null)}
                                            className={`py-2 px-1.5 text-center rounded-lg text-[10px] sm:text-xs font-semibold font-mono border transition-all cursor-pointer select-none truncate whitespace-nowrap ${
                                                !selectedKeyId 
                                                    ? "bg-gray-950/40 border-gray-900/60 text-gray-600 cursor-not-allowed" 
                                                    : "bg-[#161d2d] hover:bg-indigo-600 border-gray-800 hover:border-indigo-400 hover:text-white text-gray-300"
                                            }`}
                                        >
                                            {keycode.label}
                                        </button>
                                    ))
                                ) : (
                                    <div className="col-span-full text-center py-8 text-xs text-gray-500">
                                        No keycodes match the filter criteria.
                                    </div>
                                )}
                            </div>

                            {/* Hovered key description bar */}
                            <div className="bg-gray-950/40 border border-gray-900 rounded-xl p-3 text-xs text-gray-400 min-h-[48px] flex items-center">
                                {hoveredPaletteKey ? (
                                    <div>
                                        <span className="font-bold text-white mr-1.5 font-mono">
                                            {hoveredPaletteKey.name}:
                                        </span>
                                        <span>{hoveredPaletteKey.description}</span>
                                    </div>
                                ) : (
                                    <span className="text-[10px] text-gray-500 flex items-center gap-1.5 uppercase font-bold tracking-wider">
                                        <Info className="w-3.5 h-3.5 text-indigo-500/70" /> Hover over a palette keycode to see details.
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                /* Manufacturer FN Shortcuts Manager View */
                <div className="glass-panel rounded-2xl p-6 shadow-2xl flex flex-col space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
                        <div>
                            <h3 className="font-bold text-white text-base flex items-center gap-2">
                                <Settings className="w-5 h-5 text-indigo-400" /> FN Shortcuts Manager (Manufacturer)
                            </h3>
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-3xl">
                                Configuration for shortcuts when holding <strong>FN + [Key]</strong> on PMO Wave75. 
                                These customizations override <strong>Layer 1</strong> of the keyboard directly.
                            </p>
                        </div>

                        {/* Category filter */}
                        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none flex-shrink-0">
                            {["All", "System", "Media", "LED Effects", "Keyboard Mode"].map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedShortcutCat(cat)}
                                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                        selectedShortcutCat === cat 
                                            ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/30" 
                                            : "bg-gray-900 border border-gray-800/60 text-gray-400 hover:text-gray-200"
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Table View of default shortcuts */}
                    <div className="overflow-x-auto rounded-xl border border-gray-950">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-[#0b101b] border-b border-gray-850 text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
                                    <th className="py-3 px-4">Shortcut</th>
                                    <th className="py-3 px-4">Default Feature (Mfr)</th>
                                    <th className="py-3 px-4">Category</th>
                                    <th className="py-3 px-4 text-indigo-400">
                                        Current Mapping (L1/3)
                                    </th>
                                    <th className="py-3 px-4 text-center">Assign New Feature</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-900/60 bg-[#0d1222]/20">
                                {filteredShortcuts.map((shortcut) => {
                                    const physicalKey = WAVE75_LAYOUT.find((k) => k.id === shortcut.keyId);
                                    if (!physicalKey) return null;

                                    // Display current layout mapping. Query both Layer 1 and 3
                                    const codeL1 = keymap[`1_${physicalKey.row}_${physicalKey.col}`];
                                    const codeL3 = keymap[`3_${physicalKey.row}_${physicalKey.col}`];
                                    
                                    const isWin = typeof navigator !== "undefined" && navigator.userAgent.includes("Windows");
                                    const activeCode = isWin ? (codeL3 ?? codeL1) : (codeL1 ?? codeL3);

                                    // Fallback to manufacturer default keycode if the active keycode is empty/unset (0x0000 or 0x0001)
                                    const isDefaultVal = !activeCode || activeCode === 0x0000 || activeCode === 0x0001;
                                    const defaultCode = physicalKey.defaultKeycodes[isWin ? 1 : 1] ?? physicalKey.defaultKeycodes[1] ?? 0x0001;
                                    const mappedKeycode = isDefaultVal ? lookupKeycode(defaultCode) : lookupKeycode(activeCode);

                                    return (
                                        <tr key={shortcut.shortcut} className="hover:bg-gray-900/20 transition-colors">
                                            <td className="py-3.5 px-4 font-mono font-bold text-white">{shortcut.shortcut}</td>
                                            <td className="py-3.5 px-4 text-gray-300">{shortcut.defaultName}</td>
                                            <td className="py-3.5 px-4">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                    shortcut.category === "System" ? "bg-blue-500/10 text-blue-400" :
                                                    shortcut.category === "Media" ? "bg-emerald-500/10 text-emerald-400" :
                                                    shortcut.category === "LED Effects" ? "bg-purple-500/10 text-purple-400" :
                                                    "bg-amber-500/10 text-amber-400"
                                                }`}>
                                                    {shortcut.category}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center space-x-2">
                                                    <span className="font-mono bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded text-indigo-400 font-bold">
                                                        {mappedKeycode.label}
                                                    </span>
                                                    <span className="text-[10px] text-gray-500 font-mono">
                                                        (0x{mappedKeycode.code.toString(16).toUpperCase().padStart(4, "0")})
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4 text-center">
                                                <select
                                                    value={mappedKeycode.code}
                                                    disabled={isLoadingKeymap || isSavingKeymap}
                                                    onChange={(e) => handleShortcutSelectChange(shortcut.keyId, parseInt(e.target.value))}
                                                    className="bg-gray-950 border border-gray-800 text-gray-200 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer min-w-[190px]"
                                                >
                                                    {/* We inject the current custom keycode option if it's not a preset */}
                                                    {!PRESET_FUNCTIONS.some(p => p.code === mappedKeycode.code) && (
                                                        <option value={mappedKeycode.code}>
                                                            Tùy chỉnh: {mappedKeycode.name}
                                                        </option>
                                                    )}
                                                    {PRESET_FUNCTIONS.map((preset) => (
                                                        <option key={preset.code} value={preset.code}>
                                                            {preset.label}
                                                        </option>
                                                    ))}
                                                    <optgroup label="Basic Keycodes (F-Keys)">
                                                        {[0x003A, 0x003B, 0x003C, 0x003D, 0x003E, 0x003F, 0x0040, 0x0041, 0x0042, 0x0043, 0x0044, 0x0045].map((code, index) => (
                                                            <option key={code} value={code}>
                                                                Phím F{index + 1}
                                                            </option>
                                                        ))}
                                                    </optgroup>
                                                    <optgroup label="Basic Alphanumeric Keys">
                                                        {Array.from({ length: 26 }, (_, i) => 0x0004 + i).map((code) => {
                                                            const k = lookupKeycode(code);
                                                            return (
                                                                <option key={code} value={code}>
                                                                    Chữ cái {k.label}
                                                                </option>
                                                            );
                                                        })}
                                                    </optgroup>
                                                </select>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {successMessage && viewMode === "shortcuts" && (
                <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2 text-emerald-400 bg-emerald-950 border border-emerald-900/60 px-4 py-3 rounded-xl text-xs shadow-2xl animate-bounce">
                    <Check className="w-4 h-4 flex-shrink-0" />
                    <span className="font-semibold">{successMessage}</span>
                </div>
            )}
        </section>
    );
}

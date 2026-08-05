import { useState } from "react";
import { useKeyboard } from "./hooks/useKeyboard";
import { getViaClient } from "./store/connectionStore";
import { useSettingStore } from "./store/settingStore";
import { 
    Usb, 
    Cpu, 
    Terminal, 
    RefreshCw, 
    Power, 
    AlertCircle, 
    Trash2, 
    Layers,
    Activity,
    Sliders,
    HelpCircle,
    Info,
    Compass
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Main Application Dashboard for PMO Wave75 Keyboard Driver.
 * Employs a futuristic glassmorphic UI, responsive layouts, 
 * real-time HID logs, and interactive VIA protocol execution.
 */
function App() {
    const {
        connected,
        device,
        isConnecting,
        error: connectionError,
        firmwareInfo,
        protocolVersion,
        packetLogs,
        connect,
        disconnect,
        clearPacketLogs,
    } = useKeyboard();

    const { debugMode, setDebugMode } = useSettingStore();
    const [testLoading, setTestLoading] = useState<boolean>(false);
    const [testError, setTestError] = useState<string | null>(null);
    const [layersCount, setLayersCount] = useState<number | null>(null);
    const [lastTestTime, setLastTestTime] = useState<string | null>(null);

    /**
     * Executes an active VIA handshaking test and queries dynamic layers.
     */
    async function handleTestProtocol() {
        setTestLoading(true);
        setTestError(null);
        try {
            const client = getViaClient();
            
            // Re-fetch protocol version
            await client.getProtocolVersion();
            
            // Query dynamic layer count
            const layers = await client.getLayerCount();
            setLayersCount(layers);
            
            setLastTestTime(new Date().toLocaleTimeString());
        } catch (err) {
            console.error("VIA Protocol handshake error:", err);
            setTestError(err instanceof Error ? err.message : "Handshake timeout.");
        } finally {
            setTestLoading(false);
        }
    }

    /**
     * Safely executes a jump-to-bootloader request.
     */
    async function handleJumpToBootloader() {
        if (!confirm("Are you sure you want to put the keyboard into bootloader (DFU) mode?")) {
            return;
        }
        try {
            const client = getViaClient();
            await client.jumpToBootloader();
        } catch (err) {
            alert(err instanceof Error ? err.message : "Failed to jump to bootloader.");
        }
    }

    return (
        <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col selection:bg-indigo-500 selection:text-white">
            {/* Header Area */}
            <header className="border-b border-gray-800 bg-[#0d111e]/85 backdrop-blur-md sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
                            <Cpu className="w-5 h-5 text-white" />
                            {connected && (
                                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                                </span>
                            )}
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                                PMO <span className="text-indigo-400">WAVE75</span>
                                <span className="text-xs px-2 py-0.5 rounded-md bg-gray-800 text-gray-400 font-mono">v0.1.0</span>
                            </h1>
                            <p className="text-xs text-gray-400">Premium Keyboard Web Driver</p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => setDebugMode(!debugMode)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 border ${
                                debugMode 
                                    ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400" 
                                    : "bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200"
                            }`}
                        >
                            <Terminal className="w-3.5 h-3.5" />
                            Console {debugMode ? "On" : "Off"}
                        </button>
                        
                        <div className="h-6 w-px bg-gray-800" />
                        
                        <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-500 shadow-[0_0_10px_#10b981]" : "bg-red-500"}`} />
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                                {connected ? "Connected" : "Disconnected"}
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Dashboard Workspace */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Area: Controls & Info (Column span 7) */}
                <div className="lg:col-span-7 flex flex-col space-y-8">
                    {/* Connection Panel */}
                    <section className="glass-panel rounded-2xl p-6 relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
                        <div className="flex items-center space-x-3 mb-6">
                            <Usb className="w-5 h-5 text-indigo-400" />
                            <h2 className="text-lg font-bold text-white">Device Connection</h2>
                        </div>

                        {!connected ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-gray-900/60 border border-gray-800 flex items-center justify-center text-gray-500 mb-4 animate-pulse">
                                    <Usb className="w-8 h-8" />
                                </div>
                                <h3 className="font-semibold text-white mb-2">No Keyboard Detected</h3>
                                <p className="text-xs text-gray-400 max-w-sm mb-6">
                                    Connect your PMO Wave75 keyboard to your computer and press the button below to pair via WebHID.
                                </p>

                                <button
                                    onClick={connect}
                                    disabled={isConnecting}
                                    className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-500/25 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none flex items-center space-x-2"
                                >
                                    {isConnecting ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            <span>Configuring Session...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Power className="w-4 h-4" />
                                            <span>Connect Keyboard</span>
                                        </>
                                    )}
                                </button>
                                
                                {connectionError && (
                                    <div className="mt-4 flex items-center space-x-2 text-red-400 bg-red-950/20 border border-red-900/30 px-4 py-2.5 rounded-lg text-xs max-w-md">
                                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                        <span className="text-left font-medium">{connectionError}</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <div className="bg-[#101524] border border-gray-800/60 p-4 rounded-xl">
                                        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Device Descriptor</span>
                                        <p className="font-semibold text-white mt-1 truncate">{device?.productName}</p>
                                        <span className="text-xs text-indigo-400 font-mono mt-0.5 inline-block">
                                            {firmwareInfo?.manufacturerName ?? "Manufacturer Unknown"}
                                        </span>
                                    </div>
                                    <div className="bg-[#101524] border border-gray-800/60 p-4 rounded-xl flex flex-col justify-between">
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Hardware IDs</span>
                                            <div className="flex space-x-4 mt-1">
                                                <div>
                                                    <span className="text-[10px] text-gray-500 block">Vendor ID</span>
                                                    <code className="text-xs text-gray-300">0x{device?.vendorId.toString(16).toUpperCase()}</code>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] text-gray-500 block">Product ID</span>
                                                    <code className="text-xs text-gray-300">0x{device?.productId.toString(16).toUpperCase()}</code>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <button
                                        onClick={disconnect}
                                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5"
                                    >
                                        <Power className="w-3.5 h-3.5" />
                                        <span>Disconnect</span>
                                    </button>
                                    
                                    <button
                                        onClick={handleJumpToBootloader}
                                        className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5"
                                    >
                                        <Compass className="w-3.5 h-3.5" />
                                        <span>Flash Mode (DFU)</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Metadata & VIA Handshake Panel */}
                    <AnimatePresence>
                        {connected && (
                            <motion.section 
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                                className="glass-panel rounded-2xl p-6 shadow-2xl"
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center space-x-3">
                                        <Layers className="w-5 h-5 text-indigo-400" />
                                        <h2 className="text-lg font-bold text-white">VIA Protocol handshakes</h2>
                                    </div>
                                    <button
                                        onClick={handleTestProtocol}
                                        disabled={testLoading}
                                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 disabled:opacity-50"
                                    >
                                        <RefreshCw className={`w-3.5 h-3.5 ${testLoading ? "animate-spin" : ""}`} />
                                        <span>{testLoading ? "Validating..." : "Handshake Check"}</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-[#101524] border border-gray-800/60 p-4 rounded-xl space-y-3">
                                        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1">
                                            <Info className="w-3.5 h-3.5 text-indigo-400" /> Firmware Specs
                                        </span>
                                        <div className="space-y-1.5 text-xs">
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Serial:</span>
                                                <span className="font-mono text-gray-300">{firmwareInfo?.serialNumber}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">QMK Layers:</span>
                                                <span className="font-semibold text-gray-300">{layersCount ?? "Handshake to query"}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-[#101524] border border-gray-800/60 p-4 rounded-xl space-y-3">
                                        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1">
                                            <Activity className="w-3.5 h-3.5 text-indigo-400" /> Handshake Status
                                        </span>
                                        <div className="space-y-1.5 text-xs">
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">VIA Protocol:</span>
                                                <span className="font-semibold text-emerald-400">
                                                    v{protocolVersion?.major}.{protocolVersion?.minor} ({protocolVersion?.raw})
                                                </span>
                                            </div>
                                            {lastTestTime && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Last Verified:</span>
                                                    <span className="text-gray-400">{lastTestTime}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {testError && (
                                    <div className="mt-4 flex items-center space-x-2 text-red-400 bg-red-950/20 border border-red-900/30 px-4 py-2.5 rounded-lg text-xs">
                                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                        <span>{testError}</span>
                                    </div>
                                )}
                            </motion.section>
                        )}
                    </AnimatePresence>
                </div>

                {/* Right Area: Console / Byte Logs (Column span 5) */}
                <div className="lg:col-span-5 flex flex-col">
                    {debugMode && (
                        <section className="glass-panel rounded-2xl p-6 shadow-2xl flex flex-col h-[500px]">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center space-x-2">
                                    <Terminal className="w-4 h-4 text-indigo-400 animate-pulse" />
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                                        USB Packet Exchange Log
                                    </h2>
                                </div>
                                <button
                                    onClick={clearPacketLogs}
                                    className="text-gray-500 hover:text-gray-300 transition-colors p-1"
                                    title="Clear logs"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Scrolling terminal screen */}
                            <div className="flex-1 bg-black/50 border border-gray-800 rounded-xl p-4 font-mono text-[10px] overflow-y-auto space-y-3.5 select-text">
                                <AnimatePresence initial={false}>
                                    {packetLogs.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-600">
                                            <Activity className="w-8 h-8 mb-2 opacity-30" />
                                            <p>Console idle. Establish device connections or trigger protocol checks to view active packet streams.</p>
                                        </div>
                                    ) : (
                                        packetLogs.map((log) => (
                                            <motion.div
                                                key={log.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="space-y-1 border-b border-gray-900 pb-2.5 last:border-b-0"
                                            >
                                                <div className="flex items-center justify-between text-[9px]">
                                                    <span className={`font-semibold px-1.5 py-0.5 rounded ${
                                                        log.direction === "sent" 
                                                            ? "bg-indigo-950 text-indigo-300 border border-indigo-900/30" 
                                                            : "bg-emerald-950 text-emerald-300 border border-emerald-900/30"
                                                    }`}>
                                                        {log.direction === "sent" ? "HOST -> DEVICE" : "DEVICE -> HOST"}
                                                    </span>
                                                    <span className="text-gray-500">
                                                        {new Date(log.timestamp).toLocaleTimeString() + "." + (log.timestamp % 1000).toString().padStart(3, "0")}
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-8 gap-x-2 gap-y-1 bg-black/30 p-2 rounded-lg text-gray-300 leading-none">
                                                    {log.bytes.map((byte, idx) => (
                                                        <span 
                                                            key={idx} 
                                                            className={idx === 0 ? "text-indigo-400 font-bold" : ""}
                                                            title={`Byte ${idx}`}
                                                        >
                                                            {byte.toString(16).padStart(2, "0").toUpperCase()}
                                                        </span>
                                                    ))}
                                                </div>
                                            </motion.div>
                                        ))
                                    )}
                                </AnimatePresence>
                            </div>
                        </section>
                    )}
                </div>
            </main>

            {/* Footer Area */}
            <footer className="border-t border-gray-900 bg-gray-950/40 py-6 text-center text-xs text-gray-500">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p>© 2026 PMO Keyboard. Powered by QMK / VIA WebHID technology.</p>
                    <div className="flex space-x-4">
                        <span className="hover:text-gray-300 transition-colors cursor-help flex items-center gap-1">
                            <HelpCircle className="w-3.5 h-3.5" /> Documentation
                        </span>
                        <span>|</span>
                        <span className="hover:text-gray-300 transition-colors cursor-pointer flex items-center gap-1">
                            <Sliders className="w-3.5 h-3.5" /> Settings
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default App;

import { Terminal, Trash2, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useKeyboard } from "../../hooks/useKeyboard";
import { useSettingStore } from "../../store/settingStore";

/**
 * PacketLogPanel displays the USB Packet Exchange Log.
 * Real-time monitoring of raw bytes sent to and received from the keyboard.
 * Self-contained component that only renders when debugMode is active.
 */
export function PacketLogPanel() {
    const { packetLogs, clearPacketLogs } = useKeyboard();
    const { debugMode } = useSettingStore();

    if (!debugMode) {
        return null;
    }

    return (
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
                    className="text-gray-500 hover:text-gray-300 transition-colors p-1 cursor-pointer"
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
    );
}

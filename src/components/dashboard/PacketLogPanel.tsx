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
        <section className="glass-panel rounded-2xl p-4 shadow-2xl flex flex-col h-[500px]">
            <div className="flex items-center justify-between mb-3 border-b border-gray-800/60 pb-2">
                <div className="flex items-center space-x-2">
                    <Terminal className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                        USB Packet Exchange Log
                    </h2>
                </div>
                <button
                    onClick={clearPacketLogs}
                    className="text-gray-500 hover:text-gray-300 transition-colors p-1 cursor-pointer"
                    title="Clear logs"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            </div>

            {/* Scrolling terminal screen */}
            <div className="flex-1 bg-black/40 border border-gray-900 rounded-xl p-3 font-mono text-[9px] overflow-y-auto space-y-2 scrollbar-thin select-text">
                <AnimatePresence initial={false}>
                    {packetLogs.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-600 px-4">
                            <Activity className="w-6 h-6 mb-2 opacity-25" />
                            <p className="text-[10px]">Console idle. Pair device or update keys to display packet frames.</p>
                        </div>
                    ) : (
                        packetLogs.map((log) => (
                            <motion.div
                                key={log.id}
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-1 border-b border-gray-900/40 pb-1.5 last:border-b-0"
                            >
                                <div className="flex items-center justify-between text-[8px] opacity-80">
                                    <span className={`font-bold px-1 py-0.2 rounded text-[7px] tracking-wide uppercase ${
                                        log.direction === "sent" 
                                            ? "bg-indigo-950/80 text-indigo-300 border border-indigo-900/20" 
                                            : "bg-emerald-950/80 text-emerald-300 border border-emerald-900/20"
                                    }`}>
                                        {log.direction === "sent" ? "Host ➔ Dev" : "Dev ➔ Host"}
                                    </span>
                                    <span className="text-gray-500 font-mono">
                                        {new Date(log.timestamp).toLocaleTimeString() + "." + (log.timestamp % 1000).toString().padStart(3, "0")}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-x-1 gap-y-0.5 bg-black/30 p-1.5 rounded-lg border border-gray-950 text-gray-300 leading-none">
                                    {log.bytes.map((byte, idx) => {
                                        let textClass = "text-gray-300";
                                        if (idx === 0) {
                                            textClass = "text-indigo-400 font-bold";
                                        } else if (byte === 0) {
                                            textClass = "text-gray-600/60";
                                        }
                                        return (
                                            <span 
                                                key={idx} 
                                                className={textClass}
                                                title={`Byte ${idx}`}
                                            >
                                                {byte.toString(16).padStart(2, "0").toUpperCase()}
                                            </span>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}

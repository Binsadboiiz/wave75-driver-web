import { useState } from "react";
import { Layers, RefreshCw, Info, Activity, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useKeyboard } from "../../hooks/useKeyboard";
import { getViaClient } from "../../store/connectionStore";

/**
 * ProtocolPanel handles active VIA handshaking.
 * Requests firmware version configurations, dynamically queries total layout
 * layers, and captures timeouts or transport communication failures.
 */
export function ProtocolPanel() {
    const {
        connected,
        firmwareInfo,
        protocolVersion,
    } = useKeyboard();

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

    return (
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
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer"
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
    );
}

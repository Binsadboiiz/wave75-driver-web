import { Usb, RefreshCw, Power, AlertCircle, Compass } from "lucide-react";
import { useKeyboard } from "../../hooks/useKeyboard";
import { getViaClient } from "../../store/connectionStore";

/**
 * ConnectionPanel manages the WebHID connection lifecycle.
 * Displays connection prompts, loading animations, hardware descriptors/IDs
 * once paired, and triggers DFU bootloader flash modes.
 */
export function ConnectionPanel() {
    const {
        connected,
        device,
        isConnecting,
        error: connectionError,
        firmwareInfo,
        connect,
        disconnect,
    } = useKeyboard();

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
                        className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-500/25 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none flex items-center space-x-2 cursor-pointer"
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
                            className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 cursor-pointer"
                        >
                            <Power className="w-3.5 h-3.5" />
                            <span>Disconnect</span>
                        </button>
                        
                        <button
                            onClick={handleJumpToBootloader}
                            className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 cursor-pointer"
                        >
                            <Compass className="w-3.5 h-3.5" />
                            <span>Flash Mode (DFU)</span>
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

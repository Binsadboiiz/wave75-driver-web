import { Cpu, Terminal, LayoutDashboard, Keyboard, Cpu as MacroIcon, Palette, Settings } from "lucide-react";
import { useKeyboard } from "../../hooks/useKeyboard";
import { useSettingStore } from "../../store/settingStore";
import { useNavigationStore, type Page } from "../../store/navigationStore";
import { motion } from "framer-motion";

interface NavItem {
    id: Page;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "keymap", label: "Keymap", icon: Keyboard },
    { id: "macro", label: "Macro", icon: MacroIcon },
    { id: "rgb", label: "RGB Light", icon: Palette },
    { id: "setting", label: "Settings", icon: Settings },
];

/**
 * Global Header for the PMO Wave75 Keyboard Driver.
 * Contains logo, driver version, live connection status indicator,
 * navigation tabs, and a toggle button to display the USB packet log console.
 */
export function Header() {
    const { connected } = useKeyboard();
    const { debugMode, setDebugMode } = useSettingStore();
    const { activePage, setActivePage } = useNavigationStore();

    return (
        <header className="border-b border-gray-800 bg-[#0d111e]/85 backdrop-blur-md sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                {/* Logo Area */}
                <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActivePage("dashboard")}>
                    <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
                        <Cpu className="w-5 h-5 text-white" />
                        {connected && (
                            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                            </span>
                        )}
                    </div>
                    <div className="hidden md:block">
                        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                            PMO <span className="text-indigo-400">WAVE75</span>
                            <span className="text-xs px-2 py-0.5 rounded-md bg-gray-800 text-gray-400 font-mono">v0.1.0</span>
                        </h1>
                        <p className="text-xs text-gray-400">Premium Keyboard Web Driver</p>
                    </div>
                </div>

                {/* Navigation Tabs (Center Area) */}
                <nav className="flex items-center space-x-1 md:space-x-4">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activePage === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActivePage(item.id)}
                                className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                                    isActive 
                                        ? "text-indigo-400 bg-indigo-500/5" 
                                        : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/40"
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                <span className="hidden sm:inline">{item.label}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="headerActiveTab"
                                        className="absolute bottom-[-18px] left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-violet-500"
                                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                    />
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Right Area Controls */}
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => setDebugMode(!debugMode)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 border cursor-pointer ${
                            debugMode 
                                ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400" 
                                : "bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200"
                        }`}
                    >
                        <Terminal className="w-3.5 h-3.5" />
                        <span className="hidden xs:inline">Console</span> {debugMode ? "On" : "Off"}
                    </button>
                    
                    <div className="h-6 w-px bg-gray-800 hidden xs:block" />
                    
                    <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-500 shadow-[0_0_10px_#10b981]" : "bg-red-500"}`} />
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-300 hidden md:inline">
                            {connected ? "Connected" : "Disconnected"}
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
}

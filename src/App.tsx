import { MainLayout } from "./layouts/MainLayout";
import { Dashboard } from "./pages/Dashboard/Dashboard";
import { KeymapPage } from "./pages/Keymap/KeymapPage";
import { useNavigationStore } from "./store/navigationStore";
import { useSettingStore } from "./store/settingStore";
import { PacketLogPanel } from "./components/dashboard/PacketLogPanel";
import { Cpu, Palette, Sliders, Info } from "lucide-react";

interface PlaceholderProps {
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
}

function PlaceholderPage({ title, desc, icon: Icon }: PlaceholderProps) {
    return (
        <section className="glass-panel rounded-2xl p-8 flex flex-col items-center justify-center text-center py-16 min-h-[350px]">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-inner">
                <Icon className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
            <p className="text-xs text-gray-400 max-w-md mb-6">{desc}</p>
            <div className="flex items-center space-x-2 text-indigo-400 bg-indigo-950/20 border border-indigo-900/30 px-4 py-2 rounded-lg text-xs">
                <Info className="w-4 h-4 flex-shrink-0 text-indigo-400" />
                <span>Feature will be extended in subsequent updates.</span>
            </div>
        </section>
    );
}

/**
 * Root Application Entrypoint for PMO Wave75 Keyboard Driver.
 * Sets up page rendering based on useNavigationStore.
 */
function App() {
    const { activePage } = useNavigationStore();
    const { debugMode } = useSettingStore();

    const renderPage = () => {
        switch (activePage) {
            case "dashboard":
                return <Dashboard />;
            case "keymap":
                return <KeymapPage />;
            case "macro":
                return (
                    <PlaceholderPage 
                        title="Macro Customizer" 
                        desc="Record key combos, delays, and assign custom macro strings to specific keys." 
                        icon={Cpu} 
                    />
                );
            case "rgb":
                return (
                    <PlaceholderPage 
                        title="RGB Underglow & Backlighting" 
                        desc="Customize LED matrix profiles, hue, speed, and design keys lighting effects." 
                        icon={Palette} 
                    />
                );
            case "setting":
                return (
                    <PlaceholderPage 
                        title="Driver Configuration" 
                        desc="Change driver UI options, languages, update firmware binary files, or reset keyboard EEPROM." 
                        icon={Sliders} 
                    />
                );
            default:
                return <Dashboard />;
        }
    };

    return (
        <MainLayout>
            <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
                <div className={`grid grid-cols-1 ${debugMode ? "lg:grid-cols-12" : "grid-cols-1"} gap-8`}>
                    {/* Active Tab Panel */}
                    <div className={debugMode ? "lg:col-span-9 flex flex-col" : "w-full flex flex-col"}>
                        {renderPage()}
                    </div>

                    {/* Developer Packet Logs Column */}
                    {debugMode && (
                        <div className="lg:col-span-3 flex flex-col">
                            <PacketLogPanel />
                        </div>
                    )}
                </div>
            </main>
        </MainLayout>
    );
}

export default App;

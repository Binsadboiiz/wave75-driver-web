import { ConnectionPanel } from "../../components/dashboard/ConnectionPanel";
import { ProtocolPanel } from "../../components/dashboard/ProtocolPanel";
import { PacketLogPanel } from "../../components/dashboard/PacketLogPanel";

/**
 * Dashboard page rendering key device metrics, layout querying,
 * connection toggles, and raw device packet flow logs.
 */
export function Dashboard() {
    return (
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Area: Controls & Info (Column span 7) */}
            <div className="lg:col-span-7 flex flex-col space-y-8">
                <ConnectionPanel />
                <ProtocolPanel />
            </div>

            {/* Right Area: Console / Byte Logs (Column span 5) */}
            <div className="lg:col-span-5 flex flex-col">
                <PacketLogPanel />
            </div>
        </main>
    );
}

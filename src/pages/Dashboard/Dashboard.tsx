import { ConnectionPanel } from "../../components/dashboard/ConnectionPanel";
import { ProtocolPanel } from "../../components/dashboard/ProtocolPanel";

/**
 * Dashboard page rendering key device metrics, layout querying,
 * and connection controls.
 */
export function Dashboard() {
    return (
        <div className="flex flex-col space-y-8">
            <ConnectionPanel />
            <ProtocolPanel />
        </div>
    );
}

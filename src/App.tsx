import { MainLayout } from "./layouts/MainLayout";
import { Dashboard } from "./pages/Dashboard/Dashboard";

/**
 * Root Application Entrypoint for PMO Wave75 Keyboard Driver.
 * Sets up the primary view lifecycle by wrapping the Dashboard page within MainLayout.
 */
function App() {
    return (
        <MainLayout>
            <Dashboard />
        </MainLayout>
    );
}

export default App;

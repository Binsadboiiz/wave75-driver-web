import { HelpCircle, Sliders } from "lucide-react";

/**
 * Global Footer for the PMO Wave75 Keyboard Driver.
 * Contains copyright, credits, and links for documentation/settings.
 */
export function Footer() {
    return (
        <footer className="border-t border-gray-900 bg-gray-950/40 py-6 text-center text-xs text-gray-500">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
                <p>© 2026 PMO Keyboard. Powered by @ngnphcng.</p>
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
    );
}

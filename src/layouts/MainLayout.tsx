import type { ReactNode } from "react";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";

interface MainLayoutProps {
    children: ReactNode;
}

/**
 * MainLayout wrapping the page views of the application.
 * Provides a standardized responsive shell structure with Header and Footer.
 */
export function MainLayout({ children }: MainLayoutProps) {
    return (
        <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col selection:bg-indigo-500 selection:text-white">
            {/* Header Area */}
            <Header />

            {/* Content Area */}
            {children}

            {/* Footer Area */}
            <Footer />
        </div>
    );
}

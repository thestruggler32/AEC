"use client";

import { useState } from "react";
import AnimatedNavbar from "./AnimatedNavbar";
import SidebarNavigation from "./SidebarNavigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AnimatedNavbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      <div className="flex">
        <SidebarNavigation isOpen={isSidebarOpen} />
        <main className="flex-1 p-4 md:p-6 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

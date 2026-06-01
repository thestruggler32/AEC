"use client";

import { motion } from "framer-motion";
import { LayoutDashboard, BrainCircuit, Map, Users, CloudRain, Settings, LogOut, ChevronRight, Radio } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Live Match Center", href: "/live", icon: Radio },
  { name: "Strategy Engine", href: "/prediction", icon: BrainCircuit },
  { name: "Venue Intelligence", href: "/stadium", icon: Map },
  { name: "Team Strengths", href: "/teams", icon: Users },
  { name: "Weather Engine", href: "/weather", icon: CloudRain },
  { name: "Operations", href: "/admin", icon: Settings },
];

export default function SidebarNavigation({ isOpen }: { isOpen: boolean }) {
  const pathname = usePathname();

  return (
    <motion.aside
      className={cn(
        "fixed md:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 border-r border-border/40 bg-background/95 backdrop-blur transition-transform duration-300 md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex h-full flex-col justify-between py-4">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (pathname === "/" && item.href === "/dashboard");
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                    isActive 
                      ? "bg-secondary/10 text-secondary" 
                      : "text-muted-foreground hover:bg-secondary/5 hover:text-foreground"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={cn("h-5 w-5", isActive ? "text-secondary shadow-[0_0_10px_rgba(15,240,252,0.4)] rounded-full" : "text-muted-foreground group-hover:text-foreground")} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="h-4 w-4 text-secondary" />}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="px-3">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive">
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </motion.aside>
  );
}

"use client";

import { motion } from "framer-motion";
import { Bell, Search, User, Menu } from "lucide-react";
import Link from "next/link";

export default function AnimatedNavbar({ toggleSidebar }: { toggleSidebar: () => void }) {
  return (
    <motion.nav 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div className="flex h-16 items-center px-4 gap-4">
        <button 
          onClick={toggleSidebar}
          className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent/10 hover:text-secondary"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" className="flex items-center space-x-2">
          <span className="font-bold text-xl text-primary tracking-tighter drop-shadow-[0_0_8px_rgba(57,255,20,0.5)]">PitchVision AI</span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <div className="hidden md:block relative group">
             <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-secondary transition-colors" />
             <input
               type="text"
               placeholder="Search matches..."
               className="h-9 w-[200px] lg:w-[300px] rounded-full border border-input bg-transparent px-9 py-1 text-sm shadow-sm transition-all focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
             />
          </div>
          <button className="relative inline-flex items-center justify-center rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent/10 hover:text-secondary">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_5px_rgba(57,255,20,0.8)] border border-background"></span>
          </button>
          <button className="inline-flex items-center justify-center rounded-full bg-border h-8 w-8 text-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground shadow-[0_0_10px_rgba(15,240,252,0.2)]">
            <User className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.nav>
  );
}

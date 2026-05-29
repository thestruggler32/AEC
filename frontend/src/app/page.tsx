"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Activity, Cpu, ShieldAlert } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Background glowing effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/20 blur-[120px] pointer-events-none" />

      <nav className="container mx-auto px-6 py-6 flex items-center justify-between z-10 relative">
        <div className="text-2xl font-bold tracking-tighter text-foreground drop-shadow-[0_0_8px_rgba(57,255,20,0.5)]">
          PitchVision AI
        </div>
        <div className="flex gap-4">
          <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2">
            Login
          </Link>
          <Link href="/dashboard" className="px-4 py-2 rounded-full bg-primary text-primary-foreground font-medium text-sm shadow-[0_0_15px_rgba(57,255,20,0.4)] hover:shadow-[0_0_25px_rgba(57,255,20,0.6)] transition-all">
            Open App
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 z-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-6 backdrop-blur-sm shadow-[0_0_10px_rgba(57,255,20,0.2)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Pitch Prediction Engine v2.0 Live
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground leading-tight">
            The Future of <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto] animate-gradient">Cricket Analytics</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            AI-powered predictive models for pitch conditions, dew impact, and live win probabilities. Built for modern teams and analysts.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
            <Link 
              href="/dashboard" 
              className="group relative flex items-center gap-2 px-8 py-4 rounded-full bg-foreground text-background font-semibold text-lg hover:scale-105 transition-all overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-2">
                Launch Dashboard <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary opacity-0 group-hover:opacity-100 transition-opacity z-0"></div>
            </Link>
          </div>
        </motion.div>

        {/* Feature Highlights */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full max-w-5xl mx-auto"
        >
          {[
            { title: "Real-time AI Inference", desc: "Sub-second predictions updated ball-by-ball.", icon: Cpu },
            { title: "Pitch Condition Heatmaps", desc: "Visualize crack widening and moisture levels.", icon: Activity },
            { title: "Dynamic Strategy Engine", desc: "Automated recommendations for batting/bowling.", icon: ShieldAlert }
          ].map((feature, i) => (
            <div key={i} className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-md text-left hover:border-primary/50 transition-colors group">
              <div className="h-12 w-12 rounded-xl bg-accent/20 flex items-center justify-center text-secondary mb-4 group-hover:text-primary transition-colors shadow-[0_0_15px_rgba(15,240,252,0.15)]">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}

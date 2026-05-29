"use client";

import { motion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const data = [
  { over: 0, teamA: 50, teamB: 50 },
  { over: 5, teamA: 45, teamB: 55 },
  { over: 10, teamA: 60, teamB: 40 },
  { over: 15, teamA: 55, teamB: 45 },
  { over: 20, teamA: 70, teamB: 30 },
];

export default function WinProbabilityChart() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="col-span-1 lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-sm backdrop-blur"
    >
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Live Win Probability</h3>
        <p className="text-sm text-muted-foreground">Team A vs Team B progression</p>
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTeamA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(110, 100%, 54%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(110, 100%, 54%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorTeamB" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(183, 100%, 49%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(183, 100%, 49%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="over" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
              itemStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Area 
              type="monotone" 
              dataKey="teamA" 
              name="Team A"
              stroke="hsl(110, 100%, 54%)" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorTeamA)" 
              animationDuration={1500}
            />
            <Area 
              type="monotone" 
              dataKey="teamB" 
              name="Team B"
              stroke="hsl(183, 100%, 49%)" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorTeamB)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

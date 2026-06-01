"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, FastForward, HelpCircle, Volume2, VolumeX, Send, BrainCircuit, Activity, Cpu, Sparkles, AlertCircle } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchLiveMatch, askChatbot, type LiveMatchResponse, type LiveProgressionItem } from "@/lib/api";

type LandingZoneInfo = {
  zone: string;
  bounceHeight: string;
  seamDeviation: string;
  crackHitOdds: string;
  description: string;
  recommendation: string;
};

const pitchZones: Record<string, LandingZoneInfo> = {
  "Good Length": {
    zone: "Good Length (4m - 7m)",
    bounceHeight: "1.2m - 1.5m (Consistent)",
    seamDeviation: "1.8° - 2.5° (High)",
    crackHitOdds: "68% probability",
    description: "Highly volatile area. Landing the ball here yields the highest probability of hitting cracks, resulting in unpredictable seam movement and uneven bounce.",
    recommendation: "Matheesha Pathirana should attack this length consistently. Keep a tight cover and catching slip."
  },
  "Fuller Length": {
    zone: "Fuller Length (2m - 4m)",
    bounceHeight: "0.8m - 1.1m (Lower)",
    seamDeviation: "0.5° - 1.2° (Low)",
    crackHitOdds: "30% probability",
    description: "Batting-friendly zone. Pitch exhibits true bounce and holds minimal seam, though swing bowlers can extract late movement through the air before sunset.",
    recommendation: "Excellent for drive setup but risky late in the game if dew slickens the outfield."
  },
  "Short Length": {
    zone: "Short Length (7m - 10m)",
    bounceHeight: "1.6m - 2.1m (Steep)",
    seamDeviation: "1.2° - 1.8° (Medium)",
    crackHitOdds: "42% probability",
    description: "Fast bowlers can extract steep bounce. If pitch hardness remains above 7.5, shorter lengths force batters into uncomfortable pull shots.",
    recommendation: "Rotational bowlers should mix in cross-seam bouncers here to protect square boundaries."
  },
  "Yorker": {
    zone: "Yorker Hole (0m - 2m)",
    bounceHeight: "0.2m - 0.4m (Flat)",
    seamDeviation: "0.0° - 0.5° (Negligible)",
    crackHitOdds: "10% probability",
    description: "Extremely difficult to execute but yields high reward. Pitch cracks are avoided completely, relying 100% on delivery speed and late tail.",
    recommendation: "Perfect for Pathirana in the death overs. Protect yorkers with a deep fine leg and deep third."
  }
};

export default function LiveMatchPage() {
  // Live simulation states
  const [ballIndex, setBallIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [matchData, setMatchData] = useState<LiveMatchResponse | null>(null);
  const [selectedZone, setSelectedZone] = useState<string>("Good Length");
  
  // Voice synthesis states
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [voiceSupported, setVoiceSupported] = useState<boolean>(false);
  
  // Chatbot states
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatQuery, setChatQuery] = useState<string>("");
  const [chatLog, setChatLog] = useState<Array<{ sender: "user" | "bot"; text: string }>>([
    { sender: "bot", text: "Welcome Coach. I've analyzed the pitch conditions. Ask me about powerplay strategy, dew impact, or match dynamics!" }
  ]);
  const [botTyping, setBotTyping] = useState<boolean>(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Check voice synthesis support
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setVoiceSupported(true);
    }
  }, []);

  // API loading for live match
  useEffect(() => {
    let interval: NodeJS.Timeout;
    const fetchFeed = async () => {
      try {
        const data = await fetchLiveMatch(ballIndex);
        setMatchData(data);
      } catch (err) {
        console.error("Live match feed error", err);
      }
    };
    
    void fetchFeed();

    if (isPlaying) {
      interval = setInterval(() => {
        setBallIndex((prev) => prev + 1);
      }, 4000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [ballIndex, isPlaying]);

  // Scroll commentaries
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [matchData]);

  // Scroll chatbot
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatLog, botTyping]);

  // Trigger browser Voice summary
  const speakStrategy = () => {
    if (!voiceSupported || !matchData) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const current = matchData.current_ball;
    const text = `Live Pitch Report. Over ${current.over}. Pitch hardness is stable. Surface cracks have widened to ${current.crack_width_mm} millimeters. Uneven bounce risk is at ${current.uneven_bounce_pct} percent. AI Coach commentary says: ${current.ai_commentary}`;
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Chatbot submission
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuery.trim()) return;

    const userMsg = chatQuery;
    setChatLog((prev) => [...prev, { sender: "user", text: userMsg }]);
    setChatQuery("");
    setBotTyping(true);

    try {
      const response = await askChatbot(userMsg);
      setChatLog((prev) => [...prev, { sender: "bot", text: response.reply }]);
    } catch {
      setChatLog((prev) => [...prev, { sender: "bot", text: "Unable to reach tactical model. Try asking about spin or dew strategy." }]);
    } finally {
      setBotTyping(false);
    }
  };

  if (!matchData) {
    return <div className="py-24 text-center text-muted-foreground animate-pulse">Initializing Live Simulation...</div>;
  }

  const current = matchData.current_ball;
  const meta = matchData.match_meta;
  const zoneInfo = pitchZones[selectedZone] ?? pitchZones["Good Length"];

  return (
    <div className="flex flex-col gap-6 pb-10">
      
      {/* Live HUD Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-[0_0_15px_rgba(57,255,20,0.1)]">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              IPL Match Live center
              <span className="text-xs font-mono font-normal text-muted-foreground">({meta.venue})</span>
            </h1>
            <p className="text-xs text-muted-foreground">Dynamic ball-by-ball pitch signals feeding tactical recommendations.</p>
          </div>
        </div>

        {/* HUD Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-background border border-border/80 text-foreground hover:border-secondary hover:text-secondary transition-colors"
            title={isPlaying ? "Pause Simulation" : "Play Simulation"}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setBallIndex((prev) => prev + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-background border border-border/80 text-foreground hover:border-secondary hover:text-secondary transition-colors"
            title="Next Ball"
          >
            <FastForward className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="flex items-center gap-2 rounded-full bg-secondary/15 border border-secondary/30 px-4 py-1.5 text-xs font-bold text-secondary shadow-[0_0_10px_rgba(15,240,252,0.15)] hover:bg-secondary/25 transition-all"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Strategy Assistant
          </button>
        </div>
      </div>

      {/* Main Grid: Telemetry, Charts, Commentary */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr]">
        
        {/* Left Side: Match HUD + Win Probability Chart */}
        <div className="space-y-6">
          
          {/* Live Scorecard */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm backdrop-blur grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[150px] h-[150px] rounded-full bg-primary/5 blur-[50px] pointer-events-none" />
            
            <div className="flex flex-col justify-between">
              <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Match Status</span>
              <span className="text-2xl font-black mt-2 text-foreground">{meta.home_short} vs {meta.away_short}</span>
              <span className="text-xs text-muted-foreground mt-1">CSK won toss • elected to bowl</span>
            </div>

            <div className="flex flex-col justify-between border-y md:border-y-0 md:border-x border-border/50 px-0 md:px-6 py-4 md:py-0">
              <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Current Score</span>
              <span className="text-4xl font-extrabold mt-1 text-primary drop-shadow-[0_0_10px_rgba(57,255,20,0.3)]">
                {current.runs}/{current.wickets}
              </span>
              <span className="text-xs text-muted-foreground mt-1">Overs: {current.over} • Target: {meta.target_score}</span>
            </div>

            <div className="flex flex-col justify-between">
              <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Active Matchup</span>
              <div className="mt-2 text-sm">
                <p className="font-semibold text-foreground">🏏 {current.batsman}</p>
                <p className="text-muted-foreground mt-0.5">🎳 {current.bowler}</p>
              </div>
            </div>
          </div>

          {/* Win Probability area chart */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-foreground">Ball-by-Ball Win Probability</h3>
              <p className="text-sm text-muted-foreground">Live fluctuations calculated by the ML prediction pipeline.</p>
            </div>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={matchData.progression} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(110, 100%, 54%)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="hsl(110, 100%, 54%)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorAway" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(183, 100%, 49%)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="hsl(183, 100%, 49%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="over" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="teamA"
                    name={meta.home_short}
                    stroke="hsl(110, 100%, 54%)"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorHome)"
                    animationDuration={600}
                  />
                  <Area
                    type="monotone"
                    dataKey="teamB"
                    name={meta.away_short}
                    stroke="hsl(183, 100%, 49%)"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorAway)"
                    animationDuration={600}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Right Side: AI Commentary + Weather decay telemetry */}
        <div className="space-y-6 flex flex-col h-full">
          
          {/* Live Pitch wear telemetry */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-lg bg-background/50 border border-border/40">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Crack Width</span>
              <p className="text-xl font-bold font-mono text-primary mt-1">{current.crack_width_mm}mm</p>
              <span className="text-[9px] text-muted-foreground block mt-1">Expanding</span>
            </div>
            <div className="text-center p-3 rounded-lg bg-background/50 border border-border/40">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Pitch Moisture</span>
              <p className="text-xl font-bold font-mono text-secondary mt-1">{current.moisture_pct.toFixed(1)}%</p>
              <span className="text-[9px] text-muted-foreground block mt-1">Drying</span>
            </div>
            <div className="text-center p-3 rounded-lg bg-background/50 border border-border/40">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Uneven Bounce</span>
              <p className="text-xl font-bold font-mono text-rose-400 mt-1">{current.uneven_bounce_pct.toFixed(0)}%</p>
              <span className="text-[9px] text-muted-foreground block mt-1">Rising risk</span>
            </div>
          </div>

          {/* Scrolling Commentary pane */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm flex flex-col flex-1 min-h-[320px]">
            <div className="flex items-center justify-between gap-4 mb-4 border-b border-border/40 pb-3">
              <div>
                <h3 className="text-lg font-semibold text-foreground">AI Commentary Insights</h3>
                <p className="text-xs text-muted-foreground">Live pitch analytics parsed ball-by-ball.</p>
              </div>
              
              {/* Voice Readout Trigger */}
              <button
                onClick={speakStrategy}
                disabled={!voiceSupported}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
                  isSpeaking
                    ? "bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.3)]"
                    : "bg-background border-border/80 text-foreground hover:border-secondary hover:text-secondary disabled:opacity-30"
                }`}
                title="Voice Strategy Report"
              >
                {isSpeaking ? <VolumeX className="h-4 w-4 animate-bounce" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>

            {/* Scrollable logs */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-1 font-mono text-xs max-h-[300px]">
              {matchData.progression.map((item, idx) => {
                const isLatest = idx === matchData.progression.length - 1;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border leading-5 transition-all ${
                      isLatest
                        ? "border-primary/30 bg-primary/5 text-foreground shadow-[0_0_10px_rgba(57,255,20,0.05)]"
                        : "border-border/40 bg-background/30 text-muted-foreground"
                    }`}
                  >
                    <p className="font-semibold text-secondary">OVER {item.over}</p>
                    <p className="mt-1 text-foreground">{item.over ? "Ball bowled" : ""}</p>
                    <p className="mt-2 text-xs italic opacity-90">{MOCK_BALLS[item.ball_num % MOCK_BALLS.length].event}</p>
                    <p className="mt-2 flex items-center gap-1 text-[11px] text-primary">
                      <BrainCircuit className="h-3.5 w-3.5" />
                      {MOCK_BALLS[item.ball_num % MOCK_BALLS.length].ai_commentary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* Interactive Pitch Heatmap Visualizer */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground">Interactive Pitch Heatmap</h3>
          <p className="text-sm text-muted-foreground">Hover and click landing zones on the wicket to fetch dynamic seam, spin, and deflection metrics.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 items-center">
          
          {/* Pitch SVG Map */}
          <div className="flex justify-center bg-background/40 rounded-xl border border-border/40 p-6 relative overflow-hidden">
            <svg viewBox="0 0 400 200" className="w-full max-w-[500px] h-auto rounded-lg">
              {/* Grass Background */}
              <rect x="0" y="0" width="400" height="200" fill="#1e3a1e" rx="10" />
              {/* Pitch Wicket */}
              <rect x="40" y="40" width="320" height="120" fill="#d9b48f" stroke="#8a5a36" strokeWidth="2" />
              {/* Crease lines */}
              <line x1="60" y1="40" x2="60" y2="160" stroke="#fff" strokeWidth="2" />
              <line x1="340" y1="40" x2="340" y2="160" stroke="#fff" strokeWidth="2" />
              
              {/* Stumps */}
              <circle cx="50" cy="80" r="3" fill="#fff" />
              <circle cx="50" cy="100" r="3" fill="#fff" />
              <circle cx="50" cy="120" r="3" fill="#fff" />
              
              <circle cx="350" cy="80" r="3" fill="#fff" />
              <circle cx="350" cy="100" r="3" fill="#fff" />
              <circle cx="350" cy="120" r="3" fill="#fff" />

              {/* Zones Overlay */}
              
              {/* Yorker */}
              <g 
                onClick={() => setSelectedZone("Yorker")}
                className="cursor-pointer group"
              >
                <rect x="70" y="45" width="50" height="110" fill={selectedZone === "Yorker" ? "rgba(244,63,94,0.4)" : "rgba(244,63,94,0.1)"} stroke="#f43f5e" strokeWidth={selectedZone === "Yorker" ? "2" : "1"} />
                <text x="95" y="105" fill="#f43f5e" fontSize="10" fontWeight="bold" textAnchor="middle" className="pointer-events-none group-hover:scale-110">YORKER</text>
              </g>

              {/* Fuller */}
              <g 
                onClick={() => setSelectedZone("Fuller Length")}
                className="cursor-pointer group"
              >
                <rect x="120" y="45" width="70" height="110" fill={selectedZone === "Fuller Length" ? "rgba(59,130,246,0.4)" : "rgba(59,130,246,0.1)"} stroke="#3b82f6" strokeWidth={selectedZone === "Fuller Length" ? "2" : "1"} />
                <text x="155" y="105" fill="#3b82f6" fontSize="10" fontWeight="bold" textAnchor="middle" className="pointer-events-none">FULL</text>
              </g>

              {/* Good Length */}
              <g 
                onClick={() => setSelectedZone("Good Length")}
                className="cursor-pointer group"
              >
                <rect x="190" y="45" width="90" height="110" fill={selectedZone === "Good Length" ? "rgba(57,255,20,0.35)" : "rgba(57,255,20,0.1)"} stroke="#39FF14" strokeWidth={selectedZone === "Good Length" ? "2" : "1"} />
                <text x="235" y="105" fill="#39FF14" fontSize="10" fontWeight="bold" textAnchor="middle" className="pointer-events-none">GOOD LENGTH</text>
              </g>

              {/* Short */}
              <g 
                onClick={() => setSelectedZone("Short Length")}
                className="cursor-pointer group"
              >
                <rect x="280" y="45" width="55" height="110" fill={selectedZone === "Short Length" ? "rgba(168,85,247,0.4)" : "rgba(168,85,247,0.1)"} stroke="#a855f7" strokeWidth={selectedZone === "Short Length" ? "2" : "1"} />
                <text x="307" y="105" fill="#a855f7" fontSize="10" fontWeight="bold" textAnchor="middle" className="pointer-events-none">SHORT</text>
              </g>

              {/* Live landing mark */}
              {current && (
                <circle
                  cx={60 + (current.landing_x * 2.8)}
                  cy={40 + (current.landing_y * 1.2)}
                  r="6"
                  fill="#39FF14"
                  stroke="#fff"
                  strokeWidth="2"
                  className="animate-ping"
                />
              )}
            </svg>
          </div>

          {/* Wicket Tactical Readings */}
          <div className="rounded-xl border border-border bg-card/40 p-6 shadow-sm backdrop-blur">
            <h4 className="text-lg font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-secondary shadow-[0_0_8px_rgba(15,240,252,0.8)]" />
              {zoneInfo.zone} Analytics
            </h4>
            
            <div className="grid grid-cols-2 gap-4 mt-4 text-sm font-mono">
              <div className="p-3 rounded-lg bg-background/50 border border-border/40">
                <span className="text-[10px] text-muted-foreground block uppercase">Bounce Height</span>
                <span className="text-foreground font-semibold block mt-1">{zoneInfo.bounceHeight}</span>
              </div>
              <div className="p-3 rounded-lg bg-background/50 border border-border/40">
                <span className="text-[10px] text-muted-foreground block uppercase">Seam Deflection</span>
                <span className="text-foreground font-semibold block mt-1">{zoneInfo.seamDeviation}</span>
              </div>
              <div className="p-3 rounded-lg bg-background/50 border border-border/40 col-span-2">
                <span className="text-[10px] text-muted-foreground block uppercase">Crack Widening Impact</span>
                <span className="text-rose-400 font-semibold block mt-1">{zoneInfo.crackHitOdds}</span>
              </div>
            </div>

            <div className="mt-4 text-sm leading-6 text-muted-foreground">
              <p className="text-foreground font-semibold">Zone Profile:</p>
              <p className="mt-1">{zoneInfo.description}</p>
              <p className="text-primary font-semibold mt-3">Tactical directive:</p>
              <p className="mt-1 italic">{zoneInfo.recommendation}</p>
            </div>
          </div>

        </div>
      </div>

      {/* Floating Chatbot Assistant Drawer */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] h-[500px] rounded-xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Chat header */}
            <div className="bg-secondary/10 border-b border-border px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-secondary animate-ping" />
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <BrainCircuit className="h-4 w-4 text-secondary" />
                  Coach AI strategy panel
                </h3>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>

            {/* Chat list */}
            <div ref={chatScrollRef} className="flex-1 p-4 overflow-y-auto space-y-4 font-sans text-xs">
              {chatLog.map((log, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${log.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] rounded-lg p-3 leading-5 border ${
                    log.sender === "user"
                      ? "bg-secondary/15 border-secondary/30 text-foreground"
                      : "bg-background/80 border-border text-muted-foreground"
                  }`}>
                    <p className={`font-bold mb-1 text-[10px] tracking-wider uppercase ${log.sender === "user" ? "text-secondary" : "text-primary"}`}>
                      {log.sender === "user" ? "COACH USER" : "AI ASSISTANT"}
                    </p>
                    <p className="whitespace-pre-line">{log.text}</p>
                  </div>
                </div>
              ))}
              {botTyping && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-lg p-3 bg-background/80 border border-border text-muted-foreground font-mono animate-pulse">
                    Analyzing game engine heuristics...
                  </div>
                </div>
              )}
            </div>

            {/* Chat input */}
            <form onSubmit={handleChatSubmit} className="p-3 border-t border-border bg-background/30 flex gap-2">
              <input
                type="text"
                placeholder="Ask about dew, par scores, spin splits..."
                value={chatQuery}
                onChange={(e) => setChatQuery(e.target.value)}
                className="flex-1 h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground focus:outline-none focus:border-secondary"
              />
              <button
                type="submit"
                disabled={botTyping}
                className="h-9 w-9 rounded-md bg-secondary text-secondary-foreground flex items-center justify-center disabled:opacity-40 hover:scale-105 transition-transform"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

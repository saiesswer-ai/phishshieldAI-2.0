import React, { useState, useEffect, useRef } from 'react';
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, ResponsiveContainer, Radar, RadarChart, PolarGrid, 
  PolarAngleAxis, Tooltip as RechartsTooltip, Legend
} from 'recharts';

interface WeeklyDataPoint { day: string; threats: number; safe: number }
interface PieDataPoint { name: string; value: number; color: string }
interface KeywordDataPoint { keyword: string; count: number }
interface RadarDataPoint { subject: string; A: number }
interface ThreatRow { 
  type: string; icon: string; preview: string; 
  risk: number; category: string; time: string; 
  status: 'BLOCKED' | 'FLAGGED' | 'SAFE' 
}

type TimeFilter = '24H' | '7D' | '30D' | 'All Time';

const weeklyData24H: WeeklyDataPoint[] = [
  { day: '12AM', threats: 87,  safe: 23 },
  { day: '3AM',  threats: 42,  safe: 11 },
  { day: '6AM',  threats: 134, safe: 38 },
  { day: '9AM',  threats: 287, safe: 76 },
  { day: '12PM', threats: 412, safe: 98 },
  { day: '3PM',  threats: 376, safe: 112 },
  { day: '6PM',  threats: 298, safe: 87 },
  { day: '9PM',  threats: 189, safe: 54 },
];

const weeklyData7D: WeeklyDataPoint[] = [
  { day: 'Mon', threats: 892, safe: 234 },
  { day: 'Tue', threats: 1043, safe: 287 },
  { day: 'Wed', threats: 1287, safe: 312 },
  { day: 'Thu', threats: 1156, safe: 298 },
  { day: 'Fri', threats: 1432, safe: 387 },
  { day: 'Sat', threats: 987, safe: 201 },
  { day: 'Sun', threats: 1247, safe: 334 },
];

const weeklyData30D: WeeklyDataPoint[] = [
  { day: 'Week 1', threats: 5841, safe: 1432 },
  { day: 'Week 2', threats: 6234, safe: 1687 },
  { day: 'Week 3', threats: 7102, safe: 1923 },
  { day: 'Week 4', threats: 8934, safe: 2341 },
];

const weeklyDataAllTime: WeeklyDataPoint[] = [
  { day: 'Jan', threats: 18420, safe: 4821 },
  { day: 'Feb', threats: 22341, safe: 5643 },
  { day: 'Mar', threats: 31204, safe: 7821 },
  { day: 'Apr', threats: 28934, safe: 6934 },
  { day: 'May', threats: 36721, safe: 9124 },
  { day: 'Jun', threats: 41832, safe: 10234 },
];

const pieData24H: PieDataPoint[] = [
  { name: 'Email Scams',  value: 42, color: '#ff3b3b' },
  { name: 'URL Phishing', value: 31, color: '#7c3aed' },
  { name: 'SMS Fraud',    value: 18, color: '#ffb800' },
  { name: 'QR Scams',     value: 9,  color: '#00d4ff' },
];

const pieData7D: PieDataPoint[] = [
  { name: 'Email Scams', value: 38, color: '#ff3b3b' },
  { name: 'URL Phishing', value: 29, color: '#7c3aed' },
  { name: 'SMS Fraud', value: 21, color: '#ffb800' },
  { name: 'QR Scams', value: 12, color: '#00d4ff' },
];

const pieData30D: PieDataPoint[] = [
  { name: 'Email Scams',  value: 35, color: '#ff3b3b' },
  { name: 'URL Phishing', value: 32, color: '#7c3aed' },
  { name: 'SMS Fraud',    value: 19, color: '#ffb800' },
  { name: 'QR Scams',     value: 14, color: '#00d4ff' },
];

const pieDataAllTime: PieDataPoint[] = [
  { name: 'Email Scams',  value: 41, color: '#ff3b3b' },
  { name: 'URL Phishing', value: 27, color: '#7c3aed' },
  { name: 'SMS Fraud',    value: 22, color: '#ffb800' },
  { name: 'QR Scams',     value: 10, color: '#00d4ff' },
];

const keywordData: KeywordDataPoint[] = [
  { keyword: '"urgent"', count: 2847 },
  { keyword: '"verify"', count: 2341 },
  { keyword: '"OTP"', count: 1987 },
  { keyword: '"suspended"', count: 1654 },
  { keyword: '"click here"', count: 1432 },
  { keyword: '"reward"', count: 987 },
  { keyword: '"immediately"', count: 876 },
];

const radarData: RadarDataPoint[] = [
  { subject: 'Banking', A: 89 },
  { subject: 'UPI/Payments', A: 94 },
  { subject: 'E-commerce', A: 67 },
  { subject: 'Government', A: 54 },
  { subject: 'Social Media', A: 71 },
  { subject: 'Job Scams', A: 48 },
];

const threatFeedData: ThreatRow[] = [
  { type: 'Email', icon: '📧', preview: 'URGENT: Your SBI account will be suspended...', risk: 87, category: 'Urgency Scam', time: '2 min ago', status: 'BLOCKED' },
  { type: 'URL', icon: '🌐', preview: 'paytm-secure-login-verify.xyz', risk: 91, category: 'Payment Fraud', time: '5 min ago', status: 'BLOCKED' },
  { type: 'QR Code', icon: '📷', preview: 'Redirect → hdfcbank-verify.xyz', risk: 94, category: 'UPI Scam', time: '8 min ago', status: 'BLOCKED' },
  { type: 'SMS', icon: '💬', preview: "You've won ₹2,00,000! Claim at...", risk: 73, category: 'Reward Fraud', time: '12 min ago', status: 'FLAGGED' },
  { type: 'Email', icon: '📧', preview: 'Your Aadhaar OTP is 847291...', risk: 82, category: 'OTP Scam', time: '18 min ago', status: 'BLOCKED' },
  { type: 'URL', icon: '🌐', preview: 'uidai-aadhaar-verify.net/link-sim', risk: 88, category: 'Identity Theft', time: '24 min ago', status: 'BLOCKED' },
  { type: 'SMS', icon: '💬', preview: 'HDFC: Your account has been locked...', risk: 61, category: 'Bank Impersonation', time: '31 min ago', status: 'FLAGGED' },
  { type: 'Email', icon: '📧', preview: 'Congratulations from Amazon India...', risk: 28, category: 'Marketing (Safe)', time: '45 min ago', status: 'SAFE' },
];

const CSS = `
@keyframes driftGrid {
  from { background-position: 0 0; }
  to { background-position: 40px 40px; }
}
@keyframes float1 {
  0%, 100% { transform: translateY(0) scale(1); opacity: 0.04; }
  50% { transform: translateY(-30px) scale(1.05); opacity: 0.06; }
}
@keyframes float2 {
  0%, 100% { transform: translateY(0) scale(1); opacity: 0.04; }
  50% { transform: translateY(30px) scale(0.95); opacity: 0.06; }
}
@keyframes pulseDot {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(0, 255, 136, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(0, 255, 136, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(0, 255, 136, 0); }
}
@keyframes slideFromLeft {
  from { opacity: 0; transform: translateX(-40px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes slideFromRight {
  from { opacity: 0; transform: translateX(40px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes cardPop {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
.glass-pane {
  background: rgba(255, 255, 255, 0.02);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.custom-tooltip {
  background: rgba(10, 15, 30, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.5);
}
`;

function useOnScreen(options: IntersectionObserverInit) {
  const ref = useRef<HTMLDivElement>(null);
  const [isIntersecting, setIntersecting] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIntersecting(true);
        observer.disconnect();
      }
    }, options);
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [options]);
  return [ref, isIntersecting] as const;
}

const CountUp = ({ max, duration, trigger }: { max: number, duration: number, trigger: boolean }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(easeProgress * max));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [max, duration, trigger]);
  return <>{count.toLocaleString()}</>;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="text-white font-bold mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-white/70 text-[13px]">{entry.name}:</span>
            <span className="text-white font-mono font-bold text-[13px]">{entry.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const CustomPieLegend = ({ payload, data }: any) => {
  return (
    <div className="flex flex-wrap justify-center gap-4 mt-6">
      {payload.map((entry: any, index: number) => (
        <div key={`item-${index}`} className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-white/70 text-[13px]">{entry.value}</span>
          <span className="text-white/40 text-[13px] font-mono">{data[index].value}%</span>
        </div>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [activeFilter, setActiveFilter] = useState<TimeFilter>('7D');
  const [statsAnimated, setStatsAnimated] = useState(false);
  const [barsAnimated, setBarsAnimated] = useState(false);

  const activeAreaData = React.useMemo(() => {
    switch (activeFilter) {
      case '24H':      return weeklyData24H;
      case '7D':       return weeklyData7D;
      case '30D':      return weeklyData30D;
      case 'All Time': return weeklyDataAllTime;
      default:         return weeklyData7D;
    }
  }, [activeFilter]);

  const activePieData = React.useMemo(() => {
    switch (activeFilter) {
      case '24H':      return pieData24H;
      case '7D':       return pieData7D;
      case '30D':      return pieData30D;
      case 'All Time': return pieDataAllTime;
      default:         return pieData7D;
    }
  }, [activeFilter]);

  const chartTitle = React.useMemo(() => {
    switch (activeFilter) {
      case '24H':      return 'Phishing Attack Trends — Last 24 Hours';
      case '7D':       return 'Phishing Attack Trends — Last 7 Days';
      case '30D':      return 'Phishing Attack Trends — Last 30 Days';
      case 'All Time': return 'Phishing Attack Trends — All Time (6 Months)';
      default:         return 'Phishing Attack Trends — Last 7 Days';
    }
  }, [activeFilter]);

  useEffect(() => {
    // trigger top stats immediately on mount
    setStatsAnimated(true);
  }, []);

  const [mapRef, mapVisible] = useOnScreen({ threshold: 0.2 });
  const [cardsRef, cardsVisible] = useOnScreen({ threshold: 0.2 });

  useEffect(() => {
    if (mapVisible) setBarsAnimated(true);
  }, [mapVisible]);

  return (
    <div className="min-h-screen bg-[#0a0f1e] font-sans flex flex-col relative text-white overflow-x-hidden">
      <style>{CSS}</style>
      
      {/* BACKGROUND */}
      <div className="fixed inset-0 z-0 pointer-events-none" style={{
        backgroundImage: 'repeating-linear-gradient(rgba(0,212,255,0.02) 0 1px, transparent 1px 40px), repeating-linear-gradient(90deg, rgba(0,212,255,0.02) 0 1px, transparent 1px 40px)',
        backgroundSize: '40px 40px',
        animation: 'driftGrid 30s linear infinite'
      }} />
      <div className="fixed top-[10%] right-[10%] w-[500px] h-[500px] bg-[#00d4ff] rounded-full blur-[150px] mix-blend-screen pointer-events-none z-0" style={{ animation: 'float1 8s ease-in-out infinite' }} />
      <div className="fixed bottom-[20%] left-[5%] w-[400px] h-[400px] bg-[#7c3aed] rounded-full blur-[120px] mix-blend-screen pointer-events-none z-0" style={{ animation: 'float2 8s ease-in-out infinite' }} />

      <main className="flex-grow pt-[30px] pb-24 relative z-10 w-full">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8">
          
          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div style={{ animation: 'slideFromLeft 0.6s ease-out forwards' }}>
              <div className="inline-block px-3 py-1 bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/20 rounded-full text-[12px] font-bold tracking-widest uppercase mb-4">
                📊 Threat Intelligence Center
              </div>
              <h1 className="text-[48px] font-bold leading-tight mb-2">Analytics Dashboard</h1>
              <p className="text-[16px] text-white/50 max-w-[500px]">Real-time phishing threat intelligence and attack pattern analysis</p>
            </div>
            
            <div className="hidden md:flex flex-col items-end gap-5" style={{ animation: 'slideFromRight 0.6s ease-out forwards' }}>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-[#00ff88] rounded-full shadow-[0_0_10px_#00ff88]" style={{ animation: 'pulseDot 2s infinite' }} />
                <span className="text-[#00ff88] font-bold text-[13px] tracking-wide">LIVE</span>
                <span className="text-white/40 text-[13px] ml-2 font-mono">Last updated: just now</span>
              </div>
              <div className="flex gap-2">
                {(["24H", "7D", "30D", "All Time"] as TimeFilter[]).map(t => (
                  <button key={t} onClick={() => setActiveFilter(t)} className={`px-4 py-1.5 rounded-full text-[13px] font-bold ${t === activeFilter ? 'bg-[#00d4ff] text-[#0a0f1e]' : 'border border-white/10 text-white/40'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 1 — TOP STATS ROW */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-12">
            {[
              { icon: '🔍', num: 12847, l: "Total Threat Scans", t: "↑ 24% vs last week", tc: "text-[#00ff88]", c: "#00d4ff" },
              { icon: '🚨', num: 9231, l: "Threats Detected", t: "↑ 31% this week", tc: "text-[#ff3b3b]", c: "#ff3b3b" },
              { icon: '✅', num: 3616, l: "Safe Content Verified", t: "72% detection rate", tc: "text-[#00ff88]", c: "#00ff88" },
              { icon: '📷', num: 1204, l: "QR Scams Blocked", t: "↑ 67% vs last month", tc: "text-[#ffb800]", c: "#ffb800" },
            ].map((stat, i) => (
              <div key={i} className="glass-pane rounded-[20px] p-6 relative overflow-hidden group hover:-translate-y-2 transition-all duration-300"
                   style={{ animation: `cardPop 0.5s ease-out ${i * 100}ms forwards`, opacity: 0 }}>
                <div className="flex flex-col h-full relative z-10">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-[24px] mb-4 group-hover:scale-110 transition-transform"
                       style={{ backgroundColor: `${stat.c}15`, boxShadow: `0 0 20px ${stat.c}20`, border: `1px solid ${stat.c}40` }}>
                    {stat.icon}
                  </div>
                  <div className="text-[36px] font-bold mb-1 leading-none group-hover:scale-[1.02] origin-left transition-transform">
                    <CountUp max={stat.num} duration={2000} trigger={statsAnimated} />
                  </div>
                  <div className="text-[14px] text-white/50 mb-3">{stat.l}</div>
                  <div className={`text-[12px] font-bold ${stat.tc} mt-auto`}>{stat.t}</div>
                </div>
                {/* Bottom accent bar */}
                <div className="absolute bottom-0 left-0 w-full h-[3px] rounded-b-[20px] transition-all group-hover:h-[4px]" style={{ backgroundColor: stat.c }} />
                {/* Glow border on hover */}
                <div className="absolute inset-0 rounded-[20px] border border-transparent group-hover:border-white/10 transition-colors pointer-events-none" style={{ borderBottomColor: `${stat.c}40` }} />
              </div>
            ))}
          </div>

          {/* SECTION 2 — MAIN CHARTS ROW */}
          <div className="flex flex-col lg:flex-row gap-6 mb-6">
            
            {/* LEFT CHART */}
            <div className="w-full lg:w-[60%] glass-pane rounded-[20px] p-6 relative">
              <h3 className="text-[18px] font-bold mb-6">{chartTitle}</h3>
              <div className="w-full h-[300px]">
                <ResponsiveContainer width="100%" height="100%" key={activeFilter}>
                  <AreaChart data={activeAreaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff3b3b" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ff3b3b" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="safeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00ff88" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="threats" name="Threats" stroke="#ff3b3b" strokeWidth={2} fillOpacity={1} fill="url(#threatGradient)" animationBegin={800} animationDuration={1500} />
                    <Area type="monotone" dataKey="safe" name="Safe Content" stroke="#00ff88" strokeWidth={2} fillOpacity={1} fill="url(#safeGradient)" animationBegin={1000} animationDuration={1500} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* RIGHT CHART */}
            <div className="w-full lg:w-[40%] glass-pane rounded-[20px] p-6 relative flex flex-col items-center">
              <h3 className="text-[18px] font-bold mb-2 self-start">Attack Type Distribution</h3>
              <div className="w-full h-[280px] relative">
                <ResponsiveContainer width="100%" height="100%" key={activeFilter}>
                  <PieChart>
                    <Pie data={activePieData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" stroke="none" animationBegin={600} animationDuration={1200}>
                      {activePieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Legend content={<CustomPieLegend data={activePieData} />} verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-[40px]">
                  <div className="text-[28px] font-bold text-white leading-none">9,231</div>
                  <div className="text-[12px] text-white/50">Threats</div>
                </div>
              </div>
            </div>

          </div>

          {/* SECTION 3 — SECOND CHARTS ROW */}
          <div className="flex flex-col lg:flex-row gap-6 mb-12">
            
            {/* LEFT CHART (Bar) */}
            <div className="w-full lg:w-[50%] glass-pane rounded-[20px] p-6 relative">
              <h3 className="text-[18px] font-bold mb-6">Top Phishing Keywords Detected</h3>
              <div className="w-full h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={keywordData} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#ff3b3b" />
                        <stop offset="100%" stopColor="#7c3aed" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={true} vertical={false} />
                    <XAxis type="number" stroke="rgba(255,255,255,0.2)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis dataKey="keyword" type="category" stroke="rgba(255,255,255,0.6)" fontSize={13} fontFamily="monospace" tickLine={false} axisLine={false} width={100} />
                    <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                    <Bar dataKey="count" fill="url(#barGradient)" radius={[0, 4, 4, 0]} barSize={24} isAnimationActive={true} animationBegin={800} animationDuration={1000} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* RIGHT CHART (Radar) */}
            <div className="w-full lg:w-[50%] glass-pane rounded-[20px] p-6 relative border-t-[3px] border-t-[#ffb800]/50" style={{ boxShadow: 'inset 0 20px 40px -20px rgba(255,184,0,0.05)' }}>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-[18px] font-bold">Phishing Source Distribution</h3>
                <div className="px-2 py-1 rounded bg-[#ffb800]/10 border border-[#ffb800]/20 text-[#ffb800] text-[11px] font-bold tracking-wider">INDIA FOCUS</div>
              </div>
              <div className="w-full h-[320px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius={100} data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} />
                    <Radar name="Reports" dataKey="A" stroke="#ff3b3b" strokeWidth={2} fill="rgba(255,59,59,0.15)" fillOpacity={1} isAnimationActive={true} animationBegin={1000} animationDuration={1200} />
                    <RechartsTooltip content={<CustomTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* SECTION 4 — LIVE THREAT FEED TABLE */}
          <div className="mb-12">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div className="flex items-center gap-3">
                <h2 className="text-[24px] font-bold text-white">🔴 Live Threat Feed</h2>
                <div className="flex items-center gap-2 mt-1">
                   <div className="w-1.5 h-1.5 bg-[#00ff88] rounded-full" style={{ animation: 'pulseDot 2s infinite' }} />
                   <span className="text-[13px] text-white/40">Updating every 30 seconds</span>
                </div>
              </div>
              <button className="px-4 py-1.5 border border-white/20 rounded-lg text-[13px] text-white/70 hover:bg-white/5 hover:text-white transition-colors">
                Export Report
              </button>
            </div>

            <div className="glass-pane rounded-[20px] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/[0.03] text-[11px] uppercase tracking-[0.1em] text-white/40 border-b border-white/10">
                      <th className="px-6 py-4 font-semibold">Type</th>
                      <th className="px-6 py-4 font-semibold">Content Preview</th>
                      <th className="px-6 py-4 font-semibold">Risk Score</th>
                      <th className="px-6 py-4 font-semibold">Threat Category</th>
                      <th className="px-6 py-4 font-semibold">Detected</th>
                      <th className="px-6 py-4 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {threatFeedData.map((row, i) => (
                      <tr key={i} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors"
                          style={{ animation: `slideFromRight 0.4s ease-out ${i * 60 + 200}ms forwards`, opacity: 0 }}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-[16px]">{row.icon}</span>
                            <span className="text-[14px] font-medium">{row.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-[14px] text-white/50 max-w-[280px] truncate" title={row.preview}>{row.preview}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${row.risk > 80 ? 'bg-[#ff3b3b]/10 text-[#ff3b3b]' : row.risk > 60 ? 'bg-[#ffb800]/10 text-[#ffb800]' : 'bg-[#00ff88]/10 text-[#00ff88]'}`}>
                            {row.risk > 80 ? '🔴' : row.risk > 60 ? '🟡' : '🟢'} {row.risk}/100
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-[13px] text-white/80">{row.category}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-[13px] text-white/40 font-mono">{row.time}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${row.status === 'BLOCKED' ? 'bg-[#ff3b3b] text-white' : row.status === 'FLAGGED' ? 'bg-[#ffb800] text-[#0a0f1e]' : 'bg-[#00ff88] text-[#0a0f1e]'}`}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Pagination Visual */}
            <div className="flex justify-between items-center mt-4 px-2">
              <span className="text-[13px] text-white/40">Showing 8 of 9,231 threats</span>
              <div className="flex gap-1">
                {['<', '1', '2', '3', '...', '>'].map((btn, i) => (
                  <button key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold ${btn === '1' ? 'bg-[#00d4ff] text-[#0a0f1e]' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}>
                    {btn}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 5 — INDIA THREAT MAP CALLOUT */}
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 pt-6" ref={mapRef}>
            
            {/* LEFT (Bars map) */}
            <div className="w-full lg:w-[60%]">
              <h2 className="text-[22px] font-bold text-white mb-2">🇮🇳 India Cyberthreat Hotspots</h2>
              <p className="text-[15px] text-white/50 mb-8">States with highest reported phishing activity</p>
              
              <div className="flex flex-col gap-5">
                {[
                  { state: "Maharashtra", val: 94, c: "#ff3b3b" },
                  { state: "Delhi", val: 87, c: "#ff3b3b" },
                  { state: "Karnataka", val: 82, c: "#ff3b3b" },
                  { state: "Tamil Nadu", val: 76, c: "#ffb800" },
                  { state: "Gujarat", val: 71, c: "#ffb800" },
                  { state: "West Bengal", val: 64, c: "#ffb800" },
                ].map((row, i) => (
                  <div key={i} className="flex flex-col gap-1.5 relative">
                    <div className="flex justify-between items-end">
                      <span className="text-[14px] text-white">{row.state}</span>
                      <span className="text-[13px] text-white/50 font-mono">{row.val}%</span>
                    </div>
                    <div className="w-full h-[6px] bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" 
                           style={{ 
                             backgroundColor: row.c, 
                             width: barsAnimated ? `${row.val}%` : '0%',
                             transition: `width 1000ms ease-out ${i * 100}ms`
                           }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT (Stat Callouts) */}
            <div className="w-full lg:w-[40%] flex flex-col gap-4" ref={cardsRef}>
              {[
                { v: 340, s: "%", l: "Increase in QR scam reports in 2024", c: "#ff3b3b" },
                { v: 11000, s: " Cr", formatPrefix: "₹", l: "Lost to cyber fraud in India annually", c: "#ffb800" },
                { v: 7, s: " seconds", l: "Average time before victim clicks phishing link", c: "#00d4ff" },
              ].map((card, i) => (
                <div key={i} className="glass-pane p-6 rounded-2xl flex flex-col justify-center border-l-4"
                     style={{ 
                       borderLeftColor: card.c,
                       animation: cardsVisible ? `slideFromRight 0.6s ease-out ${i * 150}ms forwards` : 'none',
                       opacity: 0
                     }}>
                  <div className="text-[36px] font-bold leading-none mb-2" style={{ color: card.c }}>
                    {card.formatPrefix && <span>{card.formatPrefix}</span>}
                    <CountUp max={card.v} duration={2000} trigger={cardsVisible} />
                    <span>{card.s}</span>
                  </div>
                  <div className="text-[14px] text-white/50 font-sans leading-snug max-w-[280px]">{card.l}</div>
                </div>
              ))}
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}

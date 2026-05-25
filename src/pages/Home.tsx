import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ClipboardPaste, Brain, BarChart3, 
  MailWarning, Globe2, Sparkles, 
  Gauge, QrCode, TrendingUp,
  CheckCircle2, XCircle, ChevronDown
} from 'lucide-react';

// --- Global CSS (Injected) ---
const INJECTED_STYLES = `
  @media (prefers-reduced-motion: reduce) {
    * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }

  .cyber-grid {
    background-image: repeating-linear-gradient(rgba(0,212,255,0.025) 0 1px, transparent 1px 60px),
                      repeating-linear-gradient(90deg, rgba(0,212,255,0.025) 0 1px, transparent 1px 60px);
    background-size: 60px 60px;
    animation: gridDrift 20s linear infinite;
  }
  @keyframes gridDrift {
    0% { background-position: 0 0; }
    100% { background-position: 60px 60px; }
  }

  @keyframes float1 {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(30px, -20px) scale(1.05); }
    66% { transform: translate(-20px, 15px) scale(0.97); }
  }
  @keyframes float2 {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(-30px, 20px) scale(0.95); }
    66% { transform: translate(20px, -15px) scale(1.05); }
  }
  @keyframes float3 {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(20px, 30px) scale(1.02); }
    66% { transform: translate(-10px, -20px) scale(0.98); }
  }

  @keyframes blink { 
    0%,100%{opacity:1} 50%{opacity:0.2} 
  }

  .text-gradient {
    background: linear-gradient(135deg, #00d4ff 0%, #7c3aed 50%, #00d4ff 100%);
    background-size: 200% 200%;
    -webkit-background-clip: text;
    color: transparent;
    animation: gradientShift 4s ease infinite;
  }
  @keyframes gradientShift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes bounceArrow {
    0%,100% { transform: translateY(0); opacity: 0.5; }
    50% { transform: translateY(8px); opacity: 1; }
  }

  .ticker-track {
    animation: ticker 25s linear infinite;
  }
  .ticker-track:hover {
    animation-play-state: paused;
  }
  @keyframes ticker {
    0% { transform: translateX(0); }
    100% { transform: translateX(-33.33%); }
  }

  .stat-card:hover .stat-number {
    animation: countPop 0.3s ease-out forwards;
  }
  @keyframes countPop {
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
  }

  .divider-anim {
    transition: width 600ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes floatNum {
    0%,100% { transform: translateY(0); }
    50% { transform: translateY(-6px); }
  }

  .icon-glow-anim {
    animation: iconGlow 2s ease-in-out infinite;
  }
  @keyframes iconGlow {
    0%,100% { box-shadow: 0 0 15px rgba(0,212,255,0.3); }
    50% { box-shadow: 0 0 30px rgba(0,212,255,0.6); }
  }
  .step-icon-container:hover svg {
    transform: rotate(360deg);
  }

  .feature-card {
    position: relative;
    overflow: hidden;
  }
  .feature-card::after {
    content: '';
    position: absolute;
    top: -10px;
    left: 0;
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, transparent, #00d4ff, transparent);
    opacity: 0;
    z-index: 10;
  }
  .feature-card:hover::after {
    animation: scanLine 0.8s ease-out forwards;
  }
  @keyframes scanLine {
    0% { top: 0%; opacity: 1; }
    100% { top: 100%; opacity: 0; }
  }
  .feature-card:hover {
    transform: translateY(-6px);
    box-shadow: 0 20px 40px rgba(0,212,255,0.1);
    border-color: rgba(0,212,255,0.5);
    background-color: rgba(0,212,255,0.06);
  }
  .feature-card:hover .feature-icon {
    transform: translateY(-4px) scale(1.02);
  }

  .shimmer-text {
    background: linear-gradient(90deg, #00d4ff 0%, #ffffff 40%, #00d4ff 60%, #00d4ff 100%);
    background-size: 200% auto;
    -webkit-background-clip: text;
    color: transparent;
    animation: shimmer 3s linear infinite;
  }
  @keyframes shimmer {
    0% { background-position: -200% center; }
    100% { background-position: 200% center; }
  }

  .pop-check {
    opacity: 0;
    transform: scale(0);
  }
  .pop-check.active {
    opacity: 1;
    transform: scale(1);
    color: #00ff88;
    transition: all 300ms cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  .btn-ring-pulse {
    position: relative;
  }
  .btn-ring-pulse::before {
    content: '';
    position: absolute;
    top: -4px; right: -4px; bottom: -4px; left: -4px;
    border: 2px solid rgba(0,212,255,0.3);
    border-radius: 16px; /* slightly larger than button */
    animation: ringPulse 2s ease-in-out infinite;
    pointer-events: none;
  }
  .btn-ring-pulse:hover::before {
    animation-duration: 1s;
    border-color: rgba(0,212,255,0.6);
  }
  @keyframes ringPulse {
    0% { transform: scale(1); opacity: 0.6; }
    50% { transform: scale(1.06); opacity: 0.2; }
    100% { transform: scale(1); opacity: 0.6; }
  }
  
  .reveal-base {
    opacity: 0;
    transform: translateY(40px);
    transition: all 0.7s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .reveal-active {
    opacity: 1;
    transform: translateY(0);
  }
`;

// --- Custom Hooks ---

function useScrollReveal(threshold = 0.15) {
  const [isRevealed, setIsRevealed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isRevealed, revealClass: isRevealed ? 'reveal-active' : 'reveal-base' };
}

function AnimatedStat({ value, suffix = '', label, delay }: { value: number, suffix?: string, label: string, delay: number }) {
  const [count, setCount] = useState(0);
  const [showSuffix, setShowSuffix] = useState(false);
  const { ref, isRevealed, revealClass } = useScrollReveal(0.2);

  useEffect(() => {
    if (!isRevealed) return;
    
    const timeout = setTimeout(() => {
      let startTimestamp: number | null = null;
      const duration = 2000;
      
      const step = (timestamp: number) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        setCount(easeProgress * value);
        
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          setShowSuffix(true);
        }
      };
      window.requestAnimationFrame(step);
    }, delay);

    return () => clearTimeout(timeout);
  }, [isRevealed, value, delay]);

  // Handle specific formatting like 34 for 3.4
  let displayValue = count.toString();
  if (value === 34) displayValue = (count / 10).toFixed(1);
  else if (value === 17) displayValue = (count / 10).toFixed(1);
  else displayValue = Math.floor(count).toString();

  // Dynamic colors based on label text for the stats
  const isDanger = label.includes('contain') || label.includes('Malware');
  const isWarning = label.includes('Lost');
  const valueColor = isDanger ? 'text-danger' : isWarning ? 'text-warning' : 'text-accent';
  const glowShadow = isDanger ? 'rgba(255,59,59,0.3)' : isWarning ? 'rgba(255,184,0,0.3)' : 'rgba(0,212,255,0.3)';

  return (
    <div 
      ref={ref} 
      className={`glass-card p-8 rounded-xl flex flex-col items-center text-center stat-card transition-all duration-300 hover:-translate-y-2 relative group cursor-default ${revealClass}`}
      style={{ transitionDelay: `${delay}ms`, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}
    >
      <div 
        className="w-12 h-12 rounded-full mb-6 flex items-center justify-center bg-white/5 opacity-50 group-hover:opacity-100 transition-opacity duration-300"
        style={{ boxShadow: `0 0 15px ${glowShadow}` }}
      >
        {isDanger ? <MailWarning size={24} className={valueColor} /> : 
         isWarning ? <TrendingUp size={24} className={valueColor} /> : 
         <Sparkles size={24} className={valueColor} />}
      </div>
      
      <div className={`stat-number text-5xl font-bold mb-4 flex items-center justify-center ${valueColor}`}>
        {value === 17 ? '₹' : ''}
        {displayValue}
        <span className={`transition-all duration-300 ${showSuffix ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.3]'}`}>
          {suffix}
        </span>
      </div>
      
      <div 
        className="h-[2px] bg-white/20 mb-4 divider-anim"
        style={{ width: isRevealed ? '60px' : '0px', transitionDelay: `${delay + 2000}ms` }}
      ></div>
      
      <div className="text-white/70 font-medium font-sans opacity-0 transition-opacity duration-500" style={{ opacity: isRevealed ? 1 : 0, transitionDelay: `${delay + 2200}ms` }}>
        {label}
      </div>
      
      <style>{`
        .stat-card:hover {
          border-color: ${isDanger ? 'rgba(255,59,59,0.4)' : isWarning ? 'rgba(255,184,0,0.4)' : 'rgba(0,212,255,0.4)'};
        }
      `}</style>
    </div>
  );
}

function ParticleCanvas({ light = false }: { light?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    if (isMobile) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Array<{x: number, y: number, vx: number, vy: number, opacity: number, pulseOffset: number}> = [];

    const initParticles = () => {
      particles = [];
      const count = light ? 30 : 80;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          opacity: Math.random() * 0.6 + 0.2,
          pulseOffset: Math.random() * Math.PI * 2
        });
      }
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = light ? canvas.parentElement?.clientHeight || window.innerHeight : window.innerHeight;
      initParticles();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for(let i=0; i<particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        
        const currentOpacity = Math.sin(Date.now() * 0.001 + p.pulseOffset) * 0.3 + 0.5;
        const finalOpacity = p.opacity * currentOpacity;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 212, 255, ${finalOpacity})`;
        ctx.fill();
        
        for(let j=i+1; j<particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          
          if(dist < 120) {
            const lineOpacity = (1 - dist/120) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(0, 212, 255, ${lineOpacity})`;
            ctx.stroke();
          }
        }
      }
      animationFrameId = window.requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [light]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" style={{ opacity: 0.6 }} />;
}


// --- Main Component ---
export default function Home() {
  const [scrollY, setScrollY] = useState(0);
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const tickerItems = [
    { text: "🔴 THREAT DETECTED — paytm-secure.xyz — UPI Scam — 2s ago", type: 'dang' },
    { text: "⚠️ PHISHING EMAIL — fake-sbi-alert@gmail.com — HIGH RISK", type: 'warn' },
    { text: "🔴 MALICIOUS QR — Credential Harvesting — 7s ago", type: 'dang' },
    { text: "⚠️ URL FLAGGED — hdfc-login-verify.net — BLACKLISTED", type: 'warn' },
    { text: "🔴 SMS FRAUD — OTP Scam Detected — 12s ago", type: 'dang' },
    { text: "⚠️ DOMAIN — 3 days old — Entropy 8.2/10 — SUSPICIOUS", type: 'warn' },
  ];

  const features = [
    { icon: <MailWarning size={28} className="text-accent feature-icon transition-transform duration-300" />, title: "Email & SMS Analyzer", desc: "Detects urgency manipulation, fake sender patterns and social engineering tactics in any message" },
    { icon: <Globe2 size={28} className="text-accent feature-icon transition-transform duration-300" />, title: "Intelligent URL Scanner", desc: "Checks domain age, entropy, blacklists and redirect chains to expose malicious links instantly" },
    { icon: <Sparkles size={28} className="text-accent feature-icon transition-transform duration-300" />, title: "Explainable AI Engine", desc: "Doesn't just say DANGER — tells you which words, patterns and behaviors triggered the alert" },
    { icon: <Gauge size={28} className="text-accent feature-icon transition-transform duration-300" />, title: "Threat Risk Dashboard", desc: "Visual risk meter with confidence score, attack type classification and recommended actions" },
    { icon: <QrCode size={28} className="text-accent feature-icon transition-transform duration-300" />, title: "QR Scam Detector", desc: "Extracts and analyzes URLs hidden inside QR codes — critical for India's rising UPI scam wave" },
    { icon: <TrendingUp size={28} className="text-accent feature-icon transition-transform duration-300" />, title: "Threat Analytics", desc: "Track phishing trends, top attack types and keyword frequency across all scans" }
  ];

  const { ref: stepsRef, isRevealed: stepsRevealed } = useScrollReveal(0.2);
  const { ref: tableRef, isRevealed: tableRevealed } = useScrollReveal(0.3);

  return (
    <div className="flex flex-col w-full bg-[#0a0f1e] overflow-x-hidden">
      <style dangerouslySetInnerHTML={{ __html: INJECTED_STYLES }} />

      {/* SECTION 1 — HERO */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Layer 1: Particles */}
        <ParticleCanvas />
        
        {/* Layer 2: Grid */}
        <div className="absolute inset-0 pointer-events-none cyber-grid z-0"></div>
        
        {/* Layer 3: Ambient Glow Orbs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[10%] left-[15%] w-[600px] h-[600px] bg-accent/10 rounded-full blur-[120px] mix-blend-screen" style={{ animation: 'float1 8s ease-in-out infinite' }}></div>
          <div className="absolute top-[20%] right-[10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] mix-blend-screen" style={{ animation: 'float2 10s ease-in-out infinite 2s' }}></div>
          <div className="absolute bottom-[-10%] left-[30%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[140px] mix-blend-screen" style={{ animation: 'float3 12s ease-in-out infinite 4s' }}></div>
        </div>
        
        {/* Layer 4: Content */}
        <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center px-4 pt-16">
          
          <div 
            className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full border border-accent/30 bg-accent/10 mb-8 backdrop-blur-md"
            style={{ 
              animation: 'fadeSlideDown 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards', 
              opacity: 0, transform: 'translateY(-20px)' 
            }}
          >
            <span className="w-2 h-2 rounded-full bg-accent" style={{ animation: 'blink 1.5s ease-in-out infinite' }}></span>
            <span className="text-accent text-xs font-semibold tracking-widest uppercase">LIVE THREAT DETECTION ACTIVE</span>
          </div>
          
          <h1 
            className="text-6xl md:text-[80px] font-bold leading-[1.1] tracking-tight mb-6"
            style={{ 
              animation: 'fadeSlideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) 150ms forwards', 
              opacity: 0, transform: 'translateY(30px)' 
            }}
          >
            <div className="text-white">Detect Phishing.</div>
            <div className="text-gradient pb-2">Protect Everything.</div>
          </h1>
          
          <p 
            className="text-[18px] text-white/65 max-w-[580px] mx-auto mb-10 leading-relaxed font-sans"
            style={{ 
              animation: 'fadeIn 0.7s ease 300ms forwards', 
              opacity: 0 
            }}
          >
            PhishShield AI analyzes emails, SMS, URLs and QR codes in real-time — telling you not just IF content is dangerous, but exactly WHY.
          </p>
          
          <div 
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20 w-full"
            style={{ 
              animation: 'fadeIn 0.7s ease 450ms forwards', 
              opacity: 0 
            }}
          >
            <Link 
              to="/scanner" 
              className="group relative w-full sm:w-auto px-9 py-4 bg-accent text-[#0a0f1e] font-bold rounded-[50px] text-lg flex items-center justify-center gap-2 transition-all duration-250 ease-out hover:scale-[1.04]"
              style={{ boxShadow: '0 0 30px rgba(0,212,255,0.4)', transition: 'all 0.25s ease' }}
              onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 0 50px rgba(0,212,255,0.7)'}
              onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 0 30px rgba(0,212,255,0.4)'}
            >
              🔍 Scan Now →
            </Link>
            <Link 
              to="/analytics" 
              className="w-full sm:w-auto px-9 py-4 bg-transparent border border-white/20 text-white font-bold rounded-[50px] text-lg flex items-center justify-center gap-2 transition-colors duration-300 hover:border-accent/60 hover:bg-accent/5"
            >
              How It Works ↓
            </Link>
          </div>

          <div 
            className="flex flex-col items-center gap-2 transition-opacity duration-500"
            style={{ 
              animation: 'fadeIn 0.7s ease 800ms forwards', 
              opacity: scrollY > 100 ? 0 : 0, 
              visibility: scrollY > 200 ? 'hidden' : 'visible'
            }}
          >
            <span className="text-white/40 text-xs tracking-wider uppercase">Scroll to explore</span>
            <ChevronDown size={20} className="text-white/40" style={{ animation: 'bounceArrow 2s infinite' }} />
          </div>
        </div>

        <style>{`
          @keyframes fadeSlideDown { to { opacity: 1; transform: translateY(0); } }
          @keyframes fadeSlideUp { to { opacity: 1; transform: translateY(0); } }
          @keyframes fadeIn { to { opacity: 1; } }
        `}</style>
      </section>

      {/* SECTION 2 — LIVE THREAT TICKER */}
      <section className="w-full bg-danger/5 border-y border-danger/15 h-[48px] overflow-hidden flex items-center relative z-20">
        <div className="flex whitespace-nowrap min-w-full ticker-track font-mono text-[13px]">
          {/* Triple repeat for seamless looping */}
          {[1, 2, 3].map((set) => (
            <div key={set} className="flex gap-8 px-4">
              {tickerItems.map((item, i) => (
                <span key={i} className={item.type === 'dang' ? 'text-danger flex items-center gap-2' : 'text-warning flex items-center gap-2'}>
                  {item.text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3 — THREAT STATISTICS */}
      <section className="w-full bg-[#0d1224] py-24 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-20 overflow-hidden">
            <h2 className="text-4xl font-bold text-white mb-4 inline-block" style={{ animation: 'fadeSlideRight 0.8s forwards' }}>The Threat Is Real</h2>
            <p className="text-xl text-white/60 block" style={{ animation: 'fadeSlideLeft 0.8s 0.15s forwards', opacity: 0 }}>Cybercrime statistics that demand action</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatedStat value={34} suffix="B+" label="Phishing emails sent every day" delay={0} />
            <AnimatedStat value={1} suffix=" in 99" label="Emails contain a phishing attack" delay={100} />
            <AnimatedStat value={17} suffix="T" label="Lost to cybercrime in India (2023)" delay={200} />
            <AnimatedStat value={92} suffix="%" label="Malware delivered via email" delay={300} />
          </div>
          
          <style>{`
            @keyframes fadeSlideRight { from { opacity: 0; transform: translateX(-40px); } to { opacity: 1; transform: translateX(0); } }
            @keyframes fadeSlideLeft { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }
          `}</style>
        </div>
      </section>

      {/* SECTION 4 — HOW IT WORKS */}
      <section className="w-full bg-[#0a0f1e] py-32 relative z-20 overflow-hidden" ref={stepsRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          
          <div className="text-center mb-28">
            <h2 className="text-4xl font-bold text-white mb-4">How PhishShield AI Works</h2>
          </div>
          
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-24 lg:gap-8">
            
            {/* SVG Connecting Line (Desktop) */}
            <div className="hidden lg:block absolute top-[40px] left-[15%] right-[15%] h-[2px] z-0">
               <svg width="100%" height="2" className="overflow-visible">
                  <line 
                    x1="0" y1="0" x2="100%" y2="0" 
                    stroke="rgba(0,212,255,0.5)" strokeWidth="2" strokeDasharray="8 8" 
                    style={{ 
                      strokeDasharray: stepsRevealed ? '8 8' : '0 1000', 
                      transition: 'stroke-dasharray 2s ease-out' 
                    }} 
                  />
                  {stepsRevealed && (
                    <>
                      <circle cx="0" cy="0" r="4" fill="#00d4ff" className="animate-ping" style={{ animationDuration: '3s' }} />
                      <circle cx="50%" cy="0" r="4" fill="#00d4ff" className="animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }} />
                      <circle cx="100%" cy="0" r="4" fill="#00d4ff" className="animate-ping" style={{ animationDuration: '3s', animationDelay: '2s' }} />
                    </>
                  )}
               </svg>
            </div>
            
            {/* Step 1 */}
            <div className="relative z-10 flex flex-col items-center text-center flex-1 transition-all duration-1000" style={{ transform: stepsRevealed ? 'translateX(0)' : 'translateX(-60px)', opacity: stepsRevealed ? 1 : 0 }}>
              <div className="w-32 h-32 relative flex items-center justify-center mb-8">
                <span className="absolute inset-0 text-[120px] font-bold text-accent/10 opacity-50 flex items-center justify-center -z-10 leading-none pointer-events-none" style={{ animation: 'floatNum 3s ease-in-out infinite 0s' }}>1</span>
                <div className="step-icon-container w-[80px] h-[80px] bg-app-bg border border-accent/40 rounded-full flex items-center justify-center icon-glow-anim cursor-pointer">
                  <ClipboardPaste size={32} className="text-accent transition-transform duration-500" />
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-4">Paste or Upload</h3>
              <p className="text-white/60 leading-relaxed font-sans max-w-sm">
                Paste suspicious email text, enter a URL, or upload a QR code image for analysis.
              </p>
            </div>
            
            {/* Step 2 */}
            <div className="relative z-10 flex flex-col items-center text-center flex-1 transition-all duration-1000" style={{ transform: stepsRevealed ? 'translateY(0)' : 'translateY(60px)', opacity: stepsRevealed ? 1 : 0, transitionDelay: '200ms' }}>
              <div className="w-32 h-32 relative flex items-center justify-center mb-8">
                <span className="absolute inset-0 text-[120px] font-bold text-accent/10 opacity-50 flex items-center justify-center -z-10 leading-none pointer-events-none" style={{ animation: 'floatNum 3s ease-in-out infinite 1s' }}>2</span>
                <div className="step-icon-container w-[80px] h-[80px] bg-app-bg border border-accent/40 rounded-full flex items-center justify-center icon-glow-anim cursor-pointer">
                  <Brain size={32} className="text-accent transition-transform duration-500" />
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-4">AI Analysis</h3>
              <p className="text-white/60 leading-relaxed font-sans max-w-sm">
                Our NLP engine scans for phishing patterns, analyzes URL structure, and checks threat databases.
              </p>
            </div>
            
            {/* Step 3 */}
            <div className="relative z-10 flex flex-col items-center text-center flex-1 transition-all duration-1000" style={{ transform: stepsRevealed ? 'translateX(0)' : 'translateX(60px)', opacity: stepsRevealed ? 1 : 0, transitionDelay: '400ms' }}>
              <div className="w-32 h-32 relative flex items-center justify-center mb-8">
                <span className="absolute inset-0 text-[120px] font-bold text-accent/10 opacity-50 flex items-center justify-center -z-10 leading-none pointer-events-none" style={{ animation: 'floatNum 3s ease-in-out infinite 2s' }}>3</span>
                <div className="step-icon-container w-[80px] h-[80px] bg-app-bg border border-accent/40 rounded-full flex items-center justify-center icon-glow-anim cursor-pointer">
                  <BarChart3 size={32} className="text-accent transition-transform duration-500" />
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-4">Get Threat Report</h3>
              <p className="text-white/60 leading-relaxed font-sans max-w-sm">
                Receive an instant risk score with human-readable explanations of exactly what makes content dangerous.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 5 — FEATURES GRID */}
      <section className="w-full bg-[#0d1224] py-32 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-white mb-4">Everything You Need to Stay Safe</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => {
              const { ref: cardRef, isRevealed: cardRevealed } = useScrollReveal(0.1);
              const col = idx % 3;
              const row = Math.floor(idx / 3);
              const staggerDelay = (row * 150) + (col * 100);
              
              return (
                <div 
                  key={idx}
                  ref={cardRef}
                  className="glass-card feature-card p-8 rounded-xl transition-all duration-300 cursor-pointer"
                  style={{
                    transform: cardRevealed ? 'scale(1) translateY(0)' : 'scale(0.9) translateY(20px)',
                    opacity: cardRevealed ? 1 : 0,
                    transition: `transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${staggerDelay}ms, opacity 0.6s ease ${staggerDelay}ms, box-shadow 0.3s ease, border-color 0.3s ease, background-color 0.3s ease`
                  }}
                >
                  <div className="mb-6">{feature.icon}</div>
                  <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
                  <p className="text-white/60 font-sans leading-relaxed text-sm">
                    {feature.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6 — COMPARISON TABLE */}
      <section className="w-full bg-[#0a0f1e] py-32 relative z-20" ref={tableRef}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-white mb-4">Why PhishShield AI is Different</h2>
          </div>
          
          <div className="glass-card rounded-2xl overflow-hidden border border-white/10 relative">
            <div className="grid grid-cols-2 p-6 md:p-8 border-b border-white/10 bg-white/5 relative z-10">
              <div 
                className="font-bold text-xl text-white/50 transition-all duration-1000"
                style={{ transform: tableRevealed ? 'translateX(0)' : 'translateX(-40px)', opacity: tableRevealed ? 1 : 0 }}
              >
                Traditional Systems
              </div>
              <div 
                className="font-bold text-xl shimmer-text pl-4 md:pl-8 transition-all duration-1000"
                style={{ transform: tableRevealed ? 'translateX(0)' : 'translateX(40px)', opacity: tableRevealed ? 1 : 0 }}
              >
                PhishShield AI
              </div>
            </div>
            
            <div className="flex flex-col">
              {[
                ["Only spam filtering", "AI-based threat intelligence"],
                ["No explanations", "Explainable AI reasoning"],
                ["Static rules", "Behavioral pattern detection"],
                ["Email only", "Email + SMS + URL + QR codes"],
                ["Blocks silently", "Educates the user"]
              ].map((row, i) => (
                <div 
                  key={i} 
                  className={`grid grid-cols-2 p-6 md:p-8 ${i < 4 ? 'border-b border-white/5' : ''} ${i % 2 === 0 ? 'bg-white/[0.01]' : 'bg-white/[0.02]'} hover:bg-white/[0.04] transition-colors`}
                  style={{ 
                    opacity: tableRevealed ? 1 : 0, 
                    transform: tableRevealed ? 'translateY(0)' : 'translateY(20px)',
                    transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${i * 100 + 300}ms`
                  }}
                >
                  <div className="flex items-start gap-3 md:gap-4">
                    <XCircle size={22} className="text-danger flex-shrink-0 mt-0.5" />
                    <span className="text-white/50 font-sans text-sm md:text-base leading-snug">{row[0]}</span>
                  </div>
                  <div className="flex items-start gap-3 md:gap-4 pl-4 md:pl-8 relative">
                    {/* The CheckCircle has its own pop animation sequenced after the row reveals */}
                    <div className={`pop-check ${tableRevealed ? 'active' : ''}`} style={{ transitionDelay: `${i * 100 + 700}ms` }}>
                      <CheckCircle2 size={22} className="flex-shrink-0 mt-0.5" />
                    </div>
                    <span className="text-white font-sans text-sm md:text-base leading-snug">{row[1]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — CTA BANNER */}
      <section className="w-full relative py-32 md:py-48 z-20 overflow-hidden flex items-center justify-center min-h-[60vh]">
        {/* Radial Background */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.08) 0%, rgba(10,15,30,0) 70%)'
        }}></div>
        
        {/* Lighter Particle Layer */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <ParticleCanvas light={true} />
        </div>
        
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10 w-full">
          <div className="inline-block" style={{
             animation: 'fadeScaleUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}>
            <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">Start Analyzing Threats</h2>
            <p className="text-xl text-white/60 mb-12 max-w-2xl mx-auto font-sans">No signup required. Experience the power of explainable AI immediately.</p>
            
            <Link 
              to="/scanner" 
              className="inline-flex items-center justify-center gap-3 px-12 py-5 bg-accent text-[#0a0f1e] font-bold rounded-[16px] text-xl hover:bg-cyan-400 transition-all duration-300 shadow-[0_0_40px_rgba(0,212,255,0.4)] btn-ring-pulse transform hover:-translate-y-1"
            >
              <span className="text-2xl font-normal">🔍</span> Open Scanner
            </Link>
          </div>
        </div>
        
        <style>{`
          @keyframes fadeScaleUp {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
        `}</style>
      </section>
    </div>
  );
}

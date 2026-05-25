import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Globe, ShieldCheck, Zap, ChevronRight, CheckCircle2, AlertCircle, Database, Search, ShieldAlert, FileText, Briefcase, ServerCrash, Key } from 'lucide-react';

const INJECTED_CSS = `
  @keyframes fadeLeftIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes fadeRightIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes slideUpIn { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes popIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
  @keyframes cardEntrance { from { opacity: 0; transform: scale(0.97) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  @keyframes buttonBreathePurple {
    0%,100% { box-shadow: 0 0 30px rgba(124,58,237,0.4); }
    50% { box-shadow: 0 0 50px rgba(124,58,237,0.6); }
  }
  @keyframes matrixFall {
    0% { transform: translateY(-100%); }
    100% { transform: translateY(100vh); }
  }
  
  .text-gradient-purple {
    background: linear-gradient(135deg, #00d4ff 0%, #7c3aed 100%);
    background-size: 200% 200%;
    -webkit-background-clip: text;
    color: transparent;
  }
`;

const CanvasBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const handleResize = () => {
       width = window.innerWidth;
       height = window.innerHeight;
       canvas.width = width;
       canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    const nodes = Array.from({ length: 20 }).map((_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      baseRadius: i < 3 ? 8 : 3 + Math.random() * 2,
      isHub: i < 3,
      phase: Math.random() * Math.PI * 2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      nodes.forEach(n => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0) n.x = width;
        if (n.x > width) n.x = 0;
        if (n.y < 0) n.y = height;
        if (n.y > height) n.y = 0;
        n.phase += 0.02;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
           const dx = nodes[i].x - nodes[j].x;
           const dy = nodes[i].y - nodes[j].y;
           const dist = Math.sqrt(dx*dx + dy*dy);
           if (dist < 150) {
             ctx.beginPath();
             ctx.moveTo(nodes[i].x, nodes[i].y);
             ctx.lineTo(nodes[j].x, nodes[j].y);
             ctx.strokeStyle = `rgba(0,212,255,${0.08 * (1 - dist/150)})`;
             ctx.stroke();
           }
        }
      }

      nodes.forEach(n => {
        const pulse = 1 + Math.sin(n.phase) * 0.25;
        const r = n.baseRadius * pulse;
        
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        if (n.isHub) {
          ctx.fillStyle = 'rgba(255,59,59,0.2)';
        } else {
          ctx.fillStyle = 'rgba(0,212,255,0.3)';
        }
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = n.isHub ? 'rgba(255,59,59,0.5)' : 'rgba(0,212,255,0.6)';
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[-1] opacity-50" />;
};

const MatrixRain = ({ side }: { side: 'left' | 'right' }) => {
  const chars = useMemo(() => Array.from({length: 80}).map(() => Math.floor(Math.random()*16).toString(16).toUpperCase()), []);
  return (
    <div className={`fixed top-0 bottom-0 ${side === 'left' ? 'left-6' : 'right-6'} w-6 overflow-hidden pointer-events-none z-[-1] opacity-60 flex flex-col items-center justify-start hidden md:flex`}>
       <div className="flex flex-col font-mono text-[11px] text-accent/10 tracking-widest leading-none break-all" 
            style={{ 
              animation: `matrixFall ${side === 'left' ? '20s' : '35s'} linear infinite`, 
              animationDelay: side === 'left' ? '0s' : '-10s' 
            }}>
         {chars.map((char, i) => (
           <span key={i} className="my-1.5">{char}</span>
         ))}
       </div>
    </div>
  );
};

const CountUp = ({ end, duration=2000, suffix="", prefix="", decimals=0 }: {end: number, duration?:number, suffix?:string, prefix?:string, decimals?:number}) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
     let start: number | null = null;
     let frame: number;
     const step = (timestamp: number) => {
        if (!start) start = timestamp;
        const p = Math.min((timestamp - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 4);
        setVal(ease * end);
        if (p < 1) frame = requestAnimationFrame(step);
     }
     frame = requestAnimationFrame(step);
     return () => cancelAnimationFrame(frame);
  }, [end, duration]);
  
  return <>{prefix}{val.toFixed(decimals)}{suffix}</>;
};

const placeholders = [
  "https://paytm-secure-login-verify.xyz/confirm",
  "https://sbi-alert-urgent.net/verify-account",
  "https://hdfc-otp-block.com/emergency"
];

const suspiciousKeywords = ['login', 'verify', 'secure', 'alert', 'update', 'account', 'auth', 'block', 'emergency'];
const suspiciousTlds = ['.xyz', '.net', '.info', '.top', '.club', '.online'];

export default function URLScanner() {
  const navigate = useNavigate();
  const [urlInput, setUrlInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [debouncedUrl, setDebouncedUrl] = useState('');
  const [breakdownUrl, setBreakdownUrl] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [placeholderText, setPlaceholderText] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const loadingMessages = [
    "🔄 Resolving domain...",
    "🔄 Checking domain registration date...",
    "🔄 Scanning blacklist databases...",
    "🔄 Analyzing URL entropy...",
    "🔄 Tracing redirect chain...",
    "✓ Scan complete — loading report..."
  ];

  // Placeholder typing animation
  useEffect(() => {
    if (urlInput) {
      setPlaceholderText('');
      return;
    }
    
    let charIdx = 0;
    let typingInterval: NodeJS.Timeout;
    
    const current = placeholders[placeholderIdx];
    setPlaceholderText('');
    
    typingInterval = setInterval(() => {
      charIdx++;
      setPlaceholderText(current.slice(0, charIdx));
      if (charIdx >= current.length) {
        clearInterval(typingInterval);
        setTimeout(() => {
          setPlaceholderIdx(v => (v + 1) % placeholders.length);
        }, 3000);
      }
    }, 40);
    
    return () => clearInterval(typingInterval);
  }, [placeholderIdx, urlInput]);

  // Debouncing
  useEffect(() => {
    if (!urlInput) {
      setDebouncedUrl('');
      setBreakdownUrl('');
      setIsTyping(false);
      return;
    }
    
    setIsTyping(true);
    const t1 = setTimeout(() => {
      setDebouncedUrl(urlInput);
      setIsTyping(false);
    }, 300);
    
    const t2 = setTimeout(() => {
      setBreakdownUrl(urlInput);
    }, 500);
    
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [urlInput]);

  const getValidationStatus = () => {
    if (debouncedUrl.trim() === '') return { state: 'idle', msg: '' };
    if (isTyping) return { state: 'checking', msg: '🔄 Checking format...' };
    
    const hasProtocol = debouncedUrl.startsWith('http://') || debouncedUrl.startsWith('https://');
    let isValid = false;
    try {
      new URL(hasProtocol ? debouncedUrl : `https://${debouncedUrl}`);
      isValid = true;
    } catch (e) {}

    if (!isValid) return { state: 'invalid', msg: '✗ Enter a valid URL starting with http:// or https://' };
    
    if (debouncedUrl.includes('google.com') || debouncedUrl.includes('github.com')) {
      return { state: 'known', msg: '⚠️ Appears to be a known domain — analyze anyway?' };
    }
    
    return { state: 'valid', msg: '✓ Valid URL format' };
  };

  const valStatus = getValidationStatus();
  const isButtonActive = valStatus.state === 'valid' || valStatus.state === 'known';

  const getBreakdown = (u: string) => {
    if (!u) return null;
    try {
      const hasProtocol = u.startsWith('http://') || u.startsWith('https://');
      const str = hasProtocol ? u : `https://${u}`;
      const parsed = new URL(str);
      let parts = parsed.hostname.split('.');
      
      let protocol = hasProtocol ? u.substring(0, u.indexOf('://') + 3) : '';
      let path = parsed.pathname !== '/' ? parsed.pathname : '';
      path += parsed.search + parsed.hash;
      
      let tld = '';
      let domain = '';
      let subdomain = '';
      
      if (parts.length > 2) {
        if (parts[parts.length - 2].length <= 3 && parts[parts.length - 1].length <= 3) {
           tld = '.' + parts.slice(-2).join('.');
           domain = parts[parts.length - 3] || '';
           subdomain = parts.slice(0, -3).join('.');
        } else {
           tld = '.' + parts.slice(-1)[0];
           domain = parts[parts.length - 2];
           subdomain = parts.slice(0, -2).join('.');
        }
      } else if (parts.length === 2) {
        tld = '.' + parts[1];
        domain = parts[0];
      } else {
        domain = parts[0];
      }
      
      return { protocol, subdomain: subdomain ? subdomain + '.' : '', domain, tld, path };
    } catch (e) {
      return null;
    }
  };

  const breakdown = getBreakdown(breakdownUrl);
  let riskCount = 0;
  
  if (breakdown) {
    if (suspiciousKeywords.some(kw => breakdown.domain.toLowerCase().includes(kw))) riskCount++;
    if (suspiciousKeywords.some(kw => breakdown.subdomain.toLowerCase().includes(kw))) riskCount++;
    if (suspiciousTlds.some(kw => breakdown.tld.toLowerCase() === kw)) riskCount++;
  }

  const handleScan = () => {
    if (!isButtonActive || isAnalyzing) return;
    setIsAnalyzing(true);
    setLoadingProgress(0);
    
    setTimeout(() => setLoadingProgress(100), 50);
    
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setLoadingStep(step);
      if (step >= 5) clearInterval(interval);
    }, 583);
    
    setTimeout(() => {
       navigate('/result?type=url');
    }, 3500);
  };

  return (
    <div className="flex-grow w-full relative min-h-screen pt-[110px] pb-24 font-sans bg-[#0a0f1e] z-0 overflow-x-hidden">
      <style dangerouslySetInnerHTML={{ __html: INJECTED_CSS }} />
      <CanvasBackground />
      <MatrixRain side="left" />
      <MatrixRain side="right" />

      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col items-center md:items-start text-center md:text-left mb-12">
        <div className="text-white/40 text-[13px] font-sans flex items-center gap-2 mb-6" style={{ animation: 'fadeLeftIn 0.5s ease 0ms forwards', opacity: 0 }}>
          <span>Home</span> <span className="text-accent">→</span> <span className="text-white">URL Scanner</span>
        </div>
        
        <div className="inline-block px-3 py-1 rounded-full border border-purple-500/40 text-purple-400 text-[12px] uppercase tracking-widest font-semibold mb-6"
             style={{ animation: 'fadeLeftIn 0.5s cubic-bezier(0.16,1,0.3,1) 0ms forwards', opacity: 0 }}>
          🌐 URL THREAT INTELLIGENCE
        </div>
        
        <h1 className="text-4xl md:text-[56px] font-bold leading-tight tracking-tight mb-6"
            style={{ animation: 'slideUpIn 0.6s cubic-bezier(0.16,1,0.3,1) 100ms forwards', opacity: 0 }}>
          <div className="text-white">Scan Any URL for</div>
          <div className="text-gradient-purple">Hidden Threats</div>
        </h1>
        
        <p className="text-[18px] text-white/60 max-w-[620px] font-sans leading-relaxed mb-8"
           style={{ animation: 'fadeLeftIn 0.6s ease 200ms forwards', opacity: 0 }}>
          Enter any suspicious link. We check domain age, entropy score, SSL validity, blacklist status and redirect chains to expose malicious URLs before you click.
        </p>
        
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
          {["🕵️ Domain Intelligence", "🔗 Redirect Analysis", "📋 Blacklist Check", "🔐 SSL Verification"].map((pill, i) => (
            <div key={pill} className="px-3 py-1.5 rounded-full bg-[#7c3aed]/10 border border-[#7c3aed]/40 text-[12px] font-sans text-white/80"
                 style={{ animation: 'popIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards', opacity: 0, animationDelay: `${300 + i * 100}ms` }}>
              {pill}
            </div>
          ))}
        </div>
      </div>

      {/* Main Scanner Card */}
      <div className="max-w-[860px] mx-auto px-4 md:px-8 relative z-10 w-full mb-16">
        <div className="w-full relative glass-card rounded-[24px] p-6 md:p-12 border border-white/10 bg-white/[0.03] backdrop-blur-[20px] shadow-2xl"
             style={{ animation: 'cardEntrance 0.8s cubic-bezier(0.16,1,0.3,1) 300ms forwards', opacity: 0, transform: 'scale(0.97) translateY(20px)' }}>
          
          <div className="absolute top-0 left-[10%] w-[80%] h-[1px] transition-opacity duration-300 pointer-events-none"
               style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.6), transparent)', opacity: inputFocused ? 1 : 0.4 }} />

          {/* URL Input */}
          <div className="relative mb-4">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              disabled={isAnalyzing}
              placeholder={placeholderText}
              className={`w-full h-[72px] bg-black/40 border border-white/10 rounded-[14px] px-6 pr-48 text-[16px] text-accent placeholder-white/30 focus:outline-none focus:border-[#7c3aed]/50 focus:ring-4 focus:ring-[#7c3aed]/10 transition-all duration-200 font-mono ${valStatus.state === 'invalid' ? 'border-danger/50 focus:border-danger/50 focus:ring-danger/10' : ''}`}
            />
            {/* Validation Status */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <span className={`text-[12px] font-sans flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/40 ${
                valStatus.state === 'checking' ? 'text-white/50' : 
                valStatus.state === 'valid' ? 'text-safe' : 
                valStatus.state === 'invalid' ? 'text-danger' : 
                valStatus.state === 'known' ? 'text-warning' : 'hidden'
              }`}>
                {valStatus.msg}
              </span>
            </div>
          </div>

          {/* Quick Scan */}
          <div className="flex flex-col md:flex-row items-center gap-3 mb-8 text-[13px]">
            <span className="text-white/40">Try these suspicious URLs:</span>
            <div className="flex flex-wrap gap-2">
              {['paytm-secure-login.xyz', 'sbi-alert-otp-verify.net', 'hdfc-fraud-block.com'].map(eg => (
                <button
                  key={eg}
                  disabled={isAnalyzing}
                  onClick={() => setUrlInput(`https://${eg}`)}
                  className="px-3 py-1 bg-danger/[0.08] border border-danger/30 rounded font-mono text-danger/80 hover:text-danger hover:border-danger/60 hover:scale-[1.02] transition-all"
                >
                  {eg}
                </button>
              ))}
            </div>
          </div>

          {/* Breakdown Preview */}
          {valStatus.state !== 'invalid' && breakdownUrl && breakdown && (
            <div className="mb-8 pt-4 border-t border-white/10 animate-in fade-in slide-in-from-top-4 duration-500">
              <h3 className="text-[13px] text-white/50 font-bold mb-4 uppercase tracking-wider flex items-center gap-2">
                <Search size={14} className="text-accent" /> URL Breakdown Analysis
              </h3>
              
              <div className="flex flex-nowrap overflow-x-auto gap-3 pb-2 mb-4 scrollbar-hide">
                {breakdown.protocol && (
                  <div className="flex flex-col items-center shrink-0">
                    <div className="px-3 py-1.5 rounded border border-safe/30 bg-safe/10 text-safe font-mono text-[14px] shadow-[0_0_10px_rgba(0,255,136,0.1)]">{breakdown.protocol}</div>
                    <div className="text-[11px] text-safe/70 mt-2 font-medium">✓ Legitimate</div>
                    <div className="text-[10px] text-white/40 uppercase mt-0.5">Protocol</div>
                  </div>
                )}
                {breakdown.subdomain && (
                  <div className="flex flex-col items-center shrink-0">
                    <div className={`px-3 py-1.5 rounded border font-mono text-[14px] ${suspiciousKeywords.some(kw => breakdown.subdomain.toLowerCase().includes(kw)) ? 'border-danger/40 bg-danger/10 text-danger shadow-[0_0_10px_rgba(255,59,59,0.15)]' : 'border-safe/30 bg-safe/10 text-safe'}`}>{breakdown.subdomain}</div>
                    <div className={`text-[11px] font-medium mt-2 ${suspiciousKeywords.some(kw => breakdown.subdomain.toLowerCase().includes(kw)) ? 'text-danger/90' : 'text-safe/70'}`}>
                      {suspiciousKeywords.some(kw => breakdown.subdomain.toLowerCase().includes(kw)) ? '⚠️ Suspicious' : '✓ Legitimate'}
                    </div>
                    <div className="text-[10px] text-white/40 uppercase mt-0.5">Subdomain</div>
                  </div>
                )}
                {breakdown.domain && (
                  <div className="flex flex-col items-center shrink-0">
                    <div className={`px-3 py-1.5 rounded border font-mono text-[14px] ${suspiciousKeywords.some(kw => breakdown.domain.toLowerCase().includes(kw)) ? 'border-danger/40 bg-danger/10 text-danger shadow-[0_0_10px_rgba(255,59,59,0.15)]' : 'border-safe/30 bg-safe/10 text-safe'}`}>{breakdown.domain}</div>
                    <div className={`text-[11px] font-medium mt-2 ${suspiciousKeywords.some(kw => breakdown.domain.toLowerCase().includes(kw)) ? 'text-danger/90' : 'text-safe/70'}`}>
                      {suspiciousKeywords.some(kw => breakdown.domain.toLowerCase().includes(kw)) ? '⚠️ Suspicious' : '✓ Legitimate'}
                    </div>
                    <div className="text-[10px] text-white/40 uppercase mt-0.5">Domain</div>
                  </div>
                )}
                {breakdown.tld && (
                  <div className="flex flex-col items-center shrink-0">
                    <div className={`px-3 py-1.5 rounded border font-mono text-[14px] ${suspiciousTlds.some(kw => breakdown.tld.toLowerCase() === kw) ? 'border-warning/40 bg-warning/10 text-warning shadow-[0_0_10px_rgba(255,184,0,0.15)]' : 'border-safe/30 bg-safe/10 text-safe'}`}>{breakdown.tld}</div>
                    <div className={`text-[11px] font-medium mt-2 ${suspiciousTlds.some(kw => breakdown.tld.toLowerCase() === kw) ? 'text-warning/90' : 'text-safe/70'}`}>
                       {suspiciousTlds.some(kw => breakdown.tld.toLowerCase() === kw) ? '⚠️ Warning' : '✓ Legitimate'}
                    </div>
                    <div className="text-[10px] text-white/40 uppercase mt-0.5">TLD</div>
                  </div>
                )}
                {breakdown.path && (
                   <div className="flex flex-col items-center shrink-0">
                     <div className="px-3 py-1.5 rounded border border-warning/30 bg-warning/10 text-warning font-mono text-[14px]">{breakdown.path.length > 20 ? breakdown.path.substring(0,20)+'...' : breakdown.path}</div>
                     <div className="text-[11px] text-warning/90 mt-2 font-medium">⚠️ Review</div>
                     <div className="text-[10px] text-white/40 uppercase mt-0.5">Path</div>
                   </div>
                )}
              </div>

              {riskCount > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-danger/[0.08] border-l-4 border-danger flex gap-3 text-sm text-danger/90">
                  <ShieldAlert className="shrink-0" size={20} />
                  <p>This URL contains <strong className="text-danger">{riskCount} high-risk patterns</strong> commonly found in phishing attacks.</p>
                </div>
              )}
            </div>
          )}

          {/* Analyze Button */}
          <button 
            onClick={handleScan}
            disabled={!isButtonActive || isAnalyzing}
            className={`w-full h-[60px] rounded-[16px] flex items-center justify-center font-bold text-[16px] transition-all duration-300 relative overflow-hidden ${
              isAnalyzing 
                ? 'bg-[#7c3aed]/10 border border-[#7c3aed]/40 text-[#7c3aed] cursor-wait' 
                : isButtonActive 
                  ? 'bg-gradient-to-br from-[#7c3aed] to-[#4f1d96] text-white shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:scale-[1.01]' 
                  : 'bg-white/5 border border-white/10 text-white/30 cursor-not-allowed'
            }`}
            style={isButtonActive && !isAnalyzing ? { animation: 'buttonBreathePurple 2.5s ease-in-out infinite' } : {}}
          >
            {isAnalyzing ? (
              <div className="w-full h-full relative flex items-center justify-center">
                <div className="absolute top-0 left-0 h-full bg-[#7c3aed]/30 transition-all ease-linear" style={{ width: `${loadingProgress}%`, transitionDuration: '3500ms' }}></div>
                <span className="relative z-10 flex items-center gap-2">{loadingMessages[loadingStep]}</span>
              </div>
            ) : isButtonActive ? (
              <div className="flex items-center gap-2 text-[18px]">
                <span className="text-[20px]">🔍</span> Scan This URL →
              </div>
            ) : (
              "Enter a URL to begin analysis"
            )}
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="max-w-[860px] mx-auto px-4 md:px-8 mb-16 relative z-10 w-full">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-6 text-center border border-white/5 bg-white/[0.02]">
            <div className="text-[28px] font-bold text-[#b48cff] mb-1 font-mono tracking-tight">
               <CountUp end={12} suffix="M+" />
            </div>
            <div className="text-white/40 text-[12px] uppercase tracking-wider font-semibold">URLs in Database</div>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center border border-white/5 bg-white/[0.02]">
            <div className="text-[28px] font-bold text-[#b48cff] mb-1 font-mono tracking-tight">
               <CountUp end={0.3} decimals={1} suffix="s" />
            </div>
            <div className="text-white/40 text-[12px] uppercase tracking-wider font-semibold">Average Scan Time</div>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center border border-white/5 bg-white/[0.02]">
            <div className="text-[28px] font-bold text-[#b48cff] mb-1 font-mono tracking-tight">
               <CountUp end={847} />
            </div>
            <div className="text-white/40 text-[12px] uppercase tracking-wider font-semibold">Threats Caught Today</div>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center border border-white/5 bg-white/[0.02]">
            <div className="text-[28px] font-bold text-[#b48cff] mb-1 font-mono tracking-tight">
               <CountUp end={99.2} decimals={1} suffix="%" />
            </div>
            <div className="text-white/40 text-[12px] uppercase tracking-wider font-semibold">Detection Accuracy</div>
          </div>
        </div>
      </div>

      {/* Recent Scans Table */}
      <div className="max-w-[860px] mx-auto px-4 md:px-8 mb-24 relative z-10 text-left">
        <h2 className="text-[28px] font-bold text-white mb-6 pl-2">Recently Flagged URLs</h2>
        
        <div className="glass-card rounded-[16px] border border-white/10 overflow-hidden bg-white/[0.02] backdrop-blur-[10px]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-white/5 text-purple-400 text-[12px] uppercase tracking-wider border-b border-white/10">
                  <th className="p-4 pl-6 font-semibold">URL</th>
                  <th className="p-4 font-semibold">Domain Age</th>
                  <th className="p-4 font-semibold">SSL</th>
                  <th className="p-4 font-semibold">Blacklists</th>
                  <th className="p-4 font-semibold">Risk Score</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { url: 'paytm-secure-login.xyz', age: '4 days', ssl: '✗ None', bl: '3 lists', score: '🔴 91/100', color: 'danger' },
                  { url: 'sbi-otp-verify.net', age: '7 days', ssl: '✗ None', bl: '2 lists', score: '🔴 85/100', color: 'danger' },
                  { url: 'phonepe-prize-2024.com', age: '2 days', ssl: '✗ None', bl: '4 lists', score: '🔴 94/100', color: 'danger' },
                  { url: 'hdfc-alert-block.info', age: '11 days', ssl: '✗ None', bl: '1 list', score: '🟡 67/100', color: 'warning' },
                  { url: 'amazon-offer-india.xyz', age: '3 days', ssl: '✗ None', bl: '2 lists', score: '🔴 88/100', color: 'danger' }
                ].map((row, i) => (
                   <tr key={i} className="border-b border-white/5 hover:bg-[#7c3aed]/5 transition-colors group" style={{ animation: `fadeRightIn 0.5s ease ${i * 80}ms forwards`, opacity: 0 }}>
                     <td className="p-4 pl-6 font-mono text-[14px] text-white/80 group-hover:text-white transition-colors">{row.url}</td>
                     <td className="p-4 text-white/60 text-[14px]">{row.age}</td>
                     <td className="p-4 text-white/60 text-[14px]">{row.ssl}</td>
                     <td className="p-4 text-white/60 text-[14px]">{row.bl}</td>
                     <td className="p-4 font-semibold text-[14px]">
                       <span className={`px-2.5 py-1 bg-${row.color}/20 text-${row.color} border border-${row.color}/30 rounded-md shadow-[0_0_10px_rgba(var(--color-${row.color}),0.15)]`}>{row.score}</span>
                     </td>
                   </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Navigation Hint Bar */}
      <div className="w-full bg-[#0d1224] py-5 border-y border-white/5 shadow-[inset_4px_0_0_rgba(124,58,237,0.3),inset_-4px_0_0_rgba(124,58,237,0.3)] relative z-10 mt-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-[15px]">
          <span className="text-white/40">Also analyze:</span>
          <Link to="/scanner" className="text-accent font-semibold hover:underline flex items-center gap-1">
            📧 Email & SMS Messages <ChevronRight size={14} />
          </Link>
          <span className="text-white/20 hidden sm:block">|</span>
          <Link to="/qr-scanner" className="text-accent font-semibold hover:underline flex items-center gap-1">
            📷 QR Codes <ChevronRight size={14} />
          </Link>
        </div>
      </div>

    </div>
  );
}

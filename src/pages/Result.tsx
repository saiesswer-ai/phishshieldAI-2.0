import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Copy, Share2, CornerDownLeft } from 'lucide-react';
import { emailResult, urlResult, qrResult } from '../data/mockResults';

const CSS = `
  @keyframes shieldDraw {
    from { stroke-dashoffset: 300; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes verdictPulse {
    0%,100% { transform: scale(1); filter: brightness(1); }
    50% { transform: scale(1.1); filter: brightness(1.3); }
  }
  @keyframes fadeOutLoader {
    from { opacity: 1; }
    to { opacity: 0; }
  }
  @keyframes fadeInContent {
    from { opacity: 0; transform: scale(0.96); }
    to { opacity: 1; transform: scale(1); }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(40px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes popIn {
    from { opacity: 0; transform: scale(0); }
    50% { transform: scale(1.15); }
    to { opacity: 1; transform: scale(1); }
  }
  @keyframes slideFromLeft {
    from { opacity: 0; transform: translateX(-40px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes slideFromRight {
    from { opacity: 0; transform: translateX(30px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes fillBar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
`;

export default function Result() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'email';
  const navigate = useNavigate();

  const [showLoader, setShowLoader] = useState(true);
  const [loaderStep, setLoaderStep] = useState(0);
  const [loaderProgress, setLoaderProgress] = useState(0);
  
  const [arcProgress, setArcProgress] = useState(0);
  const [copySuccess, setCopySuccess] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const loaderTexts = [
    "Initializing threat engine...",
    "Processing scan data...",
    "Computing risk score...",
    "Building explanation report...",
    "Analysis complete ✓"
  ];

  /* ---------------------------------
  // GENERATED DATA
  // --------------------------------- */
  const scanId = useMemo(() => `#PS-${Math.floor(100000 + Math.random() * 900000)}`, []);
  const timestamp = useMemo(() => {
    const d = new Date();
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }, []);

  const resultData = useMemo(() => {
    if (type === 'email') return emailResult;
    if (type === 'qr') return qrResult;
    return urlResult;
  }, [type]);

  const rawScore = resultData.riskScore || 0;
  const confidence = (resultData as any).confidence || (type === 'qr' ? 91 : 88);
  const threatType = resultData.threatType || "Unknown Threat";
  let recommendedActionText = "Review carefully before proceeding.";
  if (type === 'email') recommendedActionText = (resultData as any).recommendedAction || "Do NOT click any links in this message. Block sender.";
  if (type === 'url') recommendedActionText = "Do NOT visit this URL under any circumstances. Close tab immediately.";
  if (type === 'qr') recommendedActionText = (resultData as any).action || "Do NOT scan this QR code in any payment app.";

  const isHighRisk = rawScore > 65;
  const isMediumRisk = rawScore > 34 && rawScore <= 65;
  const isSafe = rawScore <= 34;

  const colorHex = isHighRisk ? "#ff3b3b" : isMediumRisk ? "#ffb800" : "#00ff88";
  const bgGlow = isHighRisk ? "rgba(255,59,59,0.06)" : isMediumRisk ? "rgba(255,184,0,0.05)" : "rgba(0,255,136,0.05)";

  const threatLabel = isHighRisk ? "🔴 CRITICAL THREAT" : isMediumRisk ? "🟡 MEDIUM RISK" : "🟢 SAFE CONTENT";
  const verdictEmoji = isHighRisk ? "⚠️" : isMediumRisk ? "⚡" : "✅";
  const primaryMainAction = isHighRisk ? (
    type === 'email' ? "Do NOT click any links in this message" :
    type === 'url' ? "Do NOT visit this URL under any circumstances" :
    "Do NOT scan this QR code in any payment app"
  ) : isMediumRisk ? "Proceed with caution" : "Content appears safe";

  /* ---------------------------------
  // LIFECYCLES
  // --------------------------------- */
  useEffect(() => {
    // Loader progress
    const startTime = Date.now();
    const duration = 1800; // 1800ms for progress bar
    let progressTimer: number;

    const animateProgress = () => {
      const now = Date.now();
      const pct = Math.min(100, ((now - startTime) / duration) * 100);
      setLoaderProgress(pct);
      if (pct < 100) {
        progressTimer = requestAnimationFrame(animateProgress);
      }
    };
    progressTimer = requestAnimationFrame(animateProgress);

    // Loader text steps every 400ms
    const stepInterval = setInterval(() => {
      setLoaderStep(prev => (prev < 4 ? prev + 1 : 4));
    }, 400);

    // End loader after 2000ms
    const endTimeout = setTimeout(() => {
      setShowLoader(false);
    }, 2000);

    return () => {
      cancelAnimationFrame(progressTimer);
      clearInterval(stepInterval);
      clearTimeout(endTimeout);
    };
  }, []);

  useEffect(() => {
    if (!showLoader) {
      // Animate arc after loader hides
      let arcTimer: number;
      const startTime = Date.now();
      const duration = 1500;
      
      const animateArc = () => {
        const now = Date.now();
        let easeProgress = (now - startTime) / duration;
        if (easeProgress > 1) easeProgress = 1;
        // easeOutExpo
        const easeVal = easeProgress === 1 ? 1 : 1 - Math.pow(2, -10 * easeProgress);
        
        setArcProgress(Math.floor(easeVal * rawScore));
        if (easeProgress < 1) {
          arcTimer = requestAnimationFrame(animateArc);
        }
      };
      arcTimer = requestAnimationFrame(animateArc);
      return () => cancelAnimationFrame(arcTimer);
    }
  }, [showLoader, rawScore]);

  // SVG ring properties
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (arcProgress / 100) * circumference;

  /* ---------------------------------
  // HANDLERS
  // --------------------------------- */
  const handleCopy = () => {
    const text = `PhishShield Scan ${scanId}\nType: ${type.toUpperCase()}\nScore: ${rawScore}/100 (${threatLabel})\nThreat: ${threatType}\nRecommendation: ${recommendedActionText}`;
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2000);
  };

  /* ---------------------------------
  // RENDER HELPERS
  // --------------------------------- */
  const renderEmailPreview = () => {
    const content = "Dear Customer, Your account has been suspended due to unauthorized access. You must verify immediately to prevent a freeze on all operations. Please click here to enter your OTP and claim reward refund.";
    const highlights = ["urgent", "suspended", "verify immediately", "click here", "OTP", "account", "freeze", "unauthorized", "blocked", "claim reward"];
    
    let highlightedContent = content;
    highlights.forEach(kw => {
      const regex = new RegExp(`(${kw})`, 'gi');
      highlightedContent = highlightedContent.replace(regex, '<mark style="background: rgba(255,59,59,0.25); color: #ff6b6b; border-radius: 3px; padding: 1px 4px; font-weight: 600; border-bottom: 2px solid rgba(255,59,59,0.6);">$1</mark>');
    });

    return (
      <div className="bg-black/30 rounded-xl p-4 border border-white/5">
        <div className="text-[12px] uppercase text-white/40 mb-3 font-semibold tracking-wider">📋 Analyzed Content</div>
        <p className="text-white/80 font-sans text-[15px] leading-relaxed" dangerouslySetInnerHTML={{ __html: highlightedContent }} />
      </div>
    );
  };

  const renderURLPreview = () => (
    <div className="bg-black/30 rounded-xl p-4 border border-white/5 font-mono">
      <div className="text-[12px] uppercase text-white/40 mb-3 font-semibold tracking-wider font-sans">📋 Analyzed Content</div>
      <div className="text-[#ff3b3b] mb-4 break-all text-[15px]">https://paytm-secure-login-verify.xyz/confirm</div>
      
      <div className="flex flex-wrap gap-2 text-[12px]">
        <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded">https://</div>
        <div className="bg-red-500/10 text-red-400 border border-red-500/30 px-2 py-1 rounded">paytm-secure-login-verify</div>
        <div className="bg-amber-500/10 text-amber-500 border border-amber-500/30 px-2 py-1 rounded">.xyz</div>
        <div className="bg-purple-500/10 text-purple-400 border border-purple-500/30 px-2 py-1 rounded">/confirm</div>
      </div>
    </div>
  );

  const renderQRPreview = () => {
    const url = (resultData as any).extractedURL || "paytm-secure-login-verify.xyz/confirm-payment";
    return (
      <div className="bg-black/30 rounded-xl p-4 border border-white/5 font-mono">
        <div className="text-[12px] uppercase text-white/40 mb-3 font-semibold tracking-wider font-sans">📋 Extracted URL</div>
        <div className="text-[#ff3b3b] mb-3 break-all text-[15px]">{url}</div>
        <div className="text-[13px] text-red-400 font-sans">Redirect destination confirmed as malicious</div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] font-sans flex flex-col relative text-white overflow-x-hidden">
      <style>{CSS}</style>
      
      {/* GLOBAL LOADER */}
      {showLoader && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0f1e]" style={{ animation: loaderProgress >= 98 ? 'fadeOutLoader 400ms ease forwards' : 'none' }}>
          <div className="flex flex-col items-center w-full max-w-[400px] px-6">
            <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-8 drop-shadow-[0_0_20px_rgba(0,212,255,0.8)]">
              <path d="M50 10L15 25V50C15 70 30 85 50 95C70 85 85 70 85 50V25L50 10Z" stroke="#00d4ff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" 
                    strokeDasharray="300" strokeDashoffset="300" style={{ animation: 'shieldDraw 1s ease-in-out forwards' }} />
            </svg>
            
            <div className="w-full h-[4px] bg-white/5 rounded-[50px] mb-4 overflow-hidden">
              <div className="h-full rounded-[50px]" style={{ 
                background: 'linear-gradient(90deg, #00d4ff, #7c3aed)',
                width: `${loaderProgress}%`,
              }} />
            </div>
            
            <div className="font-mono text-[14px] text-[#00d4ff] h-[20px]">{loaderTexts[loaderStep]}</div>
          </div>
        </div>
      )}

      {/* DYNAMIC BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none z-0" style={{ background: `radial-gradient(ellipse at top, ${bgGlow} 0%, transparent 60%)` }} />
      {isHighRisk && (
        <div className="fixed inset-0 pointer-events-none z-0">
          {Array.from({length: 12}).map((_, i) => (
             <div key={i} className="absolute rounded-full bg-red-500/10 blur-[1px]" 
                  style={{
                    width: Math.random() * 8 + 4 + 'px',
                    height: Math.random() * 8 + 4 + 'px',
                    top: Math.random() * 100 + '%',
                    left: Math.random() * 100 + '%',
                    animation: `slideUp ${Math.random() * 10 + 10}s linear infinite`,
                  }} />
          ))}
        </div>
      )}

      <main className="flex-grow pt-[110px] pb-24 relative z-10 w-full" style={{ opacity: showLoader ? 0 : 1, animation: !showLoader ? 'fadeInContent 0.6s ease-out forwards' : 'none' }}>
        <div className="max-w-[1000px] mx-auto px-4 md:px-8">
          
          {/* BREADCRUMBS & HEADER */}
          <div className="mb-8">
            <div className="text-white/40 text-[13px] mb-6">
               Home <span className="text-[#00d4ff]">→</span> {type === 'email' ? 'Email Scanner' : type === 'url' ? 'URL Scanner' : 'QR Scanner'} <span className="text-[#00d4ff]">→</span> Threat Report
            </div>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-[32px] md:text-[40px] font-bold mb-2">🛡️ Threat Analysis Report</h1>
                <div className="inline-flex py-1 px-3 bg-white/5 rounded-full font-mono text-[13px] text-white/50 border border-white/10">Scan {scanId}</div>
              </div>
              <div className="flex flex-col items-start md:items-end gap-2">
                <div className="text-[14px] text-white/40">Analyzed at {timestamp}</div>
                <div className={`px-3 py-1 rounded-full text-[12px] font-bold tracking-wide uppercase ${type === 'email' ? 'bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/20' : type === 'url' ? 'bg-[#7c3aed]/10 text-[#7c3aed] border border-[#7c3aed]/20' : 'bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/20'}`}>
                  {type === 'email' ? '📧 Email/SMS Analysis' : type === 'url' ? '🌐 URL Intelligence' : '📷 QR Code Scan'}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 1 - RISK VERDICT BANNER */}
          <div className="w-full bg-white/[0.02] backdrop-blur-[20px] rounded-[24px] border border-white/5 p-6 md:p-8 flex flex-col md:flex-row shadow-2xl mb-8 relative overflow-hidden" style={{ animation: !showLoader ? 'fadeInContent 0.8s ease-out forwards' : 'none' }}>
            <div className="absolute top-0 left-0 w-full h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${colorHex}, transparent)`, opacity: 0.6 }} />
            
            {/* Left Gauge */}
            <div className="w-full md:w-[40%] flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/5 pb-8 md:pb-0 pt-2">
              <div className="relative w-[200px] h-[200px] flex items-center justify-center">
                <svg width="200" height="200" className="transform -rotate-90">
                  <circle cx="100" cy="100" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                  <circle cx="100" cy="100" r={radius} fill="none" stroke={colorHex} strokeWidth="12" strokeLinecap="round"
                          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} 
                          style={{ filter: `drop-shadow(0 0 8px ${colorHex})`, transition: 'stroke-dashoffset 0.1s linear' }} />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <div className="text-[48px] font-bold leading-none tracking-tight">{arcProgress}</div>
                  <div className="text-[14px] text-white/40 mt-1">/100</div>
                </div>
              </div>
              <div className="mt-4 text-[18px] font-bold" style={{ color: colorHex }}>{threatLabel}</div>
            </div>

            {/* Center Verdict */}
            <div className="w-full md:w-[35%] flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/5 py-8 md:py-0 md:px-6 text-center">
              <div className="text-[64px] leading-none mb-4 inline-block" style={{ animation: 'verdictPulse 2s ease-in-out infinite', filter: isHighRisk ? 'drop-shadow(0 0 20px rgba(255,59,59,0.5))' : 'none' }}>{verdictEmoji}</div>
              <div className="text-[20px] font-bold text-white mb-3 leading-snug">{threatType}</div>
              <div className="px-3 py-1 rounded-full text-[13px] font-bold" style={{ backgroundColor: `${colorHex}22`, color: colorHex }}>
                {confidence}% Confidence
              </div>
            </div>

            {/* Right Stats */}
            <div className="w-full md:w-[25%] flex flex-col justify-center pt-8 md:pt-0 md:pl-6">
              <div className="flex flex-col gap-4 mb-6">
                <div className="flex justify-between items-center text-[14px]">
                  <span className="text-white/40">Attack Type</span>
                  <span className="font-bold" style={{ color: colorHex }}>{(resultData as any).attackLabel || (isHighRisk ? 'HIGH RISK' : 'SAFE')}</span>
                </div>
                <div className="flex justify-between items-center text-[14px]">
                  <span className="text-white/40">Scan Duration</span>
                  <span className="text-[#00d4ff] font-mono">0.{Math.floor(200 + Math.random() * 500)}s</span>
                </div>
                <div className="flex justify-between items-center text-[14px]">
                  <span className="text-white/40">Threat Database</span>
                  {isHighRisk ? <span className="text-[#ff3b3b] font-bold">3+ matched</span> : <span className="text-[#00ff88] font-bold">0 matches</span>}
                </div>
              </div>

              <div className="bg-red-500/10 border-l-[3px] border-[#ff3b3b] p-3 text-[13px] text-white/80 rounded-r-lg">
                 ⚡ <span className="opacity-90">{recommendedActionText.split('.')[0]}.</span>
              </div>
            </div>
          </div>

          {/* SECTION 2 - EXPLAINABLE AI */}
          <div className="w-full bg-white/[0.02] backdrop-blur-[10px] rounded-[24px] border border-white/5 border-t-[#ff3b3b]/30 p-6 md:p-8 shadow-xl mb-8 relative"
               style={{ animation: !showLoader ? 'slideUp 0.8s ease-out 0.2s forwards' : 'none', opacity: 0 }}>
            <div className="absolute top-0 left-[20%] right-[20%] h-[1px] bg-gradient-to-r from-transparent via-[#ff3b3b]/50 to-transparent" />
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-[22px] font-bold">🧠 Why Is This Dangerous?</h2>
              <div className="px-3 py-1 rounded-full border border-[#00d4ff]/30 text-[#00d4ff] text-[12px] font-medium bg-[#00d4ff]/10">Explainable AI</div>
            </div>

            {/* Part A: Content */}
            <div className="mb-8">
              {type === 'email' && renderEmailPreview()}
              {type === 'url' && renderURLPreview()}
              {type === 'qr' && renderQRPreview()}
            </div>

            {/* Part B: Indicators */}
            {isHighRisk && (
              <div className="mb-8">
                <h3 className="text-[16px] text-white font-medium mb-3">⚠️ Detected Threat Indicators</h3>
                <div className="flex flex-wrap gap-2">
                  {((resultData as any).suspiciousKeywords || ["impersonation", "fake url", "urgency", "no ssl"]).map((kw: string, i: number) => (
                    <div key={i} className="bg-[#ff3b3b]/12 border border-[#ff3b3b]/40 text-[#ff6b6b] text-[13px] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-[0_0_10px_rgba(255,59,59,0.1)]"
                         style={{ animation: !showLoader ? `popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) ${(i * 0.08) + 0.4}s forwards` : 'none', opacity: 0, scale: 0 }}>
                      <span>⚠️</span> {kw}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Part C: Bullets */}
            <div>
              <h3 className="text-[16px] text-white font-medium mb-4">📊 AI Analysis Breakdown</h3>
              <div className="flex flex-col gap-4">
                {((resultData as any).explanations || resultData.indicators || [
                     "Domain registered only 4 days ago — legitimate organizations use established domains.",
                     "URL entropy score 7.8/10 — high entropy in URL structure strongly correlates with phishing domains.",
                     "Found on 3 major threat blacklists — independently flagged as malicious.",
                     "2 suspicious redirects detected — evacuating direct destination tracking."
                ]).map((exp: string, i: number) => (
                  <div key={i} className="flex gap-4 items-start" style={{ animation: !showLoader ? `slideFromLeft 0.5s ease-out ${(i * 0.12) + 0.5}s forwards` : 'none', opacity: 0 }}>
                    <div className="w-8 h-8 rounded-full bg-[#ff3b3b]/15 border border-[#ff3b3b]/30 text-[#ff3b3b] flex items-center justify-center font-bold shrink-0 mt-0.5 text-[15px]">
                      {i + 1}
                    </div>
                    <div className="text-[15px] text-white/85 leading-relaxed pt-1.5 border-b border-white/5 pb-4 w-full border-dashed">{exp}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 3 - TECH BREAKDOWN (URL/QR ONLY) */}
          {(type === 'url' || type === 'qr') && (
            <div className="w-full bg-white/[0.02] backdrop-blur-[10px] rounded-[24px] border border-white/5 p-6 md:p-8 shadow-xl mb-8"
                 style={{ animation: !showLoader ? 'slideUp 0.8s ease-out 0.3s forwards' : 'none', opacity: 0 }}>
              <h2 className="text-[22px] font-bold mb-6">🔬 Technical Scan Results</h2>
              
              <div className="flex flex-col lg:flex-row gap-10">
                <div className="w-full lg:w-1/2">
                  <div className="flex flex-col gap-1.5">
                    {[
                      { l: "Domain Age", v: (resultData as any).domainAge || "4 days", s: "🔴 CRITICAL" },
                      { l: "SSL Certificate", v: (resultData as any).ssl || "Not verified", s: "🔴 CRITICAL" },
                      { l: "Blacklist Status", v: ((resultData as any).blacklists?.length || 3) + " lists", s: "🔴 DETECTED" },
                      { l: "URL Entropy", v: (resultData as any).entropy || "7.8/10", s: "🔴 HIGH" },
                      { l: "Redirect Count", v: (resultData as any).redirects || 2, s: "⚠️ SUSPICIOUS" }
                    ].map((row, i) => (
                      <div key={i} className="flex justify-between items-center p-3 rounded-xl hover:bg-white/5 transition-colors border-b border-white/5 group"
                           style={{ animation: !showLoader ? `slideFromRight 0.5s ease-out ${(i * 0.05) + 0.4}s forwards` : 'none', opacity: 0 }}>
                        <span className="text-[14px] text-white/50">{row.l}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-[14px] font-mono text-white/80">{row.v}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${row.s.includes('CRITICAL') || row.s.includes('HIGH') || row.s.includes('DETECTED') ? 'bg-[#ff3b3b]/10 text-[#ff3b3b] border border-[#ff3b3b]/20' : 'bg-[#ffb800]/10 text-[#ffb800] border border-[#ffb800]/20'}`}>
                            {row.s.replace(/[^a-zA-Z ]/g, '')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full lg:w-1/2 flex flex-col gap-6">
                  {/* Fake Radar Representation */}
                  <div className="w-full aspect-video bg-black/30 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-center flex-col p-4">
                     <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,59,59,0.1) 1px, transparent 1px)', backgroundSize: '16px 16px', opacity: 0.5 }} />
                     
                     <div className="relative z-10 w-full flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between text-[11px] uppercase text-white/40"><span className="text-white/60">Phishing Probability</span><span>91%</span></div>
                          <div className="w-full h-[4px] bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-[#ff3b3b] origin-left" style={{ animation: !showLoader ? 'fillBar 1s easeOutCubic 0.5s forwards' : 'none', transform: 'scaleX(0)' }} />
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between text-[11px] uppercase text-white/40"><span className="text-white/60">Domain Suspicion</span><span>88%</span></div>
                          <div className="w-full h-[4px] bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-[#ff3b3b] origin-left" style={{ animation: !showLoader ? 'fillBar 1s easeOutCubic 0.6s forwards' : 'none', transform: 'scaleX(0)', width: '88%' }} />
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between text-[11px] uppercase text-white/40"><span className="text-white/60">URL Risk Score</span><span>85%</span></div>
                          <div className="w-full h-[4px] bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-[#ff3b3b] origin-left" style={{ animation: !showLoader ? 'fillBar 1s easeOutCubic 0.7s forwards' : 'none', transform: 'scaleX(0)', width: '85%' }} />
                          </div>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4 - ACTION CARD */}
          <div className="w-full rounded-[24px] overflow-hidden mb-12 shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-white/5"
               style={{ animation: !showLoader ? 'slideUp 0.8s ease-out 0.4s forwards' : 'none', opacity: 0 }}>
            <div className="w-full flex flex-col md:flex-row bg-[#050914] relative">
              <div className="absolute inset-0 bg-[#ff3b3b]/5 mix-blend-screen pointer-events-none" />
              <div className="absolute left-0 top-0 bottom-0 w-[4px] bg-[#ff3b3b]" />
              
              <div className="p-6 md:p-8 w-full md:w-[50%] flex gap-4 border-b md:border-b-0 md:border-r border-white/5 relative z-10">
                <div className="text-[40px] leading-none shrink-0 opacity-90">🚫</div>
                <div>
                  <h3 className="text-[20px] font-bold mb-3">{primaryMainAction}</h3>
                  <ul className="text-[14px] text-white/50 space-y-2 list-disc pl-4">
                    {type === 'email' ? (
                      <><li>Block this sender immediately</li><li>Report to cybercrime.gov.in</li><li>Alert others who may have received this</li></>
                    ) : type === 'url' ? (
                      <><li>Close any tabs with this domain</li><li>Scan your device if already visited</li><li>Report URL to your bank if payment-related</li></>
                    ) : (
                      <><li>Delete the QR code image</li><li>Warn family members about this scam</li><li>Report to cybercrime.gov.in or 1930 helpline</li></>
                    )}
                  </ul>
                </div>
              </div>
              
              <div className="p-6 md:p-8 w-full md:w-[25%] flex flex-col gap-3 justify-center border-b md:border-b-0 md:border-r border-white/5 relative z-10">
                <div className="text-[14px] text-white/40 uppercase tracking-widest font-semibold mb-1">📞 Report Cybercrime</div>
                <div className="text-[13px] border border-[#ff3b3b]/30 bg-[#ff3b3b]/10 rounded-xl p-3 hover:bg-[#ff3b3b]/20 hover:border-[#ff3b3b]/50 transition-colors cursor-pointer group">
                   <div className="font-bold text-[#ff6b6b] mb-0.5 group-hover:text-white transition-colors">🇮🇳 Helpline: 1930</div>
                   <div className="text-[#ffb800]/70 text-[11px]">Financial Fraud</div>
                </div>
                <div className="text-[13px] border border-[#ff3b3b]/30 bg-[#ff3b3b]/10 rounded-xl p-3 hover:bg-[#ff3b3b]/20 hover:border-[#ff3b3b]/50 transition-colors cursor-pointer group">
                   <div className="font-bold text-[#ff6b6b] mb-0.5 group-hover:text-white transition-colors">🌐 cybercrime.gov.in</div>
                   <div className="text-[#ffb800]/70 text-[11px]">File complaint</div>
                </div>
              </div>
              
              <div className="p-6 md:p-8 w-full md:w-[25%] flex flex-col justify-center gap-3 relative z-10">
                <div className="text-[14px] text-white/40 mb-1">Share This Report</div>
                <button onClick={handleCopy} className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[13px] font-medium transition-colors flex items-center justify-center gap-2">
                  {copySuccess ? <span className="text-[#00ff88]">✓ Copied!</span> : <><Copy size={14} /> Copy Report</>}
                </button>
                <button onClick={handleShare} className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[13px] font-medium transition-colors flex items-center justify-center gap-2">
                  {shareSuccess ? <span className="text-[#00ff88]">✓ Link Copied!</span> : <><Share2 size={14} /> Share Link</>}
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 5 - EDUCATION CALLOUT */}
          <div className="w-full bg-white/[0.02] backdrop-blur-[10px] border border-white/5 border-t-[#00d4ff]/40 rounded-[24px] p-6 md:p-8 shadow-xl relative"
               style={{ animation: !showLoader ? 'slideUp 0.8s ease-out 0.5s forwards' : 'none', opacity: 0 }}>
            <div className="absolute top-0 left-[30%] right-[30%] h-[1px] bg-gradient-to-r from-transparent via-[#00d4ff]/60 to-transparent" />
            
            <h2 className="text-[22px] font-bold mb-1">🎓 How To Stay Protected</h2>
            <p className="text-[15px] text-white/40 mb-8 font-sans">Learning from this threat makes you safer</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { t: "🔍 Always Verify Sender", b: "Before clicking any link, verify the sender's email domain matches the official company website. banks@sbi.co.in ✓ vs sbi-alert@gmail.com ✗" },
                { t: "🌐 Check URLs Before Clicking", b: "Hover over links to see the real destination. Phishing URLs often use hyphens, extra words, or wrong TLDs (.xyz, .info instead of .com, .in)" },
                { t: "📱 Never Share OTP", b: "No legitimate bank, payment app or government service will ever ask for your OTP via message, call or link. If asked — it is 100% a scam." }
              ].map((card, i) => (
                <div key={i} className="bg-black/20 border border-white/5 p-5 rounded-[16px] hover:-translate-y-1 hover:border-[#00d4ff]/30 transition-all duration-300 group" style={{ animation: !showLoader ? `popIn 0.5s ease-out ${(i * 0.15) + 0.6}s forwards` : 'none', opacity: 0, scale: 0.9 }}>
                  <div className="font-bold text-[15px] mb-3 group-hover:text-[#00d4ff] transition-colors">{card.t}</div>
                  <div className="text-[13px] text-white/50 leading-relaxed font-sans">{card.b}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>

      {/* BOTTOM ACTION BAR */}
      <div className="w-full bg-[#0d1224] py-4 border-t border-white/10 relative z-20 mt-auto shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <div className="max-w-[1000px] mx-auto px-4 md:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <Link to={`/${type === 'email' ? 'scanner' : type === 'url' ? 'url-scanner' : 'qr-scanner'}`} className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-white/10 hover:border-[#00d4ff]/50 hover:text-[#00d4ff] transition-colors text-[14px] font-medium flex items-center justify-center gap-2">
            <CornerDownLeft size={16} /> Scan Again
          </Link>
          
          <Link to="/analytics" className="inline-flex w-full sm:w-auto px-8 py-2.5 bg-gradient-to-r from-[#00d4ff] to-[#7c3aed] text-white rounded-full font-bold text-[14px] hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all transform hover:scale-[1.02]">
            📊 View Analytics
          </Link>
          
          <Link to="/" className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-white/5 hover:bg-white/5 transition-colors text-[14px] text-white/60 hover:text-white flex items-center justify-center">
            🏠 Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

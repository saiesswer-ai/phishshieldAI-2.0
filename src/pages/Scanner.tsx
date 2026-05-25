import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, MessageSquare, AlertTriangle, ShieldCheck, Zap, ChevronRight, CheckCircle2, Clock } from 'lucide-react';

const INJECTED_CSS = `
  @keyframes floatIcon {
    0%,100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-30px) rotate(5deg); }
  }
  @keyframes pageScan {
    0% { top: -2px; }
    100% { top: 100vh; }
  }
  @keyframes fadeLeft { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes popIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
  @keyframes cardEntrance { from { opacity: 0; transform: scale(0.97) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  @keyframes buttonBreathe {
    0%,100% { box-shadow: 0 0 30px rgba(0,212,255,0.35); }
    50% { box-shadow: 0 0 50px rgba(0,212,255,0.6); }
  }
  @keyframes cardSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  
  .text-gradient {
    background: linear-gradient(135deg, #00d4ff 0%, #7c3aed 50%, #00d4ff 100%);
    background-size: 200% 200%;
    -webkit-background-clip: text;
    color: transparent;
  }
`;

const DANGER_KEYWORDS = ["urgent", "immediately", "suspended", "verify", "click here", "expire", "freeze", "unauthorized", "blocked", "otp", "account", "permanently", "security alert"];
const WARNING_KEYWORDS = ["claim", "reward", "prize", "won", "congratulations", "limited time", "exclusive", "free", "offer"];

const EMAIL_PLACEHOLDER = "Subject: URGENT — Your SBI account needs immediate verification\n\nDear Customer,\n\nWe have detected suspicious activity on your account.\nYour account will be SUSPENDED within 24 hours unless\nyou verify your details immediately at: sbi-secure-verify.xyz\n\nClick here to verify now →";
const SMS_PLACEHOLDER = "HDFC BANK ALERT: Your account has been temporarily\nlocked. Verify OTP immediately: hdfc-otp-verify.net\nIgnore this to lose access permanently. -HDFC Bank";

const BANK_SCAM = "URGENT: Your ICICI Bank account shows unauthorized\ntransaction of ₹45,000. Verify immediately at\nicici-secure-txn.xyz/verify or call 1800-FAKE-NUM.\nAccount will freeze in 2 hours. -ICICI Bank Security";
const REWARD_FRAUD = "Congratulations! You've won ₹2,00,000 in the\nPhonePe Lucky Draw! Claim your prize before it expires:\nphonepe-rewards-claim.net/prize-2024\nValid only for 30 minutes. Don't miss out!";
const OTP_SCAM = "Your Aadhaar OTP is 847291. Someone is trying to\nlink your Aadhaar to a new SIM. If not you, click\nimmediately: uidai-block-sim.xyz/emergency-stop";

export default function Scanner() {
  const navigate = useNavigate();
  
  const [inputType, setInputType] = useState<'email' | 'sms'>('email');
  const [messageContent, setMessageContent] = useState('');
  const [placeholderText, setPlaceholderText] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(0);
  
  const [textareaFocused, setTextareaFocused] = useState(false);
  
  const envelopes = useMemo(() => {
    return Array.from({ length: 12 }).map(() => ({
      left: `${Math.random() * 90}%`,
      top: `${Math.random() * 90}%`,
      size: `${20 + Math.random() * 30}px`,
      opacity: 0.03 + Math.random() * 0.03,
      animationDuration: `${15 + Math.random() * 15}s`,
      animationDelay: `${Math.random() * 10}s`,
    }));
  }, []);

  useEffect(() => {
    if (messageContent.length > 0) return;
    
    setPlaceholderText('');
    const fullText = inputType === 'email' ? EMAIL_PLACEHOLDER : SMS_PLACEHOLDER;
    let i = 0;
    
    const interval = setInterval(() => {
      if (i < fullText.length) {
        setPlaceholderText(fullText.substring(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 30);
    
    return () => clearInterval(interval);
  }, [inputType, messageContent]);

  const handleQuickFill = (text: string) => {
    setMessageContent(text);
  };

  const detectedDanger = useMemo(() => DANGER_KEYWORDS.filter(kw => messageContent.toLowerCase().includes(kw)), [messageContent]);
  const detectedWarning = useMemo(() => WARNING_KEYWORDS.filter(kw => messageContent.toLowerCase().includes(kw)), [messageContent]);
  
  const allDetected = [...detectedDanger, ...detectedWarning];
  let riskLevel: 'none' | 'suspicious' | 'high' = 'none';
  if (allDetected.length > 0) riskLevel = 'suspicious';
  if (allDetected.length > 2) riskLevel = 'high';

  const riskLabel = riskLevel === 'high' ? 'High risk indicators found' : riskLevel === 'suspicious' ? 'Suspicious content' : 'No threats detected';
  const riskColor = riskLevel === 'high' ? '#ff3b3b' : riskLevel === 'suspicious' ? '#ffb800' : 'rgba(255,255,255,0.2)';
  const riskWidth = `${Math.min((allDetected.length / 13) * 100, 100)}%`;

  const charCount = messageContent.length;
  let counterColor = '#888';
  if (charCount > 0) counterColor = '#00d4ff';
  if (charCount > 4000) counterColor = '#ffb800';
  if (charCount > 4800) counterColor = '#ff3b3b';

  const isButtonActive = messageContent.trim().length > 0;

  const handleAnalyze = () => {
    if (!isButtonActive || isAnalyzing) return;
    
    setIsAnalyzing(true);
    setLoadingProgress(0);
    
    setTimeout(() => setLoadingProgress(100), 50); // triggers CSS transition
    
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setLoadingStep(step);
      if (step >= 4) {
        clearInterval(interval);
      }
    }, 750);
    
    setTimeout(() => {
      navigate(`/result?type=${inputType}`);
    }, 3000);
  };

  const getLoadingText = () => {
    switch (loadingStep) {
      case 0: return "🔄 Initializing NLP Engine...";
      case 1: return "🔄 Extracting linguistic patterns...";
      case 2: return "🔄 Scanning phishing indicators...";
      case 3: return "🔄 Computing threat probability...";
      default: return "✓ Analysis complete — loading report...";
    }
  };

  return (
    <div className="flex-grow w-full relative overflow-x-hidden min-h-screen pt-[110px] pb-24 font-sans bg-[#0a0f1e] z-0">
      <style dangerouslySetInnerHTML={{ __html: INJECTED_CSS }} />
      
      {/* Background Layers */}
      <div className="fixed inset-0 pointer-events-none z-[-1]">
        {envelopes.map((env, i) => (
          <svg key={i} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
               className="absolute"
               style={{ 
                 left: env.left, top: env.top, width: env.size, height: env.size, opacity: env.opacity,
                 animation: `floatIcon ${env.animationDuration} ease-in-out infinite alternate`,
                 animationDelay: env.animationDelay
               }}>
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        ))}
        <div className="absolute left-0 w-full h-[1px] bg-accent/5" style={{ animation: 'pageScan 8s linear infinite' }} />
      </div>

      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col items-center md:items-start text-center md:text-left mb-12">
        
        <div className="text-white/40 text-[13px] font-sans flex items-center gap-2 mb-6" style={{ animation: 'fadeIn 0.5s ease 0ms forwards', opacity: 0 }}>
          <span>Home</span> <span className="text-accent">→</span> <span>Scanner</span> <span className="text-accent">→</span> <span className="text-white">Email & SMS</span>
        </div>
        
        <div className="inline-block px-3 py-1 rounded-full border border-accent/40 text-accent text-[12px] uppercase tracking-widest font-semibold mb-6"
             style={{ animation: 'fadeLeft 0.5s cubic-bezier(0.16,1,0.3,1) 0ms forwards', opacity: 0 }}>
          📧 EMAIL & SMS ANALYZER
        </div>
        
        <h1 className="text-4xl md:text-[56px] font-bold leading-tight tracking-tight mb-6"
            style={{ animation: 'slideUp 0.6s cubic-bezier(0.16,1,0.3,1) 100ms forwards', opacity: 0 }}>
          <div className="text-white">Analyze Suspicious</div>
          <div className="text-gradient">Messages Instantly</div>
        </h1>
        
        <p className="text-[18px] text-white/60 max-w-[620px] font-sans leading-relaxed mb-8"
           style={{ animation: 'fadeIn 0.6s ease 200ms forwards', opacity: 0 }}>
          Paste any email or SMS content below. Our NLP engine detects urgency manipulation, social engineering patterns, fake sender behavior and phishing intent — with full explanations.
        </p>
        
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
          {["🧠 NLP Analysis", "⚡ Instant Results", "🔍 Pattern Detection"].map((pill, i) => (
            <div key={pill} className="px-3 py-1.5 rounded-full bg-accent/[0.08] border border-accent text-[12px] font-sans text-white/80"
                 style={{ animation: 'popIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards', opacity: 0, animationDelay: `${300 + i * 100}ms` }}>
              {pill}
            </div>
          ))}
        </div>
        
      </div>

      {/* Main Scanner Card */}
      <div className="max-w-[860px] mx-auto px-4 md:px-8 relative z-10 w-full mb-24">
        <div className="w-full relative glass-card rounded-[24px] p-6 md:p-12 border border-white/10 bg-white/[0.03] backdrop-blur-[20px] shadow-2xl"
             style={{ animation: 'cardEntrance 0.8s cubic-bezier(0.16,1,0.3,1) 300ms forwards', opacity: 0, transform: 'scale(0.97) translateY(20px)' }}>
          
          <div className="absolute top-0 left-[10%] w-[80%] h-[1px] transition-opacity duration-300 pointer-events-none"
               style={{ background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.6), transparent)', opacity: textareaFocused ? 1 : 0.4 }} />

          {/* Toggle Buttons */}
          <div className="flex gap-4 mb-8">
            <button 
              onClick={() => { setInputType('email'); setMessageContent(''); }}
              className={`flex-1 py-3 px-6 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all duration-200 ${inputType === 'email' ? 'bg-accent/10 border-accent/50 text-accent shadow-[0_0_20px_rgba(0,212,255,0.15)] border' : 'bg-white/[0.03] border border-white/5 text-white/50 hover:bg-white/[0.05]'}`}
            >
              📧 Email
            </button>
            <button 
              onClick={() => { setInputType('sms'); setMessageContent(''); }}
              className={`flex-1 py-3 px-6 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all duration-200 ${inputType === 'sms' ? 'bg-accent/10 border-accent/50 text-accent shadow-[0_0_20px_rgba(0,212,255,0.15)] border' : 'bg-white/[0.03] border border-white/5 text-white/50 hover:bg-white/[0.05]'}`}
            >
              💬 SMS
            </button>
          </div>

          {/* Textarea */}
          <div className="relative mb-4">
            <textarea
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              onFocus={() => setTextareaFocused(true)}
              onBlur={() => setTextareaFocused(false)}
              disabled={isAnalyzing}
              placeholder={placeholderText}
              className="w-full min-h-[280px] bg-black/30 border border-white/10 rounded-2xl p-6 text-[15px] leading-[1.7] text-white placeholder-white/30 focus:outline-none focus:border-accent/40 focus:ring-4 focus:ring-accent/[0.08] resize-y transition-all duration-200 font-sans"
            />
          </div>

          {/* Textarea Footer Row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="text-[13px] font-mono tracking-wide transition-colors duration-300" style={{ color: counterColor }}>
              {charCount} / 5000 characters
            </div>
            
            <div className="flex flex-wrap gap-2">
              <button disabled={isAnalyzing} onClick={() => handleQuickFill(BANK_SCAM)} className="px-3 py-1.5 rounded-full border border-accent/30 bg-transparent text-white/80 hover:text-white hover:bg-accent/10 text-[12px] font-medium transition-colors">Try: Bank Scam</button>
              <button disabled={isAnalyzing} onClick={() => handleQuickFill(REWARD_FRAUD)} className="px-3 py-1.5 rounded-full border border-accent/30 bg-transparent text-white/80 hover:text-white hover:bg-accent/10 text-[12px] font-medium transition-colors">Try: Reward Fraud</button>
              <button disabled={isAnalyzing} onClick={() => handleQuickFill(OTP_SCAM)} className="px-3 py-1.5 rounded-full border border-accent/30 bg-transparent text-white/80 hover:text-white hover:bg-accent/10 text-[12px] font-medium transition-colors">Try: OTP Scam</button>
            </div>
          </div>

          {/* Threat Preview Panel */}
          <div className="overflow-hidden transition-all duration-400 ease-out mb-8" style={{ maxHeight: messageContent.length > 20 ? '200px' : '0px', opacity: messageContent.length > 20 ? 1 : 0 }}>
            <div className="p-5 rounded-xl border border-accent/20 bg-accent/[0.02]">
              <div className="text-accent text-[13px] font-bold mb-3 flex items-center gap-1.5 uppercase tracking-wider">
                <Zap size={14} className="animate-pulse" /> Live Pattern Detection
              </div>
              
              <div className="flex flex-wrap gap-2 mb-4 min-h-[30px]">
                {allDetected.length === 0 && <span className="text-white/30 text-[13px] italic">Awaiting indicators...</span>}
                {detectedDanger.map((kw, i) => (
                  <span key={`dang-${i}`} className="px-2.5 py-1 rounded-md bg-danger/20 border border-danger/30 text-danger text-[12px] font-semibold animate-in zoom-in duration-300">{kw}</span>
                ))}
                {detectedWarning.map((kw, i) => (
                  <span key={`warn-${i}`} className="px-2.5 py-1 rounded-md bg-warning/20 border border-warning/30 text-warning text-[12px] font-semibold animate-in zoom-in duration-300">{kw}</span>
                ))}
              </div>
              
              <div className="w-full">
                <div className="flex justify-between items-end mb-1.5">
                  <span className="text-[12px] font-semibold" style={{ color: riskColor }}>{riskLabel}</span>
                </div>
                <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full transition-all duration-500 ease-out" style={{ width: riskWidth, backgroundColor: riskColor }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Analyze Button */}
          <button 
            onClick={handleAnalyze}
            disabled={!isButtonActive || isAnalyzing}
            className={`w-full h-[60px] rounded-[16px] flex items-center justify-center font-bold text-[16px] transition-all duration-300 relative overflow-hidden ${
              isAnalyzing 
                ? 'bg-accent/[0.15] border border-accent/40 text-accent cursor-wait' 
                : isButtonActive 
                  ? 'bg-gradient-to-br from-accent to-[#0099bb] text-[#0a0f1e] shadow-[0_0_30px_rgba(0,212,255,0.35)] hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(0,212,255,0.5)]' 
                  : 'bg-white/5 border border-white/10 text-white/30 cursor-not-allowed'
            }`}
            style={isButtonActive && !isAnalyzing ? { animation: 'buttonBreathe 2.5s ease-in-out infinite' } : {}}
          >
            {isAnalyzing ? (
              <div className="w-full h-full relative flex items-center justify-center">
                <div className="absolute top-0 left-0 h-full bg-accent/20 transition-all ease-linear" style={{ width: `${loadingProgress}%`, transitionDuration: '3000ms' }}></div>
                <span className="relative z-10 flex items-center gap-2">{getLoadingText()}</span>
              </div>
            ) : isButtonActive ? (
              <div className="flex items-center gap-2 text-[18px]">
                <span className="text-[20px]">🔍</span> Run Threat Analysis →
              </div>
            ) : (
              "Enter message content to begin analysis"
            )}
          </button>
        </div>
      </div>

      {/* Sample Threats Section */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 mb-24 relative z-10">
        <h2 className="text-[28px] font-bold text-white mb-2 text-center md:text-left">Recent Threat Detections</h2>
        <p className="text-white/50 mb-10 text-center md:text-left text-[16px]">Live feed of analyzed messages</p>
        
        <div className="flex overflow-x-auto pb-8 md:grid md:grid-cols-3 gap-6 snap-x">
          {/* Card 1 */}
          <div className="min-w-[300px] flex-1 glass-card p-6 rounded-2xl border border-white/10 hover:border-accent/40 hover:-translate-y-1.5 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,212,255,0.1)] snap-center"
               style={{ animation: 'cardSlideUp 0.6s ease 0ms forwards', opacity: 0, transform: 'translateY(20px)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-white/60 font-semibold text-[14px]">
                <Mail size={16} className="text-white" /> Email
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-danger/20 text-danger border border-danger/30 uppercase tracking-wide">High Risk</span>
                <span className="text-white/30 text-[12px] flex items-center gap-1"><Clock size={12}/> 2m</span>
              </div>
            </div>
            <p className="text-[15px] italic text-white/50 line-clamp-2 leading-relaxed mb-6 font-serif">
              "URGENT: Your SBI account will be suspended if you do not verify..."
            </p>
            <div className="w-full rounded-full h-[4px] bg-white/10 relative overflow-hidden mb-2">
              <div className="absolute top-0 left-0 h-full bg-danger rounded-full w-[87%] shadow-[0_0_10px_#ff3b3b]"></div>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-[11px] text-white/40 uppercase tracking-widest">Confidence Score</span>
              <span className="text-[20px] font-bold text-danger leading-none">87<span className="text-[14px] text-white/40">/100</span></span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="min-w-[300px] flex-1 glass-card p-6 rounded-2xl border border-white/10 hover:border-accent/40 hover:-translate-y-1.5 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,212,255,0.1)] snap-center"
               style={{ animation: 'cardSlideUp 0.6s ease 150ms forwards', opacity: 0, transform: 'translateY(20px)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-white/60 font-semibold text-[14px]">
                <MessageSquare size={16} className="text-white" /> SMS
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-danger/20 text-danger border border-danger/30 uppercase tracking-wide">High Risk</span>
                <span className="text-white/30 text-[12px] flex items-center gap-1"><Clock size={12}/> 8m</span>
              </div>
            </div>
            <p className="text-[15px] italic text-white/50 line-clamp-2 leading-relaxed mb-6 font-serif">
              "Congratulations! You've won ₹2,00,000 in the PhonePe contest..."
            </p>
            <div className="w-full rounded-full h-[4px] bg-white/10 relative overflow-hidden mb-2">
              <div className="absolute top-0 left-0 h-full bg-danger rounded-full w-[76%] shadow-[0_0_10px_#ff3b3b]"></div>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-[11px] text-white/40 uppercase tracking-widest">Confidence Score</span>
              <span className="text-[20px] font-bold text-danger leading-none">76<span className="text-[14px] text-white/40">/100</span></span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="min-w-[300px] flex-1 glass-card p-6 rounded-2xl border border-white/10 hover:border-accent/40 hover:-translate-y-1.5 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,212,255,0.1)] snap-center"
               style={{ animation: 'cardSlideUp 0.6s ease 300ms forwards', opacity: 0, transform: 'translateY(20px)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-white/60 font-semibold text-[14px]">
                <Mail size={16} className="text-white" /> Email
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-danger/20 text-danger border border-danger/30 uppercase tracking-wide">High Risk</span>
                <span className="text-white/30 text-[12px] flex items-center gap-1"><Clock size={12}/> 15m</span>
              </div>
            </div>
            <p className="text-[15px] italic text-white/50 line-clamp-2 leading-relaxed mb-6 font-serif">
              "Your Aadhaar OTP is 847291. Someone is trying to access your details..."
            </p>
            <div className="w-full rounded-full h-[4px] bg-white/10 relative overflow-hidden mb-2">
              <div className="absolute top-0 left-0 h-full bg-danger rounded-full w-[82%] shadow-[0_0_10px_#ff3b3b]"></div>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-[11px] text-white/40 uppercase tracking-widest">Confidence Score</span>
              <span className="text-[20px] font-bold text-danger leading-none">82<span className="text-[14px] text-white/40">/100</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Hint Bar */}
      <div className="w-full bg-[#0d1224] py-5 border-y border-white/5 shadow-[inset_4px_0_0_rgba(0,212,255,0.3),inset_-4px_0_0_rgba(0,212,255,0.3)] relative z-10 mt-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-[15px]">
          <span className="text-white/40">Also analyze:</span>
          <Link to="/url-scanner" className="text-accent font-semibold hover:underline flex items-center gap-1">
            🌐 Suspicious URLs <ChevronRight size={14} />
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

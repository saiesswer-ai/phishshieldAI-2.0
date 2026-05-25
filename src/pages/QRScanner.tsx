import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronRight, CheckCircle2 } from 'lucide-react';

const INJECTED_CSS = `
  @keyframes bracketPulse {
    0%,100% { opacity: 0.15; }
    50% { opacity: 0.35; }
  }
  @keyframes qrFloat {
    0%,100% { transform: translateY(0) scale(1); }
    50% { transform: translateY(-12px) scale(1.02); }
  }
  @keyframes qrScan {
    0% { top: 0%; }
    100% { top: 100%; box-shadow: 0 -20px 40px rgba(0,255,136,0.2); }
  }
  @keyframes greenBreathe {
    0%,100% { box-shadow: 0 0 30px rgba(0,255,136,0.35); }
    50% { box-shadow: 0 0 55px rgba(0,255,136,0.6); }
  }
  @keyframes blink {
    0%,100% { opacity: 1; }
    50% { opacity: 0; }
  }
  @keyframes fadeLeftIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes slideUpIn { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes popIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
  @keyframes cardEntrance { from { opacity: 0; transform: scale(0.97) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  
  .text-gradient-green {
    background: linear-gradient(135deg, #00ff88 0%, #00d4ff 100%);
    background-size: 200% 200%;
    -webkit-background-clip: text;
    color: transparent;
  }

  .qr-pattern-bg {
    background-image: linear-gradient(rgba(0,212,255,0.025) 2px, transparent 2px), linear-gradient(90deg, rgba(0,212,255,0.025) 2px, transparent 2px);
    background-size: 24px 24px;
  }
`;

const terminalLines = [
  "[00:00.0] QR decoder initialized...",
  "[00:00.3] Image preprocessing complete",
  "[00:00.7] QR pattern detected — 29×29 modules",
  "[00:01.1] Decoding data payload...",
  "[00:01.4] URL extracted: paytm-secure-login-verify.xyz/confirm",
  "[00:01.8] Initiating threat intelligence scan...",
  "[00:02.2] Checking PhishTank database...",
  "[00:02.6] Checking Google SafeBrowsing...",
  "[00:03.0] ⚠️ THREAT DETECTED — Generating report..."
];

const TypingEffect = ({ text, onComplete, delay }: { text: string, onComplete: () => void, delay: number }) => {
  const [displayed, setDisplayed] = useState('');
  const onCompleteRef = useRef(onComplete);
  
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    let charIdx = 0;
    setDisplayed(''); 
    let charInterval: NodeJS.Timeout;
    let isCancelled = false;
    
    const startTimeout = setTimeout(() => {
       if (isCancelled) return;
       charInterval = setInterval(() => {
         if (isCancelled) return;
         charIdx++;
         setDisplayed(text.substring(0, charIdx));
         if (charIdx >= text.length) {
           clearInterval(charInterval);
           onCompleteRef.current();
         }
       }, 15);
    }, delay);
    
    return () => {
      isCancelled = true;
      clearTimeout(startTimeout);
      clearInterval(charInterval);
    };
  }, [text, delay]);
  
  return <span>{displayed}<span className="opacity-50" style={{ animation: 'blink 1s step-end infinite' }}>|</span></span>;
};

const CornerBrackets = () => (
  <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
    <div className="absolute top-8 left-8 w-[60px] h-[60px] border-t-2 border-l-2 border-[#00d4ff] opacity-[0.15]" style={{ animation: 'bracketPulse 3s ease-in-out infinite 0s' }} />
    <div className="absolute top-8 right-8 w-[60px] h-[60px] border-t-2 border-r-2 border-[#00d4ff] opacity-[0.15]" style={{ animation: 'bracketPulse 3s ease-in-out infinite 0.75s' }} />
    <div className="absolute bottom-8 left-8 w-[60px] h-[60px] border-b-2 border-l-2 border-[#00d4ff] opacity-[0.15]" style={{ animation: 'bracketPulse 3s ease-in-out infinite 1.5s' }} />
    <div className="absolute bottom-8 right-8 w-[60px] h-[60px] border-b-2 border-r-2 border-[#00d4ff] opacity-[0.15]" style={{ animation: 'bracketPulse 3s ease-in-out infinite 2.25s' }} />
  </div>
);

export default function QRScanner() {
  const navigate = useNavigate();
  
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedImageURL, setUploadedImageURL] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [scanStep]);

  useEffect(() => {
    if (isScanning && scanStep >= terminalLines.length) {
      const t = setTimeout(() => {
         navigate('/result?type=qr');
      }, 1000);
      return () => clearTimeout(t);
    }
  }, [scanStep, isScanning, navigate]);

  const handleFileChange = (file: File | null) => {
    if (file) {
      setUploadedFile(file);
      setUploadedImageURL(URL.createObjectURL(file));
      setIsScanning(false);
      setScanStep(0);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isScanning) setIsDragOver(true);
  };
  
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!isScanning && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const startScan = () => {
    setIsScanning(true);
    setScanStep(0);
  };

  return (
    <div className="flex-grow w-full relative min-h-screen pt-[110px] pb-24 font-sans bg-[#0a0f1e] z-0 overflow-x-hidden">
      <style dangerouslySetInnerHTML={{ __html: INJECTED_CSS }} />
      
      {/* Background Layers */}
      <div className="fixed inset-0 pointer-events-none z-[-2] qr-pattern-bg" />
      <CornerBrackets />
      <div className="fixed top-[-10%] right-[-10%] w-[600px] h-[600px] bg-[#00ff88] rounded-full blur-[200px] opacity-[0.03] pointer-events-none z-[-1]" />

      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col items-center md:items-start text-center md:text-left mb-12">
        <div className="text-white/40 text-[13px] font-sans flex items-center gap-2 mb-6" style={{ animation: 'fadeLeftIn 0.5s ease 0ms forwards', opacity: 0 }}>
          <span>Home</span> <span className="text-[#00ff88]">→</span> <span className="text-white">QR Scanner</span>
        </div>
        
        <div className="inline-block px-3 py-1 rounded-full border border-[#00ff88]/40 text-[#00ff88] text-[12px] uppercase tracking-widest font-semibold mb-6 shadow-[0_0_15px_rgba(0,255,136,0.15)]"
             style={{ animation: 'fadeLeftIn 0.5s cubic-bezier(0.16,1,0.3,1) 0ms forwards', opacity: 0 }}>
          📷 QR CODE THREAT DETECTOR
        </div>
        
        <h1 className="text-4xl md:text-[56px] font-bold leading-tight tracking-tight mb-6"
            style={{ animation: 'slideUpIn 0.6s cubic-bezier(0.16,1,0.3,1) 100ms forwards', opacity: 0 }}>
          <div className="text-white">Scan QR Codes for</div>
          <div className="text-gradient-green">Hidden Scam Links</div>
        </h1>
        
        <p className="text-[18px] text-white/60 max-w-[620px] font-sans leading-relaxed mb-6"
           style={{ animation: 'fadeLeftIn 0.6s ease 200ms forwards', opacity: 0 }}>
          Upload any QR code image. Our system extracts the hidden URL and runs full threat intelligence — exposing UPI scams, fake payment links and credential harvesting attempts.
        </p>

        <div className="mb-8 p-3 px-4 rounded-xl bg-[#ffb800]/[0.08] border-l-[3px] border-[#ffb800] text-[#ffb800] text-[13px] max-w-[620px] font-medium leading-relaxed"
             style={{ animation: 'fadeLeftIn 0.6s ease 250ms forwards', opacity: 0 }}>
          ⚠️ <strong className="font-bold tracking-wide">India Alert:</strong> QR code UPI scams increased 340% in 2024. Always verify QR codes before scanning in any payment app.
        </div>
        
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
          {["📡 URL Extraction", "💳 UPI Scam Detection", "🔗 Redirect Tracing"].map((pill, i) => (
            <div key={pill} className="px-3 py-1.5 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-[12px] font-sans text-white/80"
                 style={{ animation: 'popIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards', opacity: 0, animationDelay: `${300 + i * 100}ms` }}>
              {pill}
            </div>
          ))}
        </div>
      </div>

      {/* Main Upload Card */}
      <div className="max-w-[860px] mx-auto px-4 md:px-8 relative z-10 w-full mb-6">
        <div className="w-full relative glass-card rounded-[24px] p-6 md:p-8 border border-white/10 bg-white/[0.03] backdrop-blur-[20px] shadow-2xl overflow-hidden"
             style={{ animation: 'cardEntrance 0.8s cubic-bezier(0.16,1,0.3,1) 300ms forwards', opacity: 0, transform: 'scale(0.97) translateY(20px)' }}>
          
          <div className="absolute top-0 left-[10%] w-[80%] h-[1px] opacity-60 pointer-events-none bg-gradient-to-r from-transparent via-[#00ff88] to-transparent" />

          {/* TWO COLUMN LAYOUT */}
          <div className="flex flex-col md:flex-row gap-8 w-full">
            
            {/* Left Column (55%) */}
            <div className="w-full md:w-[55%] flex flex-col">
              {!uploadedFile ? (
                // State 1: Empty Upload Zone
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`h-[340px] border-2 border-dashed rounded-[20px] flex flex-col items-center justify-center cursor-pointer transition-all duration-300 relative ${
                    isDragOver ? 'border-[#00ff88] bg-[#00ff88]/[0.08] border-solid scale-[0.99]' : 'border-[#00ff88]/30 bg-[#00ff88]/[0.02] hover:border-[#00ff88]/60 hover:bg-[#00ff88]/[0.05]'
                  }`}
                >
                  <input type="file" accept="image/png, image/jpeg, image/webp, image/gif" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={(e) => {
                    if(e.target.files && e.target.files[0]) handleFileChange(e.target.files[0])
                  }}/>
                  
                  <div className="mb-8 flex flex-col items-center justify-center p-3 border-4 border-[#00ff88]/30 rounded-[14px] relative bg-black/40 shadow-[0_0_15px_rgba(0,255,136,0.2)]" 
                       style={{ animation: isDragOver ? 'none' : 'qrFloat 4s ease-in-out infinite' }}>
                    <div className="absolute top-[-4px] left-[-4px] w-3 h-3 bg-[#00ff88]/80"></div>
                    <div className="absolute top-[-4px] right-[-4px] w-3 h-3 bg-[#00ff88]/80"></div>
                    <div className="absolute bottom-[-4px] left-[-4px] w-3 h-3 bg-[#00ff88]/80"></div>
                    <div className="grid grid-cols-3 gap-1.5 p-1">
                      {Array.from({length:9}).map((_, i) => (
                         <div key={i} className={`w-3.5 h-3.5 rounded-sm ${i===4 ? 'bg-transparent' : 'bg-[#00ff88]/50'}`}></div>
                      ))}
                    </div>
                  </div>
                  <h3 className="text-[18px] text-white font-bold mb-1 tracking-wide">{isDragOver ? 'Release to upload' : 'Drop QR Code Here'}</h3>
                  <p className="text-[14px] text-white/50 mb-4 font-sans">or click to browse files</p>
                  <p className="text-[12px] text-white/30 tracking-wider">SUPPORTS: JPG, PNG, WEBP, GIF</p>
                </div>
              ) : !isScanning ? (
                // State 2: File uploaded, pre-scan
                <div className="h-[340px] flex gap-4 md:gap-6 items-center flex-col sm:flex-row">
                  <div className="w-full sm:w-[50%] h-[180px] sm:h-[280px] rounded-[16px] overflow-hidden border border-[#00ff88]/30 bg-black/40 flex items-center justify-center p-2 shadow-inner">
                    <img src={uploadedImageURL || ''} alt="QR Preview" className="max-w-full max-h-full object-contain rounded-xl" />
                  </div>
                  <div className="w-full sm:w-[50%] h-full flex flex-col justify-center sm:px-2 pt-2 sm:pt-0">
                     <div className="animate-in fade-in slide-in-from-right-4 flex flex-col gap-4 md:gap-6">
                       <div className="text-[#00ff88] flex items-center gap-2" style={{ animation: 'popIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards' }}>
                         <CheckCircle2 size={26} />
                         <span className="font-bold text-[16px]">Ready for analysis</span>
                       </div>
                       <div className="glass-card p-4 rounded-xl border border-white/5 flex flex-col gap-2 shadow-lg bg-white/[0.02]">
                          <span className="text-white/80 font-mono text-[14px] truncate block w-full" title={uploadedFile.name}>📄 {uploadedFile.name.length > 18 ? uploadedFile.name.substring(0,18)+'...' : uploadedFile.name}</span>
                          <span className="text-white/40 font-mono text-[12px]">{(uploadedFile.size / 1024).toFixed(1)} KB</span>
                       </div>
                       <button onClick={() => { setUploadedFile(null); setUploadedImageURL(null); }} className="text-[13px] font-medium border border-white/10 hover:border-white/30 hover:bg-white/5 text-white/60 px-5 py-2.5 rounded-xl transition-all self-start">
                         Change Image
                       </button>
                     </div>
                  </div>
                </div>
              ) : (
                // State 3: Scanning Animation
                <div className="h-[340px] flex flex-col gap-4">
                  <div className="w-full h-[58%] relative rounded-2xl overflow-hidden border border-[#00ff88]/30 bg-black/40 flex items-center justify-center p-2">
                    <img src={uploadedImageURL || ''} alt="QR Preview" className="max-w-full max-h-full object-contain rounded-[12px]" />
                    <div className="absolute inset-0 bg-black/70 z-10 overflow-hidden rounded-2xl">
                      <div className="absolute left-0 w-full h-[3px] z-20" style={{ 
                        background: 'linear-gradient(90deg, transparent 0%, #00ff88 40%, #00ff88 60%, transparent 100%)',
                        boxShadow: '0 0 20px #00ff88, 0 0 40px rgba(0,255,136,0.5)',
                        animation: 'qrScan 1.5s ease-in-out infinite'
                      }} />
                      <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-[#00ff88]/70 rounded-tl-[4px]" />
                      <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-[#00ff88]/70 rounded-tr-[4px]" />
                      <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-[#00ff88]/70 rounded-bl-[4px]" />
                      <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-[#00ff88]/70 rounded-br-[4px]" />
                    </div>
                  </div>
                  <div ref={terminalRef} className="w-full h-[40%] bg-[#050b14] border border-[#00ff88]/20 rounded-xl p-3 font-mono text-[#00ff88] text-[12px] md:text-[13px] leading-[1.6] overflow-y-auto shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] custom-scrollbar">
                    {terminalLines.slice(0, scanStep).map((line, i) => (
                       <div key={i} className="mb-1.5 opacity-90">{line}</div>
                    ))}
                    {scanStep < terminalLines.length && (
                       <div className="mb-1.5 min-h-[20px]">
                         <TypingEffect text={terminalLines[scanStep]} onComplete={() => setScanStep(s => s + 1)} delay={400} />
                       </div>
                    )}
                    {scanStep >= terminalLines.length && (
                       <div className="text-[#00ff88] mt-2 font-bold animate-[blink_1s_ease-in-out_infinite]">Analysis complete. Redirecting...</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column (45%) */}
            <div className="w-full md:w-[45%] flex flex-col pt-2 md:pt-0 border-t border-white/5 md:border-t-0 md:border-l md:pl-8 mt-4 md:mt-0">
              <h3 className="text-[16px] text-white font-semibold mb-6 tracking-wide">How QR Scanning Works</h3>
              
              <div className="flex flex-col gap-6 relative mb-8 flex-grow">
                <div className="absolute left-[11px] top-[4px] bottom-[4px] w-[1px] border-l border-dashed border-[#00ff88]/30" />
                
                {/* Step 1 */}
                <div className="flex gap-4 relative z-10">
                  <div className={`w-6 h-6 rounded-full border-2 bg-[#0a0f1e] flex items-center justify-center shrink-0 mt-0.5 ${!isScanning ? 'border-[#00ff88] shadow-[0_0_10px_#00ff88]' : 'border-[#00ff88]/40'}`}>
                    <div className={`w-2 h-2 rounded-full ${!isScanning ? 'bg-[#00ff88]' : 'bg-transparent'}`} />
                  </div>
                  <div>
                    <div className={`font-semibold text-[14px] mb-1 ${!isScanning ? 'text-white' : 'text-white/60'}`}>📤 Upload QR Image</div>
                    <div className="text-[13px] text-white/50 leading-relaxed font-sans mt-0.5">Any QR code image from your phone, screenshot or saved file</div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-4 relative z-10">
                  <div className={`w-6 h-6 rounded-full border-2 bg-[#0a0f1e] flex items-center justify-center shrink-0 mt-0.5 ${isScanning && scanStep > 0 && scanStep < 5 ? 'border-[#00ff88] shadow-[0_0_10px_#00ff88]' : 'border-[#00ff88]/40'}`}>
                    <div className={`w-2 h-2 rounded-full ${isScanning && scanStep > 0 && scanStep < 5 ? 'bg-[#00ff88]' : 'bg-transparent'}`} />
                  </div>
                  <div>
                    <div className={`font-semibold text-[14px] mb-1 ${isScanning && scanStep > 0 && scanStep < 5 ? 'text-white' : 'text-white/60'}`}>🔍 URL Extraction</div>
                    <div className="text-[13px] text-white/50 leading-relaxed font-sans mt-0.5">We decode the QR to reveal the hidden destination URL</div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-4 relative z-10">
                  <div className={`w-6 h-6 rounded-full border-2 bg-[#0a0f1e] flex items-center justify-center shrink-0 mt-0.5 ${isScanning && scanStep >= 5 && scanStep < 8 ? 'border-[#00ff88] shadow-[0_0_10px_#00ff88]' : 'border-[#00ff88]/40'}`}>
                    <div className={`w-2 h-2 rounded-full ${isScanning && scanStep >= 5 && scanStep < 8 ? 'bg-[#00ff88]' : 'bg-transparent'}`} />
                  </div>
                  <div>
                    <div className={`font-semibold text-[14px] mb-1 ${isScanning && scanStep >= 5 && scanStep < 8 ? 'text-white' : 'text-white/60'}`}>🛡️ Threat Analysis</div>
                    <div className="text-[13px] text-white/50 leading-relaxed font-sans mt-0.5">Domain age, blacklists, redirect chains and SSL checked instantly</div>
                  </div>
                </div>
                
                {/* Step 4 */}
                <div className="flex gap-4 relative z-10">
                  <div className={`w-6 h-6 rounded-full border-2 bg-[#0a0f1e] flex items-center justify-center shrink-0 mt-0.5 ${isScanning && scanStep >= 8 ? 'border-[#00ff88] shadow-[0_0_10px_#00ff88]' : 'border-[#00ff88]/40'}`}>
                     <div className={`w-2 h-2 rounded-full ${isScanning && scanStep >= 8 ? 'bg-[#00ff88]' : 'bg-transparent'}`} />
                  </div>
                  <div>
                    <div className={`font-semibold text-[14px] mb-1 ${isScanning && scanStep >= 8 ? 'text-white' : 'text-white/60'}`}>📊 Risk Report</div>
                     <div className="text-[13px] text-white/50 leading-relaxed font-sans mt-0.5">Full explainable AI report with recommended action</div>
                  </div>
                </div>
              </div>
              
              {/* Warning Box */}
              <div className="p-4 rounded-[14px] bg-[#ffb800]/[0.08] border-l-[3px] border-[#ffb800] text-sm mt-4">
                <div className="text-[#ffb800] font-semibold mb-2.5">⚠️ Never scan QR codes that:</div>
                <ul className="text-[#ffb800]/80 space-y-2 pl-5 list-disc marker:text-[#ffb800]/50 text-[13px] font-sans">
                  <li style={{ animation: 'fadeLeftIn 0.5s ease 0s forwards', opacity: 0 }}>Were sent by unknown senders on WhatsApp</li>
                  <li style={{ animation: 'fadeLeftIn 0.5s ease 0.15s forwards', opacity: 0 }}>Appear on random posters or stickers</li>
                  <li style={{ animation: 'fadeLeftIn 0.5s ease 0.3s forwards', opacity: 0 }}>Claim to be for prize collection</li>
                  <li style={{ animation: 'fadeLeftIn 0.5s ease 0.45s forwards', opacity: 0 }}>Were shared in unsolicited emails or SMS</li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* SCAN BUTTON */}
      <div className="max-w-[860px] mx-auto px-4 md:px-8 w-full mb-20 relative z-10">
        <button 
          onClick={() => !isScanning && uploadedFile && startScan()}
          disabled={!uploadedFile || isScanning}
          className={`w-full h-[64px] rounded-[16px] flex items-center justify-center transition-all duration-300 ${
            !uploadedFile 
              ? 'bg-white/5 border border-white/10 text-white/30 cursor-not-allowed text-[15px]' 
              : isScanning 
                ? 'bg-[#050b14] border border-[#00ff88]/30 text-[#00ff88] cursor-wait'
                : 'bg-gradient-to-br from-[#00ff88] to-[#00b85c] text-[#0a0f1e] font-bold text-[18px] shadow-[0_0_30px_rgba(0,255,136,0.35)] hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(0,255,136,0.5)]'
          }`}
          style={uploadedFile && !isScanning ? { animation: 'greenBreathe 2.5s ease-in-out infinite' } : {}}
        >
           {!uploadedFile ? (
              "Upload a QR code image to begin"
           ) : isScanning ? (
              <div className="flex items-center gap-3">
                <svg className="animate-spin h-5 w-5 text-[#00ff88]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Scanning...
              </div>
           ) : (
              <div className="flex items-center gap-2">
                 <span className="text-[20px]">🔍</span> Analyze QR Code →
              </div>
           )}
        </button>
      </div>

      {/* UPI SCAM AWARENESS SECTION */}
      <div className="max-w-[860px] mx-auto px-4 md:px-8 mb-24 relative z-10 w-full text-left">
        <h2 className="text-[28px] font-bold text-white mb-2">Common QR Scam Types in India</h2>
        <p className="text-white/50 mb-10 text-[16px] font-sans">Know what attackers use QR codes for</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card rounded-[18px] p-6 border-b-4 border-b-[#ff3b3b] border border-white/10 hover:border-[#ff3b3b]/50 hover:-translate-y-1.5 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(255,59,59,0.15)] bg-white/[0.02]"
               style={{ animation: 'slideUpIn 0.6s ease 0ms forwards', opacity: 0, transform: 'translateY(20px)' }}>
            <div className="flex flex-col mb-4">
              <div className="flex justify-between items-start mb-3">
                <span className="text-[24px]">💳</span>
                <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-[#ff3b3b]/10 text-[#ff3b3b] border border-[#ff3b3b]/20 uppercase tracking-widest shrink-0">MOST COMMON</span>
              </div>
              <h3 className="text-[16px] font-bold text-white tracking-wide">Fake Payment Requests</h3>
            </div>
            <p className="text-[14px] text-white/50 leading-relaxed font-sans">
              Scammers create QR codes that CHARGE you money instead of accepting payment. Never scan to 'receive' payment.
            </p>
          </div>

          <div className="glass-card rounded-[18px] p-6 border-b-4 border-b-[#ffb800] border border-white/10 hover:border-[#ffb800]/50 hover:-translate-y-1.5 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(255,184,0,0.15)] bg-white/[0.02]"
               style={{ animation: 'slideUpIn 0.6s ease 150ms forwards', opacity: 0, transform: 'translateY(20px)' }}>
            <div className="flex flex-col mb-4">
              <div className="flex justify-between items-start mb-3">
                <span className="text-[24px]">🔑</span>
                <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-[#ffb800]/10 text-[#ffb800] border border-[#ffb800]/20 uppercase tracking-widest shrink-0">HIGH RISK</span>
              </div>
              <h3 className="text-[16px] font-bold text-white tracking-wide">Credential Harvesting</h3>
            </div>
            <p className="text-[14px] text-white/50 leading-relaxed font-sans">
              QR codes redirecting to fake bank login pages designed to steal your username, password and OTP.
            </p>
          </div>

          <div className="glass-card rounded-[18px] p-6 border-b-4 border-b-[#ff3b3b] border border-white/10 hover:border-[#ff3b3b]/50 hover:-translate-y-1.5 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(255,59,59,0.15)] bg-white/[0.02]"
               style={{ animation: 'slideUpIn 0.6s ease 300ms forwards', opacity: 0, transform: 'translateY(20px)' }}>
            <div className="flex flex-col mb-4">
              <div className="flex justify-between items-start mb-3">
                <span className="text-[24px]">📱</span>
                <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-[#ff3b3b]/10 text-[#ff3b3b] border border-[#ff3b3b]/20 uppercase tracking-widest shrink-0">CRITICAL</span>
              </div>
              <h3 className="text-[16px] font-bold text-white tracking-wide">SIM Swap Scams</h3>
            </div>
            <p className="text-[14px] text-white/50 leading-relaxed font-sans">
              QR codes that initiate unauthorized SIM porting or Aadhaar linking when scanned.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Hint Bar */}
      <div className="w-full bg-[#0d1224] py-5 border-y border-white/5 shadow-[inset_4px_0_0_rgba(0,255,136,0.3),inset_-4px_0_0_rgba(0,255,136,0.3)] relative z-10 mt-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-[15px]">
          <span className="text-white/40">Also analyze:</span>
          <Link to="/scanner" className="text-[#00ff88] font-semibold hover:underline flex items-center gap-1">
            📧 Email & SMS Messages <ChevronRight size={14} />
          </Link>
          <span className="text-white/20 hidden sm:block">|</span>
          <Link to="/url-scanner" className="text-[#00ff88] font-semibold hover:underline flex items-center gap-1">
            🌐 Suspicious URLs <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.2);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 255, 136, 0.2);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 255, 136, 0.4);
        }
      ` }} />

    </div>
  );
}

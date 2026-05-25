import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full py-8 bg-app-bg border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center gap-2">
        <p className="text-white/90 font-medium">PhishShield AI — Built for Hackathon Demo</p>
        <p className="text-white/50 text-sm">Team CyberDefenders</p>
      </div>
    </footer>
  );
}

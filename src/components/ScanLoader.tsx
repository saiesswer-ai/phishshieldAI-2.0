import React from 'react';

export default function ScanLoader() {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="w-12 h-12 border-4 border-white/10 border-t-accent rounded-full animate-spin mb-4"></div>
      <p className="text-accent animate-pulse">Analyzing with PhishShield AI...</p>
    </div>
  );
}

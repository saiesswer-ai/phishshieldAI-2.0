import React from 'react';

export default function ThreatCard() {
  return (
    <div className="glass-card p-4 rounded-xl border-l-4 border-l-danger">
      <h3 className="font-bold text-lg mb-1">High Risk Detected</h3>
      <p className="text-white/70 text-sm">Suspicious patterns found in the URL structure.</p>
    </div>
  );
}

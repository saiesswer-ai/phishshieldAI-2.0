import React from 'react';

export default function RiskMeter() {
  return (
    <div className="glass-card p-4 rounded-xl">
      <h3 className="text-xl font-bold text-accent mb-2">Risk Meter</h3>
      <div className="h-4 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-danger w-3/4"></div>
      </div>
    </div>
  );
}

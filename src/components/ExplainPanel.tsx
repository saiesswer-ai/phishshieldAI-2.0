import React from 'react';

export default function ExplainPanel() {
  return (
    <div className="glass-card p-4 rounded-xl">
      <h3 className="text-xl font-bold text-accent mb-3">AI Explanation</h3>
      <ul className="list-disc pl-5 space-y-2 text-white/80 text-sm">
        <li>Domain name closely matches a known brand but uses a different TLD.</li>
        <li>Contains urgency keywords commonly used in phishing.</li>
      </ul>
    </div>
  );
}

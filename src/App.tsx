/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Scanner from './pages/Scanner';
import Result from './pages/Result';
import QRScanner from './pages/QRScanner';
import URLScanner from './pages/URLScanner';
import Analytics from './pages/Analytics';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans">
        <Navbar />
        <main className="flex-grow flex flex-col relative z-10 w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/scanner" element={<Scanner />} />
            <Route path="/result" element={<Result />} />
            <Route path="/qr-scanner" element={<QRScanner />} />
            <Route path="/url-scanner" element={<URLScanner />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

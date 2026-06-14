/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Header from './components/Header';
import InquiryForm from './components/InquiryForm';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import { Sparkles, Award, ShieldAlert, Laptop, BookOpen, GraduationCap } from 'lucide-react';

export default function App() {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem('she_can_admin_token');
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(!!adminToken);

  // Validate stored token on startup
  useEffect(() => {
    if (adminToken) {
      fetch('/api/admin/verify', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })
      .then(res => {
        if (res.ok) {
          setIsAdminAuthenticated(true);
        } else {
          // Token expired or invalid
          localStorage.removeItem('she_can_admin_token');
          setAdminToken(null);
          setIsAdminAuthenticated(false);
        }
      })
      .catch(() => {
        // Fallback or network offline - allow keeping offline for demo
        setIsAdminAuthenticated(true);
      });
    }
  }, [adminToken]);

  const handleAdminLogin = (token: string) => {
    localStorage.setItem('she_can_admin_token', token);
    setAdminToken(token);
    setIsAdminAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('she_can_admin_token');
    setAdminToken(null);
    setIsAdminAuthenticated(false);
    setIsAdminMode(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col relative overflow-hidden">
      
      {/* Background radial blobs and grid pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-rose-200/20 blur-[120px] animate-pulse-slow"></div>
        <div className="absolute top-[40%] -right-[10%] w-[45%] h-[45%] rounded-full bg-violet-200/25 blur-[120px] animate-pulse-slow"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-85"></div>
      </div>

      {/* Sticky Header with Navigation and Mode switch state triggers */}
      <Header 
        isAdminMode={isAdminMode} 
        onModeChange={(admin) => setIsAdminMode(admin)}
        isAdminAuthenticated={isAdminAuthenticated}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 z-10">
        {!isAdminMode ? (
          /* SECTION - Candidate Portal (Guest Mode) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Mission & Impact Text */}
            <div className="lg:col-span-5 space-y-6 text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 ring-1 ring-rose-200/50">
                <Sparkles className="h-4 w-4" />
                <span>Empowering the Next Generation of Tech Leaders</span>
              </div>
              
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Bridging the <br/>
                <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-violet-600 bg-clip-text text-transparent">
                  Gender Gap
                </span> in Technology
              </h1>
              
              <p className="text-slate-500 text-sm leading-relaxed max-w-md">
                She Can Foundation provides zero-cost vocational mentorship, coding classes, sponsorship pipelines, and leadership support to women globally who wish to spearhead careers in Software, Design, Engineering, and Tech Management.
              </p>

              {/* Focus cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4">
                <div className="flex gap-2.5 rounded-xl bg-white p-3.5 border border-slate-100 shadow-xs">
                  <Laptop className="h-5 w-5 text-rose-500 shrink-0" />
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">Learn to Code</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Practical, modern industry training.</p>
                  </div>
                </div>

                <div className="flex gap-2.5 rounded-xl bg-white p-3.5 border border-slate-100 shadow-xs">
                  <BookOpen className="h-5 w-5 text-violet-500 shrink-0" />
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">Direct Mentorship</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Matched with top engineering leaders.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Comprehensive Interactive Pathway Form (Validated, persistent, gorgeous) */}
            <div className="lg:col-span-7 flex justify-center">
              <InquiryForm onSuccess={() => {}} />
            </div>

          </div>
        ) : (
          /* SECTION - Administration Dashboard Mode */
          <div className="space-y-6">
            {!isAdminAuthenticated ? (
              <div className="flex justify-center items-center py-10">
                {/* Admin Auth Login Box */}
                <AdminLogin onLoginSuccess={handleAdminLogin} />
              </div>
            ) : (
              /* Authorized Dashboard (Durable records reading, statistics overview, notes, logs delete) */
              <AdminDashboard token={adminToken || ''} />
            )}
          </div>
        )}
      </main>

      {/* Human-centered elegant footer */}
      <footer className="w-full border-t border-slate-100 bg-white/70 py-6 mt-12 z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-slate-800 tracking-tight">She Can<span className="text-rose-500">.</span></span>
            <span>© 2026 Foundation Org. All Rights Reserved.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Live Database Integration Active
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}


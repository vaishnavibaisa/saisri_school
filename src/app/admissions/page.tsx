'use client';

import Link from 'next/link';

export default function AdmissionsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-white text-slate-800 flex flex-col justify-between font-sans selection:bg-emerald-600 selection:text-white">
      
      {/* Enterprise Header */}
      <header className="bg-[#064e3b] text-white px-8 py-3.5 flex items-center justify-between shadow-lg sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3">
          <Link href="/" className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-black text-base shadow-md">
            SMS
          </Link>
          <div>
            <h1 className="text-base font-extrabold tracking-wide uppercase text-white">Srisai Model School</h1>
            <p className="text-[10px] tracking-widest text-emerald-300 uppercase font-semibold">Excellence in Education</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-xs font-bold tracking-wider">
          <Link href="/" className="hover:text-emerald-300 transition">Home</Link>
          <Link href="/about" className="hover:text-emerald-300 transition">About Us</Link>
          <Link href="/facilities" className="hover:text-emerald-300 transition">Facilities</Link>
          <Link href="/academics" className="hover:text-emerald-300 transition">Academics</Link>
          <Link href="/admissions" className="text-emerald-300 font-extrabold">Admissions</Link>
          <Link href="/contact" className="hover:text-emerald-300 transition">Contact</Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl w-full mx-auto px-6 py-16 space-y-16 flex-1">
        <div className="text-center space-y-4">
          <span className="px-4 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold rounded-full tracking-wide shadow-sm">
            Academic Year 2026-27 &bull; Enroll Now
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight uppercase">
            Admissions Open
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Take the first step toward your child's bright future. Fill out our simple inquiry form below.
          </p>
        </div>

        <div className="bg-white border border-emerald-100 p-8 sm:p-10 rounded-3xl shadow-xl shadow-emerald-900/5 max-w-2xl mx-auto space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Student Admission Inquiry</h3>
            <p className="text-xs text-slate-500 mt-1">Our school office will contact you within 24 hours.</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); alert('Admission inquiry submitted successfully!'); }} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Student Full Name</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" 
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Applying For Class</label>
                <select className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]">
                  <option value="Pre-Primary">Pre-Primary</option>
                  <option value="Primary">Primary (Class 1-5)</option>
                  <option value="High School">High School (Class 6-10)</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Parent Contact Number</label>
                <input 
                  type="tel" 
                  required 
                  placeholder="+91 9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" 
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
                <input 
                  type="email" 
                  required 
                  placeholder="parent@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" 
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
            >
              Submit Inquiry &rarr;
            </button>
          </form>
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-xs">
        &copy; 2026 Srisai Model School Management System. All rights reserved.
      </footer>
    </div>
  );
}
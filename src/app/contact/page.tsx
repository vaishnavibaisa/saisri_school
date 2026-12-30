'use client';

import Link from 'next/link';

export default function ContactPage() {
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
          <Link href="/admissions" className="hover:text-emerald-300 transition">Admissions</Link>
          <Link href="/contact" className="text-emerald-300 font-extrabold">Contact</Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl w-full mx-auto px-6 py-16 space-y-16 flex-1">
        <div className="text-center space-y-4">
          <span className="px-4 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold rounded-full tracking-wide shadow-sm">
            Get In Touch
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight uppercase">
            Management &amp; Contact Details
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Reach out directly to our administrative office, principal's desk, and management team for admissions, fee details, or academic inquiries.
          </p>
        </div>

        {/* Management & Office Contact Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Management Direct Contacts Card */}
          <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <span className="text-2xl">☎️</span>
              <h3 className="text-xl font-bold text-slate-900">Direct Management Contacts</h3>
            </div>
            
            <div className="space-y-4 text-sm text-slate-700">
              <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                <p className="font-extrabold text-[#064e3b]">Dr. Ramesh Kumar</p>
                <p className="text-xs text-slate-500 mb-1">Principal &amp; Chief Academic Officer</p>
                <p className="font-semibold text-slate-800">📞 +91 98765 43210</p>
              </div>

              <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                <p className="font-extrabold text-[#064e3b]">Srikanth Reddy</p>
                <p className="text-xs text-slate-500 mb-1">Administrative &amp; Admissions Director</p>
                <p className="font-semibold text-slate-800">📞 +91 91234 56789</p>
              </div>

              <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                <p className="font-extrabold text-[#064e3b]">School Front Desk / Helpdesk</p>
                <p className="text-xs text-slate-500 mb-1">General Inquiries &amp; Fee Section</p>
                <p className="font-semibold text-slate-800">📞 040-23456789 | +91 99887 76655</p>
              </div>
            </div>

            <div className="text-xs text-slate-500 space-y-1 pt-2">
              <p>📍 <strong>Campus Address:</strong> Srisai Model School Campus, Main Road, Hyderabad, India</p>
              <p>✉️ <strong>Official Email:</strong> info@srisaimodelschool.edu</p>
              <p>⏰ <strong>Office Hours:</strong> Monday – Saturday (09:00 AM – 04:00 PM)</p>
            </div>
          </div>

          {/* Send a Message Form */}
          <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
            <h3 className="text-xl font-bold text-slate-900">Send an Inquiry Message</h3>
            <form onSubmit={(e) => { e.preventDefault(); alert('Message sent successfully to school management!'); }} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Your Name</label>
                <input type="text" required placeholder="John Doe" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
                <input type="email" required placeholder="john@example.com" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Message / Inquiry Details</label>
                <textarea rows={3} required placeholder="State your inquiry regarding admissions or management..." className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"></textarea>
              </div>
              <button type="submit" className="w-full py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer">
                Send Message &rarr;
              </button>
            </form>
          </div>

        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-xs">
        &copy; 2026 Srisai Model School Management System. All rights reserved.
      </footer>
    </div>
  );
}
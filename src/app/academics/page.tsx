import Link from 'next/link';

export default function AcademicsPage() {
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
          <Link href="/academics" className="text-emerald-300 font-extrabold">Academics</Link>
          <Link href="/admissions" className="hover:text-emerald-300 transition">Admissions</Link>
          <Link href="/contact" className="hover:text-emerald-300 transition">Contact</Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl w-full mx-auto px-6 py-16 space-y-16 flex-1">
        <div className="text-center space-y-4">
          <span className="px-4 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold rounded-full tracking-wide shadow-sm">
            Curriculum &amp; Programs
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight uppercase">
            Academic Programs
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Structured grade-wise syllabi designed for concept clarity, regular practice, and stress-free evaluations.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xl shadow-emerald-900/5 space-y-3">
            <span className="text-2xl">🧸</span>
            <h4 className="text-base font-bold text-slate-900">Pre-Primary</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Play-way method, motor skills development, basic alphabets, numbers, and interactive social activities.
            </p>
          </div>

          <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xl shadow-emerald-900/5 space-y-3">
            <span className="text-2xl">📚</span>
            <h4 className="text-base font-bold text-slate-900">Primary School (Class 1-5)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Strong foundational grounding in Mathematics, Environmental Studies, English, and regional languages.
            </p>
          </div>

          <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xl shadow-emerald-900/5 space-y-3">
            <span className="text-2xl">🔬</span>
            <h4 className="text-base font-bold text-slate-900">High School (Class 6-10)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Advanced General Science, Algebra, Geometry, Social Sciences, and Computer Practical training.
            </p>
          </div>
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-xs">
        &copy; 2026 Srisai Model School Management System. All rights reserved.
      </footer>
    </div>
  );
}
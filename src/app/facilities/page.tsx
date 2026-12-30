import Link from 'next/link';

export default function FacilitiesPage() {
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
          <Link href="/facilities" className="text-emerald-300 font-extrabold">Facilities</Link>
          <Link href="/academics" className="hover:text-emerald-300 transition">Academics</Link>
          <Link href="/admissions" className="hover:text-emerald-300 transition">Admissions</Link>
          <Link href="/contact" className="hover:text-emerald-300 transition">Contact</Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl w-full mx-auto px-6 py-16 space-y-16 flex-1">
        <div className="text-center space-y-4">
          <span className="px-4 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold rounded-full tracking-wide shadow-sm">
            Campus Infrastructure
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight uppercase">
            School Facilities
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Safe, well-ventilated classrooms and activity areas designed to support student growth and engagement.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-3">
            <span className="text-2xl">💻</span>
            <h3 className="text-xl font-bold text-slate-900">Computer &amp; Science Labs</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Safe, supervised computer labs for students to learn essential digital skills alongside physics and chemistry demonstration kits.
            </p>
          </div>

          <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-3">
            <span className="text-2xl">⚽</span>
            <h3 className="text-xl font-bold text-slate-900">Sports &amp; Playground</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Dedicated outdoor play areas for football, cricket, basketball, and indoor board games for physical coordination.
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
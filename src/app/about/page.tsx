import Link from 'next/link';

export default function AboutPage() {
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
          <Link href="/about" className="text-emerald-300 font-extrabold">About Us</Link>
          <Link href="/facilities" className="hover:text-emerald-300 transition">Facilities</Link>
          <Link href="/academics" className="hover:text-emerald-300 transition">Academics</Link>
          <Link href="/admissions" className="hover:text-emerald-300 transition">Admissions</Link>
          <Link href="/contact" className="hover:text-emerald-300 transition">Contact</Link>
        </div>
      </header>

      {/* Main Content Area (No Cluttered Sub-Nav) */}
      <main className="max-w-5xl w-full mx-auto px-6 py-16 space-y-16 flex-1">
        <div className="text-center space-y-4">
          <span className="px-4 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold rounded-full tracking-wide shadow-sm">
            Established 2001 &bull; School Heritage
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight uppercase">
            About Srisai Model School
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Providing a balanced, nurturing foundation for young learners to build strong academic habits and moral character.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#064e3b] flex items-center justify-center text-xl font-bold">
              🎯
            </div>
            <h3 className="text-xl font-bold text-slate-900">Our Vision</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              To create an engaging school environment where children feel safe to explore, question, and develop a lifelong love for learning.
            </p>
          </div>

          <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center text-xl font-bold">
              🚀
            </div>
            <h3 className="text-xl font-bold text-slate-900">Our Mission</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              To deliver structured schooling through qualified faculty, interactive classrooms, and a healthy balance of sports and arts.
            </p>
          </div>
        </div>

        <div className="bg-white border border-emerald-100 p-8 sm:p-12 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
          <h3 className="text-2xl font-bold text-slate-900">Principal's Note</h3>
          <blockquote className="text-slate-700 italic border-l-4 border-emerald-600 pl-6 py-2 text-base leading-relaxed bg-emerald-50/50 p-4 rounded-r-xl">
            "Primary and secondary education forms the bedrock of a child's future. At Srisai Model School, we ensure every student receives personal attention and encouragement."
          </blockquote>
          <div className="flex items-center gap-4 pt-2">
            <div className="w-12 h-12 rounded-full bg-[#064e3b] text-white flex items-center justify-center font-bold text-sm shadow">
              DR
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Dr. Ramesh Kumar</h4>
              <p className="text-xs text-emerald-700 font-semibold">Principal, Srisai Model School</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-xs">
        &copy; 2026 Srisai Model School Management System. All rights reserved.
      </footer>
    </div>
  );
}
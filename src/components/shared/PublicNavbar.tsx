import Link from 'next/link';

export default function PublicNavbar() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* School Branding */}
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl shadow">
            SMS
          </div>
          <div>
            <span className="text-xl font-extrabold text-primary tracking-tight block">
              Srisai Model School
            </span>
            <span className="text-xs text-slate-500 font-medium block">
              Excellence in Education
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 font-medium text-slate-600 text-sm">
          <Link href="/" className="hover:text-primary transition">Home</Link>
          <Link href="/about" className="hover:text-primary transition">About Us</Link>
          <Link href="/academics" className="hover:text-primary transition">Academics</Link>
          <Link href="/facilities" className="hover:text-primary transition">Facilities</Link>
          <Link href="/admissions" className="hover:text-primary transition">Admissions</Link>
          <Link href="/gallery" className="hover:text-primary transition">Gallery</Link>
          <Link href="/contact" className="hover:text-primary transition">Contact Us</Link>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <Link
            href="/student-login"
            className="px-4 py-2 text-sm font-semibold text-primary border border-primary/20 hover:bg-blue-50 rounded-lg transition"
          >
            Login
          </Link>
          <Link
            href="/admissions"
            className="px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-amber-600 rounded-lg shadow-sm transition"
          >
            Apply Now
          </Link>
        </div>
      </div>
    </header>
  );
}
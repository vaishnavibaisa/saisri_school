'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [step, setStep] = useState<'select-role' | 'login-form'>('select-role');
  const [selectedRole, setSelectedRole] = useState('Student');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [activeAboutTab, setActiveAboutTab] = useState<'who' | 'mission' | 'management'>('who');
  const [dbContents, setDbContents] = useState<{ section: string; content: string }[]>([]);

  // Hero-only photos from public/hero via /api/hero-photos (separate from Super Admin gallery)
  const [heroPhotos, setHeroPhotos] = useState<string[]>([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Super Admin Event Gallery States
  const [galleryPhotos, setGalleryPhotos] = useState<any[]>([]);
  const [selectedEventGroup, setSelectedEventGroup] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>('All');

  const router = useRouter();

  useEffect(() => {
    fetch('/api/content', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setDbContents(data);
      })
      .catch(() => console.error('Failed to load database content'));

    fetch('/api/hero-photos', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setHeroPhotos(data);
          setActiveSlideIndex(0);
        }
      })
      .catch(() => console.error('Failed to load hero photos'));

    fetch('/api/gallery', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setGalleryPhotos(data);
      })
      .catch(() => console.error('Failed to load gallery'));
  }, []);

  useEffect(() => {
    if (heroPhotos.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroPhotos.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroPhotos.length]);

  useEffect(() => {
    if (activeSlideIndex >= heroPhotos.length) {
      setActiveSlideIndex(0);
    }
  }, [activeSlideIndex, heroPhotos.length]);

  const activeHeroImage =
    heroPhotos.length > 0 ? heroPhotos[activeSlideIndex % heroPhotos.length] : null;

  const getContent = (sectionKey: string, defaultText: string) => {
    const found = dbContents.find((c) => c.section === sectionKey);
    return found ? found.content : defaultText;
  };

  const whoText = getContent(
    'who',
    'The world today is a global village and people are its citizens. As boundaries of location, people and time cease to exist, it is of utmost importance that we move with the times. At Srisai Model School, we have created a unique blend of world-class curricula, contemporary teaching methodologies, and equal focus on intellectual, physical and personality development, resulting in future leaders who are ready to take on the world.'
  );
  const missionText = getContent(
    'mission',
    'Our mission is to empower young minds with uncompromising ethical grounding, scientific temper, and cutting-edge academics. We strive to create an inclusive environment where students from diverse backgrounds discover their full potential and evolve into responsible global citizens and innovators.'
  );
  const managementText = getContent(
    'management',
    'Led by visionary educators and academic administrators with over four decades of collective institutional excellence, our management team ensures state-of-the-art infrastructure, transparent governance, and continuous faculty development across all our campuses.'
  );

  // Group Super Admin gallery photos by eventGroup
  const eventGroups = Array.from(new Set(galleryPhotos.map((p) => p.eventGroup || p.title)));

  const modalPhotos = galleryPhotos.filter((p) => {
    const group = p.eventGroup || p.title;
    if (group !== selectedEventGroup) return false;
    if (selectedYear !== 'All' && p.year !== selectedYear) return false;
    return true;
  });

  const availableYears = Array.from(
    new Set(
      galleryPhotos
        .filter((p) => (p.eventGroup || p.title) === selectedEventGroup)
        .map((p) => p.year)
    )
  );

  const handleOpenModal = () => {
    setStep('select-role');
    setSelectedRole('Student');
    setUsername('');
    setPassword('');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleRoleSelect = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('login-form');
    setUsername('');
    setPassword('');
    setErrorMessage('');
  };

  const handleFinalSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedInput = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedInput || !trimmedPassword) {
      setErrorMessage('Email and password are required.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          role: selectedRole,
          email: trimmedInput,
          identifier: trimmedInput,
          username: trimmedInput,
          password: trimmedPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.success === false) {
        setErrorMessage(data?.message || 'Invalid login credentials.');
        setIsLoading(false);
        return;
      }

      if (typeof window !== 'undefined') {
        sessionStorage.setItem('sms_logged_user', trimmedInput.toLowerCase());
      }

      const roleUpper = String(data?.role || '').trim().toUpperCase();
      const targetUrl =
        data?.redirectUrl ||
        (roleUpper === 'ADMIN_4' || roleUpper === 'SUPER_ADMIN' || selectedRole === 'Super Admin'
          ? '/admin4'
          : roleUpper === 'ADMIN' ||
              roleUpper === 'ADMIN_1' ||
              roleUpper === 'ADMIN_2' ||
              selectedRole === 'Basic Admin'
            ? '/admin/dashboard'
            : roleUpper === 'TEACHER' || selectedRole === 'Teacher'
              ? '/teacher/dashboard'
              : '/student/dashboard');

      router.push(targetUrl);
    } catch {
      setErrorMessage('Network error. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-white text-slate-800 flex flex-col justify-between font-sans selection:bg-emerald-600 selection:text-white">
      {/* Top Enterprise Header */}
      <header className="bg-[#064e3b] text-white px-8 py-3.5 flex items-center justify-between shadow-lg sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-black text-base shadow-md">
            SMS
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-wide uppercase text-white">
              Srisai Model School
            </h1>
            <p className="text-[10px] tracking-widest text-emerald-300 uppercase font-semibold">
              Excellence in Education
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-5 text-xs font-bold tracking-wider">
          <Link
            href="/admissions"
            className="hover:text-emerald-300 transition bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl border border-white/20"
          >
            Admission Enquiry
          </Link>
          <Link
            href="/admissions"
            className="hover:text-emerald-300 transition bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl border border-white/20"
          >
            Online Admissions
          </Link>
          <Link href="/contact" className="hover:text-emerald-300 transition px-2 py-1">
            Contact
          </Link>
          <button
            onClick={handleOpenModal}
            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl transition shadow-lg shadow-emerald-900/30 font-extrabold cursor-pointer"
          >
            Portal Login
          </button>
        </div>
      </header>

      {/* Streamlined Secondary Navigation Bar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-emerald-100 px-8 py-3 flex flex-wrap justify-center md:justify-start gap-10 text-xs font-bold uppercase tracking-wider text-emerald-900 shadow-sm">
        <Link href="/about" className="hover:text-emerald-600 transition">
          About Us
        </Link>
        <Link href="/facilities" className="hover:text-emerald-600 transition">
          Facilities
        </Link>
        <Link href="/academics" className="hover:text-emerald-600 transition">
          Academics
        </Link>
        <Link href="/admissions" className="hover:text-emerald-600 transition">
          Admissions
        </Link>
        <Link href="/contact" className="hover:text-emerald-600 transition">
          Contact
        </Link>
      </nav>

      {/* Hero Showcase Banner (Original Photo Colors — No Green Tint) */}
      <section className="relative py-16 px-6 text-center overflow-hidden bg-slate-950 text-white">
        {activeHeroImage && (
          <img
            src={activeHeroImage}
            alt="Srisai Model School Campus"
            className="absolute inset-0 w-full h-full object-cover opacity-90 animate-ken-burns"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-black/55 pointer-events-none"></div>

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold rounded-full tracking-wide shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping"></span>
            Admissions Open for Academic Year 2026-2027
          </div>

          <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight uppercase leading-tight drop-shadow-md">
            Nurturing Potential, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-200">
              Inspiring Growth
            </span>
          </h2>
          <p className="text-white/95 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed drop-shadow">
            Providing a balanced academic framework combined with moral grounding, modern laboratories, and joyful learning experiences.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/admissions"
              className="px-8 py-3.5 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition shadow-xl"
            >
              Apply For Admission
            </Link>
            <button
              onClick={handleOpenModal}
              className="px-8 py-3.5 text-sm font-bold text-white bg-[#064e3b]/90 hover:bg-[#064e3b] border border-emerald-300/40 rounded-xl transition shadow-sm cursor-pointer"
            >
              Access Portal Login
            </button>
          </div>

          {heroPhotos.length > 1 && (
            <div className="flex items-center justify-center gap-2 pt-1">
              {heroPhotos.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  aria-label={`Hero photo ${idx + 1}`}
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeSlideIndex ? 'w-7 bg-emerald-300' : 'w-2 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Highlight Stats Badges */}
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-6 mt-14 relative z-10">
          <div className="bg-white/95 backdrop-blur border border-emerald-100 p-6 rounded-3xl shadow-xl flex flex-col items-center justify-center relative overflow-hidden group hover:border-emerald-500 hover:-translate-y-1 transition duration-300">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500"></div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">
              Academic Ranking
            </span>
            <span className="text-4xl sm:text-5xl font-black text-slate-900 my-2">Top 10</span>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Statewide Excellence
            </span>
          </div>

          <div className="bg-white/95 backdrop-blur border border-emerald-100 p-6 rounded-3xl shadow-xl flex flex-col items-center justify-center relative overflow-hidden group hover:border-emerald-500 hover:-translate-y-1 transition duration-300">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-teal-500"></div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-teal-700">
              Experienced Faculty
            </span>
            <span className="text-4xl sm:text-5xl font-black text-slate-900 my-2">100+</span>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Dedicated Educators
            </span>
          </div>

          <div className="bg-white/95 backdrop-blur border border-emerald-100 p-6 rounded-3xl shadow-xl flex flex-col items-center justify-center relative overflow-hidden group hover:border-emerald-500 hover:-translate-y-1 transition duration-300">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-600"></div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-800">
              Holistic Curriculum
            </span>
            <span className="text-4xl sm:text-5xl font-black text-slate-900 my-2">40 Yrs</span>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Legacy of Trust
            </span>
          </div>
        </div>
      </section>

      {/* Interactive About / Mission / Management Tabs */}
      <section className="max-w-7xl mx-auto px-6 py-16 grid lg:grid-cols-3 gap-10 items-center">
        <div className="lg:col-span-2 bg-white border border-emerald-100 p-8 sm:p-10 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
          <div className="flex border-b border-slate-200 gap-8">
            <button
              onClick={() => setActiveAboutTab('who')}
              className={`pb-3 font-black text-sm uppercase tracking-wider transition cursor-pointer ${
                activeAboutTab === 'who'
                  ? 'text-[#064e3b] border-b-4 border-emerald-600'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Who We Are
            </button>
            <button
              onClick={() => setActiveAboutTab('mission')}
              className={`pb-3 font-black text-sm uppercase tracking-wider transition cursor-pointer ${
                activeAboutTab === 'mission'
                  ? 'text-[#064e3b] border-b-4 border-emerald-600'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Mission
            </button>
            <button
              onClick={() => setActiveAboutTab('management')}
              className={`pb-3 font-black text-sm uppercase tracking-wider transition cursor-pointer ${
                activeAboutTab === 'management'
                  ? 'text-[#064e3b] border-b-4 border-emerald-600'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Management
            </button>
          </div>

          <div className="min-h-[140px]">
            {activeAboutTab === 'who' && (
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{whoText}</p>
            )}
            {activeAboutTab === 'mission' && (
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{missionText}</p>
            )}
            {activeAboutTab === 'management' && (
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{managementText}</p>
            )}
          </div>

          <Link
            href="/about"
            className="inline-block px-7 py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-extrabold text-xs uppercase rounded-xl transition border border-emerald-200"
          >
            Read More About Us &rarr;
          </Link>
        </div>

        <div className="space-y-4">
          <Link
            href="/facilities"
            className="flex items-center justify-between p-5 bg-white hover:bg-emerald-50/50 border border-emerald-100 rounded-2xl shadow-sm transition group"
          >
            <span className="font-bold text-[#064e3b] text-sm group-hover:translate-x-1 transition-transform">
              School Facilities
            </span>
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              &rarr;
            </span>
          </Link>
          <Link
            href="/academics"
            className="flex items-center justify-between p-5 bg-white hover:bg-emerald-50/50 border border-emerald-100 rounded-2xl shadow-sm transition group"
          >
            <span className="font-bold text-[#064e3b] text-sm group-hover:translate-x-1 transition-transform">
              Academics &amp; Programs
            </span>
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              &rarr;
            </span>
          </Link>
          <Link
            href="/admissions"
            className="flex items-center justify-between p-5 bg-white hover:bg-emerald-50/50 border border-emerald-100 rounded-2xl shadow-sm transition group"
          >
            <span className="font-bold text-[#064e3b] text-sm group-hover:translate-x-1 transition-transform">
              Admissions &amp; Enrollment
            </span>
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              &rarr;
            </span>
          </Link>
        </div>
      </section>

      {/* LIVE MULTI-YEAR EVENT GALLERY SECTION (Super Admin Event Photos Only) */}
      <section className="max-w-7xl mx-auto px-6 py-16 space-y-8 border-t border-emerald-100">
        <div className="text-center space-y-3">
          <span className="px-4 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold rounded-full tracking-wide shadow-sm">
            Moments &amp; Memories
          </span>
          <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight uppercase">
            School Event Gallery (All Years)
          </h3>
          <p className="text-slate-600 text-sm max-w-xl mx-auto">
            Click on any event collection below to explore photos across previous and current academic years.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventGroups.length > 0 ? (
            eventGroups.map((groupName) => {
              const firstPhoto = galleryPhotos.find(
                (p) => (p.eventGroup || p.title) === groupName
              );
              const count = galleryPhotos.filter(
                (p) => (p.eventGroup || p.title) === groupName
              ).length;

              return (
                <div
                  key={groupName}
                  onClick={() => {
                    setSelectedEventGroup(groupName);
                    setSelectedYear('All');
                  }}
                  className="bg-white border border-emerald-100 rounded-3xl overflow-hidden shadow-xl shadow-emerald-900/5 group cursor-pointer hover:border-emerald-500 transition"
                >
                  <div className="h-56 bg-emerald-900/10 flex items-center justify-center text-slate-400 font-bold relative overflow-hidden">
                    {firstPhoto?.imageUrl ? (
                      <img
                        src={firstPhoto.imageUrl}
                        alt={groupName}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <span className="text-3xl">🎉</span>
                    )}
                    <span className="absolute bottom-3 left-3 bg-black/70 text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase">
                      {count} {count === 1 ? 'Photo' : 'Photos'} Available
                    </span>
                  </div>
                  <div className="p-5 space-y-1">
                    <h4 className="font-bold text-slate-900 text-base">{groupName}</h4>
                    <p className="text-xs text-emerald-700 font-semibold">
                      Click to view photos across all years &rarr;
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-3 text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200 space-y-2">
              <span className="text-2xl">📷</span>
              <p className="text-slate-500 text-sm font-medium">
                No event photo collections published yet.
              </p>
              <p className="text-xs text-slate-400">
                Management can upload photos via the Super Admin portal.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* EVENT DETAILS MODAL (MULTI-YEAR VIEWER) */}
      {selectedEventGroup && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col relative animate-in zoom-in duration-200">
            <div className="p-6 bg-[#064e3b] text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-300">
                  Multi-Year Event Archive
                </span>
                <h3 className="text-2xl font-black uppercase tracking-tight">
                  {selectedEventGroup}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEventGroup(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="px-6 py-3 bg-emerald-50/60 border-b border-emerald-100 flex items-center gap-2 overflow-x-auto text-xs font-bold">
              <span className="text-slate-500 mr-2">Filter Year:</span>
              <button
                onClick={() => setSelectedYear('All')}
                className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer ${
                  selectedYear === 'All'
                    ? 'bg-[#064e3b] text-white shadow'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Years
              </button>
              {availableYears.map((yr: any) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-[#064e3b] text-white shadow'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Year {yr}
                </button>
              ))}
            </div>

            <div className="p-6 overflow-y-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-4 flex-1">
              {modalPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-sm group"
                >
                  <div className="h-48 bg-slate-200 relative overflow-hidden">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow">
                      {photo.year}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="font-bold text-slate-900 text-sm truncate">{photo.title}</p>
                    <p className="text-[11px] text-emerald-700 font-semibold">{photo.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Statistics Counter Banner */}
      <section className="bg-[#064e3b] text-white py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="max-w-7xl mx-auto text-center space-y-12 relative z-10">
          <h3 className="text-sm font-extrabold tracking-widest uppercase text-emerald-300">
            Srisai Model Schools Institutional Network
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-6 text-center">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-3xl font-black text-emerald-400">22</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 mt-1">
                States
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-3xl font-black text-emerald-400">248</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 mt-1">
                Cities
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-3xl font-black text-emerald-400">40</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 mt-1">
                Years
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-3xl font-black text-emerald-400">950</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 mt-1">
                Schools
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-3xl font-black text-emerald-400">55k</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 mt-1">
                Staff
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-3xl font-black text-emerald-400">950k</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 mt-1">
                Students
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 col-span-2 sm:col-span-1">
              <p className="text-3xl font-black text-emerald-400">1.3M+</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 mt-1">
                Parents
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 px-6 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>&copy; 2026 Srisai Model School Management System. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <Link href="/contact" className="hover:text-white transition">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>

      {/* LOGIN MODAL (Student, Teacher, Basic Admin, Super Admin) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition cursor-pointer z-10"
            >
              ✕
            </button>

            {step === 'select-role' && (
              <div className="p-8 space-y-6">
                <div className="text-center space-y-2 pt-2">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#064e3b] text-white flex items-center justify-center text-2xl shadow-md">
                    🔐
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Portal Login</h3>
                  <p className="text-xs text-slate-500">
                    Select your role to access your dedicated login portal
                  </p>
                </div>

                <form onSubmit={handleRoleSelect} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Who is logging in?
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] transition cursor-pointer"
                    >
                      <option value="Student">🎓 Student</option>
                      <option value="Teacher">👩‍🏫 Teacher</option>
                      <option value="Basic Admin">🛡️ Basic Admin</option>
                      <option value="Super Admin">⚡ Super Admin</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold rounded-xl shadow-lg transition duration-200 cursor-pointer"
                  >
                    Continue to Portal Login &rarr;
                  </button>
                </form>
              </div>
            )}

            {step === 'login-form' && (
              <div className="p-8 space-y-6">
                <div className="text-center space-y-1.5 pt-2 relative">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('select-role');
                      setErrorMessage('');
                    }}
                    className="absolute left-0 top-1 text-xs font-bold text-[#064e3b] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    &larr; Back
                  </button>

                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#064e3b] text-white flex items-center justify-center text-xl shadow-md mb-2">
                    🔑
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    {selectedRole} Portal Login
                  </h3>
                  <p className="text-xs text-slate-500">
                    Srisai Model School Management System
                  </p>
                </div>

                <form onSubmit={handleFinalSignIn} className="space-y-4">
                  {errorMessage && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
                      {errorMessage}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Username or Email</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      placeholder="Enter your username or email"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Enter your password"
                        className="w-full px-4 py-3 pr-16 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1 cursor-pointer"
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 text-[#064e3b] focus:ring-[#064e3b]"
                      />
                      Remember me
                    </label>
                    <a href="#" className="font-semibold text-[#064e3b] hover:underline">
                      Forgot password?
                    </a>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold rounded-xl shadow-lg transition duration-200 cursor-pointer mt-2 disabled:opacity-50"
                  >
                    {isLoading ? 'Verifying Credentials...' : 'Sign In to Portal'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
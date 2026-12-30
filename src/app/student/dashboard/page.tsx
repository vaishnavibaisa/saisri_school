'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface StudentRecord {
  id: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  class: string;
  section: string;
  parentPhone: string;
  feePayments?: any[];
  examResults?: any[];
}

export default function StudentDashboardPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<
    'profile' | 'academics' | 'exams' | 'notifications' | 'fees'
  >('profile');

  const [currentStudent, setCurrentStudent] = useState<StudentRecord | null>(null);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [examResults, setExamResults] = useState<any[]>([]);
  const [feeStructures, setFeeStructures] = useState<any[]>([]);
  const [feePayments, setFeePayments] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const loadStudentPortal = async () => {
      setIsLoading(true);
      setAuthError('');

      try {
        const storedIdentifier =
          typeof window !== 'undefined'
            ? (sessionStorage.getItem('sms_logged_user') || '').trim().toLowerCase()
            : '';

        const [
          meRes,
          studentsRes,
          timetableRes,
          examsRes,
          feesRes,
          noticesRes,
        ] = await Promise.allSettled([
          fetch('/api/auth/me', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/students', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/academics', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/exams', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/fees', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/notifications', { cache: 'no-store', credentials: 'include' }),
        ]);

        let sessionIdentifier = storedIdentifier;
        let sessionUsername = '';
        let sessionStudentId = '';
        let sessionAdmissionNo = '';
        let directStudent: StudentRecord | null = null;
        let meStatus = 0;

        if (meRes.status === 'fulfilled') {
          meStatus = meRes.value.status;
          if (meRes.value.ok) {
            const meData = await meRes.value.json();
            if (meData?.student && meData.student.id) {
              directStudent = meData.student;
            }
            const u = meData?.user || meData;
            if (u) {
              sessionStudentId = String(u.studentId || u.id || '').trim();
              sessionUsername = String(u.username || '').trim().toLowerCase();
              sessionAdmissionNo = String(u.admissionNo || '').trim().toLowerCase();
              const idCandidate = u.admissionNo || u.username || u.email || '';
              if (idCandidate) {
                sessionIdentifier = String(idCandidate).trim().toLowerCase();
              }
            }
          }
        }

        let matched: StudentRecord | null = directStudent;

        if (!matched) {
          let studentList: StudentRecord[] = [];
          if (studentsRes.status === 'fulfilled' && studentsRes.value.ok) {
            const sData = await studentsRes.value.json();
            if (Array.isArray(sData)) studentList = sData;
            else if (Array.isArray(sData?.students)) studentList = sData.students;
          }

          const stripLeadingZeros = (val: string) => val.replace(/^0+/, '') || val;
          const emailPrefix = sessionIdentifier
            ? sessionIdentifier.split('@')[0].trim().toLowerCase()
            : '';
          const prefixDigits = /^student(\d+)$/i.exec(emailPrefix)?.[1] ?? '';

          const findInList = (predicate: (st: StudentRecord) => boolean) =>
            studentList.find(predicate) || null;

          matched =
            (sessionAdmissionNo
              ? findInList(
                  (st) =>
                    st.admissionNo.trim().toLowerCase() === sessionAdmissionNo ||
                    stripLeadingZeros(st.admissionNo.trim().toLowerCase()) ===
                      stripLeadingZeros(sessionAdmissionNo)
                )
              : null) ||
            (emailPrefix
              ? findInList((st) => st.admissionNo.trim().toLowerCase() === emailPrefix)
              : null) ||
            (sessionUsername
              ? findInList((st) => {
                  const first = st.firstName.trim().toLowerCase();
                  const firstWord = first.split(/\s+/)[0] || '';
                  const fullSpace = `${st.firstName} ${st.lastName}`.trim().toLowerCase();
                  const fullCompact = `${st.firstName}${st.lastName}`.trim().toLowerCase();
                  return (
                    first === sessionUsername ||
                    firstWord === sessionUsername ||
                    fullSpace === sessionUsername ||
                    fullCompact === sessionUsername
                  );
                })
              : null) ||
            (emailPrefix
              ? findInList((st) => {
                  const first = st.firstName.trim().toLowerCase();
                  const firstWord = first.split(/\s+/)[0] || '';
                  const fullDot = `${st.firstName}.${st.lastName}`.trim().toLowerCase();
                  const fullCompact = `${st.firstName}${st.lastName}`.trim().toLowerCase();
                  return (
                    first === emailPrefix ||
                    firstWord === emailPrefix ||
                    fullDot === emailPrefix ||
                    fullCompact === emailPrefix
                  );
                })
              : null) ||
            (prefixDigits
              ? findInList(
                  (st) =>
                    stripLeadingZeros(st.admissionNo.trim().toLowerCase()) ===
                    stripLeadingZeros(prefixDigits)
                )
              : null) ||
            (sessionStudentId ? findInList((st) => st.id === sessionStudentId) : null);
        }

        if (!matched) {
          setAuthError(
            meStatus === 401
              ? 'Your login session was not found (401). Please sign in again through the Student Portal login.'
              : 'Unable to verify your student profile. Make sure a Student record exists and matches your login credentials.'
          );
          setIsLoading(false);
          return;
        }

        setCurrentStudent(matched);

        if (Array.isArray(matched.examResults) && matched.examResults.length > 0) {
          setExamResults(matched.examResults);
        }
        if (Array.isArray(matched.feePayments) && matched.feePayments.length > 0) {
          setFeePayments(matched.feePayments);
        }

        if (timetableRes.status === 'fulfilled' && timetableRes.value.ok) {
          const tData = await timetableRes.value.json();
          if (Array.isArray(tData)) setTimetable(tData);
          else if (Array.isArray(tData?.slots)) setTimetable(tData.slots);
        }

        if (examsRes.status === 'fulfilled' && examsRes.value.ok) {
          const eData = await examsRes.value.json();
          if (Array.isArray(eData)) setExamResults(eData);
          else if (Array.isArray(eData?.results)) setExamResults(eData.results);
        }

        if (feesRes.status === 'fulfilled' && feesRes.value.ok) {
          const fData = await feesRes.value.json();
          if (Array.isArray(fData?.structures)) setFeeStructures(fData.structures);
          else if (Array.isArray(fData?.feeStructures)) setFeeStructures(fData.feeStructures);
          if (Array.isArray(fData?.payments)) setFeePayments(fData.payments);
          else if (Array.isArray(fData?.feePayments)) setFeePayments(fData.feePayments);
          if (Array.isArray(fData)) setFeePayments(fData);
        }

        if (noticesRes.status === 'fulfilled' && noticesRes.value.ok) {
          const nData = await noticesRes.value.json();
          if (Array.isArray(nData)) setNotifications(nData);
          else if (Array.isArray(nData?.notifications)) setNotifications(nData.notifications);
        }
      } catch (err) {
        console.error('Student dashboard load error:', err);
        setAuthError('Failed to load your student portal data.');
      } finally {
        setIsLoading(false);
      }
    };

    loadStudentPortal();
  }, []);

  const myAcademics = useMemo(() => {
    if (!currentStudent) return [];
    return timetable.filter(
      (slot) =>
        String(slot.className).toLowerCase() === currentStudent.class.toLowerCase() &&
        String(slot.section).toLowerCase() === currentStudent.section.toLowerCase()
    );
  }, [timetable, currentStudent]);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const myExams = useMemo(() => {
    if (!currentStudent) return [];
    const fromApi = examResults.filter((ex) => ex.studentId === currentStudent.id);
    if (fromApi.length > 0) return fromApi;
    return currentStudent.examResults || [];
  }, [examResults, currentStudent]);

  const overallExamPercentage = useMemo(() => {
    if (myExams.length === 0) return '0.0';
    const obtained = myExams.reduce((sum, r) => sum + Number(r.marksObtained || 0), 0);
    const max = myExams.reduce((sum, r) => sum + Number(r.maxMarks || 0), 0);
    if (max <= 0) return '0.0';
    return ((obtained / max) * 100).toFixed(1);
  }, [myExams]);

  const myNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const target = String(n.target || 'All').toLowerCase();
      return target.includes('all') || target.includes('student');
    });
  }, [notifications]);

  const myFeeStructure = useMemo(() => {
    if (!currentStudent) return null;
    return (
      feeStructures.find(
        (f) => String(f.className).toLowerCase() === currentStudent.class.toLowerCase()
      ) || null
    );
  }, [feeStructures, currentStudent]);

  const myPayments = useMemo(() => {
    if (!currentStudent) return [];
    const fromApi = feePayments.filter((p) => p.studentId === currentStudent.id);
    if (fromApi.length > 0) return fromApi;
    return currentStudent.feePayments || [];
  }, [feePayments, currentStudent]);

  const totalPaid = useMemo(() => {
    return myPayments.reduce((sum, p) => sum + Number(p.amountPaid || 0), 0);
  }, [myPayments]);

  const totalAnnualFee = Number(myFeeStructure?.totalAnnual || 0);
  const balanceDue = Math.max(totalAnnualFee - totalPaid, 0);

  const handleLogout = async () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('sms_logged_user');
    }
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore if logout route isn't present
    }
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-white text-slate-800 flex flex-col font-sans">
      <header className="bg-[#064e3b] text-white px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 shadow-lg sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-black text-base shadow">
            SMS
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold tracking-wide uppercase">
              Student Dashboard
            </h1>
            <p className="text-[11px] text-emerald-300 font-semibold tracking-wider uppercase">
              Srisai Model School • Academic Year 2026–2027
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 transition"
          >
            Home Page
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold transition cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      {currentStudent && (
        <div className="bg-white/95 border-b border-emerald-100 px-6 sm:px-8 shadow-sm">
          <div className="max-w-6xl mx-auto flex items-center gap-2 sm:gap-8 overflow-x-auto text-xs font-extrabold uppercase tracking-wider">
            {[
              { id: 'profile', label: 'My Profile' },
              { id: 'academics', label: 'Academics' },
              { id: 'exams', label: 'Exams & Results' },
              { id: 'notifications', label: `Notifications (${myNotifications.length})` },
              { id: 'fees', label: 'Fees' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 border-b-4 whitespace-nowrap transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-emerald-600 text-[#064e3b]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <main className="max-w-6xl w-full mx-auto px-6 sm:px-8 py-8 flex-1 space-y-8">
        {isLoading ? (
          <div className="bg-white border border-emerald-100 rounded-3xl p-12 text-center text-sm font-semibold text-slate-500">
            Loading your student dashboard...
          </div>
        ) : authError || !currentStudent ? (
          <div className="bg-white border border-red-200 rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
            <p className="text-sm font-bold text-red-600">
              {authError || 'Student account not found.'}
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-3 rounded-xl bg-[#064e3b] text-white text-xs font-extrabold uppercase tracking-wider"
            >
              Return to Portal Login
            </Link>
          </div>
        ) : (
          <>
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#064e3b] text-white font-black text-2xl flex items-center justify-center shadow">
                      {currentStudent.firstName?.[0]}
                      {currentStudent.lastName?.[0]}
                    </div>
                    <div>
                      <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-[#064e3b] text-[11px] font-extrabold uppercase">
                        Admission No: {currentStudent.admissionNo}
                      </span>
                      <h2 className="text-2xl font-black text-slate-900 mt-1">
                        {currentStudent.firstName} {currentStudent.lastName}
                      </h2>
                      <p className="text-xs font-semibold text-slate-500">
                        Srisai Model School • Enrolled Student
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Full Name
                    </p>
                    <p className="text-base font-black text-slate-900 mt-1">
                      {currentStudent.firstName} {currentStudent.lastName}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Admission Number
                    </p>
                    <p className="text-base font-black text-[#064e3b] mt-1">
                      {currentStudent.admissionNo}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Class &amp; Section
                    </p>
                    <p className="text-base font-black text-slate-900 mt-1">
                      Class {currentStudent.class} — Section {currentStudent.section}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Parent Contact Number
                    </p>
                    <p className="text-base font-black text-slate-900 mt-1">
                      {currentStudent.parentPhone}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Exam Average
                    </p>
                    <p className="text-base font-black text-[#064e3b] mt-1">
                      {overallExamPercentage}%
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Fee Balance Due
                    </p>
                    <p className="text-base font-black text-[#064e3b] mt-1">
                      ₹{balanceDue.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'academics' && (
              <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                    Academics &amp; Class Schedule
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold">
                    Class {currentStudent.class} • Section {currentStudent.section}
                  </p>
                </div>

                {myAcademics.length > 0 ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {daysOfWeek.map((day) => {
                      const daySlots = myAcademics.filter(
                        (s) => String(s.dayOfWeek).toLowerCase() === day.toLowerCase()
                      );
                      if (daySlots.length === 0) return null;

                      return (
                        <div
                          key={day}
                          className="rounded-2xl border border-emerald-100 bg-emerald-50/30 p-4 space-y-3"
                        >
                          <h4 className="text-sm font-black uppercase tracking-wider text-[#064e3b] border-b border-emerald-200 pb-2">
                            {day}
                          </h4>
                          <div className="space-y-2">
                            {daySlots.map((slot) => (
                              <div
                                key={slot.id}
                                className="bg-white rounded-xl p-3 border border-slate-200 flex items-center justify-between gap-2"
                              >
                                <div>
                                  <p className="text-xs font-extrabold text-slate-900">
                                    {slot.subject}
                                  </p>
                                  <p className="text-[11px] text-slate-500">{slot.teacherName}</p>
                                </div>
                                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-[#064e3b] text-[10px] font-black whitespace-nowrap">
                                  {slot.period}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-xs text-slate-500">
                    No academic schedule published for Class {currentStudent.class} Section{' '}
                    {currentStudent.section} right now.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'exams' && (
              <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                      Exams &amp; Results
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold">
                      Overall Aggregate: {overallExamPercentage}%
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-xl bg-[#064e3b] hover:bg-emerald-900 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Print Report Card
                  </button>
                </div>

                {myExams.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                          <th className="py-3 px-4 font-extrabold">Exam</th>
                          <th className="py-3 px-4 font-extrabold">Subject</th>
                          <th className="py-3 px-4 font-extrabold">Marks</th>
                          <th className="py-3 px-4 font-extrabold">Percentage</th>
                          <th className="py-3 px-4 font-extrabold">Grade</th>
                          <th className="py-3 px-4 font-extrabold">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {myExams.map((ex) => (
                          <tr key={ex.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-bold text-slate-900">{ex.examName}</td>
                            <td className="py-3 px-4 font-semibold text-slate-800">{ex.subject}</td>
                            <td className="py-3 px-4 font-extrabold text-[#064e3b]">
                              {ex.marksObtained} / {ex.maxMarks}
                            </td>
                            <td className="py-3 px-4 text-slate-700">
                              {Number(ex.percentage || 0).toFixed(1)}%
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                                {ex.grade}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-slate-500">{ex.remarks || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-xs text-slate-500">
                    No exam marks or results have been published for your account yet.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                    School Notifications
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold">
                    Official announcements from School Administration
                  </p>
                </div>

                {myNotifications.length > 0 ? (
                  <div className="space-y-3">
                    {myNotifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-1.5"
                      >
                        <p className="text-sm font-bold text-slate-900">{n.message}</p>
                        <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700">
                          <span>Audience: {n.target || 'All'}</span>
                          {n.createdAt && (
                            <span>{new Date(n.createdAt).toLocaleDateString('en-IN')}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-xs text-slate-500">
                    No active notifications at the moment.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'fees' && (
              <div className="space-y-6">
                <div className="grid sm:grid-cols-3 gap-6">
                  <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-sm">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Total Annual Fee (Class {currentStudent.class})
                    </p>
                    <p className="text-2xl font-black text-slate-900 mt-2">
                      ₹{totalAnnualFee.toLocaleString('en-IN')}
                    </p>
                    {myFeeStructure && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        Tuition: ₹{Number(myFeeStructure.tuitionFee || 0).toLocaleString('en-IN')} • Bus: ₹
                        {Number(myFeeStructure.busFee || 0).toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>

                  <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-sm">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                      Amount Paid
                    </p>
                    <p className="text-2xl font-black text-[#064e3b] mt-2">
                      ₹{totalPaid.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {myPayments.length} {myPayments.length === 1 ? 'payment' : 'payments'} verified
                    </p>
                  </div>

                  <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-sm">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                      Remaining Due
                    </p>
                    <p className="text-2xl font-black text-slate-900 mt-2">
                      ₹{balanceDue.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700 mt-1">
                      {balanceDue === 0 && totalAnnualFee > 0 ? '✓ Fee Cleared' : 'Balance Pending'}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">
                    Payment History &amp; Receipts
                  </h3>

                  {myPayments.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4 font-extrabold">Receipt No</th>
                            <th className="py-3 px-4 font-extrabold">Term</th>
                            <th className="py-3 px-4 font-extrabold">Payment Mode</th>
                            <th className="py-3 px-4 font-extrabold">Amount Paid</th>
                            <th className="py-3 px-4 font-extrabold">Receipt</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {myPayments.map((pay) => (
                            <tr key={pay.id} className="hover:bg-slate-50">
                              <td className="py-3 px-4 font-bold text-slate-900">{pay.receiptNo}</td>
                              <td className="py-3 px-4 text-slate-700">{pay.term}</td>
                              <td className="py-3 px-4 text-slate-600">{pay.paymentMode}</td>
                              <td className="py-3 px-4 font-extrabold text-[#064e3b]">
                                ₹{Number(pay.amountPaid || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => setSelectedReceipt(pay)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] font-bold border border-emerald-200 transition cursor-pointer"
                                >
                                  View / Print
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-8 text-center">
                      No fee payments recorded yet.
                    </p>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {selectedReceipt && currentStudent && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700">
                  Srisai Model School
                </p>
                <h4 className="text-lg font-black text-slate-900">Official Fee Receipt</h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt No:</span>
                <span className="font-bold text-slate-900">{selectedReceipt.receiptNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-bold text-slate-900">
                  {currentStudent.firstName} {currentStudent.lastName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Admission No:</span>
                <span className="font-bold text-slate-900">{currentStudent.admissionNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Class &amp; Section:</span>
                <span className="font-bold text-slate-900">
                  {currentStudent.class} — {currentStudent.section}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Term:</span>
                <span className="font-bold text-slate-900">{selectedReceipt.term}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Mode:</span>
                <span className="font-bold text-slate-900">{selectedReceipt.paymentMode}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-bold text-slate-700">Amount Paid:</span>
                <span className="font-black text-[#064e3b]">
                  ₹{Number(selectedReceipt.amountPaid || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl bg-[#064e3b] hover:bg-emerald-900 text-white text-xs font-bold transition cursor-pointer"
              >
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs">
        &copy; 2026 Srisai Model School Management System. All rights reserved.
      </footer>
    </div>
  );
}
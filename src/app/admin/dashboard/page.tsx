'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function BasicAdminDashboard() {
  const router = useRouter();

  const [activeMenu, setActiveMenu] = useState<
    'Overview' | 'Admissions & Students' | 'Fee Desk' | 'Records Lookup' | 'Notices & Events'
  >('Overview');

  const [adminUser, setAdminUser] = useState<{
    email?: string;
    username?: string;
    role?: string;
  } | null>(null);
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [feeStructures, setFeeStructures] = useState<any[]>([]);
  const [feePayments, setFeePayments] = useState<any[]>([]);
  const [examResults, setExamResults] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);

  // Student Class & Section Lookup
  const [studentFilterClass, setStudentFilterClass] = useState('');
  const [studentFilterSection, setStudentFilterSection] = useState('');

  // Fee Collection (against Super Admin's fee structures)
  const [filterClass, setFilterClass] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [collectingStudent, setCollectingStudent] = useState<any | null>(null);
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [feeTerm, setFeeTerm] = useState('Term 1');
  const [feeRemarks, setFeeRemarks] = useState('');

  // Read-Only Student Academic & Attendance Lookup (Class -> Section -> Student)
  const [lookupClass, setLookupClass] = useState('');
  const [lookupSection, setLookupSection] = useState('');
  const [lookupStudentId, setLookupStudentId] = useState('');

  const loadFrontOfficeData = async () => {
    setIsLoading(true);
    setAuthError('');

    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store', credentials: 'include' });
      if (meRes.status === 401 || meRes.status === 403) {
        setAuthError('Please sign in with your Basic Admin account to access this portal.');
        setIsLoading(false);
        return;
      }

      if (meRes.ok) {
        const meData = await meRes.json();
        const roleUpper = String(meData?.user?.role || '').toUpperCase();
        if (
          roleUpper &&
          !['ADMIN', 'ADMIN_1', 'ADMIN_2', 'BASIC_ADMIN', 'ADMIN_4'].includes(roleUpper)
        ) {
          setAuthError('Access restricted to authorized school administration.');
          setIsLoading(false);
          return;
        }
        setAdminUser(meData?.user || null);
      }

      const [stRes, tcRes, feeRes, exRes, ntRes, evRes, inqRes] = await Promise.allSettled([
        fetch('/api/students', { cache: 'no-store', credentials: 'include' }),
        fetch('/api/teachers', { cache: 'no-store', credentials: 'include' }),
        fetch('/api/fees', { cache: 'no-store', credentials: 'include' }),
        fetch('/api/exams', { cache: 'no-store', credentials: 'include' }),
        fetch('/api/notifications', { cache: 'no-store', credentials: 'include' }),
        fetch('/api/events', { cache: 'no-store', credentials: 'include' }),
        fetch('/api/admissions', { cache: 'no-store', credentials: 'include' }),
      ]);

      if (stRes.status === 'fulfilled' && stRes.value.ok) {
        const d = await stRes.value.json();
        if (Array.isArray(d)) setStudents(d);
      }
      if (tcRes.status === 'fulfilled' && tcRes.value.ok) {
        const d = await tcRes.value.json();
        if (Array.isArray(d)) setTeachers(d);
      }
      if (feeRes.status === 'fulfilled' && feeRes.value.ok) {
        const d = await feeRes.value.json();
        if (Array.isArray(d?.structures)) setFeeStructures(d.structures);
        if (Array.isArray(d?.payments)) setFeePayments(d.payments);
      }
      if (exRes.status === 'fulfilled' && exRes.value.ok) {
        const d = await exRes.value.json();
        if (Array.isArray(d)) setExamResults(d);
      }
      if (ntRes.status === 'fulfilled' && ntRes.value.ok) {
        const d = await ntRes.value.json();
        if (Array.isArray(d)) setNotifications(d);
      }
      if (evRes.status === 'fulfilled' && evRes.value.ok) {
        const d = await evRes.value.json();
        if (Array.isArray(d)) setEvents(d);
      }
      if (inqRes.status === 'fulfilled' && inqRes.value.ok) {
        const d = await inqRes.value.json();
        if (Array.isArray(d)) setInquiries(d);
        else if (Array.isArray(d?.inquiries)) setInquiries(d.inquiries);
      }
    } catch (err) {
      console.error('Basic admin load error:', err);
      setAuthError('Unable to load front-office dashboard data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFrontOfficeData();
  }, []);

  const handleInquiryAction = async (id: string, action: 'APPROVED' | 'REJECTED') => {
    setStatusMessage('');
    try {
      const res = await fetch('/api/admissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id, status: action }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatusMessage(`Admission inquiry marked as ${action.toLowerCase()}.`);
        loadFrontOfficeData();
      } else {
        setStatusMessage(data?.message || 'Unable to update inquiry status.');
      }
    } catch {
      setStatusMessage('Network error updating admission inquiry.');
    }
  };

  const handleStudentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      admissionNo: formData.get('admissionNo'),
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      class: formData.get('class'),
      section: formData.get('section'),
      parentPhone: formData.get('parentPhone'),
    };

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const credText = data.credentials
          ? ` Login: ${data.credentials.email} | Admission No: ${data.credentials.admissionNo} | Password: ${data.credentials.password}`
          : '';
        setStatusMessage(`Student onboarded successfully!${credText}`);
        form.reset();
        loadFrontOfficeData();
      } else {
        setStatusMessage(data.message || 'Failed to register student.');
      }
    } catch {
      setStatusMessage('Network error registering student.');
    }
  };

  const handleFeePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectingStudent) return;
    try {
      const res = await fetch('/api/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          type: 'payment',
          studentId: collectingStudent.id,
          amountPaid,
          paymentMode,
          term: feeTerm,
          remarks: feeRemarks,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage(
          `Receipt ${data.payment.receiptNo} generated for ${collectingStudent.firstName} ${collectingStudent.lastName}!`
        );
        setCollectingStudent(null);
        setAmountPaid('');
        setFeeRemarks('');
        loadFrontOfficeData();
      } else {
        setStatusMessage(data.message || 'Failed to record payment.');
      }
    } catch {
      setStatusMessage('Network error recording payment.');
    }
  };

  const handlePrintReceipt = (pay: any) => {
    const printWindow = window.open('', '_blank', 'width=600,height=650');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head><title>Receipt ${pay.receiptNo}</title></head>
        <body style="font-family: sans-serif; padding: 32px; color: #0f172a;">
          <h2 style="margin: 0; color: #064e3b;">SRISAI MODEL SCHOOL</h2>
          <p style="margin: 4px 0 20px; font-size: 12px; color: #64748b;">Official Front-Office Fee Receipt</p>
          <hr />
          <p><strong>Receipt No:</strong> ${pay.receiptNo}</p>
          <p><strong>Date:</strong> ${new Date(pay.paidAt).toLocaleDateString('en-IN')}</p>
          <p><strong>Student Name:</strong> ${pay.student ? `${pay.student.firstName} ${pay.student.lastName}` : 'N/A'}</p>
          <p><strong>Admission No:</strong> ${pay.student?.admissionNo || '-'}</p>
          <p><strong>Class & Section:</strong> ${pay.student ? `${pay.student.class}-${pay.student.section}` : '-'}</p>
          <p><strong>Term:</strong> ${pay.term}</p>
          <p><strong>Payment Mode:</strong> ${pay.paymentMode}</p>
          <h3 style="color: #064e3b; margin-top: 20px;">Amount Paid: ₹${Number(pay.amountPaid || 0).toLocaleString('en-IN')}</h3>
          ${pay.remarks ? `<p style="font-size: 12px;"><strong>Remarks:</strong> ${pay.remarks}</p>` : ''}
          <hr style="margin-top: 24px;" />
          <p style="font-size: 11px; color: #64748b;">Computer-generated receipt — Srisai Model School</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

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

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayCollected = feePayments
    .filter((p) => String(p.paidAt || '').slice(0, 10) === todayStr)
    .reduce((sum, p) => sum + (Number(p.amountPaid) || 0), 0);

  const pendingInquiriesCount = inquiries.filter(
    (inq) => String(inq.status || 'PENDING').toUpperCase() === 'PENDING'
  ).length;

  const studentClasses = Array.from(
    new Set(students.map((s) => s.class?.trim()).filter(Boolean))
  ).sort();

  const studentSectionsForClass = Array.from(
    new Set(
      students
        .filter((s) => !studentFilterClass || s.class?.trim() === studentFilterClass)
        .map((s) => s.section?.trim())
        .filter(Boolean)
    )
  ).sort();

  const filteredStudents = students.filter((st) => {
    if (!studentFilterClass && !studentFilterSection) return false;
    const clsOk = !studentFilterClass || st.class?.trim() === studentFilterClass;
    const secOk = !studentFilterSection || st.section?.trim() === studentFilterSection;
    return clsOk && secOk;
  });

  const uniqueFeeClasses = Array.from(
    new Set([
      ...students.map((s) => s.class?.trim()).filter(Boolean),
      ...feeStructures.map((f) => f.className?.trim()).filter(Boolean),
    ])
  ).sort();

  const availableFeeSections = Array.from(
    new Set(
      students
        .filter((s) => !filterClass || s.class?.trim() === filterClass)
        .map((s) => s.section?.trim())
        .filter(Boolean)
    )
  ).sort();

  const getStudentFeeSummary = (student: any) => {
    const structure = feeStructures.find(
      (fs) => fs.className?.trim().toLowerCase() === student.class?.trim().toLowerCase()
    );
    const totalAnnual = structure ? Number(structure.totalAnnual) : 0;
    const paid = feePayments
      .filter((p) => p.studentId === student.id)
      .reduce((sum, p) => sum + (Number(p.amountPaid) || 0), 0);
    const due = Math.max(0, totalAnnual - paid);
    return { structure, totalAnnual, paid, due };
  };

  const filteredFeeRoster = students.filter((st) => {
    if (!filterClass) return false;
    const clsOk = st.class?.trim() === filterClass;
    const secOk = !filterSection || st.section?.trim() === filterSection;
    return clsOk && secOk;
  });

  const lookupClasses = Array.from(
    new Set(students.map((s) => s.class?.trim()).filter(Boolean))
  ).sort();

  const lookupSections = Array.from(
    new Set(
      students
        .filter((s) => !lookupClass || s.class?.trim() === lookupClass)
        .map((s) => s.section?.trim())
        .filter(Boolean)
    )
  ).sort();

  const lookupStudents = students.filter((st) => {
    const clsOk = !lookupClass || st.class?.trim() === lookupClass;
    const secOk = !lookupSection || st.section?.trim() === lookupSection;
    return clsOk && secOk;
  });

  const selectedLookupStudent =
    lookupStudents.find((s) => s.id === lookupStudentId) ||
    lookupStudents[0] ||
    students.find((s) => s.id === lookupStudentId) ||
    students[0] ||
    null;

  const lookupAttendance = selectedLookupStudent?.attendances || [];
  const lookupExams = examResults.filter((ex) => ex.studentId === selectedLookupStudent?.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-white text-slate-800 flex flex-col font-sans">
      <header className="bg-[#064e3b] text-white px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 shadow-lg sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-black text-base shadow">
            SMS
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold tracking-wide uppercase">
              Front-Office Desk
            </h1>
            <p className="text-[11px] text-emerald-300 font-semibold tracking-wider uppercase">
              Srisai Model School • Basic Admin
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          {adminUser?.email && (
            <span className="hidden sm:inline-block px-3.5 py-2 rounded-xl bg-white/10 text-emerald-200 border border-white/10">
              {adminUser.email}
            </span>
          )}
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

      {isLoading ? (
        <main className="max-w-6xl w-full mx-auto px-6 sm:px-8 py-12 flex-1">
          <div className="bg-white border border-emerald-100 rounded-3xl p-12 text-center text-sm font-semibold text-slate-500">
            Loading Basic Admin front-office desk...
          </div>
        </main>
      ) : authError ? (
        <main className="max-w-6xl w-full mx-auto px-6 sm:px-8 py-12 flex-1">
          <div className="bg-white border border-red-200 rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
            <p className="text-sm font-bold text-red-600">{authError}</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 rounded-xl bg-[#064e3b] text-white text-xs font-extrabold uppercase tracking-wider"
            >
              Return to Portal Login
            </Link>
          </div>
        </main>
      ) : (
        <div className="flex flex-1">
          <aside className="w-64 bg-white border-r border-emerald-100 p-5 space-y-1.5 hidden md:block shrink-0">
            {[
              { name: 'Overview', icon: '📋' },
              { name: 'Admissions & Students', icon: '🎓' },
              { name: 'Fee Desk', icon: '💳' },
              { name: 'Records Lookup', icon: '🔍' },
              { name: 'Notices & Events', icon: '📢' },
            ].map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setActiveMenu(item.name as any);
                  setStatusMessage('');
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer text-left ${
                  activeMenu === item.name
                    ? 'bg-[#064e3b] text-white shadow'
                    : 'text-slate-600 hover:bg-emerald-50/70 hover:text-emerald-900'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </button>
            ))}
          </aside>

          <main className="flex-1 p-6 sm:p-8 overflow-y-auto space-y-6 max-w-6xl mx-auto w-full">
            <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[11px] font-extrabold uppercase text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Basic Admin • Operational Scope
                </span>
                <h2 className="text-2xl font-black text-slate-900 uppercase mt-2">
                  {activeMenu}
                </h2>
              </div>
            </div>

            {statusMessage && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold">
                {statusMessage}
              </div>
            )}

            {activeMenu === 'Overview' && (
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-sm">
                  <p className="text-xs font-extrabold uppercase text-slate-400">Enrolled Students</p>
                  <p className="text-3xl font-black text-[#064e3b] mt-2">{students.length}</p>
                </div>
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-sm">
                  <p className="text-xs font-extrabold uppercase text-slate-400">Today&apos;s Collections</p>
                  <p className="text-3xl font-black text-emerald-700 mt-2">
                    ₹{todayCollected.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-sm">
                  <p className="text-xs font-extrabold uppercase text-slate-400">Pending Inquiries</p>
                  <p className="text-3xl font-black text-amber-700 mt-2">{pendingInquiriesCount}</p>
                </div>
              </div>
            )}

            {activeMenu === 'Admissions & Students' && (
              <div className="space-y-6">
                {inquiries.length > 0 && (
                  <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
                    <h3 className="text-lg font-black text-slate-900 uppercase">
                      Admission Inquiries ({inquiries.length})
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                            <th className="py-2.5 px-3">Applicant</th>
                            <th className="py-2.5 px-3">Class</th>
                            <th className="py-2.5 px-3">Phone</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {inquiries.map((inq) => (
                            <tr key={inq.id}>
                              <td className="py-3 px-3 font-bold text-slate-900">
                                {inq.studentName || inq.name || 'Applicant'}
                              </td>
                              <td className="py-3 px-3">{inq.class || inq.targetClass || '-'}</td>
                              <td className="py-3 px-3">{inq.phone || inq.parentPhone || '-'}</td>
                              <td className="py-3 px-3 font-bold">{inq.status || 'PENDING'}</td>
                              <td className="py-3 px-3 text-right space-x-2">
                                <button
                                  type="button"
                                  onClick={() => handleInquiryAction(inq.id, 'APPROVED')}
                                  className="px-3 py-1 rounded-lg bg-emerald-50 text-[#064e3b] hover:bg-emerald-100 font-bold cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInquiryAction(inq.id, 'REJECTED')}
                                  className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold cursor-pointer"
                                >
                                  Decline
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-5">
                  <h3 className="text-lg font-black text-slate-900 uppercase">New Student Onboarding</h3>
                  <form onSubmit={handleStudentSubmit} className="grid sm:grid-cols-3 gap-4 text-sm">
                    <input
                      name="admissionNo"
                      placeholder="Admission No (e.g. 05)"
                      required
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50"
                    />
                    <input
                      name="firstName"
                      placeholder="First Name"
                      required
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50"
                    />
                    <input
                      name="lastName"
                      placeholder="Last Name"
                      required
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50"
                    />
                    <input
                      name="class"
                      placeholder="Class (e.g. 10)"
                      required
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50"
                    />
                    <input
                      name="section"
                      placeholder="Section (e.g. A)"
                      required
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50"
                    />
                    <input
                      name="parentPhone"
                      placeholder="Parent Phone"
                      required
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-3 py-3 bg-[#064e3b] hover:bg-emerald-900 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
                    >
                      Onboard Student &amp; Provision Login
                    </button>
                  </form>
                </div>

                <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-5">
                  <h3 className="text-lg font-black text-slate-900 uppercase">Student Roster Lookup</h3>
                  <div className="grid sm:grid-cols-2 gap-4 text-xs">
                    <select
                      value={studentFilterClass}
                      onChange={(e) => {
                        setStudentFilterClass(e.target.value);
                        setStudentFilterSection('');
                      }}
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50 font-bold"
                    >
                      <option value="">-- Choose Class --</option>
                      {studentClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          Class {cls}
                        </option>
                      ))}
                    </select>
                    <select
                      value={studentFilterSection}
                      onChange={(e) => setStudentFilterSection(e.target.value)}
                      disabled={!studentFilterClass}
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50 font-bold disabled:opacity-50"
                    >
                      <option value="">All Sections</option>
                      {studentSectionsForClass.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>

                  {studentFilterClass && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                            <th className="py-2.5 px-3">Admission No</th>
                            <th className="py-2.5 px-3">Student Name</th>
                            <th className="py-2.5 px-3">Class &amp; Section</th>
                            <th className="py-2.5 px-3">Parent Phone</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredStudents.map((st) => (
                            <tr key={st.id}>
                              <td className="py-3 px-3 font-bold text-[#064e3b]">{st.admissionNo}</td>
                              <td className="py-3 px-3 font-bold text-slate-900">
                                {st.firstName} {st.lastName}
                              </td>
                              <td className="py-3 px-3">
                                {st.class} — {st.section}
                              </td>
                              <td className="py-3 px-3">{st.parentPhone}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeMenu === 'Fee Desk' && (
              <div className="space-y-6">
                {feeStructures.length > 0 && (
                  <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-black text-slate-900 uppercase">
                        Class Fee Structures (Read-Only)
                      </h3>
                      <span className="text-[11px] font-bold text-slate-500">
                        Managed by Super Admin
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                            <th className="py-2.5 px-3">Class</th>
                            <th className="py-2.5 px-3">Tuition Fee</th>
                            <th className="py-2.5 px-3">Bus Fee</th>
                            <th className="py-2.5 px-3">Annual Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {feeStructures.map((fs) => (
                            <tr key={fs.id}>
                              <td className="py-3 px-3 font-bold text-[#064e3b]">
                                Class {fs.className}
                              </td>
                              <td className="py-3 px-3">
                                ₹{Number(fs.tuitionFee || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-3">
                                ₹{Number(fs.busFee || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-3 font-extrabold text-slate-900">
                                ₹{Number(fs.totalAnnual || 0).toLocaleString('en-IN')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-5">
                  <h3 className="text-lg font-black text-slate-900 uppercase">Collect Student Fee</h3>
                  <div className="grid sm:grid-cols-2 gap-4 text-xs">
                    <select
                      value={filterClass}
                      onChange={(e) => {
                        setFilterClass(e.target.value);
                        setFilterSection('');
                        setCollectingStudent(null);
                      }}
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50 font-bold"
                    >
                      <option value="">-- Choose Class --</option>
                      {uniqueFeeClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          Class {cls}
                        </option>
                      ))}
                    </select>
                    <select
                      value={filterSection}
                      onChange={(e) => setFilterSection(e.target.value)}
                      disabled={!filterClass}
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50 font-bold disabled:opacity-50"
                    >
                      <option value="">All Sections</option>
                      {availableFeeSections.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>

                  {collectingStudent && (
                    <form
                      onSubmit={handleFeePaymentSubmit}
                      className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 grid sm:grid-cols-4 gap-3 text-xs"
                    >
                      <input
                        type="number"
                        min="1"
                        value={amountPaid}
                        onChange={(e) => setAmountPaid(e.target.value)}
                        placeholder="Amount (₹)"
                        required
                        className="p-2.5 rounded-xl border border-slate-300 bg-white"
                      />
                      <select
                        value={feeTerm}
                        onChange={(e) => setFeeTerm(e.target.value)}
                        className="p-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="Term 1">Term 1</option>
                        <option value="Term 2">Term 2</option>
                        <option value="Term 3">Term 3</option>
                        <option value="Full Annual">Full Annual</option>
                      </select>
                      <select
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                        className="p-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Cash">Cash</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>
                      <input
                        value={feeRemarks}
                        onChange={(e) => setFeeRemarks(e.target.value)}
                        placeholder="Remarks"
                        className="p-2.5 rounded-xl border border-slate-300 bg-white"
                      />
                      <button
                        type="submit"
                        className="sm:col-span-4 py-2.5 bg-[#064e3b] text-white font-extrabold uppercase rounded-xl cursor-pointer"
                      >
                        Record Payment &amp; Generate Receipt
                      </button>
                    </form>
                  )}

                  {filterClass && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                            <th className="py-2.5 px-3">Adm No</th>
                            <th className="py-2.5 px-3">Student</th>
                            <th className="py-2.5 px-3">Paid</th>
                            <th className="py-2.5 px-3">Due</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredFeeRoster.map((st) => {
                            const { paid, due } = getStudentFeeSummary(st);
                            return (
                              <tr key={st.id}>
                                <td className="py-3 px-3 font-bold text-[#064e3b]">{st.admissionNo}</td>
                                <td className="py-3 px-3 font-bold">
                                  {st.firstName} {st.lastName}
                                </td>
                                <td className="py-3 px-3 text-emerald-700 font-bold">
                                  ₹{paid.toLocaleString('en-IN')}
                                </td>
                                <td className="py-3 px-3 font-bold">
                                  ₹{due.toLocaleString('en-IN')}
                                </td>
                                <td className="py-3 px-3 text-right">
                                  {due > 0 ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCollectingStudent(st);
                                        setAmountPaid(String(due));
                                      }}
                                      className="px-3 py-1 rounded-lg bg-[#064e3b] text-white font-bold cursor-pointer"
                                    >
                                      Collect
                                    </button>
                                  ) : (
                                    <span className="text-[11px] font-bold text-emerald-700">
                                      Cleared
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
                  <h3 className="text-lg font-black text-slate-900 uppercase">
                    Issued Receipts ({feePayments.length})
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                          <th className="py-2.5 px-3">Receipt No</th>
                          <th className="py-2.5 px-3">Student</th>
                          <th className="py-2.5 px-3">Term</th>
                          <th className="py-2.5 px-3">Amount</th>
                          <th className="py-2.5 px-3 text-right">Print</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {feePayments.map((pay) => (
                          <tr key={pay.id}>
                            <td className="py-3 px-3 font-bold text-[#064e3b]">{pay.receiptNo}</td>
                            <td className="py-3 px-3 font-bold text-slate-900">
                              {pay.student
                                ? `${pay.student.firstName} ${pay.student.lastName}`
                                : 'N/A'}
                            </td>
                            <td className="py-3 px-3">{pay.term}</td>
                            <td className="py-3 px-3 font-bold text-emerald-700">
                              ₹{Number(pay.amountPaid || 0).toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => handlePrintReceipt(pay)}
                                className="px-3 py-1 rounded-lg bg-emerald-50 text-[#064e3b] hover:bg-emerald-100 font-bold cursor-pointer"
                              >
                                Print
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeMenu === 'Records Lookup' && (
              <div className="space-y-6">
                <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-black text-slate-900 uppercase">
                      Student Attendance &amp; Marks (Read-Only)
                    </h3>
                    <span className="text-[11px] font-bold text-slate-500">Read-Only Lookup</span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 text-xs">
                    <select
                      value={lookupClass}
                      onChange={(e) => {
                        setLookupClass(e.target.value);
                        setLookupSection('');
                        setLookupStudentId('');
                      }}
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50 font-bold"
                    >
                      <option value="">All Classes</option>
                      {lookupClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          Class {cls}
                        </option>
                      ))}
                    </select>

                    <select
                      value={lookupSection}
                      onChange={(e) => {
                        setLookupSection(e.target.value);
                        setLookupStudentId('');
                      }}
                      disabled={!lookupClass}
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50 font-bold disabled:opacity-50"
                    >
                      <option value="">All Sections</option>
                      {lookupSections.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>

                    <select
                      value={selectedLookupStudent?.id || ''}
                      onChange={(e) => setLookupStudentId(e.target.value)}
                      className="p-3 rounded-xl border border-slate-300 bg-slate-50 font-bold"
                    >
                      {lookupStudents.length > 0 ? (
                        lookupStudents.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.admissionNo} — {st.firstName} {st.lastName} ({st.class}-{st.section})
                          </option>
                        ))
                      ) : (
                        <option value="">No students in selected class/section</option>
                      )}
                    </select>
                  </div>

                  {selectedLookupStudent ? (
                    <div className="grid sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-extrabold uppercase text-slate-500">
                            Attendance Entries ({lookupAttendance.length})
                          </p>
                          <span className="font-bold text-slate-700">
                            {selectedLookupStudent.firstName} {selectedLookupStudent.lastName} (
                            {selectedLookupStudent.class}-{selectedLookupStudent.section})
                          </span>
                        </div>
                        {lookupAttendance.length > 0 ? (
                          lookupAttendance.slice(0, 10).map((att: any) => (
                            <div
                              key={att.id}
                              className="flex justify-between py-1.5 border-b border-slate-100 last:border-b-0"
                            >
                              <span>{String(att.date || '').slice(0, 10)}</span>
                              <span className="font-bold text-[#064e3b]">{att.status}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-slate-400">No attendance rows recorded.</p>
                        )}
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <p className="font-extrabold uppercase text-slate-500">
                          Exam Marks ({lookupExams.length})
                        </p>
                        {lookupExams.length > 0 ? (
                          lookupExams.slice(0, 10).map((ex: any) => (
                            <div
                              key={ex.id}
                              className="flex justify-between py-1.5 border-b border-slate-100 last:border-b-0"
                            >
                              <span>
                                {ex.examName} • {ex.subject}
                              </span>
                              <span className="font-bold text-slate-900">
                                {ex.marksObtained}/{ex.maxMarks} ({ex.grade})
                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="text-slate-400">No exam records available.</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No students available to inspect.</p>
                  )}
                </div>

                <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black text-slate-900 uppercase">
                      Faculty Directory ({teachers.length})
                    </h3>
                    <span className="text-[11px] font-bold text-slate-500">Read-Only</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                          <th className="py-2.5 px-3">Emp ID</th>
                          <th className="py-2.5 px-3">Name</th>
                          <th className="py-2.5 px-3">Subject</th>
                          <th className="py-2.5 px-3">Email</th>
                          <th className="py-2.5 px-3">Phone</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {teachers.map((tc) => (
                          <tr key={tc.id}>
                            <td className="py-3 px-3 font-bold text-[#064e3b]">{tc.employeeId}</td>
                            <td className="py-3 px-3 font-bold text-slate-900">{tc.name}</td>
                            <td className="py-3 px-3">{tc.subject}</td>
                            <td className="py-3 px-3">{tc.email}</td>
                            <td className="py-3 px-3">{tc.phone}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeMenu === 'Notices & Events' && (
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black text-slate-900 uppercase">
                      Notices ({notifications.length})
                    </h3>
                    <span className="text-[11px] font-bold text-slate-500">Read-Only</span>
                  </div>
                  {notifications.length > 0 ? (
                    <div className="space-y-2.5">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs"
                        >
                          <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            {item.target}
                          </span>
                          <p className="font-medium text-slate-800 mt-1.5">{item.message}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No active notifications.</p>
                  )}
                </div>

                <div className="bg-white border border-emerald-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black text-slate-900 uppercase">
                      School Events ({events.length})
                    </h3>
                    <span className="text-[11px] font-bold text-slate-500">Read-Only</span>
                  </div>
                  {events.length > 0 ? (
                    <div className="space-y-2.5">
                      {events.map((ev) => (
                        <div
                          key={ev.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs"
                        >
                          <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            {ev.category} • {ev.date}
                          </span>
                          <p className="font-bold text-slate-900 mt-1.5">{ev.title}</p>
                          {ev.description && (
                            <p className="text-slate-500 mt-0.5">{ev.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No upcoming events scheduled.</p>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs">
        &copy; 2026 Srisai Model School Management System. All rights reserved.
      </footer>
    </div>
  );
}
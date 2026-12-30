'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ExamMarksModule, { getSubjectsForClass } from '@/components/ExamMarksModule';
import AttendanceModule from '@/components/AttendanceModule';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DEFAULT_PERIODS = [
  'Period 1 (09:00 - 09:45)',
  'Period 2 (09:45 - 10:30)',
  'Period 3 (10:45 - 11:30)',
  'Period 4 (11:30 - 12:15)',
  'Period 5 (01:00 - 01:45)',
  'Period 6 (01:45 - 02:30)',
  'Period 7 (02:45 - 03:30)',
];

const AVAILABLE_CLASSES = [
  'LKGA',
  'LKGB',
  'UKGA',
  'UKGB',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
];

function normalizeClasses(val: unknown): string[] {
  if (Array.isArray(val)) {
    return Array.from(
      new Set(
        val
          .map((item) => String(item || '').trim().replace(/^class\s*/i, ''))
          .filter(Boolean)
      )
    );
  }
  if (typeof val === 'string') {
    return Array.from(
      new Set(
        val
          .split(',')
          .map((item) => item.trim().replace(/^class\s*/i, ''))
          .filter(Boolean)
      )
    );
  }
  return [];
}

export default function SuperAdminDashboard() {
  const [activeMenu, setActiveMenu] = useState<
    | 'Dashboard'
    | 'Students Dashboard'
    | 'Teachers Dashboard'
    | 'Attendance'
    | 'Academics'
    | 'Exams & Results'
    | 'Fees'
    | 'Notifications'
    | 'Events'
    | 'Website Management'
  >('Dashboard');

  // Live Database States
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [feeStructures, setFeeStructures] = useState<any[]>([]);
  const [feePayments, setFeePayments] = useState<any[]>([]);
  const [examResults, setExamResults] = useState<any[]>([]);
  const [galleryPhotos, setGalleryPhotos] = useState<any[]>([]);
  const [timetableSlots, setTimetableSlots] = useState<any[]>([]);
  const [statusMessage, setStatusMessage] = useState('');

  // Teacher Assigned Classes States
  const [newTeacherClasses, setNewTeacherClasses] = useState<string[]>([]);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [editingTeacherClasses, setEditingTeacherClasses] = useState<string[]>([]);
  const [savingTeacherClasses, setSavingTeacherClasses] = useState(false);

  // Students Dashboard Class & Section Filter States
  const [studentFilterClass, setStudentFilterClass] = useState('');
  const [studentFilterSection, setStudentFilterSection] = useState('');

  // Academics & Timetable States
  const [acadClass, setAcadClass] = useState('');
  const [acadSection, setAcadSection] = useState('');
  const [acadDay, setAcadDay] = useState('Monday');
  const [acadPeriod, setAcadPeriod] = useState(DEFAULT_PERIODS[0]);
  const [acadSubject, setAcadSubject] = useState('');
  const [acadTeacher, setAcadTeacher] = useState('');

  // Class Fee Structure Form States
  const [feeClassName, setFeeClassName] = useState('');
  const [tuitionFee, setTuitionFee] = useState('');
  const [busFee, setBusFee] = useState('');

  // Class & Section Roster Filter + Fee Collection States
  const [filterClass, setFilterClass] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [collectingStudent, setCollectingStudent] = useState<any | null>(null);
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [feeTerm, setFeeTerm] = useState('Term 1');
  const [feeRemarks, setFeeRemarks] = useState('');

  // Multi-Year Gallery Upload & Filter States
  const [eventGroup, setEventGroup] = useState('');
  const [year, setYear] = useState('2026');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cultural');
  const [galleryStatus, setGalleryStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [galleryYearFilter, setGalleryYearFilter] = useState('');

  // Broadcast Notification States
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastTarget, setBroadcastTarget] = useState('All Users');

  // School Events States
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventCategory, setEventCategory] = useState('Academic');
  const [eventDescription, setEventDescription] = useState('');

  const router = useRouter();

  // Fetch all school modules on load
  useEffect(() => {
    fetchStudents();
    fetchTeachers();
    fetchNotifications();
    fetchEvents();
    fetchFees();
    fetchExamResults();
    fetchGallery();
    fetchTimetable();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setStudents(data);
    } catch (err) {
      console.error('Failed to fetch students');
    }
  };

  const fetchTeachers = async () => {
    try {
      const res = await fetch('/api/teachers', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setTeachers(data);
    } catch (err) {
      console.error('Failed to fetch teachers');
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (Array.isArray(data)) setNotifications(data);
    } catch (err) {
      console.error('Failed to fetch notifications');
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events');
      const data = await res.json();
      if (Array.isArray(data)) setEvents(data);
    } catch (err) {
      console.error('Failed to fetch events');
    }
  };

  const fetchFees = async () => {
    try {
      const res = await fetch('/api/fees');
      const data = await res.json();
      if (Array.isArray(data.structures)) setFeeStructures(data.structures);
      if (Array.isArray(data.payments)) setFeePayments(data.payments);
    } catch (err) {
      console.error('Failed to fetch fee records');
    }
  };

  const fetchExamResults = async () => {
    try {
      const res = await fetch('/api/exams');
      const data = await res.json();
      if (Array.isArray(data)) setExamResults(data);
    } catch (err) {
      console.error('Failed to fetch exam results');
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/gallery');
      const data = await res.json();
      if (Array.isArray(data)) setGalleryPhotos(data);
    } catch (err) {
      console.error('Failed to fetch gallery photos');
    }
  };

  const fetchTimetable = async () => {
    try {
      const res = await fetch('/api/academics');
      const data = await res.json();
      if (Array.isArray(data)) setTimetableSlots(data);
    } catch (err) {
      console.error('Failed to fetch timetable');
    }
  };

  const toggleClassInList = (
    cls: string,
    list: string[],
    setList: (next: string[]) => void
  ) => {
    if (list.includes(cls)) {
      setList(list.filter((c) => c !== cls));
    } else {
      setList([...list, cls]);
    }
  };

  // Auto-select first valid subject for chosen Academics class
  const acadSubjectsForClass = acadClass ? getSubjectsForClass(acadClass) : [];
  useEffect(() => {
    if (acadSubjectsForClass.length > 0 && !acadSubjectsForClass.includes(acadSubject)) {
      setAcadSubject(acadSubjectsForClass[0]);
    } else if (acadSubjectsForClass.length === 0) {
      setAcadSubject('');
    }
  }, [acadClass, acadSubjectsForClass, acadSubject]);

  // Handle Timetable Slot Submit
  const handleTimetableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/academics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          className: acadClass,
          section: acadSection,
          dayOfWeek: acadDay,
          period: acadPeriod,
          subject: acadSubject,
          teacherName: acadTeacher,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage(
          `Assigned ${acadSubject} (${acadTeacher}) to Class ${acadClass}-${acadSection} on ${acadDay} • ${acadPeriod}!`
        );
        fetchTimetable();
      } else {
        setStatusMessage(data.message || 'Failed to save timetable slot.');
      }
    } catch (err) {
      setStatusMessage('Network error saving timetable slot.');
    }
  };

  const handleDeleteTimetableSlot = async (id: string) => {
    try {
      await fetch(`/api/academics?id=${id}`, { method: 'DELETE' });
      fetchTimetable();
    } catch (err) {
      console.error('Failed to delete timetable slot');
    }
  };

  // Handle Student Registration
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
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const credText = data.credentials
          ? ` Login: ${data.credentials.email} | Admission No: ${data.credentials.admissionNo} | Password: ${data.credentials.password}`
          : '';
        setStatusMessage(`Student registered successfully!${credText}`);
        form.reset();
        fetchStudents();
      } else {
        setStatusMessage(data.message || 'Failed to register student.');
      }
    } catch (err) {
      setStatusMessage('Network error registering student.');
    }
  };

  // Handle Delete Student
  const handleDeleteStudent = async (id: string) => {
    if (!confirm('Are you sure you want to remove this student?')) return;
    try {
      await fetch(`/api/students?id=${id}`, { method: 'DELETE' });
      fetchStudents();
      fetchFees();
      fetchExamResults();
    } catch (err) {
      console.error('Failed to delete student');
    }
  };

  // Handle Teacher Registration (with assignedClasses)
  const handleTeacherSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      employeeId: formData.get('employeeId'),
      name: formData.get('name'),
      subject: formData.get('subject'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      assignedClasses: newTeacherClasses,
    };

    try {
      const res = await fetch('/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success !== false) {
        setStatusMessage(
          `Teacher added successfully${
            newTeacherClasses.length > 0 ? ` (Assigned Classes: ${newTeacherClasses.join(', ')})` : ''
          }!`
        );
        form.reset();
        setNewTeacherClasses([]);
        fetchTeachers();
      } else {
        setStatusMessage(data.message || data.error || 'Failed to add teacher.');
      }
    } catch (err) {
      setStatusMessage('Network error adding teacher.');
    }
  };

  // Start editing assignedClasses for an existing teacher
  const startEditingTeacherClasses = (tc: any) => {
    setEditingTeacherId(tc.id);
    setEditingTeacherClasses(normalizeClasses(tc.assignedClasses ?? tc.classes));
  };

  // Save updated assignedClasses for an existing teacher
  const handleSaveTeacherClasses = async (tc: any) => {
    setSavingTeacherClasses(true);
    try {
      const res = await fetch('/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: tc.id,
          employeeId: tc.employeeId,
          name: tc.name,
          subject: tc.subject,
          email: tc.email,
          phone: tc.phone,
          assignedClasses: editingTeacherClasses,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success !== false) {
        setStatusMessage(
          `Updated assigned classes for ${tc.name}: ${
            editingTeacherClasses.length > 0 ? editingTeacherClasses.join(', ') : 'None'
          }`
        );
        setEditingTeacherId(null);
        setEditingTeacherClasses([]);
        fetchTeachers();
      } else {
        setStatusMessage(data.message || data.error || 'Failed to update assigned classes.');
      }
    } catch (err) {
      setStatusMessage('Network error updating assigned classes.');
    } finally {
      setSavingTeacherClasses(false);
    }
  };

  // Handle Delete Teacher
  const handleDeleteTeacher = async (id: string) => {
    if (!confirm('Are you sure you want to remove this teacher?')) return;
    try {
      await fetch(`/api/teachers?id=${id}`, { method: 'DELETE' });
      fetchTeachers();
    } catch (err) {
      console.error('Failed to delete teacher');
    }
  };

  // Handle Fee Structure Save
  const handleFeeStructureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'structure',
          className: feeClassName,
          tuitionFee,
          busFee,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage(
          `Fee structure saved for Class ${feeClassName} (Total Annual: ₹${data.structure.totalAnnual.toLocaleString('en-IN')})!`
        );
        setFeeClassName('');
        setTuitionFee('');
        setBusFee('');
        fetchFees();
      } else {
        setStatusMessage(data.message || 'Failed to save fee structure.');
      }
    } catch (err) {
      setStatusMessage('Network error saving fee structure.');
    }
  };

  // Handle Student Fee Payment Collection
  const handleFeePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectingStudent) return;

    try {
      const res = await fetch('/api/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
          `Digital Receipt ${data.payment.receiptNo} generated for ${collectingStudent.firstName} ${collectingStudent.lastName} (₹${data.payment.amountPaid.toLocaleString('en-IN')})!`
        );
        setCollectingStudent(null);
        setAmountPaid('');
        setFeeRemarks('');
        fetchFees();
      } else {
        setStatusMessage(data.message || 'Failed to record fee payment.');
      }
    } catch (err) {
      setStatusMessage('Network error recording payment.');
    }
  };

  // Handle Delete Fee Structure or Payment
  const handleDeleteFeeRecord = async (id: string, type: 'structure' | 'payment') => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    try {
      await fetch(`/api/fees?id=${id}&type=${type}`, { method: 'DELETE' });
      fetchFees();
    } catch (err) {
      console.error('Failed to delete fee record');
    }
  };

  // Print Digital Fee Receipt
  const handlePrintReceipt = (pay: any) => {
    const printWindow = window.open('', '_blank', 'width=600,height=650');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head><title>Receipt ${pay.receiptNo}</title></head>
        <body style="font-family: sans-serif; padding: 32px; color: #0f172a;">
          <h2 style="margin: 0; color: #064e3b;">SRISAI MODEL SCHOOL</h2>
          <p style="margin: 4px 0 20px; font-size: 12px; color: #64748b;">Official Digital Fee Receipt</p>
          <hr />
          <p><strong>Receipt No:</strong> ${pay.receiptNo}</p>
          <p><strong>Date:</strong> ${new Date(pay.paidAt).toLocaleDateString('en-IN')}</p>
          <p><strong>Student Name:</strong> ${pay.student ? `${pay.student.firstName} ${pay.student.lastName}` : 'N/A'}</p>
          <p><strong>Admission No:</strong> ${pay.student?.admissionNo || '-'}</p>
          <p><strong>Class & Section:</strong> ${pay.student ? `${pay.student.class}-${pay.student.section}` : '-'}</p>
          <p><strong>Term:</strong> ${pay.term}</p>
          <p><strong>Payment Mode:</strong> ${pay.paymentMode}</p>
          <h3 style="color: #064e3b; margin-top: 20px;">Amount Paid: ₹${pay.amountPaid.toLocaleString('en-IN')}</h3>
          ${pay.remarks ? `<p style="font-size: 12px;"><strong>Remarks:</strong> ${pay.remarks}</p>` : ''}
          <hr style="margin-top: 24px;" />
          <p style="font-size: 11px; color: #64748b;">Computer-generated receipt — Srisai Model School</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  // Handle Broadcast Notification Submit
  const handleBroadcastSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;

    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: broadcastMsg,
          target: broadcastTarget,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setStatusMessage(`Broadcast sent to [${broadcastTarget}] and saved to database!`);
        setBroadcastMsg('');
        fetchNotifications();
      } else {
        setStatusMessage(data.message || 'Failed to send notification.');
      }
    } catch (err) {
      setStatusMessage('Network error sending notification.');
    }
  };

  // Handle Delete Notification
  const handleDeleteNotification = async (id: string) => {
    try {
      await fetch(`/api/notifications?id=${id}`, { method: 'DELETE' });
      fetchNotifications();
    } catch (err) {
      console.error('Failed to delete notification');
    }
  };

  // Handle Event Submit
  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDate) return;

    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: eventTitle,
          date: eventDate,
          category: eventCategory,
          description: eventDescription,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setStatusMessage(`Event "${eventTitle}" scheduled for ${eventDate}!`);
        setEventTitle('');
        setEventDate('');
        setEventDescription('');
        fetchEvents();
      } else {
        setStatusMessage(data.message || 'Failed to add event.');
      }
    } catch (err) {
      setStatusMessage('Network error scheduling event.');
    }
  };

  // Handle Delete Event
  const handleDeleteEvent = async (id: string) => {
    try {
      await fetch(`/api/events?id=${id}`, { method: 'DELETE' });
      fetchEvents();
    } catch (err) {
      console.error('Failed to delete event');
    }
  };

  // Handle Gallery Upload
  const handleGalleryUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUploading(true);
    setGalleryStatus('');

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem('file') as HTMLInputElement;
    const file = fileInput?.files?.[0];

    if (!file) {
      setGalleryStatus('Please select an image file.');
      setIsUploading(false);
      return;
    }

    const formData = new FormData();
    formData.append('eventGroup', eventGroup);
    formData.append('year', year);
    formData.append('title', title);
    formData.append('category', category);
    formData.append('file', file);

    try {
      const res = await fetch('/api/gallery', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setGalleryStatus(`Photo uploaded successfully under [${eventGroup} - Year ${year}]!`);
        setEventGroup('');
        setTitle('');
        form.reset();
        fetchGallery();
      } else {
        setGalleryStatus(data.message || 'Upload failed.');
      }
    } catch (err) {
      setGalleryStatus('Network error during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Delete Gallery Photo
  const handleDeleteGalleryPhoto = async (id: string) => {
    if (!confirm('Remove this photo from the multi-year gallery?')) return;
    try {
      const res = await fetch(`/api/gallery?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setGalleryPhotos((prev) => prev.filter((photo) => photo.id !== id));
        setGalleryStatus('Photo deleted from archive.');
      } else {
        setGalleryStatus(data.message || 'Failed to delete photo.');
      }
    } catch (err) {
      setGalleryStatus('Network error while deleting photo.');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore if logout route isn't present
    }
    router.push('/');
  };

  // Students Dashboard Class & Section Filter Helpers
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

  const totalStudentsInSelectedClass = studentFilterClass
    ? students.filter((s) => s.class?.trim() === studentFilterClass).length
    : 0;

  const filteredStudentsByClassSection = students.filter((st) => {
    if (!studentFilterClass && !studentFilterSection) return false;
    const matchesClass = !studentFilterClass || st.class?.trim() === studentFilterClass;
    const matchesSection = !studentFilterSection || st.section?.trim() === studentFilterSection;
    return matchesClass && matchesSection;
  });

  // Academics Filtered Timetable
  const acadSectionsForClass = Array.from(
    new Set(
      students
        .filter((s) => !acadClass || s.class?.trim() === acadClass)
        .map((s) => s.section?.trim())
        .filter(Boolean)
    )
  ).sort();

  const filteredTimetable = timetableSlots.filter((slot) => {
    if (!acadClass) return false;
    const matchClass = slot.className?.trim() === acadClass;
    const matchSection = !acadSection || slot.section?.trim() === acadSection;
    return matchClass && matchSection;
  });

  // Fee & Roster Calculations
  const autoCalculatedAnnual = (Number(tuitionFee) || 0) + (Number(busFee) || 0);
  const totalFeeCollected = feePayments.reduce((sum, item) => sum + (Number(item.amountPaid) || 0), 0);

  const uniqueClasses = Array.from(
    new Set([
      ...students.map((s) => s.class?.trim()).filter(Boolean),
      ...feeStructures.map((f) => f.className?.trim()).filter(Boolean),
    ])
  ).sort();

  const availableSections = Array.from(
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

  const totalPendingDues = students.reduce((sum, st) => sum + getStudentFeeSummary(st).due, 0);

  const filteredRosterStudents = students.filter((st) => {
    if (!filterClass) return false;
    const classMatches = st.class?.trim() === filterClass;
    const sectionMatches = !filterSection || st.section?.trim() === filterSection;
    return classMatches && sectionMatches;
  });

  // Gallery Filter Helpers
  const galleryYears = Array.from(
    new Set(galleryPhotos.map((p) => String(p.year || '').trim()).filter(Boolean))
  ).sort((a, b) => b.localeCompare(a));

  const filteredGalleryPhotos = galleryPhotos.filter((p) =>
    !galleryYearFilter ? true : String(p.year || '').trim() === galleryYearFilter
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-white text-slate-800 flex flex-col font-sans selection:bg-emerald-600 selection:text-white">
      {/* Top Enterprise Header */}
      <header className="bg-[#064e3b] text-white px-8 py-3.5 flex items-center justify-between shadow-lg sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-black text-base shadow-md">
            SMS
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-wide uppercase text-white">Srisai Model School</h1>
            <p className="text-[10px] tracking-widest text-emerald-300 uppercase font-semibold">Admin 4 — Super Admin Control Center</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-semibold text-emerald-200 bg-white/10 px-3.5 py-1.5 rounded-xl border border-white/10">
            ⚡ superadmin4@srisai.edu
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition shadow cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Workspace Layout */}
      <div className="flex flex-1">
        {/* Sidebar Navigation */}
        <aside className="w-72 bg-white border-r border-emerald-100 p-6 space-y-2 hidden md:block shrink-0 shadow-sm">
          <div className="pb-4 mb-4 border-b border-slate-100">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">ADMIN 4 — SUPER ADMIN</p>
          </div>

          {[
            { name: 'Dashboard', icon: '📊' },
            { name: 'Students Dashboard', icon: '🎓' },
            { name: 'Teachers Dashboard', icon: '👩‍🏫' },
            { name: 'Attendance', icon: '📅' },
            { name: 'Academics', icon: '📚' },
            { name: 'Exams & Results', icon: '📝' },
            { name: 'Fees', icon: '💳' },
            { name: 'Notifications', icon: '🔔' },
            { name: 'Events', icon: '🎉' },
            { name: 'Website Management', icon: '🌐' },
          ].map((item) => (
            <button
              key={item.name}
              onClick={() => {
                setActiveMenu(item.name as any);
                setStatusMessage('');
                if (item.name === 'Dashboard') fetchExamResults();
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer text-left ${
                activeMenu === item.name
                  ? 'bg-[#064e3b] text-white shadow-lg shadow-emerald-950/20'
                  : 'text-slate-600 hover:bg-emerald-50/70 hover:text-emerald-900'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </aside>

        {/* Dynamic Content Workspace */}
        <main className="flex-1 p-8 overflow-y-auto space-y-8">
          <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-emerald-100 shadow-xl shadow-emerald-900/5">
            <div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Active Module
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase mt-2">
                {activeMenu}
              </h2>
            </div>
            <p className="text-xs text-slate-400 font-semibold hidden sm:block">
              System Session: 2026-2027 Term
            </p>
          </div>

          {statusMessage && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold shadow-sm">
              {statusMessage}
            </div>
          )}

          {/* Module 1: Dashboard Overview */}
          {activeMenu === 'Dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="grid sm:grid-cols-4 gap-6">
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Total Students</p>
                  <p className="text-4xl font-black text-[#064e3b]">{students.length}</p>
                  <p className="text-[11px] text-emerald-600 font-semibold">Registered in database</p>
                </div>
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Total Teachers</p>
                  <p className="text-4xl font-black text-[#064e3b]">{teachers.length}</p>
                  <p className="text-[11px] text-emerald-600 font-semibold">Active faculty staff</p>
                </div>
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Fees Collected</p>
                  <p className="text-4xl font-black text-emerald-600">₹{totalFeeCollected.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-slate-500 font-semibold">Pending: ₹{totalPendingDues.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Timetable &amp; Events</p>
                  <p className="text-4xl font-black text-emerald-600">{timetableSlots.length}</p>
                  <p className="text-[11px] text-slate-500 font-semibold">{events.length} events • {galleryPhotos.length} photos</p>
                </div>
              </div>
            </div>
          )}

          {/* Module 2: Students Dashboard */}
          {activeMenu === 'Students Dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Register New Student</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Add a student profile and automatically provision a linked login account by admission number.</p>
                </div>

                <form onSubmit={handleStudentSubmit} className="grid sm:grid-cols-3 gap-4">
                  <input type="text" name="admissionNo" placeholder="Admission No (e.g. ADM202601)" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                  <input type="text" name="firstName" placeholder="First Name" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                  <input type="text" name="lastName" placeholder="Last Name" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                  <input type="text" name="class" placeholder="Class (e.g. 10, 5, UKG, LKG)" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                  <input type="text" name="section" placeholder="Section (e.g. A)" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                  <input type="text" name="parentPhone" placeholder="Parent Phone" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                  <button type="submit" className="sm:col-span-3 py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer">
                    Register Student to Database &rarr;
                  </button>
                </form>
              </div>

              {/* Filter Students by Class & Section with Total Class Count */}
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Class &amp; Section Student Lookup</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Select a class and section to view all students and total class strength.</p>
                  </div>

                  {studentFilterClass && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-[#064e3b]">
                        Total in Class {studentFilterClass}: {totalStudentsInSelectedClass}
                      </span>
                      {studentFilterSection && (
                        <span className="px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-extrabold text-slate-800">
                          Section {studentFilterSection}: {filteredStudentsByClassSection.length}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Select Class</label>
                    <select
                      value={studentFilterClass}
                      onChange={(e) => {
                        setStudentFilterClass(e.target.value);
                        setStudentFilterSection('');
                      }}
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                    >
                      <option value="">-- Choose Class --</option>
                      {studentClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          Class {cls}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Select Section</label>
                    <select
                      value={studentFilterSection}
                      onChange={(e) => setStudentFilterSection(e.target.value)}
                      disabled={!studentFilterClass}
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] disabled:opacity-50"
                    >
                      <option value="">All Sections in Class {studentFilterClass || '...'}</option>
                      {studentSectionsForClass.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {studentFilterClass ? (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-700">
                      Total students in Class {studentFilterClass}:{' '}
                      <span className="text-[#064e3b] font-black">{totalStudentsInSelectedClass}</span>
                      {studentFilterSection ? ` • Showing ${filteredStudentsByClassSection.length} in Section ${studentFilterSection}` : ''}
                    </p>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                            <th className="pb-3">Admission No</th>
                            <th className="pb-3">Student Name</th>
                            <th className="pb-3">Class</th>
                            <th className="pb-3">Section</th>
                            <th className="pb-3">Parent Phone</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {filteredStudentsByClassSection.length > 0 ? (
                            filteredStudentsByClassSection.map((st) => (
                              <tr key={st.id} className="hover:bg-slate-50 transition">
                                <td className="py-3.5 font-bold text-[#064e3b]">{st.admissionNo}</td>
                                <td className="py-3.5 font-bold text-slate-900">{st.firstName} {st.lastName}</td>
                                <td className="py-3.5">{st.class}</td>
                                <td className="py-3.5">{st.section}</td>
                                <td className="py-3.5">{st.parentPhone}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={5} className="py-6 text-center text-slate-400">
                                No students found in Class {studentFilterClass}{studentFilterSection ? ` Section ${studentFilterSection}` : ''}.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Select a class to see the total student count in that class and filter by section.</p>
                )}
              </div>

              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Enrolled Students Directory ({students.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                        <th className="pb-3">Admission No</th>
                        <th className="pb-3">Full Name</th>
                        <th className="pb-3">Class</th>
                        <th className="pb-3">Section</th>
                        <th className="pb-3">Parent Phone</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {students.length > 0 ? (
                        students.map((st) => (
                          <tr key={st.id} className="hover:bg-slate-50 transition">
                            <td className="py-3.5 font-bold text-[#064e3b]">{st.admissionNo}</td>
                            <td className="py-3.5 font-bold text-slate-900">{st.firstName} {st.lastName}</td>
                            <td className="py-3.5">{st.class}</td>
                            <td className="py-3.5">{st.section}</td>
                            <td className="py-3.5">{st.parentPhone}</td>
                            <td className="py-3.5 text-right">
                              <button onClick={() => handleDeleteStudent(st.id)} className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold transition cursor-pointer">
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-400">No students registered in database yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Module 3: Teachers Dashboard */}
          {activeMenu === 'Teachers Dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Add Faculty Member</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Register a teacher profile and assign the classes they can manage.</p>
                </div>

                <form onSubmit={handleTeacherSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-3 gap-4">
                    <input type="text" name="employeeId" placeholder="Employee ID (e.g. TCH01)" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                    <input type="text" name="name" placeholder="Full Name" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                    <input type="text" name="subject" placeholder="Subject Specialization" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                    <input type="email" name="email" placeholder="Email Address" required className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                    <input type="text" name="phone" placeholder="Phone Number" required className="sm:col-span-2 p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold uppercase text-slate-600">
                        Assigned Classes ({newTeacherClasses.length > 0 ? newTeacherClasses.join(', ') : 'None selected'})
                      </label>
                      {newTeacherClasses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setNewTeacherClasses([])}
                          className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {AVAILABLE_CLASSES.map((cls) => {
                        const selected = newTeacherClasses.includes(cls);
                        return (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => toggleClassInList(cls, newTeacherClasses, setNewTeacherClasses)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                              selected
                                ? 'bg-[#064e3b] text-white border-[#064e3b]'
                                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {cls}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button type="submit" className="w-full py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer">
                    Save Teacher to Database &rarr;
                  </button>
                </form>
              </div>

              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Faculty Directory ({teachers.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                        <th className="pb-3">Employee ID</th>
                        <th className="pb-3">Name</th>
                        <th className="pb-3">Subject</th>
                        <th className="pb-3">Assigned Classes</th>
                        <th className="pb-3">Email</th>
                        <th className="pb-3">Phone</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {teachers.length > 0 ? (
                        teachers.map((tc) => {
                          const assigned = normalizeClasses(tc.assignedClasses ?? tc.classes);
                          const isEditing = editingTeacherId === tc.id;

                          return (
                            <tr key={tc.id} className="hover:bg-slate-50 transition align-top">
                              <td className="py-3.5 font-bold text-[#064e3b]">{tc.employeeId}</td>
                              <td className="py-3.5 font-bold text-slate-900">{tc.name}</td>
                              <td className="py-3.5">{tc.subject}</td>
                              <td className="py-3.5 max-w-xs">
                                {isEditing ? (
                                  <div className="space-y-2">
                                    <div className="flex flex-wrap gap-1.5">
                                      {AVAILABLE_CLASSES.map((cls) => {
                                        const active = editingTeacherClasses.includes(cls);
                                        return (
                                          <button
                                            key={cls}
                                            type="button"
                                            onClick={() =>
                                              toggleClassInList(
                                                cls,
                                                editingTeacherClasses,
                                                setEditingTeacherClasses
                                              )
                                            }
                                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer ${
                                              active
                                                ? 'bg-[#064e3b] text-white border-[#064e3b]'
                                                : 'bg-white text-slate-700 border-slate-300'
                                            }`}
                                          >
                                            {cls}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        disabled={savingTeacherClasses}
                                        onClick={() => handleSaveTeacherClasses(tc)}
                                        className="px-3 py-1 bg-[#064e3b] text-white rounded-lg font-bold text-[11px] cursor-pointer disabled:opacity-50"
                                      >
                                        {savingTeacherClasses ? 'Saving...' : 'Save Classes'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingTeacherId(null);
                                          setEditingTeacherClasses([]);
                                        }}
                                        className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg font-bold text-[11px] cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                ) : assigned.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {assigned.map((cls) => (
                                      <span
                                        key={cls}
                                        className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#064e3b] text-[11px] font-extrabold"
                                      >
                                        {cls}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-slate-400">No classes assigned</span>
                                )}
                              </td>
                              <td className="py-3.5">{tc.email}</td>
                              <td className="py-3.5">{tc.phone}</td>
                              <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                                {!isEditing && (
                                  <button
                                    type="button"
                                    onClick={() => startEditingTeacherClasses(tc)}
                                    className="px-3 py-1 bg-emerald-50 text-[#064e3b] hover:bg-emerald-100 rounded-lg font-bold transition cursor-pointer"
                                  >
                                    Edit Classes
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTeacher(tc.id)}
                                  className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold transition cursor-pointer"
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400">No teachers registered in database yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Module 4: Attendance */}
          {activeMenu === 'Attendance' && (
            <AttendanceModule
              portalRole="admin"
              onStatusChange={(msg) => setStatusMessage(msg)}
            />
          )}

          {/* Module 5: Academics & Timetable Control */}
          {activeMenu === 'Academics' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Class Timetable &amp; Faculty Period Allocation</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select a Class &amp; Section, assign subjects from the class curriculum tier, and map teachers to weekly periods.
                  </p>
                </div>

                <form onSubmit={handleTimetableSubmit} className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Class</label>
                    <select
                      value={acadClass}
                      onChange={(e) => {
                        setAcadClass(e.target.value);
                        setAcadSection('');
                      }}
                      required
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                    >
                      <option value="">-- Select Class --</option>
                      {studentClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          Class {cls}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Section</label>
                    <select
                      value={acadSection}
                      onChange={(e) => setAcadSection(e.target.value)}
                      disabled={!acadClass}
                      required
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] disabled:opacity-50"
                    >
                      <option value="">-- Select Section --</option>
                      {acadSectionsForClass.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Day of Week</label>
                    <select
                      value={acadDay}
                      onChange={(e) => setAcadDay(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                    >
                      {DAYS_OF_WEEK.map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Period / Time Slot</label>
                    <select
                      value={acadPeriod}
                      onChange={(e) => setAcadPeriod(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                    >
                      {DEFAULT_PERIODS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Subject</label>
                    <select
                      value={acadSubject}
                      onChange={(e) => setAcadSubject(e.target.value)}
                      disabled={!acadClass}
                      required
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] disabled:opacity-50"
                    >
                      <option value="">-- Select Subject --</option>
                      {acadSubjectsForClass.map((subj) => (
                        <option key={subj} value={subj}>
                          {subj}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Assigned Teacher</label>
                    <select
                      value={acadTeacher}
                      onChange={(e) => setAcadTeacher(e.target.value)}
                      required
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                    >
                      <option value="">-- Select Teacher --</option>
                      {teachers.map((tc) => (
                        <option key={tc.id} value={`${tc.name} (${tc.subject})`}>
                          {tc.name} — {tc.subject}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="sm:col-span-3 py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                  >
                    Save Period to Class Timetable &rarr;
                  </button>
                </form>
              </div>

              {/* Class & Section Weekly Timetable Schedule */}
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xl font-bold text-slate-900">
                      {acadClass
                        ? `Timetable — Class ${acadClass}${acadSection ? ` Section ${acadSection}` : ''} (${filteredTimetable.length} Periods)`
                        : 'Class Weekly Timetable'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {acadClass
                        ? `Curriculum Subjects: ${acadSubjectsForClass.join(', ')}`
                        : 'Select a class above to view its subjects and weekly period schedule.'}
                    </p>
                  </div>
                </div>

                {acadClass ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                          <th className="pb-3">Day</th>
                          <th className="pb-3">Section</th>
                          <th className="pb-3">Period</th>
                          <th className="pb-3">Subject</th>
                          <th className="pb-3">Assigned Faculty</th>
                          <th className="pb-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {filteredTimetable.length > 0 ? (
                          filteredTimetable.map((slot) => (
                            <tr key={slot.id} className="hover:bg-slate-50 transition">
                              <td className="py-3.5 font-bold text-[#064e3b]">{slot.dayOfWeek}</td>
                              <td className="py-3.5">{slot.section}</td>
                              <td className="py-3.5">{slot.period}</td>
                              <td className="py-3.5 font-bold text-slate-900">{slot.subject}</td>
                              <td className="py-3.5">{slot.teacherName}</td>
                              <td className="py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTimetableSlot(slot.id)}
                                  className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold transition cursor-pointer"
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-400">
                              No periods configured yet for Class {acadClass}{acadSection ? ` Section ${acadSection}` : ''}.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-2">
                    Select a Class above to inspect its subject list and weekly timetable.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Module 6: Exams & Results */}
          {activeMenu === 'Exams & Results' && (
            <ExamMarksModule
              portalRole="admin"
              onStatusChange={(msg) => {
                setStatusMessage(msg);
                fetchExamResults();
              }}
            />
          )}

          {/* Module 7: Fees Structure & Collection */}
          {activeMenu === 'Fees' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase">Total Fees Collected</p>
                  <p className="text-3xl font-black text-[#064e3b]">₹{totalFeeCollected.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase">Pending Dues Across Students</p>
                  <p className="text-3xl font-black text-amber-600">₹{totalPendingDues.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase">Receipts Issued</p>
                  <p className="text-3xl font-black text-emerald-600">{feePayments.length}</p>
                </div>
              </div>

              {/* 1. Class-Wise Fee Structure Setup */}
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Class-Wise Fee Structure Setup</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Set annual Tuition Fee and Bus Fee per class. Total Annual Fee is calculated automatically.</p>
                </div>

                <form onSubmit={handleFeeStructureSubmit} className="grid sm:grid-cols-4 gap-4">
                  <input
                    type="text"
                    value={feeClassName}
                    onChange={(e) => setFeeClassName(e.target.value)}
                    placeholder="Class (e.g. 10)"
                    required
                    className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  />
                  <input
                    type="number"
                    min="0"
                    value={tuitionFee}
                    onChange={(e) => setTuitionFee(e.target.value)}
                    placeholder="Tuition Fee (₹)"
                    required
                    className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  />
                  <input
                    type="number"
                    min="0"
                    value={busFee}
                    onChange={(e) => setBusFee(e.target.value)}
                    placeholder="Bus Fee (₹)"
                    className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  />
                  <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/70 flex flex-col justify-center">
                    <span className="text-[10px] font-bold uppercase text-emerald-700">Total Annual Fee</span>
                    <span className="text-base font-black text-[#064e3b]">
                      ₹{autoCalculatedAnnual.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="sm:col-span-4 py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                  >
                    Save Class Fee Structure &rarr;
                  </button>
                </form>

                {feeStructures.length > 0 && (
                  <div className="overflow-x-auto pt-2">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                          <th className="pb-3">Class</th>
                          <th className="pb-3">Tuition Fee</th>
                          <th className="pb-3">Bus Fee</th>
                          <th className="pb-3">Total Annual Fee</th>
                          <th className="pb-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {feeStructures.map((fs) => (
                          <tr key={fs.id} className="hover:bg-slate-50 transition">
                            <td className="py-3.5 font-bold text-[#064e3b]">Class {fs.className}</td>
                            <td className="py-3.5">₹{fs.tuitionFee.toLocaleString('en-IN')}</td>
                            <td className="py-3.5">₹{fs.busFee.toLocaleString('en-IN')}</td>
                            <td className="py-3.5 font-extrabold text-slate-900">₹{fs.totalAnnual.toLocaleString('en-IN')}</td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={() => handleDeleteFeeRecord(fs.id, 'structure')}
                                className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold transition cursor-pointer"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* 2. Select Class & Section -> Student Roster with Due Status & Fee Collection */}
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Fee Collection &amp; Student Dues Status</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Select a Class and Section (Grade) to view all students in that class, check remaining due amounts, and generate receipts.</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Select Class</label>
                    <select
                      value={filterClass}
                      onChange={(e) => {
                        setFilterClass(e.target.value);
                        setFilterSection('');
                        setCollectingStudent(null);
                      }}
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                    >
                      <option value="">-- Choose Class --</option>
                      {uniqueClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          Class {cls}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Select Section / Grade</label>
                    <select
                      value={filterSection}
                      onChange={(e) => {
                        setFilterSection(e.target.value);
                        setCollectingStudent(null);
                      }}
                      disabled={!filterClass}
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] disabled:opacity-50"
                    >
                      <option value="">All Sections in Class {filterClass || '...'}</option>
                      {availableSections.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {collectingStudent && (
                  <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase text-emerald-700">Collecting Fee For</p>
                        <h4 className="text-base font-black text-slate-900">
                          {collectingStudent.firstName} {collectingStudent.lastName} ({collectingStudent.admissionNo}) — Class {collectingStudent.class}-{collectingStudent.section}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCollectingStudent(null)}
                        className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Cancel ✕
                      </button>
                    </div>

                    <form onSubmit={handleFeePaymentSubmit} className="grid sm:grid-cols-4 gap-4">
                      <input
                        type="number"
                        min="1"
                        value={amountPaid}
                        onChange={(e) => setAmountPaid(e.target.value)}
                        placeholder="Amount Paying Now (₹)"
                        required
                        className="p-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                      />
                      <select
                        value={feeTerm}
                        onChange={(e) => setFeeTerm(e.target.value)}
                        className="p-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                      >
                        <option value="Term 1">Term 1</option>
                        <option value="Term 2">Term 2</option>
                        <option value="Term 3">Term 3</option>
                        <option value="Full Annual">Full Annual</option>
                      </select>
                      <select
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                        className="p-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                      >
                        <option value="UPI">UPI / QR</option>
                        <option value="Cash">Cash</option>
                        <option value="Bank Transfer">Bank Transfer / NEFT</option>
                        <option value="Card">Debit / Credit Card</option>
                      </select>
                      <input
                        type="text"
                        value={feeRemarks}
                        onChange={(e) => setFeeRemarks(e.target.value)}
                        placeholder="Txn ID / Remarks (optional)"
                        className="p-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                      />
                      <button
                        type="submit"
                        className="sm:col-span-4 py-3 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition cursor-pointer"
                      >
                        Confirm Payment &amp; Issue Digital Receipt &rarr;
                      </button>
                    </form>
                  </div>
                )}

                {filterClass ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                          <th className="pb-3">Admission No</th>
                          <th className="pb-3">Student Name</th>
                          <th className="pb-3">Section</th>
                          <th className="pb-3">Annual Fee</th>
                          <th className="pb-3">Paid</th>
                          <th className="pb-3">Remaining Due / Status</th>
                          <th className="pb-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {filteredRosterStudents.length > 0 ? (
                          filteredRosterStudents.map((st) => {
                            const { structure, totalAnnual, paid, due } = getStudentFeeSummary(st);
                            const isClear = structure && due === 0;

                            return (
                              <tr key={st.id} className="hover:bg-slate-50 transition">
                                <td className="py-3.5 font-bold text-[#064e3b]">{st.admissionNo}</td>
                                <td className="py-3.5 font-bold text-slate-900">{st.firstName} {st.lastName}</td>
                                <td className="py-3.5">{st.section}</td>
                                <td className="py-3.5">
                                  {structure ? `₹${totalAnnual.toLocaleString('en-IN')}` : <span className="text-slate-400">Not set</span>}
                                </td>
                                <td className="py-3.5 text-emerald-700 font-bold">₹{paid.toLocaleString('en-IN')}</td>
                                <td className="py-3.5">
                                  {!structure ? (
                                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-[11px]">
                                      Set Class Fee First
                                    </span>
                                  ) : isClear ? (
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px]">
                                      ✓ Fee is Clear
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[11px]">
                                      Due: ₹{due.toLocaleString('en-IN')}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 text-right">
                                  {!isClear && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCollectingStudent(st);
                                        setAmountPaid(due > 0 ? String(due) : '');
                                      }}
                                      className="px-3.5 py-1.5 bg-[#064e3b] hover:bg-emerald-900 text-white rounded-lg font-bold transition cursor-pointer"
                                    >
                                      Collect Fee
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-slate-400">
                              No students found in Class {filterClass}{filterSection ? ` Section ${filterSection}` : ''}.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4">Select a class above to display students and check their fee due status.</p>
                )}
              </div>

              {/* 3. Digital Fee Receipts Ledger */}
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Issued Digital Fee Receipts ({feePayments.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                        <th className="pb-3">Receipt No</th>
                        <th className="pb-3">Student</th>
                        <th className="pb-3">Class</th>
                        <th className="pb-3">Term</th>
                        <th className="pb-3">Mode</th>
                        <th className="pb-3">Amount Paid</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {feePayments.length > 0 ? (
                        feePayments.map((pay) => (
                          <tr key={pay.id} className="hover:bg-slate-50 transition">
                            <td className="py-3.5 font-bold text-[#064e3b]">{pay.receiptNo}</td>
                            <td className="py-3.5 font-bold text-slate-900">
                              {pay.student ? `${pay.student.firstName} ${pay.student.lastName} (${pay.student.admissionNo})` : 'N/A'}
                            </td>
                            <td className="py-3.5">{pay.student ? `${pay.student.class}-${pay.student.section}` : '-'}</td>
                            <td className="py-3.5">{pay.term}</td>
                            <td className="py-3.5">{pay.paymentMode}</td>
                            <td className="py-3.5 font-extrabold text-emerald-700">₹{pay.amountPaid.toLocaleString('en-IN')}</td>
                            <td className="py-3.5 text-slate-500">
                              {new Date(pay.paidAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </td>
                            <td className="py-3.5 text-right space-x-2">
                              <button
                                onClick={() => handlePrintReceipt(pay)}
                                className="px-3 py-1 bg-emerald-50 text-[#064e3b] hover:bg-emerald-100 rounded-lg font-bold transition cursor-pointer"
                              >
                                Print
                              </button>
                              <button
                                onClick={() => handleDeleteFeeRecord(pay.id, 'payment')}
                                className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold transition cursor-pointer"
                              >
                                Void
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-slate-400">No fee receipts recorded yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Module 8: Notifications */}
          {activeMenu === 'Notifications' && (
            <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6 animate-in fade-in duration-200">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Broadcast Notifications</h3>
                <p className="text-xs text-slate-500 mt-0.5">Send school-wide announcements to parents, students, and teachers.</p>
              </div>

              <form onSubmit={handleBroadcastSend} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase">Target Audience</label>
                  <select
                    value={broadcastTarget}
                    onChange={(e) => setBroadcastTarget(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  >
                    <option value="All Users">All Users (Parents, Students &amp; Teachers)</option>
                    <option value="Students Only">Students Only</option>
                    <option value="Teachers Only">Teachers Only</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase">Announcement Message</label>
                  <textarea
                    rows={4}
                    value={broadcastMsg}
                    onChange={(e) => setBroadcastMsg(e.target.value)}
                    required
                    placeholder="Type your official announcement here..."
                    className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  ></textarea>
                </div>

                <button type="submit" className="px-6 py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer">
                  Send Broadcast Notification &rarr;
                </button>
              </form>

              <div className="pt-6 border-t border-slate-100 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Recent Broadcasts ({notifications.length})
                </h4>
                {notifications.length > 0 ? (
                  <div className="space-y-3">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <span className="inline-block text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                            {item.target}
                          </span>
                          <p className="text-sm font-medium text-slate-800">{item.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteNotification(item.id)}
                          className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-bold transition cursor-pointer shrink-0"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No announcements published yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Module 9: Events */}
          {activeMenu === 'Events' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">School Events &amp; Calendar</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Schedule sports meets, annual functions, parent-teacher meetings, and holidays.</p>
                </div>

                <form onSubmit={handleEventSubmit} className="grid sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="Event Title (e.g. Annual Sports Meet)"
                    required
                    className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  />
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                    className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  />
                  <select
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value)}
                    className="p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Sports">Sports</option>
                    <option value="Holiday">Holiday</option>
                    <option value="PTM">Parent-Teacher Meeting</option>
                  </select>
                  <input
                    type="text"
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    placeholder="Short description or venue details (optional)"
                    className="sm:col-span-3 p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-3 py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                  >
                    Publish Event to School Calendar &rarr;
                  </button>
                </form>
              </div>

              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
                <h4 className="text-xl font-bold text-slate-900">Scheduled Events ({events.length})</h4>
                {events.length > 0 ? (
                  <div className="space-y-3">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                              {ev.category}
                            </span>
                            <span className="text-xs font-bold text-[#064e3b]">{ev.date}</span>
                          </div>
                          <p className="text-sm font-bold text-slate-900">{ev.title}</p>
                          {ev.description && <p className="text-xs text-slate-500">{ev.description}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev.id)}
                          className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-bold transition cursor-pointer shrink-0"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No events scheduled yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Module 10: Website Management & Multi-Year Gallery Upload */}
          {activeMenu === 'Website Management' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Upload Multi-Year Event Gallery Photo</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Group photos by event name and year so parents can browse history across all academic terms.</p>
                </div>

                {galleryStatus && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
                    {galleryStatus}
                  </div>
                )}

                <form onSubmit={handleGalleryUpload} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase">Event Group Name (e.g. Annual Day Celebration)</label>
                      <input
                        type="text"
                        required
                        value={eventGroup}
                        onChange={(e) => setEventGroup(e.target.value)}
                        placeholder="Annual Day Celebration"
                        className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase">Year</label>
                      <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                      >
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                        <option value="2023">2023</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase">Photo Caption / Title</label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Classical Dance Performance"
                        className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                      >
                        <option value="Cultural">Cultural</option>
                        <option value="Sports">Sports</option>
                        <option value="Academics">Academics</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase">Select Image File</label>
                    <input
                      name="file"
                      type="file"
                      accept="image/*"
                      required
                      className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-[#064e3b]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isUploading}
                    className="px-6 py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase rounded-xl shadow-lg transition cursor-pointer disabled:opacity-50"
                  >
                    {isUploading ? 'Uploading to Database...' : 'Publish to Multi-Year Archive'}
                  </button>
                </form>
              </div>

              {/* Live Multi-Year Event Gallery Archive */}
              <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xl font-bold text-slate-900">
                      Published Multi-Year Archive ({filteredGalleryPhotos.length})
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Photos stored in PostgreSQL and served on your public school website.
                    </p>
                  </div>

                  <select
                    value={galleryYearFilter}
                    onChange={(e) => setGalleryYearFilter(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  >
                    <option value="">All Years ({galleryPhotos.length})</option>
                    {galleryYears.map((yr) => (
                      <option key={yr} value={yr}>
                        Year {yr}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredGalleryPhotos.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredGalleryPhotos.map((photo) => (
                      <div
                        key={photo.id}
                        className="rounded-2xl border border-slate-200/80 bg-slate-50 overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="h-44 bg-slate-200 overflow-hidden">
                            <img
                              src={photo.imageUrl}
                              alt={photo.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                {photo.category} • {photo.year}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-[#064e3b] uppercase tracking-wide">
                              {photo.eventGroup}
                            </p>
                            <p className="text-sm font-bold text-slate-900">{photo.title}</p>
                          </div>
                        </div>

                        <div className="px-4 pb-4">
                          <button
                            type="button"
                            onClick={() => handleDeleteGalleryPhoto(photo.id)}
                            className="w-full py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl text-xs font-bold transition cursor-pointer"
                          >
                            Delete Photo
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4">
                    No event photos uploaded yet. Use the form above to publish your first gallery photo.
                  </p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs">
        &copy; 2026 Srisai Model School Management System. All rights reserved.
      </footer>
    </div>
  );
}
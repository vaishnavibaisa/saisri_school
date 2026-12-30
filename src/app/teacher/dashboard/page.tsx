'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface TeacherProfile {
  id: string;
  employeeId: string;
  name: string;
  subject: string;
  email: string;
  phone: string;
  assignedClasses?: string[];
  classes?: string[];
}

interface StudentItem {
  id: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  class: string;
  section: string;
  parentPhone: string;
}

interface ExamResultItem {
  id: string;
  studentId: string;
  examName: string;
  subject: string;
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  remarks?: string;
}

interface AttendanceItem {
  id: string;
  studentId: string;
  date: string;
  status: string;
  markedBy: string;
}

function computeGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 35) return 'D';
  return 'F';
}

export default function TeacherDashboardPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'students' | 'exams' | 'attendance' | 'timetable'>(
    'students'
  );

  const [teacher, setTeacher] = useState<TeacherProfile | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [exams, setExams] = useState<ExamResultItem[]>([]);
  const [attendances, setAttendances] = useState<AttendanceItem[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);

  // 1. Roster Class & Section
  const [rosterClass, setRosterClass] = useState<string>('');
  const [rosterSection, setRosterSection] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 2. Exams & Folder View States
  const [isCreatingMarks, setIsCreatingMarks] = useState<boolean>(false);
  const [selectedExamFolder, setSelectedExamFolder] = useState<string>('');
  const [folderFilterClass, setFolderFilterClass] = useState<string>('');
  const [folderFilterSection, setFolderFilterSection] = useState<string>('');

  const [examClass, setExamClass] = useState<string>('');
  const [examSection, setExamSection] = useState<string>('');
  const [examStudentId, setExamStudentId] = useState<string>('');
  const [examName, setExamName] = useState<string>('');
  const [examSubject, setExamSubject] = useState<string>('');
  const [marksObtained, setMarksObtained] = useState<string>('');
  const [maxMarks, setMaxMarks] = useState<string>('100');
  const [remarks, setRemarks] = useState<string>('');
  const [examStatusMsg, setExamStatusMsg] = useState<string>('');
  const [savingExam, setSavingExam] = useState<boolean>(false);

  // Edit / Delete mark inside a test folder
  const [editingMarkId, setEditingMarkId] = useState<string>('');
  const [editMarksObtained, setEditMarksObtained] = useState<string>('');
  const [editMaxMarks, setEditMaxMarks] = useState<string>('100');
  const [editRemarks, setEditRemarks] = useState<string>('');
  const [updatingMarkId, setUpdatingMarkId] = useState<string>('');
  const [deletingMarkId, setDeletingMarkId] = useState<string>('');

  // 3A. Mark Attendance States
  const [attendanceClass, setAttendanceClass] = useState<string>('');
  const [attendanceSection, setAttendanceSection] = useState<string>('');
  const [attendanceDate, setAttendanceDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [draftStatuses, setDraftStatuses] = useState<Record<string, string>>({});
  const [attendanceMsg, setAttendanceMsg] = useState<string>('');
  const [savingAttendance, setSavingAttendance] = useState<boolean>(false);

  // 3B. View Attendance Lookup States (Separate Date / Class / Section / Student selectors)
  const [viewAttDate, setViewAttDate] = useState<string>('');
  const [viewAttClass, setViewAttClass] = useState<string>('');
  const [viewAttSection, setViewAttSection] = useState<string>('');
  const [viewAttStudentId, setViewAttStudentId] = useState<string>('');

  // 4. Timetable Filter
  const [timetableClass, setTimetableClass] = useState<string>('');
  const [timetableSection, setTimetableSection] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string>('');

  const loadAllData = async () => {
    setIsLoading(true);
    setAuthError('');

    try {
      const [meRes, studentsRes, examsRes, attendanceRes, academicsRes] =
        await Promise.allSettled([
          fetch('/api/auth/me', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/students', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/exams', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/attendance', { cache: 'no-store', credentials: 'include' }),
          fetch('/api/academics', { cache: 'no-store', credentials: 'include' }),
        ]);

      if (meRes.status === 'fulfilled') {
        if (meRes.value.status === 401 || meRes.value.status === 403) {
          setAuthError('Please sign in with your Teacher credentials to access this portal.');
          setIsLoading(false);
          return;
        }
        if (meRes.value.ok) {
          const meData = await meRes.value.json();
          const roleUpper = String(meData?.user?.role || '').toUpperCase();
          if (roleUpper && roleUpper !== 'TEACHER') {
            setAuthError('Access restricted to Teacher accounts.');
            setIsLoading(false);
            return;
          }
          setUserEmail(String(meData?.user?.email || meData?.user?.username || ''));
          if (meData?.teacher) {
            setTeacher(meData.teacher);
            if (meData.teacher.subject) {
              setExamSubject(String(meData.teacher.subject));
            }
          }
        }
      }

      if (studentsRes.status === 'fulfilled' && studentsRes.value.ok) {
        const sData = await studentsRes.value.json();
        const loadedStudents = Array.isArray(sData)
          ? sData
          : Array.isArray(sData?.students)
            ? sData.students
            : [];
        setStudents(loadedStudents);
      }

      if (examsRes.status === 'fulfilled' && examsRes.value.ok) {
        const eData = await examsRes.value.json();
        const list = Array.isArray(eData)
          ? eData
          : Array.isArray(eData?.results)
            ? eData.results
            : Array.isArray(eData?.exams)
              ? eData.exams
              : [];
        setExams(list);
      }

      if (attendanceRes.status === 'fulfilled' && attendanceRes.value.ok) {
        const aData = await attendanceRes.value.json();
        const list = Array.isArray(aData)
          ? aData
          : Array.isArray(aData?.attendances)
            ? aData.attendances
            : Array.isArray(aData?.records)
              ? aData.records
              : [];
        setAttendances(list);
      }

      if (academicsRes.status === 'fulfilled' && academicsRes.value.ok) {
        const tData = await academicsRes.value.json();
        const list = Array.isArray(tData)
          ? tData
          : Array.isArray(tData?.slots)
            ? tData.slots
            : [];
        setTimetable(list);
      }
    } catch (err) {
      console.error('Teacher dashboard load error:', err);
      setAuthError('Unable to load teacher portal data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const normalizeClass = (val: unknown) =>
    String(val || '')
      .trim()
      .replace(/^class\s*/i, '');

  const isSlotOwnedByTeacher = (slot: any) => {
    const slotTeacher = String(slot.teacherName || slot.teacherEmail || '')
      .trim()
      .toLowerCase();
    if (!slotTeacher) return false;

    const tName = String(teacher?.name || '').trim().toLowerCase();
    const tEmail = String(teacher?.email || userEmail || '').trim().toLowerCase();
    const tEmp = String(teacher?.employeeId || '').trim().toLowerCase();

    return Boolean(
      (tName && slotTeacher.includes(tName)) ||
        (tEmail && slotTeacher.includes(tEmail)) ||
        (tEmp && slotTeacher.includes(tEmp))
    );
  };

  const assignedClasses = useMemo(() => {
    if (Array.isArray(teacher?.assignedClasses) && teacher.assignedClasses.length > 0) {
      return Array.from(new Set(teacher.assignedClasses.map(normalizeClass).filter(Boolean)));
    }
    if (Array.isArray(teacher?.classes) && teacher.classes.length > 0) {
      return Array.from(new Set(teacher.classes.map(normalizeClass).filter(Boolean)));
    }

    const fromMyTimetable = timetable
      .filter(isSlotOwnedByTeacher)
      .map((slot) => normalizeClass(slot.className))
      .filter(Boolean);

    if (fromMyTimetable.length > 0) {
      return Array.from(new Set(fromMyTimetable));
    }

    return Array.from(new Set(students.map((s) => normalizeClass(s.class)).filter(Boolean)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacher, userEmail, timetable, students]);

  const sortedAssignedClasses = useMemo(() => {
    return [...assignedClasses].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [assignedClasses]);

  const scopedStudents = useMemo(() => {
    return students.filter((st) => assignedClasses.includes(normalizeClass(st.class)));
  }, [students, assignedClasses]);

  const getSectionsForClass = (cls: string) => {
    if (!cls) return [];
    const normalized = normalizeClass(cls);
    const pool = scopedStudents.filter((s) => normalizeClass(s.class) === normalized);
    return Array.from(new Set(pool.map((s) => String(s.section).trim()))).sort();
  };

  const rosterSections = useMemo(() => getSectionsForClass(rosterClass), [scopedStudents, rosterClass]);
  const examSections = useMemo(() => getSectionsForClass(examClass), [scopedStudents, examClass]);
  const attendanceSections = useMemo(
    () => getSectionsForClass(attendanceClass),
    [scopedStudents, attendanceClass]
  );
  const viewAttSections = useMemo(
    () => getSectionsForClass(viewAttClass),
    [scopedStudents, viewAttClass]
  );
  const folderSections = useMemo(
    () => getSectionsForClass(folderFilterClass),
    [scopedStudents, folderFilterClass]
  );

  // 1. Roster Students (only after Class & Section are selected)
  const rosterStudents = useMemo(() => {
    if (!rosterClass || !rosterSection) return [];
    const q = searchQuery.trim().toLowerCase();
    const normCls = normalizeClass(rosterClass);
    return scopedStudents.filter((st) => {
      const clsMatch = normalizeClass(st.class) === normCls;
      const secMatch = String(st.section).trim() === rosterSection;
      const queryMatch =
        !q ||
        `${st.firstName} ${st.lastName}`.toLowerCase().includes(q) ||
        st.admissionNo.toLowerCase().includes(q);
      return clsMatch && secMatch && queryMatch;
    });
  }, [scopedStudents, rosterClass, rosterSection, searchQuery]);

  // 2. Exam Folder Grouping & Scoped Marks
  const examEligibleStudents = useMemo(() => {
    if (!examClass || !examSection) return [];
    const normCls = normalizeClass(examClass);
    return scopedStudents.filter(
      (st) => normalizeClass(st.class) === normCls && String(st.section).trim() === examSection
    );
  }, [scopedStudents, examClass, examSection]);

  useEffect(() => {
    if (examEligibleStudents.length === 0) {
      setExamStudentId('');
      return;
    }
    if (!examEligibleStudents.some((s) => s.id === examStudentId)) {
      setExamStudentId(examEligibleStudents[0].id);
    }
  }, [examEligibleStudents, examStudentId]);

  const scopedExams = useMemo(() => {
    const allowedIds = new Set(scopedStudents.map((s) => s.id));
    const tSubject = String(teacher?.subject || '').trim().toLowerCase();
    return exams.filter((ex) => {
      const inClass = allowedIds.has(ex.studentId);
      const matchSub = !tSubject || String(ex.subject || '').trim().toLowerCase() === tSubject;
      return inClass && matchSub;
    });
  }, [exams, scopedStudents, teacher]);

  const examFolders = useMemo(() => {
    const map = new Map<
      string,
      { examName: string; count: number; totalPct: number; classes: Set<string> }
    >();

    for (const ex of scopedExams) {
      const name = String(ex.examName || 'Untitled Test').trim();
      const st = scopedStudents.find((s) => s.id === ex.studentId);
      const existing = map.get(name) || {
        examName: name,
        count: 0,
        totalPct: 0,
        classes: new Set<string>(),
      };
      existing.count += 1;
      existing.totalPct += Number(ex.percentage || 0);
      if (st) {
        existing.classes.add(`${normalizeClass(st.class)}-${String(st.section).trim()}`);
      }
      map.set(name, existing);
    }

    return Array.from(map.values()).map((folder) => ({
      examName: folder.examName,
      count: folder.count,
      avgPct: folder.count > 0 ? (folder.totalPct / folder.count).toFixed(1) : '0.0',
      classesLabel: Array.from(folder.classes).sort().join(', '),
    }));
  }, [scopedExams, scopedStudents]);

  const activeFolderRecords = useMemo(() => {
    if (!selectedExamFolder) return [];
    return scopedExams.filter((ex) => {
      if (String(ex.examName || '').trim() !== selectedExamFolder) return false;
      if (folderFilterClass || folderFilterSection) {
        const st = scopedStudents.find((s) => s.id === ex.studentId);
        if (!st) return false;
        if (folderFilterClass && normalizeClass(st.class) !== normalizeClass(folderFilterClass)) {
          return false;
        }
        if (folderFilterSection && String(st.section).trim() !== folderFilterSection) {
          return false;
        }
      }
      return true;
    });
  }, [scopedExams, selectedExamFolder, folderFilterClass, folderFilterSection, scopedStudents]);

  // 3A. Attendance Sheet Students
  const attendanceStudents = useMemo(() => {
    if (!attendanceClass || !attendanceSection) return [];
    const normCls = normalizeClass(attendanceClass);
    return scopedStudents.filter(
      (st) => normalizeClass(st.class) === normCls && String(st.section).trim() === attendanceSection
    );
  }, [scopedStudents, attendanceClass, attendanceSection]);

  useEffect(() => {
    if (attendanceStudents.length === 0) {
      setDraftStatuses({});
      return;
    }
    const map: Record<string, string> = {};
    for (const st of attendanceStudents) {
      const existing = attendances.find(
        (rec) => rec.studentId === st.id && rec.date === attendanceDate
      );
      map[st.id] = existing?.status || 'Present';
    }
    setDraftStatuses(map);
  }, [attendanceStudents, attendances, attendanceDate]);

  // 3B. View Attendance Lookup Students & Records
  const viewAttStudentOptions = useMemo(() => {
    return scopedStudents.filter((st) => {
      if (viewAttClass && normalizeClass(st.class) !== normalizeClass(viewAttClass)) return false;
      if (viewAttSection && String(st.section).trim() !== viewAttSection) return false;
      return true;
    });
  }, [scopedStudents, viewAttClass, viewAttSection]);

  const hasViewAttendanceSelection = Boolean(
    viewAttStudentId || (viewAttDate && viewAttClass && viewAttSection)
  );

  const viewedAttendanceRows = useMemo(() => {
    if (!hasViewAttendanceSelection) return [];
    const allowedIds = new Set(scopedStudents.map((s) => s.id));

    return attendances
      .filter((rec) => {
        if (!allowedIds.has(rec.studentId)) return false;
        const st = scopedStudents.find((s) => s.id === rec.studentId);
        if (!st) return false;

        if (viewAttStudentId) {
          if (rec.studentId !== viewAttStudentId) return false;
          if (viewAttDate && rec.date !== viewAttDate) return false;
          return true;
        }

        return (
          rec.date === viewAttDate &&
          normalizeClass(st.class) === normalizeClass(viewAttClass) &&
          String(st.section).trim() === viewAttSection
        );
      })
      .map((rec) => ({
        ...rec,
        student: scopedStudents.find((s) => s.id === rec.studentId) || null,
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    hasViewAttendanceSelection,
    attendances,
    scopedStudents,
    viewAttStudentId,
    viewAttDate,
    viewAttClass,
    viewAttSection,
  ]);

  // 4. Teacher's Own Timetable Only
  const myTimetableSlots = useMemo(() => {
    return timetable.filter((slot) => {
      const normSlotCls = normalizeClass(slot.className);
      if (!assignedClasses.includes(normSlotCls)) return false;
      if (!isSlotOwnedByTeacher(slot)) return false;
      if (timetableClass && normSlotCls !== normalizeClass(timetableClass)) return false;
      if (timetableSection && String(slot.section).trim() !== timetableSection) return false;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timetable, assignedClasses, teacher, userEmail, timetableClass, timetableSection]);

  const timetableSections = useMemo(
    () => getSectionsForClass(timetableClass),
    [scopedStudents, timetableClass]
  );

  const handleOpenCreateMarks = () => {
    setExamStatusMsg('');
    setIsCreatingMarks(true);
    if (teacher?.subject) {
      setExamSubject(teacher.subject);
    }
  };

  const handleExamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setExamStatusMsg('');

    const obtainedNum = Number(marksObtained);
    const maxNum = Number(maxMarks);
    const cleanSubject = String(teacher?.subject || examSubject || '').trim();
    const cleanExamName = examName.trim();

    if (!examClass || !examSection || !examStudentId || !cleanExamName || !cleanSubject) {
      setExamStatusMsg('Select class, section, student, test name (e.g. Slip Test 1), and subject.');
      return;
    }
    if (Number.isNaN(obtainedNum) || Number.isNaN(maxNum) || maxNum <= 0 || obtainedNum < 0) {
      setExamStatusMsg('Enter valid marks and a positive maximum mark.');
      return;
    }
    if (obtainedNum > maxNum) {
      setExamStatusMsg('Marks obtained cannot exceed maximum marks.');
      return;
    }

    const pct = Number(((obtainedNum / maxNum) * 100).toFixed(2));
    const grade = computeGrade(pct);

    setSavingExam(true);
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          studentId: examStudentId,
          examName: cleanExamName,
          subject: cleanSubject,
          marksObtained: obtainedNum,
          maxMarks: maxNum,
          percentage: pct,
          grade,
          remarks: remarks.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || data?.error || 'Failed to save exam result');
      }

      setExamStatusMsg(
        `Saved in "${cleanExamName}" (${cleanSubject}): ${obtainedNum}/${maxNum} • ${pct}% • Grade ${grade}.`
      );
      setSelectedExamFolder(cleanExamName);
      setMarksObtained('');
      setRemarks('');
      await loadAllData();
    } catch (err: any) {
      setExamStatusMsg(err?.message || 'Error saving marks.');
    } finally {
      setSavingExam(false);
    }
  };

  const beginEditMark = (ex: ExamResultItem) => {
    setExamStatusMsg('');
    setEditingMarkId(ex.id);
    setEditMarksObtained(String(ex.marksObtained));
    setEditMaxMarks(String(ex.maxMarks));
    setEditRemarks(ex.remarks || '');
  };

  const cancelEditMark = () => {
    setEditingMarkId('');
    setEditMarksObtained('');
    setEditMaxMarks('100');
    setEditRemarks('');
  };

  const handleUpdateMark = async (ex: ExamResultItem) => {
    setExamStatusMsg('');
    const obtainedNum = Number(editMarksObtained);
    const maxNum = Number(editMaxMarks);

    if (Number.isNaN(obtainedNum) || Number.isNaN(maxNum) || maxNum <= 0 || obtainedNum < 0) {
      setExamStatusMsg('Enter valid marks and a positive maximum mark.');
      return;
    }
    if (obtainedNum > maxNum) {
      setExamStatusMsg('Marks obtained cannot exceed maximum marks.');
      return;
    }

    const pct = Number(((obtainedNum / maxNum) * 100).toFixed(2));
    const grade = computeGrade(pct);

    setUpdatingMarkId(ex.id);
    try {
      const payload = {
        id: ex.id,
        studentId: ex.studentId,
        examName: ex.examName,
        subject: ex.subject,
        marksObtained: obtainedNum,
        maxMarks: maxNum,
        percentage: pct,
        grade,
        remarks: editRemarks.trim(),
      };

      let res = await fetch('/api/exams', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (res.status === 405) {
        res = await fetch('/api/exams', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || data?.error || 'Failed to update marks');
      }

      setExamStatusMsg(
        `Updated marks in "${ex.examName}": ${obtainedNum}/${maxNum} • ${pct}% • Grade ${grade}.`
      );
      cancelEditMark();
      await loadAllData();
    } catch (err: any) {
      setExamStatusMsg(err?.message || 'Error updating marks.');
    } finally {
      setUpdatingMarkId('');
    }
  };

  const handleDeleteMark = async (ex: ExamResultItem) => {
    if (!confirm(`Delete marks entry for ${ex.examName} (${ex.subject})?`)) return;
    setExamStatusMsg('');
    setDeletingMarkId(ex.id);

    try {
      const res = await fetch(`/api/exams?id=${encodeURIComponent(ex.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || data?.error || 'Failed to delete marks');
      }

      if (editingMarkId === ex.id) {
        cancelEditMark();
      }
      setExamStatusMsg(`Deleted marks record from "${ex.examName}".`);
      await loadAllData();
    } catch (err: any) {
      setExamStatusMsg(err?.message || 'Error deleting marks.');
    } finally {
      setDeletingMarkId('');
    }
  };

  const handleSaveAttendance = async () => {
    setAttendanceMsg('');
    if (!attendanceClass || !attendanceSection || !attendanceDate || attendanceStudents.length === 0) {
      setAttendanceMsg('Select a class and section first to mark attendance.');
      return;
    }

    setSavingAttendance(true);
    const markerLabel = teacher?.name || userEmail || 'Teacher';

    try {
      const entries = attendanceStudents.map((st) => ({
        studentId: st.id,
        status: draftStatuses[st.id] || 'Present',
      }));

      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          date: attendanceDate,
          markedBy: markerLabel,
          entries,
        }),
      });

      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(resData?.message || resData?.error || 'Failed to save attendance');
      }

      setAttendanceMsg(
        `Attendance saved for Class ${attendanceClass} — Section ${attendanceSection} (${resData?.count ?? entries.length} students) on ${attendanceDate}.`
      );
      await loadAllData();
    } catch (err: any) {
      setAttendanceMsg(err?.message || 'Error saving attendance.');
    } finally {
      setSavingAttendance(false);
    }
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

  const studentById = (id: string) => scopedStudents.find((s) => s.id === id) || null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-white text-slate-800 flex flex-col font-sans">
      <header className="bg-[#064e3b] text-white px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 shadow-lg sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-black text-base shadow">
            SMS
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold tracking-wide uppercase">
              Teacher Dashboard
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

      {!isLoading && !authError && (
        <div className="bg-white/95 border-b border-emerald-100 px-6 sm:px-8 shadow-sm">
          <div className="max-w-6xl mx-auto flex items-center gap-2 sm:gap-8 overflow-x-auto text-xs font-extrabold uppercase tracking-wider">
            {[
              { id: 'students', label: 'Students' },
              { id: 'exams', label: 'Exams & Grading' },
              { id: 'attendance', label: 'Attendance' },
              { id: 'timetable', label: 'My Timetable' },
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
            Loading teacher dashboard...
          </div>
        ) : authError ? (
          <div className="bg-white border border-red-200 rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
            <p className="text-sm font-bold text-red-600">{authError}</p>
            <Link
              href="/teacher/login"
              className="inline-block px-6 py-3 rounded-xl bg-[#064e3b] text-white text-xs font-extrabold uppercase tracking-wider"
            >
              Go to Teacher Login
            </Link>
          </div>
        ) : (
          <>
            {/* Teacher Profile & Assigned Classes Banner */}
            <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#064e3b] text-white font-black text-xl flex items-center justify-center shadow">
                  {(teacher?.name || userEmail || 'T')[0]?.toUpperCase()}
                </div>
                <div>
                  <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-[#064e3b] text-[11px] font-extrabold uppercase">
                    {teacher ? `Emp ID: ${teacher.employeeId}` : 'Faculty Portal'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                    {teacher?.name || userEmail || 'Faculty Member'}
                  </h2>
                  <p className="text-xs font-semibold text-slate-500">
                    {teacher?.subject ? `Assigned Subject: ${teacher.subject}` : 'Srisai Model School'}
                    {sortedAssignedClasses.length > 0
                      ? ` • Assigned Classes: ${sortedAssignedClasses.join(', ')}`
                      : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* 1. STUDENTS ROSTER */}
            {activeTab === 'students' && (
              <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                    Student Roster
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold">
                    Select a class and section assigned to you to view students
                  </p>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div>
                    <label className="block font-extrabold uppercase text-slate-500 mb-1">
                      1. Select Class
                    </label>
                    <select
                      value={rosterClass}
                      onChange={(e) => {
                        setRosterClass(e.target.value);
                        setRosterSection('');
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800"
                    >
                      <option value="">-- Choose Class --</option>
                      {sortedAssignedClasses.map((c) => (
                        <option key={c} value={c}>
                          Class {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-extrabold uppercase text-slate-500 mb-1">
                      2. Select Section
                    </label>
                    <select
                      value={rosterSection}
                      onChange={(e) => setRosterSection(e.target.value)}
                      disabled={!rosterClass}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 disabled:opacity-50"
                    >
                      <option value="">-- Choose Section --</option>
                      {rosterSections.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-extrabold uppercase text-slate-500 mb-1">
                      Search Student
                    </label>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      disabled={!rosterClass || !rosterSection}
                      placeholder="Name or admission no..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-medium disabled:opacity-50"
                    />
                  </div>
                </div>

                {!rosterClass || !rosterSection ? (
                  <div className="py-12 text-center text-xs font-semibold text-slate-500 border border-dashed border-slate-300 rounded-2xl">
                    Please choose both a <strong>Class</strong> and a <strong>Section</strong> above to view the student list.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                          <th className="py-3 px-4 font-extrabold">Admission No</th>
                          <th className="py-3 px-4 font-extrabold">Student Name</th>
                          <th className="py-3 px-4 font-extrabold">Class &amp; Section</th>
                          <th className="py-3 px-4 font-extrabold">Parent Phone</th>
                          <th className="py-3 px-4 font-extrabold">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {rosterStudents.map((st) => (
                          <tr key={st.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-bold text-[#064e3b]">{st.admissionNo}</td>
                            <td className="py-3 px-4 font-bold text-slate-900">
                              {st.firstName} {st.lastName}
                            </td>
                            <td className="py-3 px-4 text-slate-700">
                              Class {st.class} — {st.section}
                            </td>
                            <td className="py-3 px-4 text-slate-600">{st.parentPhone}</td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveTab('exams');
                                  setIsCreatingMarks(true);
                                  setExamClass(normalizeClass(st.class));
                                  setExamSection(String(st.section).trim());
                                  setExamStudentId(st.id);
                                  if (teacher?.subject) setExamSubject(teacher.subject);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] font-bold border border-emerald-200 transition cursor-pointer"
                              >
                                Add Marks
                              </button>
                            </td>
                          </tr>
                        ))}
                        {rosterStudents.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-10 text-center text-slate-500">
                              No students found for Class {rosterClass} — Section {rosterSection}.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 2. EXAMS & GRADING: Separate Folder per Slip Test / Midterm / Final Exam */}
            {activeTab === 'exams' && (
              <div className="space-y-6">
                <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                        Exams &amp; Marks Entry
                      </h3>
                      <p className="text-xs text-slate-500 font-semibold">
                        Create a test folder (Slip Test 1, Midterm, Final Exam) and enter marks for your subject ({teacher?.subject || 'Assigned Subject'})
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (isCreatingMarks) {
                          setIsCreatingMarks(false);
                        } else {
                          handleOpenCreateMarks();
                        }
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-emerald-900 text-white text-xs font-extrabold uppercase tracking-wider transition cursor-pointer"
                    >
                      {isCreatingMarks ? 'Close Form' : '+ Create Marks'}
                    </button>
                  </div>

                  {examStatusMsg && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#064e3b]">
                      {examStatusMsg}
                    </div>
                  )}

                  {isCreatingMarks && (
                    <form
                      onSubmit={handleExamSubmit}
                      className="pt-4 border-t border-slate-200 space-y-4"
                    >
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                        <div>
                          <label className="block font-extrabold uppercase text-slate-500 mb-1">
                            1. Test / Exam Folder Name
                          </label>
                          <input
                            type="text"
                            value={examName}
                            onChange={(e) => setExamName(e.target.value)}
                            placeholder="e.g. Slip Test 1, Midterm Exam, Final Exam"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                            required
                          />
                        </div>

                        <div>
                          <label className="block font-extrabold uppercase text-slate-500 mb-1">
                            2. Select Class
                          </label>
                          <select
                            value={examClass}
                            onChange={(e) => {
                              setExamClass(e.target.value);
                              setExamSection('');
                              setExamStudentId('');
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                            required
                          >
                            <option value="">-- Choose Class --</option>
                            {sortedAssignedClasses.map((c) => (
                              <option key={c} value={c}>
                                Class {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-extrabold uppercase text-slate-500 mb-1">
                            3. Select Section
                          </label>
                          <select
                            value={examSection}
                            onChange={(e) => {
                              setExamSection(e.target.value);
                              setExamStudentId('');
                            }}
                            disabled={!examClass}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold disabled:opacity-50"
                            required
                          >
                            <option value="">-- Choose Section --</option>
                            {examSections.map((sec) => (
                              <option key={sec} value={sec}>
                                Section {sec}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-extrabold uppercase text-slate-500 mb-1">
                            4. Student
                          </label>
                          <select
                            value={examStudentId}
                            onChange={(e) => setExamStudentId(e.target.value)}
                            disabled={!examClass || !examSection || examEligibleStudents.length === 0}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold disabled:opacity-50"
                            required
                          >
                            <option value="">
                              {!examClass || !examSection
                                ? 'Select class & section first'
                                : '-- Choose Student --'}
                            </option>
                            {examEligibleStudents.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.firstName} {st.lastName} ({st.admissionNo})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-extrabold uppercase text-slate-500 mb-1">
                            5. Subject (Locked to Your Subject)
                          </label>
                          <input
                            type="text"
                            value={teacher?.subject || examSubject}
                            onChange={(e) => {
                              if (!teacher?.subject) setExamSubject(e.target.value);
                            }}
                            readOnly={Boolean(teacher?.subject)}
                            placeholder="Assigned subject"
                            className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-bold ${
                              teacher?.subject ? 'bg-slate-100 text-slate-700' : 'bg-white'
                            }`}
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block font-extrabold uppercase text-slate-500 mb-1">
                              Marks Obtained
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              value={marksObtained}
                              onChange={(e) => setMarksObtained(e.target.value)}
                              placeholder="0"
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                              required
                            />
                          </div>
                          <div>
                            <label className="block font-extrabold uppercase text-slate-500 mb-1">
                              Max Marks
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min="1"
                              value={maxMarks}
                              onChange={(e) => setMaxMarks(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                          Remarks (Optional)
                        </label>
                        <input
                          type="text"
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          placeholder="Optional remarks"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={savingExam}
                        className="px-6 py-2.5 rounded-xl bg-[#064e3b] hover:bg-emerald-900 text-white text-xs font-extrabold uppercase tracking-wider transition disabled:opacity-50 cursor-pointer"
                      >
                        {savingExam ? 'Saving...' : 'Save Marks to Test Folder'}
                      </button>
                    </form>
                  )}
                </div>

                {/* Test Folders List OR Selected Folder Records */}
                {!selectedExamFolder ? (
                  <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                    <div>
                      <h4 className="text-lg font-black text-slate-900 uppercase">
                        Test &amp; Exam Folders ({examFolders.length})
                      </h4>
                      <p className="text-xs text-slate-500 font-semibold">
                        Open any folder to view, edit, or delete student marks for that specific test
                      </p>
                    </div>

                    {examFolders.length > 0 ? (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {examFolders.map((folder) => (
                          <button
                            key={folder.examName}
                            type="button"
                            onClick={() => {
                              setSelectedExamFolder(folder.examName);
                              setFolderFilterClass('');
                              setFolderFilterSection('');
                              cancelEditMark();
                            }}
                            className="text-left p-5 rounded-2xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-100/60 transition space-y-2 cursor-pointer"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xl">📁</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-[#064e3b] text-[11px] font-extrabold">
                                {folder.count} {folder.count === 1 ? 'record' : 'records'}
                              </span>
                            </div>
                            <p className="text-base font-black text-slate-900">{folder.examName}</p>
                            <p className="text-xs text-slate-600 font-semibold">
                              Subject: {teacher?.subject || 'Assigned'} • Avg: {folder.avgPct}%
                            </p>
                            {folder.classesLabel && (
                              <p className="text-[11px] text-emerald-800 font-bold">
                                Classes: {folder.classesLabel}
                              </p>
                            )}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 py-8 text-center">
                        No test folders yet. Click <strong>+ Create Marks</strong> above to create Slip Test 1, Midterm, or Final Exam.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedExamFolder('');
                            cancelEditMark();
                          }}
                          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold cursor-pointer"
                        >
                          &larr; All Folders
                        </button>
                        <div>
                          <h4 className="text-lg font-black text-slate-900 uppercase">
                            📁 {selectedExamFolder}
                          </h4>
                          <p className="text-xs text-slate-500 font-semibold">
                            Subject: {teacher?.subject || 'Assigned'} • {activeFolderRecords.length} student record(s)
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <select
                          value={folderFilterClass}
                          onChange={(e) => {
                            setFolderFilterClass(e.target.value);
                            setFolderFilterSection('');
                          }}
                          className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                        >
                          <option value="">All Classes</option>
                          {sortedAssignedClasses.map((c) => (
                            <option key={c} value={c}>
                              Class {c}
                            </option>
                          ))}
                        </select>

                        <select
                          value={folderFilterSection}
                          onChange={(e) => setFolderFilterSection(e.target.value)}
                          disabled={!folderFilterClass}
                          className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold disabled:opacity-50"
                        >
                          <option value="">All Sections</option>
                          {folderSections.map((sec) => (
                            <option key={sec} value={sec}>
                              Section {sec}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setIsCreatingMarks(true);
                            setExamName(selectedExamFolder);
                            if (folderFilterClass) setExamClass(folderFilterClass);
                            if (folderFilterSection) setExamSection(folderFilterSection);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#064e3b] text-white font-extrabold cursor-pointer"
                        >
                          + Add Student Marks
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4 font-extrabold">Admission No</th>
                            <th className="py-3 px-4 font-extrabold">Student Name</th>
                            <th className="py-3 px-4 font-extrabold">Class &amp; Section</th>
                            <th className="py-3 px-4 font-extrabold">Subject</th>
                            <th className="py-3 px-4 font-extrabold">Marks</th>
                            <th className="py-3 px-4 font-extrabold">%</th>
                            <th className="py-3 px-4 font-extrabold">Grade</th>
                            <th className="py-3 px-4 font-extrabold">Remarks</th>
                            <th className="py-3 px-4 font-extrabold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {activeFolderRecords.map((ex) => {
                            const st = studentById(ex.studentId);
                            const isEditing = editingMarkId === ex.id;
                            const isBusy = updatingMarkId === ex.id || deletingMarkId === ex.id;

                            return (
                              <tr key={ex.id} className="hover:bg-slate-50">
                                <td className="py-3 px-4 font-bold text-[#064e3b]">
                                  {st?.admissionNo || '—'}
                                </td>
                                <td className="py-3 px-4 font-bold text-slate-900">
                                  {st ? `${st.firstName} ${st.lastName}` : ex.studentId}
                                </td>
                                <td className="py-3 px-4 text-slate-700">
                                  {st ? `Class ${st.class} — ${st.section}` : '—'}
                                </td>
                                <td className="py-3 px-4 font-semibold text-slate-800">{ex.subject}</td>
                                <td className="py-3 px-4 font-extrabold text-[#064e3b]">
                                  {isEditing ? (
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        value={editMarksObtained}
                                        onChange={(e) => setEditMarksObtained(e.target.value)}
                                        className="w-16 px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-900"
                                      />
                                      <span className="text-slate-400">/</span>
                                      <input
                                        type="number"
                                        step="0.5"
                                        min="1"
                                        value={editMaxMarks}
                                        onChange={(e) => setEditMaxMarks(e.target.value)}
                                        className="w-16 px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-900"
                                      />
                                    </div>
                                  ) : (
                                    `${ex.marksObtained} / ${ex.maxMarks}`
                                  )}
                                </td>
                                <td className="py-3 px-4 text-slate-700">
                                  {isEditing && Number(editMaxMarks) > 0
                                    ? `${((Number(editMarksObtained || 0) / Number(editMaxMarks)) * 100).toFixed(1)}%`
                                    : `${Number(ex.percentage || 0).toFixed(1)}%`}
                                </td>
                                <td className="py-3 px-4">
                                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                                    {isEditing && Number(editMaxMarks) > 0
                                      ? computeGrade((Number(editMarksObtained || 0) / Number(editMaxMarks)) * 100)
                                      : ex.grade}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-slate-500">
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      value={editRemarks}
                                      onChange={(e) => setEditRemarks(e.target.value)}
                                      placeholder="Remarks"
                                      className="w-32 px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-800"
                                    />
                                  ) : (
                                    ex.remarks || '—'
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                                  {isEditing ? (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleUpdateMark(ex)}
                                        className="px-3 py-1 rounded-lg bg-[#064e3b] hover:bg-emerald-900 text-white font-bold transition cursor-pointer disabled:opacity-50"
                                      >
                                        {updatingMarkId === ex.id ? 'Saving...' : 'Save'}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={cancelEditMark}
                                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer disabled:opacity-50"
                                      >
                                        Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => beginEditMark(ex)}
                                        className="px-3 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] font-bold border border-emerald-200 transition cursor-pointer disabled:opacity-50"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleDeleteMark(ex)}
                                        className="px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold border border-red-200 transition cursor-pointer disabled:opacity-50"
                                      >
                                        {deletingMarkId === ex.id ? 'Deleting...' : 'Delete'}
                                      </button>
                                    </>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                          {activeFolderRecords.length === 0 && (
                            <tr>
                              <td colSpan={9} className="py-8 text-center text-slate-500">
                                No records in this test folder for the selected class/section filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. ATTENDANCE: Part A (Mark & Save) + Part B (Separate Date/Class/Section/Student Lookup) */}
            {activeTab === 'attendance' && (
              <div className="space-y-8">
                <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                        Mark Attendance
                      </h3>
                      <p className="text-xs text-slate-500 font-semibold">
                        Select class, section, and date to mark and save student attendance
                      </p>
                    </div>

                    {attendanceClass && attendanceSection && attendanceStudents.length > 0 && (
                      <button
                        type="button"
                        onClick={handleSaveAttendance}
                        disabled={savingAttendance}
                        className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-emerald-900 text-white text-xs font-extrabold uppercase tracking-wider transition disabled:opacity-50 cursor-pointer"
                      >
                        {savingAttendance ? 'Saving...' : 'Save Attendance'}
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div>
                      <label className="block font-extrabold uppercase text-slate-500 mb-1">
                        1. Select Class
                      </label>
                      <select
                        value={attendanceClass}
                        onChange={(e) => {
                          setAttendanceClass(e.target.value);
                          setAttendanceSection('');
                          setAttendanceMsg('');
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800"
                      >
                        <option value="">-- Choose Class --</option>
                        {sortedAssignedClasses.map((c) => (
                          <option key={c} value={c}>
                            Class {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-extrabold uppercase text-slate-500 mb-1">
                        2. Select Section
                      </label>
                      <select
                        value={attendanceSection}
                        onChange={(e) => {
                          setAttendanceSection(e.target.value);
                          setAttendanceMsg('');
                        }}
                        disabled={!attendanceClass}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 disabled:opacity-50"
                      >
                        <option value="">-- Choose Section --</option>
                        {attendanceSections.map((sec) => (
                          <option key={sec} value={sec}>
                            Section {sec}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-extrabold uppercase text-slate-500 mb-1">
                        3. Date
                      </label>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                      />
                    </div>
                  </div>

                  {attendanceMsg && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#064e3b]">
                      {attendanceMsg}
                    </div>
                  )}

                  {!attendanceClass || !attendanceSection ? (
                    <div className="py-10 text-center text-xs font-semibold text-slate-500 border border-dashed border-slate-300 rounded-2xl">
                      Choose a <strong>Class</strong> and <strong>Section</strong> above to mark attendance.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4 font-extrabold">Admission No</th>
                            <th className="py-3 px-4 font-extrabold">Student Name</th>
                            <th className="py-3 px-4 font-extrabold">Class</th>
                            <th className="py-3 px-4 font-extrabold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {attendanceStudents.map((st) => (
                            <tr key={st.id} className="hover:bg-slate-50">
                              <td className="py-3 px-4 font-bold text-slate-700">{st.admissionNo}</td>
                              <td className="py-3 px-4 font-bold text-slate-900">
                                {st.firstName} {st.lastName}
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                Class {st.class} — {st.section}
                              </td>
                              <td className="py-3 px-4">
                                <select
                                  value={draftStatuses[st.id] || 'Present'}
                                  onChange={(e) =>
                                    setDraftStatuses((prev) => ({
                                      ...prev,
                                      [st.id]: e.target.value,
                                    }))
                                  }
                                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                                >
                                  <option value="Present">Present</option>
                                  <option value="Absent">Absent</option>
                                  <option value="Late">Late</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                      View Saved Attendance Records
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold">
                      Select Date, Class &amp; Section to inspect class attendance, or pick a specific student to view their attendance history
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div>
                      <label className="block font-extrabold uppercase text-slate-500 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        value={viewAttDate}
                        onChange={(e) => setViewAttDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold uppercase text-slate-500 mb-1">
                        Class
                      </label>
                      <select
                        value={viewAttClass}
                        onChange={(e) => {
                          setViewAttClass(e.target.value);
                          setViewAttSection('');
                          setViewAttStudentId('');
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800"
                      >
                        <option value="">-- Choose Class --</option>
                        {sortedAssignedClasses.map((c) => (
                          <option key={c} value={c}>
                            Class {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-extrabold uppercase text-slate-500 mb-1">
                        Section
                      </label>
                      <select
                        value={viewAttSection}
                        onChange={(e) => {
                          setViewAttSection(e.target.value);
                          setViewAttStudentId('');
                        }}
                        disabled={!viewAttClass}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 disabled:opacity-50"
                      >
                        <option value="">-- Choose Section --</option>
                        {viewAttSections.map((sec) => (
                          <option key={sec} value={sec}>
                            Section {sec}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-extrabold uppercase text-slate-500 mb-1">
                        Student (Optional)
                      </label>
                      <select
                        value={viewAttStudentId}
                        onChange={(e) => setViewAttStudentId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800"
                      >
                        <option value="">All Students in Selection</option>
                        {viewAttStudentOptions.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.firstName} {st.lastName} ({st.admissionNo}) — {st.class}
                            {st.section}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {!hasViewAttendanceSelection ? (
                    <div className="py-10 text-center text-xs font-semibold text-slate-500 border border-dashed border-slate-300 rounded-2xl">
                      Select <strong>Date + Class + Section</strong> (or select a specific <strong>Student</strong>) above to view saved attendance.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4 font-extrabold">Date</th>
                            <th className="py-3 px-4 font-extrabold">Admission No</th>
                            <th className="py-3 px-4 font-extrabold">Student Name</th>
                            <th className="py-3 px-4 font-extrabold">Class &amp; Section</th>
                            <th className="py-3 px-4 font-extrabold">Status</th>
                            <th className="py-3 px-4 font-extrabold">Marked By</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {viewedAttendanceRows.map((row) => (
                            <tr key={row.id} className="hover:bg-slate-50">
                              <td className="py-3 px-4 font-bold text-slate-700">{row.date}</td>
                              <td className="py-3 px-4 font-bold text-[#064e3b]">
                                {row.student?.admissionNo || '—'}
                              </td>
                              <td className="py-3 px-4 font-bold text-slate-900">
                                {row.student
                                  ? `${row.student.firstName} ${row.student.lastName}`
                                  : row.studentId}
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                {row.student
                                  ? `Class ${row.student.class} — ${row.student.section}`
                                  : '—'}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                                    row.status === 'Present'
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : row.status === 'Late'
                                        ? 'bg-amber-100 text-amber-900'
                                        : 'bg-red-100 text-red-800'
                                  }`}
                                >
                                  {row.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-slate-500">{row.markedBy}</td>
                            </tr>
                          ))}
                          {viewedAttendanceRows.length === 0 && (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-slate-500">
                                No saved attendance records found for this selection.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. MY TIMETABLE (Only This Teacher's Assigned Periods) */}
            {activeTab === 'timetable' && (
              <div className="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                      My Teaching Timetable
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold">
                      Showing only periods assigned to {teacher?.name || userEmail || 'you'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <select
                      value={timetableClass}
                      onChange={(e) => {
                        setTimetableClass(e.target.value);
                        setTimetableSection('');
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                    >
                      <option value="">All My Assigned Classes</option>
                      {sortedAssignedClasses.map((c) => (
                        <option key={c} value={c}>
                          Class {c}
                        </option>
                      ))}
                    </select>

                    <select
                      value={timetableSection}
                      onChange={(e) => setTimetableSection(e.target.value)}
                      disabled={!timetableClass}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold disabled:opacity-50"
                    >
                      <option value="">All Sections</option>
                      {timetableSections.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {myTimetableSlots.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {myTimetableSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="rounded-2xl border border-emerald-100 bg-emerald-50/30 p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#064e3b]">
                          <span>{slot.dayOfWeek}</span>
                          <span>{slot.period}</span>
                        </div>
                        <p className="text-sm font-extrabold text-slate-900">{slot.subject}</p>
                        <p className="text-xs text-slate-600">
                          Class {slot.className} — Section {slot.section}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-8 text-center">
                    No timetable periods are currently assigned to your profile.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs">
        &copy; 2026 Srisai Model School Management System. All rights reserved.
      </footer>
    </div>
  );
}
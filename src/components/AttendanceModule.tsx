'use client';

import { useState, useEffect } from 'react';

interface AttendanceModuleProps {
  portalRole?: 'admin' | 'teacher';
  onStatusChange?: (msg: string) => void;
}

export default function AttendanceModule({
  portalRole = 'admin',
  onStatusChange,
}: AttendanceModuleProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [students, setStudents] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayStr);

  // studentId -> 'Present' | 'Absent' | 'Late'
  const [statusMap, setStatusMap] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});
  const [saving, setSaving] = useState(false);
  const [localMsg, setLocalMsg] = useState('');

  // History filter
  const [historyDateFilter, setHistoryDateFilter] = useState(todayStr);

  const notify = (msg: string) => {
    setLocalMsg(msg);
    if (onStatusChange) onStatusChange(msg);
  };

  const loadData = async () => {
    try {
      const [stRes, attRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/attendance'),
      ]);
      const stData = await stRes.json();
      const attData = await attRes.json();

      if (Array.isArray(stData)) setStudents(stData);
      if (Array.isArray(attData)) setAttendanceRecords(attData);
    } catch (err) {
      console.error('Failed to load attendance data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const uniqueClasses = Array.from(
    new Set(students.map((s) => String(s.class || '').trim()).filter(Boolean))
  ).sort();

  const availableSections = Array.from(
    new Set(
      students
        .filter((s) => !selectedClass || String(s.class || '').trim() === selectedClass)
        .map((s) => String(s.section || '').trim())
        .filter(Boolean)
    )
  ).sort();

  const rosterStudents = students.filter((st) => {
    if (!selectedClass || !selectedSection) return false;
    return (
      String(st.class || '').trim() === selectedClass &&
      String(st.section || '').trim() === selectedSection
    );
  });

  // Pre-fill existing saved attendance whenever class, section, date, or records change
  useEffect(() => {
    if (!selectedClass || !selectedSection || !selectedDate) {
      setStatusMap({});
      return;
    }

    const nextMap: Record<string, 'Present' | 'Absent' | 'Late'> = {};
    for (const st of rosterStudents) {
      const existing = attendanceRecords.find(
        (rec) => rec.studentId === st.id && rec.date === selectedDate
      );
      nextMap[st.id] = (existing?.status as 'Present' | 'Absent' | 'Late') || 'Present';
    }
    setStatusMap(nextMap);
  }, [selectedClass, selectedSection, selectedDate, students, attendanceRecords]);

  const handleMarkAllPresent = () => {
    const nextMap: Record<string, 'Present' | 'Absent' | 'Late'> = {};
    for (const st of rosterStudents) {
      nextMap[st.id] = 'Present';
    }
    setStatusMap(nextMap);
  };

  const handleStatusToggle = (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !selectedSection || !selectedDate || rosterStudents.length === 0) {
      notify('Select a valid Class, Section, and Date with enrolled students.');
      return;
    }

    setSaving(true);
    try {
      const entries = rosterStudents.map((st) => ({
        studentId: st.id,
        status: statusMap[st.id] || 'Present',
      }));

      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          markedBy: portalRole === 'teacher' ? 'Teacher Portal' : 'Admin 4',
          entries,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setHistoryDateFilter(selectedDate);
        await loadData();
        notify(
          `Saved attendance for Class ${selectedClass}-${selectedSection} on ${selectedDate} (${data.count} students)!`
        );
      } else {
        notify(data.message || 'Failed to save attendance.');
      }
    } catch (err) {
      notify('Network error saving attendance.');
    } finally {
      setSaving(false);
    }
  };

  // Live Roster Summary Counts
  const presentCount = rosterStudents.filter((st) => (statusMap[st.id] || 'Present') === 'Present').length;
  const absentCount = rosterStudents.filter((st) => statusMap[st.id] === 'Absent').length;
  const lateCount = rosterStudents.filter((st) => statusMap[st.id] === 'Late').length;
  const attendancePct =
    rosterStudents.length > 0
      ? Math.round(((presentCount + lateCount) / rosterStudents.length) * 100)
      : 0;

  // Filtered History Log
  const filteredHistory = attendanceRecords.filter((rec) => {
    const matchDate = !historyDateFilter || rec.date === historyDateFilter;
    const matchClass = !selectedClass || String(rec.student?.class || '').trim() === selectedClass;
    const matchSection = !selectedSection || String(rec.student?.section || '').trim() === selectedSection;
    return matchDate && matchClass && matchSection;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Summary Strip */}
      <div className="grid sm:grid-cols-4 gap-6">
        <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase">Present</p>
          <p className="text-3xl font-black text-[#064e3b]">{presentCount}</p>
        </div>
        <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase">Absent</p>
          <p className="text-3xl font-black text-red-600">{absentCount}</p>
        </div>
        <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase">Late</p>
          <p className="text-3xl font-black text-amber-600">{lateCount}</p>
        </div>
        <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase">Attendance Rate</p>
          <p className="text-3xl font-black text-emerald-600">{attendancePct}%</p>
        </div>
      </div>

      {/* Daily Attendance Marking Card */}
      <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {portalRole === 'teacher' ? 'Mark Class Attendance' : 'Daily Attendance Register'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select Class, Section, and Date to load enrolled students and mark Present, Absent, or Late.
            </p>
          </div>
          {rosterStudents.length > 0 && (
            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] border border-emerald-200 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer self-start"
            >
              ✓ Mark All Present
            </button>
          )}
        </div>

        {localMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
            {localMsg}
          </div>
        )}

        <form onSubmit={handleSaveAttendance} className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">Class</label>
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedSection('');
                }}
                required
                className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
              >
                <option value="">-- Select Class --</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    Class {cls}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">Section</label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                disabled={!selectedClass}
                required
                className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] disabled:opacity-50"
              >
                <option value="">-- Select Section --</option>
                {availableSections.map((sec) => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
                className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
              />
            </div>
          </div>

          {selectedClass && selectedSection ? (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                      <th className="pb-3">Admission No</th>
                      <th className="pb-3">Student Name</th>
                      <th className="pb-3">Parent Phone</th>
                      <th className="pb-3 text-right">Attendance Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {rosterStudents.length > 0 ? (
                      rosterStudents.map((st) => {
                        const current = statusMap[st.id] || 'Present';
                        return (
                          <tr key={st.id} className="hover:bg-slate-50 transition">
                            <td className="py-3.5 font-bold text-[#064e3b]">{st.admissionNo}</td>
                            <td className="py-3.5 font-bold text-slate-900">
                              {st.firstName} {st.lastName}
                            </td>
                            <td className="py-3.5 text-slate-500">{st.parentPhone}</td>
                            <td className="py-3.5 text-right">
                              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 gap-1">
                                {(['Present', 'Absent', 'Late'] as const).map((opt) => {
                                  const active = current === opt;
                                  const activeStyles =
                                    opt === 'Present'
                                      ? 'bg-[#064e3b] text-white shadow'
                                      : opt === 'Absent'
                                      ? 'bg-red-600 text-white shadow'
                                      : 'bg-amber-500 text-white shadow';

                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => handleStatusToggle(st.id, opt)}
                                      className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase transition cursor-pointer ${
                                        active ? activeStyles : 'text-slate-600 hover:text-slate-900'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400">
                          No students found in Class {selectedClass} Section {selectedSection}.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {rosterStudents.length > 0 && (
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? 'Saving Attendance...'
                    : `Save Attendance for Class ${selectedClass}-${selectedSection} (${selectedDate}) →`}
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-2">
              Select a Class and Section above to load the student attendance sheet.
            </p>
          )}
        </form>
      </div>

      {/* Saved Attendance History Log */}
      <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-lg font-bold text-slate-900">
              Saved Attendance Log ({filteredHistory.length})
            </h4>
            <p className="text-xs text-slate-500">Filter saved daily attendance records by date.</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={historyDateFilter}
              onChange={(e) => setHistoryDateFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
            />
            {historyDateFilter && (
              <button
                type="button"
                onClick={() => setHistoryDateFilter('')}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                All Dates
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                <th className="pb-3">Date</th>
                <th className="pb-3">Student</th>
                <th className="pb-3">Class-Sec</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Marked By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 font-bold text-[#064e3b]">{rec.date}</td>
                    <td className="py-3.5 font-bold text-slate-900">
                      {rec.student
                        ? `${rec.student.firstName} ${rec.student.lastName} (${rec.student.admissionNo})`
                        : 'N/A'}
                    </td>
                    <td className="py-3.5">
                      {rec.student ? `${rec.student.class}-${rec.student.section}` : '-'}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full font-extrabold text-[11px] ${
                          rec.status === 'Present'
                            ? 'bg-emerald-100 text-emerald-800'
                            : rec.status === 'Absent'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-500">{rec.markedBy}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No attendance records found for the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
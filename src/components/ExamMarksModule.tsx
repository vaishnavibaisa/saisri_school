'use client';

import { useState, useEffect } from 'react';

export function getSubjectsForClass(rawClass: string): string[] {
  const normalized = String(rawClass || '').trim().toLowerCase();

  // LKG and Nursery
  if (
    normalized === 'lkg' ||
    normalized === 'nur' ||
    normalized === 'nursery' ||
    normalized === 'pp1' ||
    normalized === 'pp2'
  ) {
    return ['English', 'Maths'];
  }

  // Extract leading number if class is written like "8", "8th", "Class 10", etc.
  const numericMatch = normalized.match(/\d+/);
  const num = numericMatch ? parseInt(numericMatch[0], 10) : null;

  // Higher section: 8th to 10th
  if (num !== null && num >= 8 && num <= 10) {
    return ['Telugu', 'Hindi', 'English', 'Maths', 'Physical Science', 'Biology', 'Social'];
  }

  // UKG to 7th
  if (normalized === 'ukg' || (num !== null && num >= 1 && num <= 7)) {
    return ['Telugu', 'Hindi', 'English', 'Maths', 'Science', 'Social'];
  }

  // Default fallback for any other class
  return ['Telugu', 'Hindi', 'English', 'Maths', 'Science', 'Social'];
}

interface ExamMarksModuleProps {
  portalRole?: 'admin' | 'teacher';
  onStatusChange?: (msg: string) => void;
}

export default function ExamMarksModule({
  portalRole = 'admin',
  onStatusChange,
}: ExamMarksModuleProps) {
  const [students, setStudents] = useState<any[]>([]);
  const [examResults, setExamResults] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');

  // Exam / Test selection or new marking section creation
  const [customExams, setCustomExams] = useState<string[]>([
    'Test 1',
    'Test 2',
    'Mid-Term',
    'Annual Exam',
  ]);
  const [selectedExam, setSelectedExam] = useState('Test 1');
  const [isCreatingNewExam, setIsCreatingNewExam] = useState(false);
  const [newExamName, setNewExamName] = useState('');

  // Subject & Out Of marks
  const [selectedSubject, setSelectedSubject] = useState('');
  const [maxMarks, setMaxMarks] = useState('100');
  const [remarks, setRemarks] = useState('');

  // Map of studentId -> gained marks string
  const [marksMap, setMarksMap] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [localMessage, setLocalMessage] = useState('');

  // Ledger filters
  const [ledgerClass, setLedgerClass] = useState('');
  const [ledgerExam, setLedgerExam] = useState('');

  const notify = (msg: string) => {
    setLocalMessage(msg);
    if (onStatusChange) onStatusChange(msg);
  };

  const loadData = async () => {
    try {
      const [stRes, exRes] = await Promise.all([fetch('/api/students'), fetch('/api/exams')]);
      const stData = await stRes.json();
      const exData = await exRes.json();

      if (Array.isArray(stData)) setStudents(stData);
      if (Array.isArray(exData)) {
        setExamResults(exData);
        const dbExamNames = Array.from(
          new Set(exData.map((r: any) => String(r.examName || '').trim()).filter(Boolean))
        );
        setCustomExams((prev) => Array.from(new Set([...prev, ...dbExamNames])));
      }
    } catch (err) {
      console.error('Failed to load exam data:', err);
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

  const classSubjects = selectedClass ? getSubjectsForClass(selectedClass) : [];

  useEffect(() => {
    if (classSubjects.length > 0 && !classSubjects.includes(selectedSubject)) {
      setSelectedSubject(classSubjects[0]);
    } else if (classSubjects.length === 0) {
      setSelectedSubject('');
    }
  }, [selectedClass, classSubjects, selectedSubject]);

  const rosterStudents = students.filter((st) => {
    if (!selectedClass || !selectedSection) return false;
    return (
      String(st.class || '').trim() === selectedClass &&
      String(st.section || '').trim() === selectedSection
    );
  });

  const handleAddNewExamSection = () => {
    const trimmed = newExamName.trim();
    if (!trimmed) return;
    setCustomExams((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setSelectedExam(trimmed);
    setNewExamName('');
    setIsCreatingNewExam(false);
    notify(`Created marking section "${trimmed}".`);
  };

  const handleMarkChange = (studentId: string, value: string) => {
    setMarksMap((prev) => ({ ...prev, [studentId]: value }));
  };

  const handleSaveMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    const examToUse = isCreatingNewExam ? newExamName.trim() : selectedExam.trim();

    if (!selectedClass || !selectedSection) {
      notify('Please select both Class and Section first.');
      return;
    }
    if (!examToUse) {
      notify('Please select or enter a Test / Exam name.');
      return;
    }
    if (!selectedSubject) {
      notify('Please select a subject.');
      return;
    }

    const entries = rosterStudents
      .filter((st) => marksMap[st.id] !== undefined && String(marksMap[st.id]).trim() !== '')
      .map((st) => ({
        studentId: st.id,
        marksObtained: marksMap[st.id],
      }));

    if (entries.length === 0) {
      notify('Enter gained marks for at least one student before saving.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examName: examToUse,
          subject: selectedSubject,
          maxMarks,
          remarks,
          entries,
        }),
      });
      const data = await res.json();

      if (data.success) {
        if (!customExams.includes(examToUse)) {
          setCustomExams((prev) => [...prev, examToUse]);
        }
        setSelectedExam(examToUse);
        setIsCreatingNewExam(false);
        setNewExamName('');
        setMarksMap({});
        setRemarks('');
        await loadData();
        notify(
          `Saved ${data.count} student mark(s) for [${examToUse} • ${selectedSubject} • Out of ${maxMarks}]!`
        );
      } else {
        notify(data.message || 'Failed to save marks.');
      }
    } catch (err) {
      notify('Network error while saving exam marks.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteResult = async (id: string) => {
    if (!confirm('Delete this exam mark entry?')) return;
    try {
      await fetch(`/api/exams?id=${id}`, { method: 'DELETE' });
      await loadData();
      notify('Exam mark entry removed.');
    } catch (err) {
      console.error('Failed to delete mark:', err);
    }
  };

  const filteredLedger = examResults.filter((r) => {
    const matchCls = !ledgerClass || String(r.student?.class || '').trim() === ledgerClass;
    const matchEx = !ledgerExam || String(r.examName || '').trim() === ledgerExam;
    return matchCls && matchEx;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {portalRole === 'teacher' ? 'Teacher Marks Entry' : 'Exams, Tests & Marks Entry'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select Class &amp; Section, choose or create a Test / Exam section, pick the class subject, and enter Out Of &amp; Gained marks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreatingNewExam((prev) => !prev)}
            className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] border border-emerald-200 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer self-start"
          >
            {isCreatingNewExam ? 'Use Existing Test / Exam' : '+ Create Test / Exam Section'}
          </button>
        </div>

        {localMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
            {localMessage}
          </div>
        )}

        <form onSubmit={handleSaveMarks} className="space-y-6">
          {/* Row 1: Class, Section, Test/Exam Section */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">1. Select Class</label>
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedSection('');
                  setMarksMap({});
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
              <label className="text-xs font-bold text-slate-700 uppercase">2. Select Section</label>
              <select
                value={selectedSection}
                onChange={(e) => {
                  setSelectedSection(e.target.value);
                  setMarksMap({});
                }}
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
              <label className="text-xs font-bold text-slate-700 uppercase">
                3. Test / Exam Section
              </label>
              {isCreatingNewExam ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newExamName}
                    onChange={(e) => setNewExamName(e.target.value)}
                    placeholder="e.g. Surprise Test 1 / Slip Test"
                    className="flex-1 p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                  />
                  <button
                    type="button"
                    onClick={handleAddNewExamSection}
                    className="px-3.5 py-2 rounded-xl bg-[#064e3b] text-white text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <select
                  value={selectedExam}
                  onChange={(e) => setSelectedExam(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                >
                  {customExams.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Row 2: Subject (Tiered by Class) & Out Of Marks */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">
                4. Subject ({selectedClass ? `Class ${selectedClass}` : 'Select Class First'})
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                disabled={!selectedClass}
                required
                className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#064e3b] disabled:opacity-50"
              >
                <option value="">-- Select Subject --</option>
                {classSubjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">5. Marks Out Of (Max Marks)</label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                required
                placeholder="e.g. 25 or 100"
                className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">Remarks (Optional)</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Surprise class test"
                className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
              />
            </div>
          </div>

          {/* Row 3: Students Roster in Selected Class & Section */}
          {selectedClass && selectedSection ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                  Students in Class {selectedClass} — Section {selectedSection} ({rosterStudents.length})
                </h4>
                <span className="text-xs font-bold text-[#064e3b]">
                  Out Of: {maxMarks || 0} Marks
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                      <th className="pb-3">Admission No</th>
                      <th className="pb-3">Student Name</th>
                      <th className="pb-3">Out Of</th>
                      <th className="pb-3">Marks Gained</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {rosterStudents.length > 0 ? (
                      rosterStudents.map((st) => (
                        <tr key={st.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 font-bold text-[#064e3b]">{st.admissionNo}</td>
                          <td className="py-3 font-bold text-slate-900">
                            {st.firstName} {st.lastName}
                          </td>
                          <td className="py-3 text-slate-600 font-bold">{maxMarks || '-'}</td>
                          <td className="py-3">
                            <input
                              type="number"
                              min="0"
                              max={Number(maxMarks) || undefined}
                              step="0.5"
                              value={marksMap[st.id] ?? ''}
                              onChange={(e) => handleMarkChange(st.id, e.target.value)}
                              placeholder="Marks gained"
                              className="w-36 p-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
                            />
                          </td>
                        </tr>
                      ))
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

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#064e3b] hover:bg-emerald-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Saving Marks...' : `Save ${selectedSubject || 'Subject'} Marks &rarr;`}
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-2">
              Select a Class and Section above to display students and enter gained marks.
            </p>
          )}
        </form>
      </div>

      {/* Recorded Marks Ledger */}
      <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h4 className="text-lg font-bold text-slate-900">
            Recorded Marks ({filteredLedger.length})
          </h4>
          <div className="flex flex-wrap gap-3">
            <select
              value={ledgerClass}
              onChange={(e) => setLedgerClass(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
            >
              <option value="">All Classes</option>
              {uniqueClasses.map((cls) => (
                <option key={cls} value={cls}>
                  Class {cls}
                </option>
              ))}
            </select>
            <select
              value={ledgerExam}
              onChange={(e) => setLedgerExam(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#064e3b]"
            >
              <option value="">All Tests / Exams</option>
              {customExams.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold">
                <th className="pb-3">Student</th>
                <th className="pb-3">Class-Sec</th>
                <th className="pb-3">Test / Exam</th>
                <th className="pb-3">Subject</th>
                <th className="pb-3">Gained / Out Of</th>
                <th className="pb-3">%</th>
                <th className="pb-3">Grade</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredLedger.length > 0 ? (
                filteredLedger.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 font-bold text-slate-900">
                      {item.student
                        ? `${item.student.firstName} ${item.student.lastName} (${item.student.admissionNo})`
                        : 'N/A'}
                    </td>
                    <td className="py-3.5">
                      {item.student ? `${item.student.class}-${item.student.section}` : '-'}
                    </td>
                    <td className="py-3.5 font-bold text-[#064e3b]">{item.examName}</td>
                    <td className="py-3.5">{item.subject}</td>
                    <td className="py-3.5">
                      {item.marksObtained} / {item.maxMarks}
                    </td>
                    <td className="py-3.5 font-bold">{item.percentage}%</td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full font-extrabold text-[11px] ${
                          item.grade === 'F'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.grade}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteResult(item.id)}
                        className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold transition cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No exam or test marks recorded yet.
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
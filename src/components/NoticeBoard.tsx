'use client';

import { useEffect, useState } from 'react';

interface NoticeBoardProps {
  role: 'student' | 'teacher';
}

export default function NoticeBoard({ role }: NoticeBoardProps) {
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/notifications?role=${role}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setNotices(data);
      })
      .catch((err) => console.error('Failed to load notices:', err))
      .finally(() => setLoading(false));
  }, [role]);

  return (
    <div className="bg-white border border-emerald-100 p-6 rounded-3xl shadow-xl shadow-emerald-900/5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">School Announcements</h3>
          <p className="text-xs text-slate-500">Official broadcasts from Srisai Model School administration</p>
        </div>
        <span className="text-xs font-bold text-[#064e3b] bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
          {notices.length} Active
        </span>
      </div>

      {loading ? (
        <p className="text-xs text-slate-400 py-4">Loading announcements...</p>
      ) : notices.length > 0 ? (
        <div className="space-y-3">
          {notices.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  {item.target}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {new Date(item.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-800">{item.message}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 py-4">No new announcements right now.</p>
      )}
    </div>
  );
}
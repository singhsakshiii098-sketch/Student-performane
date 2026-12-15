import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search } from 'lucide-react';
import type { AnalyticsPayload, CleanedRecord } from '../engine/analyticsEngine';

interface StudentDetailsPageProps {
  data: AnalyticsPayload;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectStudent: (studentId: string) => void;
}

type SortKey = 'studentId' | 'studentName' | 'department' | 'subjectId' | 'internalMarks' | 'externalMarks' | 'totalMarks' | 'attendancePercentage' | 'overallRank';

export const StudentDetailsPage: React.FC<StudentDetailsPageProps> = ({
  data,
  searchQuery,
  onSearchChange,
  onSelectStudent,
}) => {
  const [sortKey, setSortKey] = useState<SortKey>('studentId');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((p) => (p === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'totalMarks' || key === 'attendancePercentage' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const sortedRecords = useMemo(() => {
    const copy = [...data.records];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [data.records, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sortedRecords.slice((safePage - 1) * pageSize, safePage * pageSize);

  const resultTone = (res: CleanedRecord['result']) => {
    if (res === 'Pass') return 'text-emerald-700 font-medium';
    if (res === 'Fail') return 'text-red-700 font-medium';
    if (res === 'Absent') return 'text-amber-700 font-medium';
    return 'text-slate-500 font-medium';
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Student-Level Academic &amp; Attendance Register</h2>
          <p className="text-xs text-slate-500 mt-0.5">{sortedRecords.length} matching records · Click any row to open Student Drill-Through profile</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, name, subject, grade..."
            aria-label="Search student records"
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>
      </div>

      {pageRows.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">No student records match your current search or slicer criteria.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <tr>
                <th className="py-2.5 px-3"><button type="button" onClick={() => toggleSort('studentId')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Student ID <ArrowUpDown className="w-3 h-3" /></button></th>
                <th className="py-2.5 px-3"><button type="button" onClick={() => toggleSort('studentName')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Student Name <ArrowUpDown className="w-3 h-3" /></button></th>
                <th className="py-2.5 px-3"><button type="button" onClick={() => toggleSort('department')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Dept <ArrowUpDown className="w-3 h-3" /></button></th>
                <th className="py-2.5 px-3"><button type="button" onClick={() => toggleSort('subjectId')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Subject <ArrowUpDown className="w-3 h-3" /></button></th>
                <th className="py-2.5 px-3 text-right"><button type="button" onClick={() => toggleSort('internalMarks')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Int /30 <ArrowUpDown className="w-3 h-3" /></button></th>
                <th className="py-2.5 px-3 text-right"><button type="button" onClick={() => toggleSort('externalMarks')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Ext /70 <ArrowUpDown className="w-3 h-3" /></button></th>
                <th className="py-2.5 px-3 text-right"><button type="button" onClick={() => toggleSort('totalMarks')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Total <ArrowUpDown className="w-3 h-3" /></button></th>
                <th className="py-2.5 px-3 text-center">Grade</th>
                <th className="py-2.5 px-3 text-right"><button type="button" onClick={() => toggleSort('attendancePercentage')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Attendance <ArrowUpDown className="w-3 h-3" /></button></th>
                <th className="py-2.5 px-3">Result</th>
                <th className="py-2.5 px-3 text-right"><button type="button" onClick={() => toggleSort('overallRank')} className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap">Rank <ArrowUpDown className="w-3 h-3" /></button></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageRows.map((r) => {
                const lowAtt = r.attendanceValid && r.attendancePercentage !== null && r.attendancePercentage < data.rules.attendanceThreshold;
                return (
                  <tr key={`${r.studentId}-${r.subjectId}-${r.examDate}`} onClick={() => onSelectStudent(r.studentId)} className="hover:bg-slate-50 cursor-pointer transition-colors">
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-700 whitespace-nowrap">{r.studentId}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">{r.studentName}</td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{r.department} · S{r.semester}</td>
                    <td className="py-2.5 px-3"><span className="font-mono text-xs text-slate-500 mr-1.5">{r.subjectId}</span><span className="text-slate-800">{r.subjectName}</span></td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">{r.internalMarks !== null ? r.internalMarks : '—'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">{r.externalMarks !== null ? r.externalMarks : '—'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">{r.totalMarks !== null ? r.totalMarks : '—'}</td>
                    <td className="py-2.5 px-3 text-center font-mono text-xs font-semibold text-slate-800">{r.grade}</td>
                    <td className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${!r.attendanceValid ? 'text-slate-400' : lowAtt ? 'text-red-700 font-medium' : 'text-slate-700'}`}>
                      {r.attendanceValid && r.attendancePercentage !== null ? `${r.attendancePercentage.toFixed(1)}%` : 'Invalid'}
                    </td>
                    <td className={`py-2.5 px-3 text-xs whitespace-nowrap ${resultTone(r.result)}`}>{r.result}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">{r.overallRank !== null ? `#${r.overallRank}` : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
        <span className="font-mono tabular-nums">
          Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, sortedRecords.length)} of {sortedRecords.length} records
        </span>
        <div className="flex items-center gap-2">
          <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1.5 border border-slate-300 bg-white rounded-md font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 whitespace-nowrap">Previous</button>
          <span className="font-mono tabular-nums px-2">Page {safePage} / {totalPages}</span>
          <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1.5 border border-slate-300 bg-white rounded-md font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 whitespace-nowrap">Next</button>
        </div>
      </div>
    </section>
  );
};

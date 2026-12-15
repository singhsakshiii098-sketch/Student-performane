import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsPayload } from '../engine/analyticsEngine';

interface AcademicPerformancePageProps {
  data: AnalyticsPayload;
  onSelectStudent: (studentId: string) => void;
  onSelectSubject: (subjectId: string) => void;
}

const RESULT_COLORS: Record<string, string> = {
  Pass: '#15803D',
  Fail: '#B91C1C',
  Absent: '#B45309',
  Incomplete: '#64748B',
};

const GRADE_COLORS: Record<string, string> = {
  'A+': '#1D4ED8',
  A: '#2563EB',
  B: '#0F766E',
  C: '#475569',
  D: '#64748B',
  F: '#B91C1C',
  AB: '#B45309',
  INC: '#94A3B8',
};

export const AcademicPerformancePage: React.FC<AcademicPerformancePageProps> = ({
  data,
  onSelectStudent,
  onSelectSubject,
}) => {
  const { subjectStats, departmentStats, resultDistribution, gradeDistribution, top10Students } = data;
  const nonZeroResults = resultDistribution.filter((r) => r.count > 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Subject-wise Average Marks</h2>
              <p className="text-xs text-slate-500 mt-0.5">Click any subject bar to filter · Sorted highest to lowest</p>
            </div>
            <span className="text-xs font-mono text-slate-500">{subjectStats.length} subjects</span>
          </div>
          {subjectStats.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-sm text-slate-500">No subject records match the active filters.</div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={subjectStats}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  onClick={(state) => {
                    if (state && state.activeLabel) onSelectSubject(String(state.activeLabel));
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis type="category" dataKey="subjectId" width={56} tick={{ fontSize: 11, fill: '#334155', fontFamily: 'IBM Plex Mono' }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item = payload[0].payload as AnalyticsPayload['subjectStats'][number];
                      return (
                        <div className="bg-white border border-slate-300 rounded-md px-3 py-2 text-xs shadow-sm">
                          <div className="font-semibold text-slate-900">{item.subjectId} · {item.subjectName}</div>
                          <div className="text-slate-600 mt-0.5">{item.department} · Semester {item.semester}</div>
                          <div className="font-mono tabular-nums mt-1 text-slate-800">Avg Marks: {item.avgMarks.toFixed(2)} · Pass Rate: {item.passRate.toFixed(2)}%</div>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="avgMarks" name="Average Marks" fill="#1D4ED8" radius={[0, 4, 4, 0]} cursor="pointer" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900">Department-wise Average Marks</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Eligible evaluated examinations excluding Absent &amp; Incomplete records</p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentStats} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="department" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="avgMarks" name="Avg Marks" fill="#1E293B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="passRate" name="Pass Rate (%)" fill="#15803D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900">Exam Result Distribution</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Absent and Incomplete statuses are strictly separated from ordinary Fail records</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={nonZeroResults} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={56} outerRadius={88} paddingAngle={2}>
                  {nonZeroResults.map((entry) => (
                    <Cell key={entry.name} fill={RESULT_COLORS[entry.name] || '#64748B'} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value ?? 0} exam rows`, String(name ?? '')]} contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 pt-3 border-t border-slate-100 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            {resultDistribution.map((r) => (
              <span key={r.name} className="font-mono tabular-nums">
                {r.name}: <strong className="text-slate-900">{r.count}</strong> ({r.sharePct.toFixed(1)}%)
              </span>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900">Grade Distribution (A+ to F, AB, INC)</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Configurable scale: A+ (80–100) · A (70–79) · B (60–69) · C (50–59) · D (40–49) · F (&lt;40) · AB · INC</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeDistribution} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="grade" tick={{ fontSize: 12, fill: '#334155', fontFamily: 'IBM Plex Mono' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '12px' }} />
                <Bar dataKey="count" name="Exam Records" radius={[4, 4, 0, 0]}>
                  {gradeDistribution.map((entry) => (
                    <Cell key={entry.grade} fill={GRADE_COLORS[entry.grade] || '#475569'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Top 10 Students &amp; Tie-Aware Ranking</h2>
          <p className="text-xs text-slate-500 mt-0.5">Synchronized SQL RANK() &amp; DENSE_RANK() over full-load evaluated students · Click any student row to drill through</p>
        </div>
        {top10Students.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No full-load ranked students match the active filter combination.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="py-2.5 px-4 text-right">RANK()</th>
                  <th className="py-2.5 px-4 text-right">DENSE_RANK()</th>
                  <th className="py-2.5 px-4">Student ID</th>
                  <th className="py-2.5 px-4">Student Name</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4 text-right">Subjects</th>
                  <th className="py-2.5 px-4 text-right">Total Marks</th>
                  <th className="py-2.5 px-4 text-right">Average Marks</th>
                  <th className="py-2.5 px-4 text-right">Weighted Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {top10Students.map((s) => (
                  <tr key={s.studentId} onClick={() => onSelectStudent(s.studentId)} className="hover:bg-slate-50 cursor-pointer transition-colors">
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-700">#{s.overallRank}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">#{s.overallDenseRank}</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-700">{s.studentId}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{s.studentName}</td>
                    <td className="py-2.5 px-4 text-slate-600">{s.department} · Sem {s.semester}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">{s.evaluatedSubjects}/{s.enrolledSubjects}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-800">{s.totalMarksSum.toFixed(0)}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">{s.averageMarks !== null ? s.averageMarks.toFixed(2) : '—'}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">{s.attendancePercentage !== null ? `${s.attendancePercentage.toFixed(2)}%` : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

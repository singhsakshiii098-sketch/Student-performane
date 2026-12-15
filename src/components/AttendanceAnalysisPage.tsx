import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsPayload } from '../engine/analyticsEngine';

interface AttendanceAnalysisPageProps {
  data: AnalyticsPayload;
  onSelectStudent: (studentId: string) => void;
}

const BUCKET_COLORS = ['#B91C1C', '#D97706', '#0F766E', '#1D4ED8'];

export const AttendanceAnalysisPage: React.FC<AttendanceAnalysisPageProps> = ({
  data,
  onSelectStudent,
}) => {
  const { kpis, rules, attendanceBuckets, departmentStats, subjectStats, lowAttendanceStudents, lowestAttendanceStudents } = data;
  const subjectByAtt = [...subjectStats].sort((a, b) => a.avgAttendance - b.avgAttendance);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Average Attendance</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">{kpis.averageAttendance.toFixed(2)}%</div>
          <div className="mt-1 text-xs text-slate-500">Across valid non-zero class registers</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Students Below {rules.attendanceThreshold}%</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-red-700">{kpis.studentsBelowThreshold}</div>
          <div className="mt-1 text-xs text-slate-500">
            {kpis.totalStudents > 0 ? `${((kpis.studentsBelowThreshold / kpis.totalStudents) * 100).toFixed(1)}% of active cohort` : '0% of cohort'}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Students Meeting {rules.attendanceThreshold}%+</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-700">{kpis.studentsMeetingThreshold}</div>
          <div className="mt-1 text-xs text-slate-500">Eligible without attendance warning</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Lowest Student Attendance</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {lowestAttendanceStudents[0]?.attendancePercentage !== null && lowestAttendanceStudents[0]?.attendancePercentage !== undefined
              ? `${lowestAttendanceStudents[0].attendancePercentage.toFixed(2)}%`
              : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {lowestAttendanceStudents[0] ? `${lowestAttendanceStudents[0].studentName} (${lowestAttendanceStudents[0].studentId})` : 'No data'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900">Attendance Distribution</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Subject-register records grouped around the configured {rules.attendanceThreshold}% policy threshold</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceBuckets} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '12px' }} />
                <Bar dataKey="count" name="Subject Records" radius={[4, 4, 0, 0]}>
                  {attendanceBuckets.map((entry, idx) => (
                    <Cell key={entry.bucket} fill={BUCKET_COLORS[idx % BUCKET_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900">Department-wise Attendance</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Mean attendance percentage compared against the {rules.attendanceThreshold}% target line</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentStats} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="department" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(v) => [`${Number(v ?? 0).toFixed(2)}%`, 'Avg Attendance']} contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '12px' }} />
                <ReferenceLine y={rules.attendanceThreshold} stroke="#B91C1C" strokeDasharray="4 4" />
                <Bar dataKey="avgAttendance" name="Average Attendance (%)" fill="#0F766E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900">Subject-wise Attendance (%)</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Ordered from lowest to highest average attendance</p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectByAtt} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis type="category" dataKey="subjectId" width={56} tick={{ fontSize: 11, fill: '#334155', fontFamily: 'IBM Plex Mono' }} />
                <Tooltip formatter={(v) => [`${Number(v ?? 0).toFixed(2)}%`, 'Avg Attendance']} contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '12px' }} />
                <ReferenceLine x={rules.attendanceThreshold} stroke="#B91C1C" strokeDasharray="4 4" />
                <Bar dataKey="avgAttendance" radius={[0, 4, 4, 0]}>
                  {subjectByAtt.map((entry) => (
                    <Cell key={entry.subjectId} fill={entry.avgAttendance < rules.attendanceThreshold ? '#B91C1C' : '#0F766E'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900">Lowest 10 Attendance Students</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Weighted overall attendance · Click any bar to inspect student record</p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={lowestAttendanceStudents}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 12, bottom: 4 }}
                onClick={(state) => {
                  if (state && state.activeLabel) onSelectStudent(String(state.activeLabel));
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis type="category" dataKey="studentId" width={60} tick={{ fontSize: 11, fill: '#334155', fontFamily: 'IBM Plex Mono' }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const s = payload[0].payload as AnalyticsPayload['lowestAttendanceStudents'][number];
                    return (
                      <div className="bg-white border border-slate-300 rounded-md px-3 py-2 text-xs shadow-sm">
                        <div className="font-semibold text-slate-900">{s.studentName} ({s.studentId})</div>
                        <div className="text-slate-600 mt-0.5">{s.department} · {s.attendedClasses}/{s.totalClasses} classes</div>
                        <div className="font-mono tabular-nums mt-1 text-red-700 font-medium">Attendance: {s.attendancePercentage?.toFixed(2)}%</div>
                      </div>
                    );
                  }}
                />
                <ReferenceLine x={rules.attendanceThreshold} stroke="#B91C1C" strokeDasharray="4 4" />
                <Bar dataKey="attendancePercentage" fill="#B91C1C" radius={[0, 4, 4, 0]} cursor="pointer" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Students Below {rules.attendanceThreshold}% Attendance Threshold</h2>
            <p className="text-xs text-slate-500 mt-0.5">Weighted formula: (Attended Classes ÷ Total Classes) × 100 · Click a row to open student drill-through</p>
          </div>
          <span className="text-xs font-mono tabular-nums text-red-700 font-medium">{lowAttendanceStudents.length} students flagged</span>
        </div>

        {lowAttendanceStudents.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">All active students meet or exceed the {rules.attendanceThreshold}% attendance threshold.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="py-2.5 px-4">Student ID</th>
                  <th className="py-2.5 px-4">Student Name</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4 text-right">Attended / Total</th>
                  <th className="py-2.5 px-4 text-right">Attendance %</th>
                  <th className="py-2.5 px-4 text-right">Shortfall</th>
                  <th className="py-2.5 px-4 text-right">Avg Marks</th>
                  <th className="py-2.5 px-4">Action Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowAttendanceStudents.map((s) => {
                  const pct = s.attendancePercentage ?? 0;
                  const severe = pct < 60;
                  return (
                    <tr key={s.studentId} onClick={() => onSelectStudent(s.studentId)} className="hover:bg-slate-50 cursor-pointer transition-colors">
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-700">{s.studentId}</td>
                      <td className="py-2.5 px-4 font-medium text-slate-900">{s.studentName}</td>
                      <td className="py-2.5 px-4 text-slate-600">{s.department} · Sem {s.semester}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">{s.attendedClasses} / {s.totalClasses}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-red-700">{pct.toFixed(2)}%</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">-{s.shortfallPct.toFixed(2)}%</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-800">{s.averageMarks !== null ? s.averageMarks.toFixed(2) : '—'}</td>
                      <td className="py-2.5 px-4 text-xs font-medium">
                        <span className={severe ? 'text-red-700' : 'text-amber-700'}>{severe ? 'Critical · Immediate Notice' : 'Warning · Advisor Review'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsPayload } from '../engine/analyticsEngine';

interface OverviewPageProps {
  data: AnalyticsPayload;
  onSelectDepartment: (dept: string) => void;
  onSelectStudent: (studentId: string) => void;
}

const DEPT_COLORS: Record<string, string> = {
  CSE: '#1D4ED8',
  IT: '#0F766E',
  ECE: '#475569',
  ME: '#B45309',
};

export const OverviewPage: React.FC<OverviewPageProps> = ({
  data,
  onSelectDepartment,
  onSelectStudent,
}) => {
  const { kpis, departmentStats, scatterPoints, insights, rules } = data;

  const kpiCards = [
    { label: 'Total Students', value: kpis.totalStudents.toLocaleString(), sub: `${kpis.totalRecords} validated exam rows`, tone: 'text-slate-900' },
    { label: 'Average Marks', value: kpis.averageMarks.toFixed(2), sub: `out of 100 · ${kpis.eligibleExamRecords} eligible`, tone: 'text-slate-900' },
    { label: 'Overall Pass Rate', value: `${kpis.overallPassRate.toFixed(2)}%`, sub: `${kpis.passedRecords} passed (≥${rules.passingMarks})`, tone: 'text-emerald-700' },
    { label: 'Overall Fail Rate', value: `${kpis.overallFailRate.toFixed(2)}%`, sub: `${kpis.failedRecords} failed · ${kpis.absentRecords} absent excl.`, tone: kpis.overallFailRate > 10 ? 'text-red-700' : 'text-slate-900' },
    { label: 'Average Attendance', value: `${kpis.averageAttendance.toFixed(2)}%`, sub: `Threshold ${rules.attendanceThreshold}% configured`, tone: kpis.averageAttendance < rules.attendanceThreshold ? 'text-amber-700' : 'text-slate-900' },
    { label: 'Total Subjects', value: `${kpis.totalSubjects}`, sub: `Across ${departmentStats.length} active depts`, tone: 'text-slate-900' },
    { label: `Below ${rules.attendanceThreshold}% Attendance`, value: `${kpis.studentsBelowThreshold}`, sub: `${kpis.studentsMeetingThreshold} meet threshold`, tone: kpis.studentsBelowThreshold > 0 ? 'text-red-700' : 'text-emerald-700' },
  ];

  return (
    <div className="space-y-6">
      <section aria-label="Executive KPIs">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {kpiCards.map((card) => (
            <div key={card.label} className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
              <span className="text-xs font-medium text-slate-500 leading-snug">{card.label}</span>
              <div className={`mt-2 text-2xl font-bold font-mono tabular-nums tracking-tight ${card.tone}`}>{card.value}</div>
              <span className="mt-1.5 text-[11px] text-slate-500 leading-tight">{card.sub}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Department Performance &amp; Attendance</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any department bar to filter the dashboard · Average Marks vs. Average Attendance (%)
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">n = {kpis.eligibleExamRecords} evaluated exams</span>
          </div>

          {departmentStats.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-500">No department records match the active filters.</div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentStats}
                  margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                  onClick={(state) => {
                    if (state && state.activeLabel) onSelectDepartment(String(state.activeLabel));
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="department" tick={{ fontSize: 12, fill: '#334155' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine
                    y={rules.attendanceThreshold}
                    stroke="#B91C1C"
                    strokeDasharray="4 4"
                    label={{ value: `${rules.attendanceThreshold}% Target`, position: 'insideTopRight', fill: '#B91C1C', fontSize: 11 }}
                  />
                  <Bar dataKey="avgMarks" name="Average Marks" fill="#1D4ED8" radius={[4, 4, 0, 0]} cursor="pointer" />
                  <Bar dataKey="avgAttendance" name="Average Attendance (%)" fill="#0F766E" radius={[4, 4, 0, 0]} cursor="pointer" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">Attendance vs. Marks Association</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pearson r = <span className="font-mono font-medium text-slate-800">{kpis.attendanceMarksPearsonR.toFixed(4)}</span> · Association only, not causation
            </p>
          </div>
          {scatterPoints.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-500">No valid paired attendance and marks records.</div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 14, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" dataKey="attendance" name="Attendance" unit="%" domain={[40, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis type="number" dataKey="marks" name="Total Marks" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <ReferenceLine x={rules.attendanceThreshold} stroke="#B91C1C" strokeDasharray="4 4" />
                  <ReferenceLine y={rules.passingMarks} stroke="#B45309" strokeDasharray="4 4" />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const pt = payload[0].payload as AnalyticsPayload['scatterPoints'][number];
                      return (
                        <div className="bg-white border border-slate-300 rounded-md px-3 py-2 text-xs shadow-sm">
                          <div className="font-semibold text-slate-900">{pt.studentName} ({pt.studentId})</div>
                          <div className="text-slate-600 mt-0.5">{pt.department} · {pt.subjectId} · {pt.result}</div>
                          <div className="font-mono tabular-nums mt-1 text-slate-800">Attendance: {pt.attendance.toFixed(2)}% · Marks: {pt.marks}</div>
                        </div>
                      );
                    }}
                  />
                  <Scatter
                    data={scatterPoints}
                    name="Exam Records"
                    onClick={(point) => {
                      const payload = (point as { payload?: { studentId?: string } })?.payload;
                      if (payload?.studentId) onSelectStudent(payload.studentId);
                    }}
                    cursor="pointer"
                  >
                    {scatterPoints.map((pt, idx) => (
                      <Cell key={`${pt.studentId}-${pt.subjectId}-${idx}`} fill={DEPT_COLORS[pt.department] || '#1D4ED8'} fillOpacity={0.68} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900">Calculated Analytical Insights</h2>
          <p className="text-xs text-slate-500 mt-0.5">Computed dynamically from the active cleaned dataset</p>
          <ul className="mt-4 divide-y divide-slate-100">
            {insights.map((line, i) => (
              <li key={i} className="py-2.5 text-sm text-slate-700 leading-relaxed flex gap-3">
                <span className="font-mono text-xs text-slate-400 pt-0.5 tabular-nums shrink-0">0{i + 1}.</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Department Summary Matrix</h2>
            <p className="text-xs text-slate-500 mt-0.5">Synchronized with Oracle view VW_DEPARTMENT_SUMMARY</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4 text-right">Students</th>
                  <th className="py-2.5 px-4 text-right">Eligible</th>
                  <th className="py-2.5 px-4 text-right">Avg Marks</th>
                  <th className="py-2.5 px-4 text-right">Pass Rate</th>
                  <th className="py-2.5 px-4 text-right">Avg Attendance</th>
                  <th className="py-2.5 px-4 text-right">Below {rules.attendanceThreshold}%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {departmentStats.map((d) => (
                  <tr key={d.department} onClick={() => onSelectDepartment(d.department)} className="hover:bg-slate-50 cursor-pointer transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{d.department}</div>
                      <div className="text-xs text-slate-500">{d.departmentName}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">{d.students}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">{d.eligibleExams}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">{d.avgMarks.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 font-medium">{d.passRate.toFixed(2)}%</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">{d.avgAttendance.toFixed(2)}%</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700 font-medium">{d.lowAttendanceStudents}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

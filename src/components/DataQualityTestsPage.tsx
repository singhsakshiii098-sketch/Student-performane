import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { AnalyticsPayload } from '../engine/analyticsEngine';

interface DataQualityTestsPageProps {
  data: AnalyticsPayload;
}

export const DataQualityTestsPage: React.FC<DataQualityTestsPageProps> = ({ data }) => {
  const { dataQuality, hclTests } = data;

  const dqMetrics = [
    { label: 'Raw Marks Rows', value: dataQuality.rawMarksRecords, note: 'student_marks.csv' },
    { label: 'Raw Attendance Rows', value: dataQuality.rawAttendanceRecords, note: 'student_attendance.csv' },
    { label: 'Cleaned Merged Rows', value: dataQuality.cleanedRecords, note: 'cleaned_student_data.csv' },
    { label: 'Duplicates Removed', value: dataQuality.totalDuplicatesRemoved, note: `${dataQuality.marksDuplicatesRemoved} marks · ${dataQuality.attendanceDuplicatesRemoved} att.` },
    { label: 'Absent Preserved', value: dataQuality.absentRecordsPreserved, note: 'NULL marks · AB / Absent' },
    { label: 'Incomplete Flagged', value: dataQuality.incompleteNonAbsentRecords, note: 'Missing marks · INC' },
    { label: 'Invalid Marks Excluded', value: dataQuality.invalidMarksExcluded, note: 'Out of 0–30 / 0–70 bounds' },
    { label: 'Invalid Attendance Guarded', value: dataQuality.invalidAttendanceFlagged, note: `${dataQuality.correctedAttendancePercentages} stale % fixed` },
  ];

  return (
    <div className="space-y-6">
      {/* HCL Test Suite Summary Banner */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {hclTests.allPassed ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-red-700 shrink-0" />
            )}
            <h2 className="text-base font-semibold text-slate-900">
              HCL Validation Suite (Test Cases 1–8) —{' '}
              <span className={hclTests.allPassed ? 'text-emerald-700' : 'text-red-700'}>
                {hclTests.allPassed ? 'All 8 Passed' : 'Attention Required'}
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Executed live against the active raw CSV inputs · Data origin: {dataQuality.dataOrigin} · Raw files are never overwritten
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
          {hclTests.cases.filter((c) => c.status === 'PASS').length} / {hclTests.cases.length} Passed
        </div>
      </section>

      {/* Data Quality Metrics Grid */}
      <section aria-label="Data quality summary metrics">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {dqMetrics.map((m) => (
            <div key={m.label} className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs font-medium text-slate-500">{m.label}</div>
              <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">{m.value}</div>
              <div className="mt-1 text-[11px] text-slate-500">{m.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HCL Test Cases 1-8 Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">Executed HCL Test Cases Report</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Mirrors automated unittest suite in Student_Performance_Dashboard/tests/test_project.py
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <tr>
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">Test Case</th>
                <th className="py-2.5 px-4">Expected Result</th>
                <th className="py-2.5 px-4">Actual Executed Result</th>
                <th className="py-2.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hclTests.cases.map((tc) => (
                <tr key={tc.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">{tc.id}</td>
                  <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">{tc.name}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{tc.expected}</td>
                  <td className="py-3 px-4 text-xs font-mono text-slate-800">{tc.actual}</td>
                  <td className="py-3 px-4 text-right text-xs font-mono font-semibold whitespace-nowrap">
                    <span className={tc.status === 'PASS' ? 'text-emerald-700' : 'text-red-700'}>{tc.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Test Case 4: 20-Record Manual vs System Grade Verification */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Test Case 4: 20-Record Manual vs. System Grade Verification
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Compares independent manual grade calculation against Python/SQL/Engine results across Pass, Fail, Absent, and Incomplete rows
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-emerald-700">
            {hclTests.gradeVerification20.filter((g) => g.matched).length} / {hclTests.gradeVerification20.length} MATCHED
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <tr>
                <th className="py-2 px-3 text-right">#</th>
                <th className="py-2 px-3">Student ID</th>
                <th className="py-2 px-3">Student Name</th>
                <th className="py-2 px-3">Subject</th>
                <th className="py-2 px-3 text-right">Internal</th>
                <th className="py-2 px-3 text-right">External</th>
                <th className="py-2 px-3 text-right">Total</th>
                <th className="py-2 px-3 text-center">Manual Grade</th>
                <th className="py-2 px-3 text-center">System Grade</th>
                <th className="py-2 px-3">Result</th>
                <th className="py-2 px-3 text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hclTests.gradeVerification20.map((row) => (
                <tr key={`${row.studentId}-${row.subjectId}-${row.index}`} className="hover:bg-slate-50">
                  <td className="py-2 px-3 text-right font-mono text-xs text-slate-500 tabular-nums">{row.index}</td>
                  <td className="py-2 px-3 font-mono text-xs text-slate-700">{row.studentId}</td>
                  <td className="py-2 px-3 text-slate-900">{row.studentName}</td>
                  <td className="py-2 px-3 font-mono text-xs text-slate-600">{row.subjectId}</td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">{row.internalMarks ?? 'NULL'}</td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">{row.externalMarks ?? 'NULL'}</td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">{row.totalMarks ?? 'NULL'}</td>
                  <td className="py-2 px-3 text-center font-mono text-xs font-semibold text-slate-800">{row.manualGrade}</td>
                  <td className="py-2 px-3 text-center font-mono text-xs font-semibold text-blue-700">{row.systemGrade}</td>
                  <td className="py-2 px-3 text-xs text-slate-700">{row.systemResult}</td>
                  <td className="py-2 px-3 text-right font-mono text-xs font-semibold">
                    <span className={row.matched ? 'text-emerald-700' : 'text-red-700'}>
                      {row.matched ? 'MATCH' : 'MISMATCH'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Excluded Records & Audit Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-baseline justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Excluded Records Log</h3>
              <p className="text-xs text-slate-500 mt-0.5">No record is silently deleted — every exclusion is documented</p>
            </div>
            <span className="text-xs font-mono text-slate-600">{dataQuality.excludedRecords.length} rows</span>
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                <tr>
                  <th className="py-2 px-3">Source</th>
                  <th className="py-2 px-3">Student</th>
                  <th className="py-2 px-3">Subject</th>
                  <th className="py-2 px-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dataQuality.excludedRecords.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2 px-3 font-mono text-slate-500 whitespace-nowrap">{item.source}</td>
                    <td className="py-2 px-3 font-mono text-slate-800 whitespace-nowrap">{item.studentId}</td>
                    <td className="py-2 px-3 font-mono text-slate-700 whitespace-nowrap">{item.subjectId}</td>
                    <td className="py-2 px-3 text-slate-700">{item.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-baseline justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Cleaning Corrections &amp; Guards Log</h3>
              <p className="text-xs text-slate-500 mt-0.5">Incomplete flags, division-by-zero guards, and stale % fixes</p>
            </div>
            <span className="text-xs font-mono text-slate-600">{dataQuality.auditLog.length} actions</span>
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                <tr>
                  <th className="py-2 px-3">Action</th>
                  <th className="py-2 px-3">Key</th>
                  <th className="py-2 px-3">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dataQuality.auditLog.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">{item.action}</td>
                    <td className="py-2 px-3 font-mono text-slate-700 whitespace-nowrap">
                      {item.studentId}/{item.subjectId}
                    </td>
                    <td className="py-2 px-3 text-slate-600">{item.detail}</td>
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

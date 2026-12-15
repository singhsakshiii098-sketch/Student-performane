import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CleanedRecord, OverallStudentSummary } from '../engine/analyticsEngine';

interface StudentDrillThroughModalProps {
  studentId: string | null;
  attendanceThreshold: number;
  passingMarks: number;
  onClose: () => void;
}

interface DrillThroughData {
  summary: OverallStudentSummary;
  subjects: CleanedRecord[];
}

export const StudentDrillThroughModal: React.FC<StudentDrillThroughModalProps> = ({
  studentId,
  attendanceThreshold,
  passingMarks,
  onClose,
}) => {
  const [profile, setProfile] = useState<DrillThroughData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!studentId) {
      setProfile(null);
      return;
    }
    setLoading(true);
    fetch(
      `/api/student/${encodeURIComponent(studentId)}?attendanceThreshold=${attendanceThreshold}&passingMarks=${passingMarks}`
    )
      .then((r) => r.json())
      .then((res) => {
        if (res.summary) setProfile(res);
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [studentId, attendanceThreshold, passingMarks]);

  if (!studentId) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Student drill-through academic profile"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full bg-white border-l border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-slate-500">Student Drill-Through · {studentId}</div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {profile?.summary.studentName || 'Loading profile...'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student profile"
            className="p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading || !profile ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading student academic record...</div>
          ) : (
            <>
              <div className="text-xs text-slate-600 flex flex-wrap gap-x-2 gap-y-1">
                <span>Department: <strong className="text-slate-900">{profile.summary.department}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Semester <strong className="text-slate-900">{profile.summary.semester}</strong></span>
                <span aria-hidden="true">·</span>
                <span>
                  Evaluated: <strong className="text-slate-900 font-mono">{profile.summary.evaluatedSubjects}/{profile.summary.enrolledSubjects}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Absent: <strong className="text-slate-900 font-mono">{profile.summary.absentSubjects}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="border border-slate-200 rounded-md p-3">
                  <div className="text-[11px] text-slate-500">Overall RANK()</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-blue-700 mt-1">
                    {profile.summary.overallRank !== null ? `#${profile.summary.overallRank}` : 'Unranked'}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Dense: {profile.summary.overallDenseRank !== null ? `#${profile.summary.overallDenseRank}` : '—'}
                  </div>
                </div>
                <div className="border border-slate-200 rounded-md p-3">
                  <div className="text-[11px] text-slate-500">Average Marks</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                    {profile.summary.averageMarks !== null ? profile.summary.averageMarks.toFixed(2) : '—'}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">Sum: {profile.summary.totalMarksSum.toFixed(0)}</div>
                </div>
                <div className="border border-slate-200 rounded-md p-3">
                  <div className="text-[11px] text-slate-500">Weighted Attendance</div>
                  <div
                    className={`text-xl font-bold font-mono tabular-nums mt-1 ${
                      profile.summary.attendancePercentage !== null &&
                      profile.summary.attendancePercentage < attendanceThreshold
                        ? 'text-red-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {profile.summary.attendancePercentage !== null
                      ? `${profile.summary.attendancePercentage.toFixed(2)}%`
                      : 'N/A'}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {profile.summary.attendedClasses}/{profile.summary.totalClasses} classes
                  </div>
                </div>
                <div className="border border-slate-200 rounded-md p-3">
                  <div className="text-[11px] text-slate-500">Pass / Fail</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                    {profile.summary.passedSubjects} / {profile.summary.failedSubjects}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {profile.summary.fullRankEligible ? 'Full-load eligible' : 'Partial load'}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Subject-by-Subject Breakdown</h3>
                <div className="border border-slate-200 rounded-md overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-3">Subject</th>
                        <th className="py-2 px-3 text-right">Int</th>
                        <th className="py-2 px-3 text-right">Ext</th>
                        <th className="py-2 px-3 text-right">Total</th>
                        <th className="py-2 px-3 text-center">Grade</th>
                        <th className="py-2 px-3">Result</th>
                        <th className="py-2 px-3 text-right">Sub Rank</th>
                        <th className="py-2 px-3 text-right">Attendance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {profile.subjects.map((sub) => (
                        <tr key={sub.subjectId}>
                          <td className="py-2.5 px-3">
                            <div className="font-mono text-slate-500">{sub.subjectId}</div>
                            <div className="font-medium text-slate-900">{sub.subjectName}</div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">{sub.internalMarks ?? '—'}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">{sub.externalMarks ?? '—'}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                            {sub.totalMarks ?? '—'}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-semibold">{sub.grade}</td>
                          <td className="py-2.5 px-3 font-medium">
                            <span
                              className={
                                sub.result === 'Pass'
                                  ? 'text-emerald-700'
                                  : sub.result === 'Fail'
                                  ? 'text-red-700'
                                  : 'text-amber-700'
                              }
                            >
                              {sub.result}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {sub.subjectRank !== null ? `#${sub.subjectRank}` : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {sub.attendanceValid && sub.attendancePercentage !== null
                              ? `${sub.attendancePercentage.toFixed(1)}%`
                              : 'Invalid'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

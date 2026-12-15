import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CalendarCheck,
  Database,
  Download,
  LayoutDashboard,
  Menu,
  RotateCcw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { AcademicPerformancePage } from './components/AcademicPerformancePage';
import { AttendanceAnalysisPage } from './components/AttendanceAnalysisPage';
import { DataQualityTestsPage } from './components/DataQualityTestsPage';
import { DeliverablesErPage } from './components/DeliverablesErPage';
import { OverviewPage } from './components/OverviewPage';
import { StudentDetailsPage } from './components/StudentDetailsPage';
import { StudentDrillThroughModal } from './components/StudentDrillThroughModal';
import type { AnalyticsPayload } from './engine/analyticsEngine';

type NavTab =
  | 'overview'
  | 'performance'
  | 'attendance'
  | 'details'
  | 'quality'
  | 'deliverables';

const NAV_ITEMS: { id: NavTab; label: string; group: 'Dashboard' | 'Verification & Assets'; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', group: 'Dashboard', icon: LayoutDashboard },
  { id: 'performance', label: 'Academic Performance', group: 'Dashboard', icon: BarChart3 },
  { id: 'attendance', label: 'Attendance Analysis', group: 'Dashboard', icon: CalendarCheck },
  { id: 'details', label: 'Student Details', group: 'Dashboard', icon: Users },
  { id: 'quality', label: 'Data Quality & HCL Tests', group: 'Verification & Assets', icon: ShieldCheck },
  { id: 'deliverables', label: 'ER Diagram & Deliverables', group: 'Verification & Assets', icon: Database },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Interactive Slicers
  const [department, setDepartment] = useState('ALL');
  const [subject, setSubject] = useState('ALL');
  const [semester, setSemester] = useState('ALL');
  const [resultFilter, setResultFilter] = useState('ALL');
  const [attendanceCategory, setAttendanceCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Configurable Business Rules
  const [attendanceThreshold, setAttendanceThreshold] = useState(75);
  const [passingMarks, setPassingMarks] = useState(40);

  // Live API Data State
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  // Drill-through Student ID
  const [drillStudentId, setDrillStudentId] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        attendanceThreshold: String(attendanceThreshold),
        passingMarks: String(passingMarks),
        department,
        subject,
        semester,
        result: resultFilter,
        attendanceCategory,
        search: searchQuery,
      });
      const resp = await fetch(`/api/analytics?${params.toString()}`);
      if (!resp.ok) {
        const body = await resp.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to compute analytics from dataset.');
      }
      const json: AnalyticsPayload = await resp.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected analytics error');
    } finally {
      setLoading(false);
    }
  }, [
    attendanceThreshold,
    passingMarks,
    department,
    subject,
    semester,
    resultFilter,
    attendanceCategory,
    searchQuery,
    reloadNonce,
  ]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const hasActiveFilters =
    department !== 'ALL' ||
    subject !== 'ALL' ||
    semester !== 'ALL' ||
    resultFilter !== 'ALL' ||
    attendanceCategory !== 'ALL' ||
    searchQuery.trim() !== '' ||
    attendanceThreshold !== 75 ||
    passingMarks !== 40;

  const resetAllFilters = () => {
    setDepartment('ALL');
    setSubject('ALL');
    setSemester('ALL');
    setResultFilter('ALL');
    setAttendanceCategory('ALL');
    setSearchQuery('');
    setAttendanceThreshold(75);
    setPassingMarks(40);
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab)!;
  const showSlicerBar = activeTab === 'overview' || activeTab === 'performance' || activeTab === 'attendance' || activeTab === 'details';

  const visibleSubjects =
    data?.filterOptions.subjects.filter(
      (s) => department === 'ALL' || s.department === department
    ) ?? [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <div className="font-display font-bold text-sm tracking-tight text-slate-900 leading-snug">
                Student Performance &amp; Attendance
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                HCL Project 12 · HR &amp; Education
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1 text-slate-500 hover:text-slate-900"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-5 flex-1" aria-label="Dashboard pages">
            {(['Dashboard', 'Verification & Assets'] as const).map((group) => (
              <div key={group}>
                <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-slate-400">
                  {group}
                </div>
                <div className="space-y-0.5">
                  {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileNavOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-slate-900 text-white font-medium'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="px-5 py-4 border-t border-slate-200 text-[11px] text-slate-500 leading-relaxed">
          Companion analytics app computing live metrics from synthetic CSV data. Power BI DAX &amp; build guide included in Deliverables.
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Contextual Breadcrumb + Single Primary Action) */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 rounded-md border border-slate-200 text-slate-600 hover:text-slate-900"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">Analytics</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-display font-semibold text-slate-900 truncate">
                {activeNavMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`/api/export/cleaned.csv?attendanceThreshold=${attendanceThreshold}&passingMarks=${passingMarks}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export Cleaned CSV
            </a>
          </div>
        </header>

        {/* Interactive Slicer & Configurable Threshold Bar */}
        {showSlicerBar && data && (
          <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[125px]">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Department</label>
                <select
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    setSubject('ALL');
                  }}
                  className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="ALL">All Departments</option>
                  {data.filterOptions.departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="min-w-[165px]">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="ALL">All Subjects</option>
                  {visibleSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} · {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[110px]">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="ALL">All Semesters</option>
                  {data.filterOptions.semesters.map((sem) => (
                    <option key={sem} value={String(sem)}>Semester {sem}</option>
                  ))}
                </select>
              </div>

              <div className="min-w-[115px]">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Result</label>
                <select
                  value={resultFilter}
                  onChange={(e) => setResultFilter(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="ALL">All Results</option>
                  {data.filterOptions.results.map((res) => (
                    <option key={res} value={res}>{res}</option>
                  ))}
                </select>
              </div>

              <div className="min-w-[155px]">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Attendance Category</label>
                <select
                  value={attendanceCategory}
                  onChange={(e) => setAttendanceCategory(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="ALL">All Categories</option>
                  {data.filterOptions.attendanceCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="w-[120px]">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Att. Threshold (%)
                </label>
                <input
                  type="number"
                  min={40}
                  max={95}
                  step={1}
                  value={attendanceThreshold}
                  onChange={(e) => setAttendanceThreshold(Math.min(95, Math.max(40, Number(e.target.value) || 75)))}
                  className="w-full text-xs font-mono tabular-nums border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="w-[105px]">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Pass Mark
                </label>
                <input
                  type="number"
                  min={20}
                  max={70}
                  step={1}
                  value={passingMarks}
                  onChange={(e) => setPassingMarks(Math.min(70, Math.max(20, Number(e.target.value) || 40)))}
                  className="w-full text-xs font-mono tabular-nums border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {error ? (
            <div className="bg-white border border-red-200 rounded-lg p-6 text-sm text-red-700">
              <div className="font-semibold">Failed to load analytics</div>
              <p className="mt-1 text-xs">{error}</p>
              <button
                type="button"
                onClick={fetchAnalytics}
                className="mt-3 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md"
              >
                Retry
              </button>
            </div>
          ) : loading && !data ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="h-24 bg-white border border-slate-200 rounded-lg animate-pulse" />
                ))}
              </div>
              <div className="h-80 bg-white border border-slate-200 rounded-lg animate-pulse" />
            </div>
          ) : data ? (
            <>
              {activeTab === 'overview' && (
                <OverviewPage
                  data={data}
                  onSelectDepartment={(dept) => setDepartment((prev) => (prev === dept ? 'ALL' : dept))}
                  onSelectStudent={(sid) => setDrillStudentId(sid)}
                />
              )}
              {activeTab === 'performance' && (
                <AcademicPerformancePage
                  data={data}
                  onSelectStudent={(sid) => setDrillStudentId(sid)}
                  onSelectSubject={(subId) => setSubject((prev) => (prev === subId ? 'ALL' : subId))}
                />
              )}
              {activeTab === 'attendance' && (
                <AttendanceAnalysisPage
                  data={data}
                  onSelectStudent={(sid) => setDrillStudentId(sid)}
                />
              )}
              {activeTab === 'details' && (
                <StudentDetailsPage
                  data={data}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSelectStudent={(sid) => setDrillStudentId(sid)}
                />
              )}
              {activeTab === 'quality' && <DataQualityTestsPage data={data} />}
              {activeTab === 'deliverables' && (
                <DeliverablesErPage
                  datasetSource={data.datasetSource ?? 'bundled'}
                  onDatasetChanged={() => setReloadNonce((n) => n + 1)}
                />
              )}
            </>
          ) : null}
        </main>
      </div>

      {/* Drill-Through Student Academic Profile Drawer */}
      <StudentDrillThroughModal
        studentId={drillStudentId}
        attendanceThreshold={attendanceThreshold}
        passingMarks={passingMarks}
        onClose={() => setDrillStudentId(null)}
      />
    </div>
  );
}

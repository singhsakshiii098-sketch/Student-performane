import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, FileCode2, RotateCcw, Upload } from 'lucide-react';

interface ArtifactItem {
  path: string;
  name: string;
  category: string;
  sizeBytes: number;
}

interface DeliverablesErPageProps {
  datasetSource: 'bundled' | 'uploaded';
  onDatasetChanged: () => void;
}

export const DeliverablesErPage: React.FC<DeliverablesErPageProps> = ({
  datasetSource,
  onDatasetChanged,
}) => {
  const [files, setFiles] = useState<ArtifactItem[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('sql/01_create_tables.sql');
  const [fileContent, setFileContent] = useState<string>('');
  const [loadingFile, setLoadingFile] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Custom CSV Upload State
  const [marksFile, setMarksFile] = useState<File | null>(null);
  const [attFile, setAttFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'idle' | 'ok' | 'err'; message: string }>({
    type: 'idle',
    message: '',
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch('/api/artifacts')
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res.files)) {
          setFiles(res.files);
          if (res.files.length > 0 && !res.files.some((f: ArtifactItem) => f.path === selectedPath)) {
            setSelectedPath(res.files[0].path);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedPath) return;
    setLoadingFile(true);
    fetch(`/api/artifacts/file?path=${encodeURIComponent(selectedPath)}`)
      .then((r) => r.json())
      .then((res) => {
        setFileContent(typeof res.content === 'string' ? res.content : 'Unable to load file preview.');
      })
      .catch(() => setFileContent('Failed to load file content.'))
      .finally(() => setLoadingFile(false));
  }, [selectedPath]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fileContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in sandbox
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!marksFile || !attFile) {
      setUploadStatus({ type: 'err', message: 'Please choose both student_marks.csv and student_attendance.csv.' });
      return;
    }
    setUploading(true);
    setUploadStatus({ type: 'idle', message: '' });
    try {
      const [marksCsv, attendanceCsv] = await Promise.all([marksFile.text(), attFile.text()]);
      const resp = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marksCsv, attendanceCsv }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        setUploadStatus({ type: 'err', message: json.error || 'Upload failed.' });
      } else {
        setUploadStatus({
          type: 'ok',
          message: `Processed ${json.cleanedRecords} cleaned records across ${json.uniqueStudents} students.`,
        });
        onDatasetChanged();
      }
    } catch {
      setUploadStatus({ type: 'err', message: 'Failed to read or upload CSV files.' });
    } finally {
      setUploading(false);
    }
  };

  const handleResetDataset = async () => {
    await fetch('/api/reset-dataset', { method: 'POST' });
    setMarksFile(null);
    setAttFile(null);
    setUploadStatus({ type: 'ok', message: 'Restored bundled HCL synthetic demonstration dataset.' });
    onDatasetChanged();
  };

  const categories = Array.from(new Set(files.map((f) => f.category)));

  return (
    <div className="space-y-6">
      {/* Visual Entity-Relationship Diagram (1:1 match with Oracle SQL schema) */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Oracle Database Entity-Relationship Diagram (3NF Normalized Schema)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Exact visual counterpart to sql/01_create_tables.sql, sql/02_constraints.sql, and diagrams/er_diagram.md (Mermaid)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedPath('diagrams/er_diagram.md')}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            Open Editable Mermaid Source
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md bg-slate-50/70 p-4">
          <svg
            viewBox="0 0 1040 420"
            className="w-full min-w-[780px] h-auto"
            role="img"
            aria-label="Entity Relationship Diagram for DEPARTMENT, SUBJECT, STUDENT, STUDENT_MARKS, STUDENT_ATTENDANCE, and GRADING_CONFIG tables"
          >
            <defs>
              <marker id="arrowMany" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="10" markerHeight="10" orient="auto">
                <path d="M0,1 L10,6 L0,11 M10,1 L10,11" fill="none" stroke="#475569" strokeWidth="1.4" />
              </marker>
            </defs>

            {/* Relationship Connectors */}
            {/* DEPARTMENT (1) -> STUDENT (N) */}
            <path d="M 240 105 L 360 105" stroke="#475569" strokeWidth="1.5" fill="none" markerEnd="url(#arrowMany)" />
            <text x="292" y="96" fontSize="11" fill="#475569" fontFamily="IBM Plex Mono">1 : N</text>

            {/* DEPARTMENT (1) -> SUBJECT (N) */}
            <path d="M 130 168 L 130 245" stroke="#475569" strokeWidth="1.5" fill="none" markerEnd="url(#arrowMany)" />
            <text x="138" y="212" fontSize="11" fill="#475569" fontFamily="IBM Plex Mono">1 : N</text>

            {/* STUDENT (1) -> STUDENT_MARKS (N) */}
            <path d="M 590 88 L 710 88" stroke="#1D4ED8" strokeWidth="1.5" fill="none" markerEnd="url(#arrowMany)" />
            <text x="635" y="79" fontSize="11" fill="#1D4ED8" fontFamily="IBM Plex Mono">1 : N</text>

            {/* STUDENT (1) -> STUDENT_ATTENDANCE (N) */}
            <path d="M 590 142 L 648 142 L 648 286 L 710 286" stroke="#0F766E" strokeWidth="1.5" fill="none" markerEnd="url(#arrowMany)" />
            <text x="654" y="277" fontSize="11" fill="#0F766E" fontFamily="IBM Plex Mono">1 : N</text>

            {/* SUBJECT (1) -> STUDENT_MARKS (N) */}
            <path d="M 240 286 L 626 286 L 626 116 L 710 116" stroke="#1D4ED8" strokeWidth="1.5" strokeDasharray="4 3" fill="none" markerEnd="url(#arrowMany)" />

            {/* SUBJECT (1) -> STUDENT_ATTENDANCE (N) */}
            <path d="M 240 326 L 710 326" stroke="#0F766E" strokeWidth="1.5" fill="none" markerEnd="url(#arrowMany)" />
            <text x="455" y="317" fontSize="11" fill="#0F766E" fontFamily="IBM Plex Mono">1 : N (subject_id)</text>

            {/* Table 1: DEPARTMENT */}
            <g transform="translate(20, 32)">
              <rect width="220" height="136" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
              <rect width="220" height="30" rx="6" fill="#0F172A" />
              <rect y="20" width="220" height="10" fill="#0F172A" />
              <text x="12" y="20" fontSize="12" fontWeight="700" fill="#FFFFFF" fontFamily="Plus Jakarta Sans">DEPARTMENT</text>
              <text x="12" y="52" fontSize="11" fontWeight="600" fill="#1D4ED8" fontFamily="IBM Plex Mono">PK department_id VARCHAR2(10)</text>
              <text x="12" y="72" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">UK department_name VARCHAR2</text>
              <text x="12" y="92" fontSize="11" fill="#64748B" fontFamily="IBM Plex Mono">   hod_name VARCHAR2(100)</text>
              <text x="12" y="112" fontSize="11" fill="#64748B" fontFamily="IBM Plex Mono">   created_at DATE NOT NULL</text>
            </g>

            {/* Table 2: STUDENT */}
            <g transform="translate(360, 32)">
              <rect width="230" height="154" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
              <rect width="230" height="30" rx="6" fill="#0F172A" />
              <rect y="20" width="230" height="10" fill="#0F172A" />
              <text x="12" y="20" fontSize="12" fontWeight="700" fill="#FFFFFF" fontFamily="Plus Jakarta Sans">STUDENT</text>
              <text x="12" y="52" fontSize="11" fontWeight="600" fill="#1D4ED8" fontFamily="IBM Plex Mono">PK student_id VARCHAR2(15)</text>
              <text x="12" y="72" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   student_name VARCHAR2(100)</text>
              <text x="12" y="92" fontSize="11" fontWeight="600" fill="#0F766E" fontFamily="IBM Plex Mono">FK department_id VARCHAR2(10)</text>
              <text x="12" y="112" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   semester NUMBER(2) [1..8]</text>
              <text x="12" y="132" fontSize="11" fill="#64748B" fontFamily="IBM Plex Mono">   data_origin VARCHAR2(40)</text>
            </g>

            {/* Table 3: SUBJECT */}
            <g transform="translate(20, 245)">
              <rect width="220" height="150" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
              <rect width="220" height="30" rx="6" fill="#0F172A" />
              <rect y="20" width="220" height="10" fill="#0F172A" />
              <text x="12" y="20" fontSize="12" fontWeight="700" fill="#FFFFFF" fontFamily="Plus Jakarta Sans">SUBJECT</text>
              <text x="12" y="52" fontSize="11" fontWeight="600" fill="#1D4ED8" fontFamily="IBM Plex Mono">PK subject_id VARCHAR2(10)</text>
              <text x="12" y="72" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   subject_name VARCHAR2(120)</text>
              <text x="12" y="92" fontSize="11" fontWeight="600" fill="#0F766E" fontFamily="IBM Plex Mono">FK department_id VARCHAR2(10)</text>
              <text x="12" y="112" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   semester NUMBER(2)</text>
              <text x="12" y="132" fontSize="11" fill="#64748B" fontFamily="IBM Plex Mono">   max_internal/external 30/70</text>
            </g>

            {/* Table 4: STUDENT_MARKS */}
            <g transform="translate(710, 20)">
              <rect width="310" height="202" rx="6" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.4" />
              <rect width="310" height="30" rx="6" fill="#1D4ED8" />
              <rect y="20" width="310" height="10" fill="#1D4ED8" />
              <text x="12" y="20" fontSize="12" fontWeight="700" fill="#FFFFFF" fontFamily="Plus Jakarta Sans">STUDENT_MARKS (Fact)</text>
              <text x="12" y="50" fontSize="11" fontWeight="600" fill="#1D4ED8" fontFamily="IBM Plex Mono">PK mark_id NUMBER IDENTITY</text>
              <text x="12" y="68" fontSize="11" fontWeight="600" fill="#0F766E" fontFamily="IBM Plex Mono">FK,UQ student_id VARCHAR2(15)</text>
              <text x="12" y="86" fontSize="11" fontWeight="600" fill="#0F766E" fontFamily="IBM Plex Mono">FK,UQ subject_id VARCHAR2(10)</text>
              <text x="12" y="104" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">UQ exam_date DATE NOT NULL</text>
              <text x="12" y="122" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   internal/external/total NULLable</text>
              <text x="12" y="140" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   is_absent CHAR(1) [Y|N]</text>
              <text x="12" y="158" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   result_status [Pass|Fail|AB|INC]</text>
              <text x="12" y="176" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   grade [A+|A|B|C|D|F|AB|INC]</text>
            </g>

            {/* Table 5: STUDENT_ATTENDANCE */}
            <g transform="translate(710, 242)">
              <rect width="310" height="156" rx="6" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.4" />
              <rect width="310" height="30" rx="6" fill="#0F766E" />
              <rect y="20" width="310" height="10" fill="#0F766E" />
              <text x="12" y="20" fontSize="12" fontWeight="700" fill="#FFFFFF" fontFamily="Plus Jakarta Sans">STUDENT_ATTENDANCE (Fact)</text>
              <text x="12" y="50" fontSize="11" fontWeight="600" fill="#1D4ED8" fontFamily="IBM Plex Mono">PK attendance_id NUMBER IDENTITY</text>
              <text x="12" y="68" fontSize="11" fontWeight="600" fill="#0F766E" fontFamily="IBM Plex Mono">FK,UQ student_id VARCHAR2(15)</text>
              <text x="12" y="86" fontSize="11" fontWeight="600" fill="#0F766E" fontFamily="IBM Plex Mono">FK,UQ subject_id VARCHAR2(10)</text>
              <text x="12" y="104" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   total_classes / attended_classes</text>
              <text x="12" y="122" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   attendance_percentage [0..100]</text>
              <text x="12" y="140" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   attendance_valid CHAR(1) [Y|N]</text>
            </g>

            {/* Config Table: GRADING_CONFIG */}
            <g transform="translate(360, 245)">
              <rect width="230" height="130" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 2" />
              <rect width="230" height="28" rx="6" fill="#334155" />
              <rect y="18" width="230" height="10" fill="#334155" />
              <text x="12" y="18" fontSize="11" fontWeight="700" fill="#FFFFFF" fontFamily="Plus Jakarta Sans">GRADING_CONFIG (Rules)</text>
              <text x="12" y="48" fontSize="11" fontWeight="600" fill="#1D4ED8" fontFamily="IBM Plex Mono">PK grade_code VARCHAR2(5)</text>
              <text x="12" y="68" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   min_marks / max_marks</text>
              <text x="12" y="88" fontSize="11" fill="#334155" fontFamily="IBM Plex Mono">   is_passing CHAR(1) [Y|N]</text>
              <text x="12" y="108" fontSize="11" fill="#64748B" fontFamily="IBM Plex Mono">   Used by SP_CALCULATE_GRADE</text>
            </g>
          </svg>
        </div>
      </section>

      {/* Live Repository Deliverable Explorer */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              HCL Project 12 Repository Deliverables (Student_Performance_Dashboard/)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect, copy, or download every Python script, Oracle SQL/PLSQL script, Power BI DAX guide, report, test suite, and CSV
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">{files.length} deliverable files</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
          {/* File List */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 max-h-[520px] overflow-y-auto bg-slate-50/50 p-3 space-y-4">
            {categories.map((cat) => (
              <div key={cat}>
                <div className="px-2 pb-1 text-[11px] font-semibold text-slate-500">{cat}</div>
                <div className="space-y-0.5">
                  {files
                    .filter((f) => f.category === cat)
                    .map((f) => {
                      const active = f.path === selectedPath;
                      return (
                        <button
                          key={f.path}
                          type="button"
                          onClick={() => setSelectedPath(f.path)}
                          className={`w-full text-left px-2.5 py-2 rounded-md text-xs flex items-center justify-between gap-2 transition-colors ${
                            active
                              ? 'bg-blue-700 text-white font-medium'
                              : 'text-slate-700 hover:bg-slate-200/70'
                          }`}
                        >
                          <span className="truncate flex items-center gap-1.5 font-mono">
                            <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-80" />
                            <span className="truncate">{f.name}</span>
                          </span>
                          <span className={`font-mono text-[10px] shrink-0 ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                            {(f.sizeBytes / 1024).toFixed(1)} KB
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          {/* Code / Document Viewer */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="px-4 py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-slate-700 truncate">
                Student_Performance_Dashboard/{selectedPath}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <a
                  href={`/api/artifacts/file?path=${encodeURIComponent(selectedPath)}&download=1`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
              </div>
            </div>
            <div className="flex-1 bg-slate-950 text-slate-100 p-4 overflow-auto max-h-[470px]">
              {loadingFile ? (
                <div className="text-xs font-mono text-slate-400">Loading file contents...</div>
              ) : (
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">{fileContent}</pre>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Live Custom CSV Dataset Upload Tester */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Test Pipeline With Custom CSV Datasets
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Active source:{' '}
              <span className="font-mono font-medium text-slate-800">
                {datasetSource === 'bundled' ? 'Bundled HCL Synthetic Dataset (489 marks / 485 att.)' : 'Custom Uploaded CSV Pair'}
              </span>
            </p>
          </div>
          {datasetSource === 'uploaded' && (
            <button
              type="button"
              onClick={handleResetDataset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Bundled Dataset
            </button>
          )}
        </div>

        <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              1. Raw student_marks.csv
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setMarksFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border file:border-slate-300 file:text-xs file:font-medium file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              2. Raw student_attendance.csv
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setAttFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border file:border-slate-300 file:text-xs file:font-medium file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={uploading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Cleaning & Recomputing...' : 'Run Live Pipeline'}
            </button>
          </div>
        </form>

        {uploadStatus.type !== 'idle' && (
          <p
            className={`mt-3 text-xs font-medium ${
              uploadStatus.type === 'ok' ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {uploadStatus.message}
          </p>
        )}
      </section>
    </div>
  );
};

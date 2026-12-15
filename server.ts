import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  cleanedRecordsToCsv,
  runCleaningAndAnalytics,
  type AnalyticsFilters,
  type AnalyticsRules,
} from './src/engine/analyticsEngine.ts';

const PORT = Number(process.env.PORT) || 3000;
const PROJECT_DIR = path.resolve(process.cwd(), 'Student_Performance_Dashboard');
const DEFAULT_MARKS_PATH = path.join(PROJECT_DIR, 'data', 'raw', 'student_marks.csv');
const DEFAULT_ATTENDANCE_PATH = path.join(PROJECT_DIR, 'data', 'raw', 'student_attendance.csv');

let customMarksCsv: string | null = null;
let customAttendanceCsv: string | null = null;
let activeDatasetSource: 'bundled' | 'uploaded' = 'bundled';

function getActiveCsvPair(): { marksCsv: string; attendanceCsv: string } {
  if (customMarksCsv && customAttendanceCsv) {
    return { marksCsv: customMarksCsv, attendanceCsv: customAttendanceCsv };
  }
  return {
    marksCsv: fs.readFileSync(DEFAULT_MARKS_PATH, 'utf-8'),
    attendanceCsv: fs.readFileSync(DEFAULT_ATTENDANCE_PATH, 'utf-8'),
  };
}

interface ArtifactItem {
  path: string;
  name: string;
  category: string;
  sizeBytes: number;
}

function listProjectArtifacts(dir: string, relBase = ''): ArtifactItem[] {
  const results: ArtifactItem[] = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('__pycache__') || entry.name === '.DS_Store') continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...listProjectArtifacts(fullPath, relPath));
    } else {
      const stat = fs.statSync(fullPath);
      const topFolder = relPath.includes('/') ? relPath.split('/')[0] : 'root';
      const categoryMap: Record<string, string> = {
        data: 'Datasets (CSV)',
        python: 'Python Pipeline',
        sql: 'Oracle SQL & PL/SQL',
        powerbi: 'Power BI & DAX',
        reports: 'Generated Reports',
        diagrams: 'ER Diagram',
        docs: 'Documentation',
        tests: 'HCL Test Suite',
        screenshots: 'Screenshots',
        root: 'Project Root',
      };
      results.push({
        path: relPath,
        name: entry.name,
        category: categoryMap[topFolder] || 'Other',
        sizeBytes: stat.size,
      });
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/analytics', (req, res) => {
    try {
      const attendanceThreshold = Math.min(99, Math.max(30, Number(req.query.attendanceThreshold) || 75));
      const passingMarks = Math.min(80, Math.max(20, Number(req.query.passingMarks) || 40));
      const rules: AnalyticsRules = { attendanceThreshold, passingMarks };
      const filters: AnalyticsFilters = {
        department: typeof req.query.department === 'string' ? req.query.department : 'ALL',
        subject: typeof req.query.subject === 'string' ? req.query.subject : 'ALL',
        semester: typeof req.query.semester === 'string' ? req.query.semester : 'ALL',
        result: typeof req.query.result === 'string' ? req.query.result : 'ALL',
        attendanceCategory: typeof req.query.attendanceCategory === 'string' ? req.query.attendanceCategory : 'ALL',
        search: typeof req.query.search === 'string' ? req.query.search : '',
      };

      const { marksCsv, attendanceCsv } = getActiveCsvPair();
      const payload = runCleaningAndAnalytics(marksCsv, attendanceCsv, rules, filters);
      res.json({ datasetSource: activeDatasetSource, ...payload });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to compute analytics' });
    }
  });

  app.get('/api/student/:studentId', (req, res) => {
    try {
      const studentId = String(req.params.studentId || '').trim();
      const attendanceThreshold = Math.min(99, Math.max(30, Number(req.query.attendanceThreshold) || 75));
      const passingMarks = Math.min(80, Math.max(20, Number(req.query.passingMarks) || 40));
      const { marksCsv, attendanceCsv } = getActiveCsvPair();
      const full = runCleaningAndAnalytics(marksCsv, attendanceCsv, { attendanceThreshold, passingMarks }, {});
      const summary = full.overallStudents.find((s) => s.studentId === studentId);
      if (!summary) return res.status(404).json({ error: `Student ${studentId} not found` });
      const subjects = full.records.filter((r) => r.studentId === studentId);
      res.json({ summary, subjects, rules: full.rules });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to fetch student profile' });
    }
  });

  app.get('/api/export/cleaned.csv', (req, res) => {
    try {
      const attendanceThreshold = Math.min(99, Math.max(30, Number(req.query.attendanceThreshold) || 75));
      const passingMarks = Math.min(80, Math.max(20, Number(req.query.passingMarks) || 40));
      const { marksCsv, attendanceCsv } = getActiveCsvPair();
      const full = runCleaningAndAnalytics(marksCsv, attendanceCsv, { attendanceThreshold, passingMarks }, {});
      const csv = cleanedRecordsToCsv(full.records);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="cleaned_student_data.csv"');
      res.send(csv);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to export CSV' });
    }
  });

  app.post('/api/upload', (req, res) => {
    try {
      const { marksCsv, attendanceCsv } = req.body ?? {};
      if (typeof marksCsv !== 'string' || typeof attendanceCsv !== 'string') {
        return res.status(400).json({ error: 'Both marksCsv and attendanceCsv strings are required.' });
      }
      const testRun = runCleaningAndAnalytics(marksCsv, attendanceCsv);
      if (testRun.dataQuality.rawMarksRecords === 0 || testRun.dataQuality.rawAttendanceRecords === 0) {
        return res.status(400).json({ error: 'Uploaded CSV files appear empty or missing required headers.' });
      }
      customMarksCsv = marksCsv;
      customAttendanceCsv = attendanceCsv;
      activeDatasetSource = 'uploaded';
      res.json({ ok: true, cleanedRecords: testRun.dataQuality.cleanedRecords, uniqueStudents: testRun.dataQuality.uniqueStudents });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to parse uploaded CSV files' });
    }
  });

  app.post('/api/reset-dataset', (_req, res) => {
    customMarksCsv = null;
    customAttendanceCsv = null;
    activeDatasetSource = 'bundled';
    res.json({ ok: true, datasetSource: activeDatasetSource });
  });

  app.get('/api/artifacts', (_req, res) => {
    try {
      res.json({ rootFolder: 'Student_Performance_Dashboard', files: listProjectArtifacts(PROJECT_DIR) });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to list deliverables' });
    }
  });

  app.get('/api/artifacts/file', (req, res) => {
    try {
      const requested = typeof req.query.path === 'string' ? req.query.path : '';
      if (!requested || requested.includes('..') || path.isAbsolute(requested)) {
        return res.status(400).json({ error: 'Invalid artifact path' });
      }
      const resolved = path.resolve(PROJECT_DIR, requested);
      if (!resolved.startsWith(PROJECT_DIR + path.sep)) {
        return res.status(403).json({ error: 'Path outside project deliverables directory' });
      }
      if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
        return res.status(404).json({ error: 'Artifact not found' });
      }
      const content = fs.readFileSync(resolved, 'utf-8');
      if (req.query.download === '1') {
        res.setHeader('Content-Disposition', `attachment; filename="${path.basename(resolved)}"`);
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.send(content);
      }
      res.json({ path: requested, name: path.basename(resolved), content });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to read artifact' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Student Performance & Attendance Analytics running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

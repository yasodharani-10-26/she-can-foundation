import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Use JSON body parser for parsing submissions and logins
app.use(express.json());

// Path to our JSON database file
const DATA_FILE = path.join(__dirname, 'messages_db.json');

// Interface for Message Submission
interface Submission {
  id: string;
  name: string;
  email: string;
  message: string;
  category: string; // e.g. "General", "Mentorship", "Volunteering", "Partnership"
  submittedAt: string;
  status: 'unread' | 'read';
  notes?: string;
}

// Ensure database file exits
function initDb() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

function getSubmissions(): Submission[] {
  try {
    initDb();
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data) as Submission[];
  } catch (error) {
    console.error('Error reading submissions DB:', error);
    return [];
  }
}

function saveSubmissions(submissions: Submission[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(submissions, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving submissions DB:', error);
  }
}

// Simple authentication token stored in memory
// In production, can be set via env var ADMIN_PASSCODE; default: 'shecan2026'
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'shecan2026';
const ACTIVE_TOKENS = new Set<string>();

// Middleware to authenticate admin API calls
function authenticateAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized. Missing token.' });
    return;
  }
  const token = authHeader.substring(7);
  if (!ACTIVE_TOKENS.has(token)) {
    res.status(401).json({ error: 'Unauthorized. Invalid token.' });
    return;
  }
  next();
}

// API Routes

// 1. Submit Form API (Form Validation + Database Integration)
app.post('/api/submissions', (req, res) => {
  const { name, email, message, category } = req.body;

  // Serverside Validations
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({ error: 'Name is required and cannot be empty.' });
    return;
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (!message || typeof message !== 'string' || message.trim().length < 5) {
    res.status(400).json({ error: 'Message must be at least 5 characters long.' });
    return;
  }

  const validCategories = ['General Inquiry', 'Mentorship Program', 'Become a Volunteer', 'Sponsorship/Partnership'];
  const finalCategory = validCategories.includes(category) ? category : 'General Inquiry';

  const newSubmission: Submission = {
    id: 'sub_' + Math.random().toString(36).substring(2, 11),
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    category: finalCategory,
    submittedAt: new Date().toISOString(),
    status: 'unread'
  };

  const submissions = getSubmissions();
  submissions.push(newSubmission);
  saveSubmissions(submissions);

  res.status(201).json({ success: true, message: 'Form Submitted Successfully' });
});

// 2. Admin Login API (Authentication)
app.post('/api/admin/login', (req, res) => {
  const { passcode } = req.body;
  if (!passcode) {
    res.status(400).json({ error: 'Passcode is required.' });
    return;
  }

  if (passcode === ADMIN_PASSCODE) {
    // Generate simple token
    const token = 'tok_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    ACTIVE_TOKENS.add(token);
    res.json({ success: true, token });
  } else {
    res.status(401).json({ error: 'Invalid passcode. Please try again.' });
  }
});

// 3. Admin Check auth endpoint
app.get('/api/admin/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    if (ACTIVE_TOKENS.has(token)) {
      res.json({ valid: true });
      return;
    }
  }
  res.status(401).json({ valid: false });
});

// 4. Get submissions for dashboard (Protected)
app.get('/api/admin/submissions', authenticateAdmin, (req, res) => {
  const submissions = getSubmissions();
  // Sort submissions chronologically descending
  const sorted = [...submissions].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  res.json({ submissions: sorted });
});

// 5. Update submission status (Protected)
app.patch('/api/admin/submissions/:id', authenticateAdmin, (req, res) => {
  const id = req.params.id;
  const { status, notes } = req.body;

  const submissions = getSubmissions();
  const subIndex = submissions.findIndex(s => s.id === id);

  if (subIndex === -1) {
    res.status(404).json({ error: 'Submission not found' });
    return;
  }

  if (status && (status === 'unread' || status === 'read')) {
    submissions[subIndex].status = status;
  }
  if (typeof notes === 'string') {
    submissions[subIndex].notes = notes;
  }

  saveSubmissions(submissions);
  res.json({ success: true, submission: submissions[subIndex] });
});

// 6. Delete submission (Protected)
app.delete('/api/admin/submissions/:id', authenticateAdmin, (req, res) => {
  const id = req.params.id;
  const submissions = getSubmissions();
  const filtered = submissions.filter(s => s.id !== id);

  if (submissions.length === filtered.length) {
    res.status(404).json({ error: 'Submission not found' });
    return;
  }

  saveSubmissions(filtered);
  res.json({ success: true });
});

// 7. Dashboard statistics endpoint (Protected)
app.get('/api/admin/stats', authenticateAdmin, (req, res) => {
  const submissions = getSubmissions();
  const total = submissions.length;
  const unread = submissions.filter(s => s.status === 'unread').length;
  const read = total - unread;

  const constByCategory: Record<string, number> = {
    'General Inquiry': 0,
    'Mentorship Program': 0,
    'Become a Volunteer': 0,
    'Sponsorship/Partnership': 0
  };

  submissions.forEach(s => {
    if (s.category in constByCategory) {
      constByCategory[s.category]++;
    } else {
      constByCategory[s.category] = 1;
    }
  });

  res.json({
    total,
    unread,
    read,
    byCategory: constByCategory
  });
});

// Setup Vite Dev server or production build static folder serving
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`She Can Foundation app backend running on http://localhost:${PORT}`);
  });
}

setupServer();

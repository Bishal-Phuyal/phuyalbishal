import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

const recentInquiries = [];

app.use(express.json({ limit: '16kb' }));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/src/assets/images', express.static(path.join(__dirname, 'src/assets/images')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));

app.post('/api/contact', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ ok: false, error: 'Please enter your name (2 to 100 characters).' });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email) || email.length > 160) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  if (subject.length > 140) {
    return res.status(400).json({ ok: false, error: 'Subject must be 140 characters or fewer.' });
  }

  if (message.length < 5 || message.length > 1000) {
    return res.status(400).json({ ok: false, error: 'Please enter a message (5 to 1000 characters).' });
  }

  const entry = {
    id: `inq_${Date.now()}`,
    name,
    email,
    subject: subject || 'General Inquiry',
    message,
    receivedAt: new Date().toISOString(),
  };

  recentInquiries.push(entry);
  if (recentInquiries.length > 100) {
    recentInquiries.shift();
  }

  console.log(`[contact] Inquiry ${entry.id} (${entry.subject}) received from ${name} <${email}>`);
  return res.status(200).json({
    ok: true,
    id: entry.id,
    message: 'Thank you. Your message has been received.',
  });
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/index.html', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get(['/fieldwork', '/fieldwork.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'fieldwork.html'));
});

app.get(['/skills', '/skills.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'skills.html'));
});

app.get(['/education', '/education.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'education.html'));
});

app.get(['/contact', '/contact.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'contact.html'));
});

app.get(['/cv', '/cv.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'cv.html'));
});

app.get('/robots.txt', (_req, res) => {
  res.sendFile(path.join(__dirname, 'robots.txt'));
});

app.get('/sitemap.xml', (_req, res) => {
  res.sendFile(path.join(__dirname, 'sitemap.xml'));
});

app.use((_req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

app.listen(port, host, () => {
  console.log(`Server listening on http://${host}:${port}`);
});

import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {fileURLToPath} from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');

interface StoredInquiry {
  id: string;
  type: 'appointment' | 'fleet' | 'contact';
  createdAt: string;
  payload: Record<string, string>;
}

function saveInquiry(type: StoredInquiry['type'], payload: Record<string, string>): StoredInquiry {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  let existing: StoredInquiry[] = [];
  if (fs.existsSync(INQUIRIES_FILE)) {
    try {
      const raw = fs.readFileSync(INQUIRIES_FILE, 'utf-8');
      existing = JSON.parse(raw);
    } catch {
      existing = [];
    }
  }
  const entry: StoredInquiry = {
    id: `GAL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    type,
    createdAt: new Date().toISOString(),
    payload,
  };
  existing.unshift(entry);
  fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(existing.slice(0, 500), null, 2));
  return entry;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9()+\-\s.]{7,24}$/;

function cleanString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '100kb'}));

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok', service: 'galson-auto-body'});
  });

  app.post('/api/appointments', (req, res) => {
    const fullName = cleanString(req.body?.fullName, 120);
    const phone = cleanString(req.body?.phone, 30);
    const email = cleanString(req.body?.email, 160);
    const vehicleMake = cleanString(req.body?.vehicleMake, 60);
    const vehicleModel = cleanString(req.body?.vehicleModel, 80);
    const serviceRequired = cleanString(req.body?.serviceRequired, 120);
    const preferredDate = cleanString(req.body?.preferredDate, 40);
    const additionalInfo = cleanString(req.body?.additionalInfo, 1000);

    const errors: Record<string, string> = {};
    if (fullName.length < 2) errors.fullName = 'Please enter your full name.';
    if (!PHONE_RE.test(phone)) errors.phone = 'Please enter a valid phone number.';
    if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
    if (!vehicleMake) errors.vehicleMake = 'Please enter the vehicle make.';
    if (!vehicleModel) errors.vehicleModel = 'Please enter the vehicle model.';
    if (!serviceRequired) errors.serviceRequired = 'Please select a service.';
    if (!preferredDate) errors.preferredDate = 'Please select a preferred date.';

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ok: false, errors, message: 'Please review the highlighted fields.'});
      return;
    }

    const record = saveInquiry('appointment', {
      fullName,
      phone,
      email,
      vehicleMake,
      vehicleModel,
      serviceRequired,
      preferredDate,
      additionalInfo,
    });

    res.status(201).json({
      ok: true,
      referenceId: record.id,
      emailDispatchConfigured: false,
      message:
        'Your appointment request has been recorded locally for this preview. Automated email/shop calendar dispatch is not connected yet — please call 281-469-6432 to confirm your bay time.',
    });
  });

  app.post('/api/fleet-inquiry', (req, res) => {
    const companyName = cleanString(req.body?.companyName, 140);
    const contactName = cleanString(req.body?.contactName, 120);
    const phone = cleanString(req.body?.phone, 30);
    const email = cleanString(req.body?.email, 160);
    const fleetSize = cleanString(req.body?.fleetSize, 40);
    const details = cleanString(req.body?.details, 1000);

    const errors: Record<string, string> = {};
    if (companyName.length < 2) errors.companyName = 'Please enter your company name.';
    if (contactName.length < 2) errors.contactName = 'Please enter a contact name.';
    if (!PHONE_RE.test(phone)) errors.phone = 'Please enter a valid phone number.';
    if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
    if (!fleetSize) errors.fleetSize = 'Please indicate your fleet size.';

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ok: false, errors, message: 'Please review the highlighted fields.'});
      return;
    }

    const record = saveInquiry('fleet', {
      companyName,
      contactName,
      phone,
      email,
      fleetSize,
      details,
    });

    res.status(201).json({
      ok: true,
      referenceId: record.id,
      emailDispatchConfigured: false,
      message:
        'Your fleet inquiry has been logged locally for this preview. Automated email delivery is not connected yet — call 281-469-6432 for immediate fleet account setup.',
    });
  });

  app.post('/api/contact', (req, res) => {
    const fullName = cleanString(req.body?.fullName, 120);
    const email = cleanString(req.body?.email, 160);
    const phone = cleanString(req.body?.phone, 30);
    const topic = cleanString(req.body?.topic, 80);
    const message = cleanString(req.body?.message, 1200);

    const errors: Record<string, string> = {};
    if (fullName.length < 2) errors.fullName = 'Please enter your name.';
    if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
    if (message.length < 8) errors.message = 'Please include a short message.';

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ok: false, errors, message: 'Please review the highlighted fields.'});
      return;
    }

    const record = saveInquiry('contact', {fullName, email, phone, topic, message});
    res.status(201).json({
      ok: true,
      referenceId: record.id,
      emailDispatchConfigured: false,
      message:
        'Your message has been logged locally for this preview. Automated email delivery is not connected yet — for immediate assistance call 281-469-6432.',
    });
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Galson Auto & Body server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

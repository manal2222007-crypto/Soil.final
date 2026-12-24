import { put } from '@vercel/blob';
const FILES = {
  lectures: { id: '12GTvOW4OMTXyrL9Q5oeM8lN0E0w0G2RB', path: 'soil/soil-lectures.pdf' },
  additions: { id: '1hKesqDTDn2fohMo0IQ048oTqjrVfHGWX', path: 'soil/team-bader-additions.pdf' },
  doctor: { id: '1ue4SL53ylQgKeyJ4FcjXkGMHlLZZtVi8', path: 'soil/doctor-questions.pdf' },
  bonbon: { id: '10wh9iZhbTCu29hIdUpN88Jk5DdzNEJho', path: 'soil/bonbonaya-final.pdf' },
  relations: { id: '19nStU8FK7tyfpEuCGMoAoOOrr-l7SYbF', path: 'soil/soil-relations.pdf' }
};
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.SOIL_IMPORT_KEY || req.headers.authorization !== 'Bearer ' + process.env.SOIL_IMPORT_KEY)
    return res.status(401).json({ error: 'Unauthorized' });
  const key = String(req.body?.file || '');
  const item = FILES[key];
  if (!item) return res.status(400).json({ error: 'Unknown soil file key' });
  try {
    const upstream = await fetch('https://drive.google.com/uc?export=download&id=' + item.id + '&confirm=t');
    if (!upstream.ok) return res.status(502).json({ error: 'Google Drive download failed: ' + upstream.status });
    const buffer = Buffer.from(await upstream.arrayBuffer());
    if (buffer.length < 8 || buffer.subarray(0, 5).toString() !== '%PDF-')
      return res.status(502).json({ error: 'Drive did not return a PDF file', received: upstream.headers.get('content-type') });
    const blob = await put(item.path, buffer, { access: 'public', contentType: 'application/pdf', addRandomSuffix: false, allowOverwrite: true });
    return res.status(200).json({ file: key, url: blob.url, size: buffer.length });
  } catch (error) {
    return res.status(500).json({ error: error?.message || 'PDF import failed' });
  }
}

// Usage: node sign.mjs VOID_OS.html void-signing-key.json
// Writes VOID_OS.html.sig next to the file. Upload BOTH files to GitHub.
import fs from 'fs';
const [,, file, keyFile] = process.argv;
if (!file || !keyFile) { console.error('usage: node sign.mjs VOID_OS.html void-signing-key.json'); process.exit(1); }
const key = JSON.parse(fs.readFileSync(keyFile, 'utf8'));
const text = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file));
const k = await crypto.subtle.importKey('jwk', key.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, new TextEncoder().encode(text));
fs.writeFileSync(file + '.sig', Buffer.from(sig).toString('base64') + '\n');
console.log('Signed', file, '->', file + '.sig');

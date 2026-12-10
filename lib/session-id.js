import path from 'node:path';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync, gunzipSync } from 'node:zlib';

const SESSION_PREFIX = 'SAMYAZA-MD:';
const MAX_SESSION_ID_LENGTH = 5 * 1024 * 1024;
const MAX_SESSION_DATA_LENGTH = 16 * 1024 * 1024;

export async function createSessionId(sessionDir) {
    const entries = await readdir(sessionDir, { withFileTypes: true });
    const files = {};

    for (const entry of entries) {
        if (!entry.isFile() || !/^[\w.-]+\.json$/.test(entry.name)) continue;
        files[entry.name] = await readFile(path.join(sessionDir, entry.name), 'utf8');
    }

    if (!files['creds.json']) {
        throw new Error('Cannot create a session ID before WhatsApp credentials are saved.');
    }

    const payload = JSON.stringify({ version: 1, files });
    return SESSION_PREFIX + gzipSync(payload).toString('base64url');
}

export async function restoreSessionId(sessionId, sessionDir) {
    if (typeof sessionId !== 'string' || !sessionId.startsWith(SESSION_PREFIX)
        || sessionId.length > MAX_SESSION_ID_LENGTH) {
        throw new Error('SESSION_ID is invalid or too large.');
    }

    const encoded = sessionId.slice(SESSION_PREFIX.length);
    if (!/^[A-Za-z0-9_-]+$/.test(encoded)) {
        throw new Error('SESSION_ID has an invalid encoding.');
    }

    let payload;
    try {
        const compressed = Buffer.from(encoded, 'base64url');
        if (compressed.toString('base64url') !== encoded) {
            throw new Error('Invalid base64url data.');
        }
        payload = JSON.parse(gunzipSync(compressed, { maxOutputLength: MAX_SESSION_DATA_LENGTH }).toString('utf8'));
    } catch (error) {
        throw new Error(`Could not decode SESSION_ID: ${error.message}`);
    }

    if (payload?.version !== 1 || !payload.files || typeof payload.files !== 'object'
        || Array.isArray(payload.files) || typeof payload.files['creds.json'] !== 'string') {
        throw new Error('SESSION_ID does not contain a valid WhatsApp session.');
    }

    const files = Object.entries(payload.files);
    if (files.some(([name, contents]) =>
        !/^[\w.-]+\.json$/.test(name) || typeof contents !== 'string'
    )) {
        throw new Error('SESSION_ID contains invalid session files.');
    }

    await mkdir(sessionDir, { recursive: true });
    await Promise.all(files.map(([name, contents]) =>
        writeFile(path.join(sessionDir, name), contents, 'utf8')
    ));
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage } from './handler.js';
import store from './lib/lightweight_store.js';

test('dispatches only commands explicitly marked prefixless without a prefix', async () => {
    const originalGetBotMode = store.getBotMode;
    store.getBotMode = async () => 'public';
    const dispatched = [];
    const commands = new Map([
        ['alive', { name: 'alive', isPrefixless: true, execute: async () => dispatched.push('alive') }],
        ['echo', { name: 'echo', execute: async () => dispatched.push('echo') }]
    ]);
    const context = {
        sock: { user: { id: '123@s.whatsapp.net' } },
        commands,
        config: { PREFIXES: ['.'] }
    };

    try {
        await handleMessage({
            ...context,
            msg: { key: { remoteJid: '456@s.whatsapp.net' }, message: { conversation: 'alive' } }
        });
        await handleMessage({
            ...context,
            msg: { key: { remoteJid: '456@s.whatsapp.net' }, message: { conversation: 'echo hello' } }
        });
        await handleMessage({
            ...context,
            msg: { key: { remoteJid: '456@s.whatsapp.net' }, message: { conversation: '.echo hello' } }
        });
    } finally {
        store.getBotMode = originalGetBotMode;
    }

    assert.deepEqual(dispatched, ['alive', 'echo']);
});

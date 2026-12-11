import assert from 'node:assert/strict';
import { test } from 'node:test';
import axios from 'axios';

test('play only sends an MP3 with a verified Creative Commons license', async () => {
    const originalGet = axios.get;
    const requests = [];
    const sentMessages = [];
    axios.get = async (url, options) => {
        requests.push({ url, options });
        if (url.includes('advancedsearch.php')) {
            return {
                data: {
                    response: {
                        docs: [{
                            identifier: 'licensed-track',
                            title: 'Licensed Track',
                            creator: 'Artist',
                            licenseurl: 'https://creativecommons.org/licenses/by/4.0/'
                        }]
                    }
                }
            };
        }
        return {
            data: {
                metadata: {
                    title: 'Licensed Track',
                    creator: 'Artist',
                    licenseurl: 'https://creativecommons.org/licenses/by/4.0/'
                },
                files: [
                    { name: 'Licensed Track.mp3', source: 'original', size: '1024' },
                    { name: 'oversized.mp3', source: 'original', size: '20000000' }
                ]
            }
        };
    };

    try {
        const play = (await import('./plugins/play.js')).default;
        assert.equal(play.command, 'play');
        await play.handler({
            sendMessage: async (...args) => { sentMessages.push(args); }
        }, {
            key: { remoteJid: 'chat@s.whatsapp.net' }
        }, ['Licensed', 'Track'], { chatId: 'chat@s.whatsapp.net' });

        assert.equal(requests.length, 2);
        assert.match(requests[0].options.params.q, /licenseurl:\*creativecommons\.org\*/);
        assert.equal(sentMessages.length, 2);
        assert.match(sentMessages[0][1].text, /creativecommons\.org\/licenses\/by\/4\.0/);
        assert.equal(
            sentMessages[1][1].audio.url,
            'https://archive.org/download/licensed-track/Licensed%20Track.mp3'
        );
        assert.equal(sentMessages[1][1].fileName, 'Licensed Track.mp3');
    } finally {
        axios.get = originalGet;
    }
});

test('play skips results that do not have a supported license', async () => {
    const originalGet = axios.get;
    const sentMessages = [];
    axios.get = async () => ({
        data: {
            response: {
                docs: [{
                    identifier: 'unlicensed-track',
                    licenseurl: 'http://example.com/license'
                }]
            }
        }
    });

    try {
        const play = (await import('./plugins/play.js')).default;
        await play.handler({
            sendMessage: async (...args) => { sentMessages.push(args); }
        }, {
            key: { remoteJid: 'chat@s.whatsapp.net' }
        }, ['Unknown'], { chatId: 'chat@s.whatsapp.net' });

        assert.equal(sentMessages.length, 1);
        assert.match(sentMessages[0][1].text, /No downloadable public-domain or Creative Commons MP3/);
    } finally {
        axios.get = originalGet;
    }
});

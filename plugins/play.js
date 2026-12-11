import axios from 'axios';

const SEARCH_URL = 'https://archive.org/advancedsearch.php';
const METADATA_URL = 'https://archive.org/metadata';
const MAX_AUDIO_SIZE = 16 * 1024 * 1024;
const MAX_COVER_SIZE = 5 * 1024 * 1024;
const PUBLIC_DOMAIN_LICENSE_PATH = /^\/publicdomain\/(?:zero|mark)\/1\.0\/?$/;

function isAttributionFreeLicense(value) {
    try {
        const license = new URL(value);
        return (license.protocol === 'http:' || license.protocol === 'https:')
            && license.hostname === 'creativecommons.org'
            && PUBLIC_DOMAIN_LICENSE_PATH.test(license.pathname.toLowerCase());
    } catch {
        return false;
    }
}

function escapeSearchPhrase(value) {
    return value.replace(/[\\"]/g, '\\$&').replace(/[\r\n]/g, ' ');
}

function getPlayableFile(files) {
    return (files || [])
        .filter(file => file?.source !== 'metadata'
            && typeof file.name === 'string'
            && file.name.toLowerCase().endsWith('.mp3')
            && Number(file.size) > 0
            && Number(file.size) <= MAX_AUDIO_SIZE)
        .sort((a, b) => Number(b.source === 'original') - Number(a.source === 'original'))[0];
}

function getCoverFile(files) {
    return (files || [])
        .filter(file => file?.source !== 'metadata'
            && typeof file.name === 'string'
            && /\.(?:jpe?g|png|webp)$/i.test(file.name)
            && Number(file.size) > 0
            && Number(file.size) <= MAX_COVER_SIZE)
        .sort((a, b) => Number(b.name === '__ia_thumb.jpg') - Number(a.name === '__ia_thumb.jpg'))[0];
}

function sanitizeFileName(value) {
    return value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').slice(0, 120) || 'track.mp3';
}

function getDownloadUrl(identifier, fileName) {
    const encodedPath = fileName.split('/').map(encodeURIComponent).join('/');
    return `https://archive.org/download/${encodeURIComponent(identifier)}/${encodedPath}`;
}

export default {
    command: 'play',
    aliases: ['plays', 'music'],
    category: 'download',
    description: 'Download CC0 or public-domain music',
    usage: '.play <track name>',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const query = args.join(' ').trim();
        if (!query) {
            return sock.sendMessage(chatId, {
                text: '🎵 *Licensed Music Search*\n\nUsage: .play <track name>\nSearches Internet Archive for CC0 or public-domain MP3s.'
            }, { quoted: message });
        }

        let track;
        try {
            const search = await axios.get(SEARCH_URL, {
                params: {
                    q: `mediatype:audio AND title:"${escapeSearchPhrase(query)}" AND (licenseurl:"http://creativecommons.org/publicdomain/zero/1.0/" OR licenseurl:"https://creativecommons.org/publicdomain/zero/1.0/" OR licenseurl:"http://creativecommons.org/publicdomain/mark/1.0/" OR licenseurl:"https://creativecommons.org/publicdomain/mark/1.0/")`,
                    'fl[]': ['identifier', 'licenseurl'],
                    rows: 10,
                    page: 1,
                    output: 'json'
                },
                timeout: 20000
            });
            const results = search.data?.response?.docs;
            if (!Array.isArray(results)) {
                throw new Error('Internet Archive returned an unexpected search response.');
            }

            for (const result of results) {
                if (!result.identifier || !isAttributionFreeLicense(result.licenseurl)) continue;
                const detailsResponse = await axios.get(
                    `${METADATA_URL}/${encodeURIComponent(result.identifier)}`,
                    { timeout: 20000 }
                );
                const details = detailsResponse.data;
                if (!details?.metadata || !Array.isArray(details.files)) {
                    throw new Error('Internet Archive returned unexpected track metadata.');
                }
                const licenseUrl = details?.metadata?.licenseurl;
                const file = getPlayableFile(details?.files);
                if (!isAttributionFreeLicense(licenseUrl) || !file) continue;

                track = {
                    identifier: result.identifier,
                    title: details.metadata.title || query,
                    creator: details.metadata.creator || 'Unknown creator',
                    file,
                    cover: getCoverFile(details.files)
                };
                break;
            }
        } catch (error) {
            console.error('Licensed music search failed:', error.message);
            const status = error.response?.status;
            const reason = status
                ? `Internet Archive returned HTTP ${status}.`
                : error.message.startsWith('Internet Archive returned')
                    ? error.message
                    : 'Could not reach Internet Archive.';
            return sock.sendMessage(chatId, { text: `❌ ${reason} Please try again later.` }, { quoted: message });
        }

        if (!track) {
            return sock.sendMessage(chatId, {
                text: '❌ No downloadable CC0 or public-domain MP3 found. Try another track title.'
            }, { quoted: message });
        }

        const fileName = sanitizeFileName(track.file.name.split('/').pop());
        const coverUrl = track.cover
            ? getDownloadUrl(track.identifier, track.cover.name)
            : `https://archive.org/services/img/${encodeURIComponent(track.identifier)}`;
        await sock.sendMessage(chatId, {
            image: { url: coverUrl },
            caption: `🎵 *${track.title}*\n${track.creator}`
        }, { quoted: message });
        await sock.sendMessage(chatId, {
            audio: { url: getDownloadUrl(track.identifier, track.file.name) },
            mimetype: 'audio/mpeg',
            fileName,
            ptt: false
        }, { quoted: message });
    }
};

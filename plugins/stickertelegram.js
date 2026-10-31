const TELEGRAM_STICKER_PACK_URL = /^(?:https?:\/\/)?(?:t|telegram)\.me\/addstickers\/([A-Za-z0-9_]+)\/?(?:[?#].*)?$/i;

function getPackName(value) {
  return TELEGRAM_STICKER_PACK_URL.exec(String(value || '').trim())?.[1];
}

function getLimit() {
  const configured = Number.parseInt(process.env.TELEGRAM_STICKER_LIMIT || '30', 10);
  return Number.isFinite(configured) ? Math.min(Math.max(configured, 1), 120) : 30;
}

async function telegramApi(token, method, params) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}?${new URLSearchParams(params)}`);
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.ok) {
    throw new Error(payload?.description || `Telegram API request failed (${response.status}).`);
  }
  return payload.result;
}

export default {
  command: 'tgsticker',
  aliases: ['tgstk', 'telegramsticker'],
  category: 'stickers',
  description: 'Download static stickers from a public Telegram sticker pack.',
  usage: '.tgsticker <https://t.me/addstickers/PackName>',
  async handler(sock, message, args, context) {
    const chatId = context.chatId || message.key.remoteJid;
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const packName = getPackName(args[0]);

    if (!token) {
      await sock.sendMessage(chatId, {
        text: 'Telegram stickers are not configured. Set TELEGRAM_BOT_TOKEN, then restart the bot.'
      }, { quoted: message });
      return;
    }
    if (!packName) {
      await sock.sendMessage(chatId, {
        text: 'Send a public Telegram sticker-pack link.\nExample: .tgsticker https://t.me/addstickers/PackName'
      }, { quoted: message });
      return;
    }

    try {
      const stickerSet = await telegramApi(token, 'getStickerSet', { name: packName });
      const stickers = stickerSet.stickers || [];
      const limit = getLimit();
      const selected = stickers.slice(0, limit);
      let sent = 0;
      let unsupported = 0;
      let failed = 0;

      await sock.sendMessage(chatId, {
        text: `Found ${stickers.length} sticker(s). Downloading ${selected.length}${stickers.length > limit ? ` (limit: ${limit})` : ''}…`
      }, { quoted: message });

      for (const sticker of selected) {
        // Telegram's animated (.tgs) and video (.webm) stickers are not
        // WebP files, which WhatsApp cannot accept as stickers directly.
        if (sticker.is_animated || sticker.is_video) {
          unsupported += 1;
          continue;
        }
        try {
          const file = await telegramApi(token, 'getFile', { file_id: sticker.file_id });
          const download = await fetch(`https://api.telegram.org/file/bot${token}/${file.file_path}`);
          if (!download.ok) throw new Error(`Download failed (${download.status}).`);
          const buffer = Buffer.from(await download.arrayBuffer());
          if (!buffer.length) throw new Error('Downloaded sticker was empty.');
          await sock.sendMessage(chatId, { sticker: buffer });
          sent += 1;
        } catch (error) {
          console.error(`Telegram sticker download failed for ${sticker.file_id}:`, error.message);
          failed += 1;
        }
      }

      const summary = [
        `Done: ${sent}/${selected.length} sticker(s) sent.`,
        unsupported ? `${unsupported} animated/video sticker(s) skipped (WhatsApp requires WebP).` : '',
        failed ? `${failed} sticker(s) could not be downloaded.` : ''
      ].filter(Boolean).join('\n');
      await sock.sendMessage(chatId, { text: summary }, { quoted: message });
    } catch (error) {
      console.error('Telegram sticker command failed:', error);
      await sock.sendMessage(chatId, {
        text: `Could not download that Telegram sticker pack: ${error.message}`
      }, { quoted: message });
    }
  }
};

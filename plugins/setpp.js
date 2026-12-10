import { downloadContentFromMessage } from "@whiskeysockets/baileys";
import isOwnerOrSudo from "../lib/isOwner.js";

function getQuotedMessage(message) {
  let content = message.message;
  while (content?.ephemeralMessage?.message) {
    content = content.ephemeralMessage.message;
  }
  return content?.extendedTextMessage?.contextInfo?.quotedMessage;
}

var setpp_default = {
  command: "setpp",
  aliases: ["setppic", "setdp"],
  category: "owner",
  description: "Set or update the bot profile picture (owner only)",
  usage: ".setpp (reply to an image)",
  async handler(sock, message, args, context) {
    const chatId = context.chatId || message.key.remoteJid;
    try {
      const senderId = message.key.participant || message.key.remoteJid;
      const isOwner = await isOwnerOrSudo(senderId, sock, chatId);
      if (!message.key.fromMe && !isOwner) {
        await sock.sendMessage(chatId, {
          text: "*This command is only available for the owner!*"
        }, { quoted: message });
        return;
      }
      const quotedMessage = getQuotedMessage(message);
      if (!quotedMessage) {
        await sock.sendMessage(chatId, {
          text: "\u26A0\uFE0F Please reply to an image with the .setpp command!"
        }, { quoted: message });
        return;
      }
      const imageMessage = quotedMessage.imageMessage || quotedMessage.stickerMessage;
      if (!imageMessage) {
        await sock.sendMessage(chatId, {
          text: "*The replied message must contain an image!*"
        }, { quoted: message });
        return;
      }
      const stream = await downloadContentFromMessage(imageMessage, "image");
      let buffer = Buffer.from([]);
      for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
      await sock.updateProfilePicture(sock.user.id, buffer);
      await sock.sendMessage(chatId, {
        text: "\u2705 Successfully updated bot profile picture!"
      }, { quoted: message });
    } catch (error) {
      console.error("SetPP Command Error:", error);
      await sock.sendMessage(chatId, {
        text: "\u274C Failed to update profile picture!"
      }, { quoted: message });
    }
  }
};
export {
  setpp_default as default
};

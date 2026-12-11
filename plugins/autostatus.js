import fs from "fs";
import path from "path";
import { dataFile, store } from "../storage.js";
import {
  downloadContentFromMessage,
  generateMessageIDV2,
  isLidUser,
  isPnUser,
  jidNormalizedUser,
  WAMessageStatus
} from "@whiskeysockets/baileys";
const STATUS_REACTION = "🤍";
const statusReactionAckWatchers = new WeakMap();
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const SQLITE_URL = process.env.DB_URL;
const HAS_DB = !!(MONGO_URL || POSTGRES_URL || MYSQL_URL || SQLITE_URL);
const configPath = dataFile("autoStatus.json");
const downloadDir = path.join(process.cwd(), "downloads", "statuses");
if (!fs.existsSync(downloadDir)) {
  fs.mkdirSync(downloadDir, { recursive: true });
}
if (!HAS_DB && !fs.existsSync(configPath)) {
  if (!fs.existsSync(path.dirname(configPath))) {
    fs.mkdirSync(path.dirname(configPath), { recursive: true });
  }
  fs.writeFileSync(configPath, JSON.stringify({
    enabled: false,
    reactOn: false,
    saveOn: false
  }, null, 2));
}
const channelInfo = {
  contextInfo: {
    forwardingScore: 1,
    isForwarded: true,
    forwardedNewsletterMessageInfo: {
      newsletterJid: "120363319098372999@newsletter",
      newsletterName: "Samyaza",
      serverMessageId: -1
    }
  }
};
async function readConfig() {
  try {
    if (HAS_DB) {
      const config = await store.getSetting("global", "autoStatus");
      return config || { enabled: false, reactOn: false, saveOn: false };
    } else {
      const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
      return {
        enabled: !!config.enabled,
        reactOn: !!config.reactOn,
        saveOn: !!config.saveOn
      };
    }
  } catch (error) {
    return { enabled: false, reactOn: false, saveOn: false };
  }
}
async function writeConfig(config) {
  try {
    if (HAS_DB) {
      await store.saveSetting("global", "autoStatus", config);
    } else {
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    }
  } catch (error) {
    console.error("Error writing auto status config:", error);
  }
}
async function isAutoStatusEnabled() {
  const config = await readConfig();
  return config.enabled;
}
async function isStatusReactionEnabled() {
  const config = await readConfig();
  return config.reactOn;
}
async function isStatusSaveEnabled() {
  const config = await readConfig();
  return config.saveOn;
}
function normalizeJid(jid) {
  return typeof jid === "string" && jid ? jidNormalizedUser(jid) : "";
}
async function getStatusRecipients(sock, statusKey) {
  const posterJids = [statusKey.participantAlt, statusKey.participant]
    .map(normalizeJid)
    .filter(Boolean);
  const ownPn = normalizeJid(sock.user?.id || sock.authState?.creds?.me?.id);
  const ownLid = normalizeJid(sock.user?.lid || sock.authState?.creds?.me?.lid);
  const lidMapping = sock.signalRepository?.lidMapping;

  if (ownLid && isLidUser(ownLid)) {
    let posterLid = posterJids.find(isLidUser);
    if (!posterLid && lidMapping?.getLIDForPN) {
      for (const jid of posterJids.filter(isPnUser)) {
        posterLid = normalizeJid(await lidMapping.getLIDForPN(jid));
        if (posterLid) break;
      }
    }
    if (!posterLid || !isLidUser(posterLid)) {
      throw new Error("Could not resolve the status poster to a LID for this account");
    }
    return [...new Set([posterLid, ownLid])];
  }

  let posterPn = posterJids.find(isPnUser);
  if (!posterPn && lidMapping?.getPNForLID) {
    for (const jid of posterJids.filter(isLidUser)) {
      posterPn = normalizeJid(await lidMapping.getPNForLID(jid));
      if (posterPn) break;
    }
  }
  if (!ownPn || !isPnUser(ownPn) || !posterPn || !isPnUser(posterPn)) {
    throw new Error("Could not resolve status recipients to matching PN addresses");
  }
  return [...new Set([posterPn, ownPn])];
}
function watchStatusReactionAck(sock, messageId) {
  if (!sock.ev?.on) return () => {};

  let pending = statusReactionAckWatchers.get(sock);
  if (!pending) {
    pending = new Map();
    statusReactionAckWatchers.set(sock, pending);
    sock.ev.on("messages.update", updates => {
      for (const { key, update } of updates || []) {
        if (key?.remoteJid !== "status@broadcast" || update?.status !== WAMessageStatus.ERROR) continue;
        const timeout = pending.get(key.id);
        if (!timeout) continue;
        clearTimeout(timeout);
        pending.delete(key.id);
        console.error(
          "❌ WhatsApp rejected the status reaction:",
          update.messageStubParameters?.[0] || "unknown server error"
        );
      }
    });
  }

  const timeout = setTimeout(() => pending.delete(messageId), 15000);
  timeout.unref?.();
  pending.set(messageId, timeout);
  return () => {
    clearTimeout(timeout);
    pending.delete(messageId);
  };
}
async function saveStatus(sock, msg) {
  try {
    if (!await isStatusSaveEnabled()) return;
    const message = msg.message?.imageMessage || msg.message?.videoMessage;
    if (!message) return;
    const type = msg.message?.imageMessage ? "image" : "video";
    const stream = await downloadContentFromMessage(message, type);
    let buffer = Buffer.from([]);
    for await (const chunk of stream) {
      buffer = Buffer.concat([buffer, chunk]);
    }
    const fileName = `${msg.key.id || Date.now()}.${type === "image" ? "jpg" : "mp4"}`;
    fs.writeFileSync(path.join(downloadDir, fileName), buffer);
    const jid = msg.key.participant || msg.key.remoteJid;
    let contactName = "Unknown";
    try {
      contactName = await sock.getName(jid);
    } catch (e) {
      contactName = jid.split("@")[0];
    }
    const ownerJid = sock.user?.id;
    if (!ownerJid) throw new Error("Connected WhatsApp JID is unavailable");
    await sock.sendMessage(ownerJid, {
      [type]: buffer,
      caption: `\u{1F4BE} *Status saved from:* ${contactName}`
    });
    console.log(`\u2705 Saved and sent status to DM: ${fileName} (From: ${contactName})`);
  } catch (error) {
    console.error("\u274C Error saving/sending status:", error.message);
  }
}
async function reactToStatus(sock, statusKey) {
  try {
    if (!await isStatusReactionEnabled()) return;
    if (!statusKey.id || statusKey.remoteJid !== "status@broadcast") {
      throw new Error("Status reaction is missing the status ID or participant JID");
    }
    const statusJidList = await getStatusRecipients(sock, statusKey);
    const messageId = generateMessageIDV2(sock.user?.id);
    const clearAckWatcher = watchStatusReactionAck(sock, messageId);
    try {
      await sock.relayMessage(
        "status@broadcast",
        {
          reactionMessage: {
            key: statusKey,
            text: STATUS_REACTION,
            senderTimestampMs: Date.now()
          }
        },
        {
          statusJidList,
          messageId
        }
      );
    } catch (error) {
      clearAckWatcher();
      throw error;
    }
  } catch (error) {
    console.error("\u274C Error reacting to status:", error.message);
  }
}
async function handleStatusUpdate(sock, status) {
  try {
    const config = await readConfig();
    const messages = Array.isArray(status.messages) ? status.messages : [status];
    for (const msg of messages) {
      if (msg.key?.remoteJid !== "status@broadcast") continue;
      if (config.enabled) {
        try {
          await sock.readMessages([msg.key]);
        } catch (error) {
          console.error("❌ Error marking status as viewed:", error.message);
        }
      }
      if (config.reactOn) await reactToStatus(sock, msg.key);
      if (config.saveOn) await saveStatus(sock, msg);
    }
  } catch (error) {
    console.error("\u274C Error in auto status handler:", error.message);
  }
}
var autostatus_default = {
  command: "autostatus",
  aliases: ["autoview", "statusview"],
  category: "automation",
  description: "Automatically view, react with a white heart, and save WhatsApp statuses",
  usage: ".autostatus <on|off|react on|react off|save on|save off>",
  ownerOnly: true,
  async handler(sock, message, args, context) {
    const chatId = context.chatId || message.key.remoteJid;
    const config = await readConfig();
    if (!args || args.length === 0) {
      await sock.sendMessage(chatId, {
        text: `\u{1F504} *Auto Status Settings*

\u{1F4F1} *Auto View:* ${config.enabled ? "\u2705" : "\u274C"}
\u{1F4AB} *Reactions:* ${config.reactOn ? "\u2705" : "\u274C"}
\u{1F4BE} *Auto Save:* ${config.saveOn ? "\u2705" : "\u274C"}

*Usage:*
.autostatus on/off
.autostatus react on/off
.autostatus save on/off`,
        ...channelInfo
      }, { quoted: message });
      return;
    }
    const cmd = args[0].toLowerCase();
    if (cmd === "on" || cmd === "off") {
      config.enabled = cmd === "on";
    } else if (cmd === "react" && args[1]) {
      config.reactOn = args[1].toLowerCase() === "on";
    } else if (cmd === "save" && args[1]) {
      config.saveOn = args[1].toLowerCase() === "on";
    } else {
      return await sock.sendMessage(chatId, { text: "\u274C Invalid arguments." }, { quoted: message });
    }
    await writeConfig(config);
    await sock.sendMessage(chatId, { text: `\u2705 Settings updated successfully.` }, { quoted: message });
  },
  handleStatusUpdate,
  isAutoStatusEnabled,
  isStatusReactionEnabled,
  isStatusSaveEnabled,
  reactToStatus,
  saveStatus,
  readConfig,
  writeConfig
};
export {
  autostatus_default as default,
  handleStatusUpdate
};

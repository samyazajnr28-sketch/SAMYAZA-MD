import assert from "node:assert/strict";
import { test } from "node:test";
import os from "node:os";
import path from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import axios from "axios";
import store from "./lib/lightweight_store.js";

test("bot image alias, status reactions, GIF search, and autoreply use their configured flows", async () => {
  const envNames = ["DB_URL", "GEMINI_API_KEY", "GEMINI_API_KEYS", "GIPHY_API_KEY"];
  const originalEnv = Object.fromEntries(envNames.map(name => [name, process.env[name]]));
  const originalGetSetting = store.getSetting;
  const originalAxiosGet = axios.get;
  const originalFetch = globalThis.fetch;
  const originalPath = process.env.PATH;
  const statusConfig = { enabled: false, reactOn: true, saveOn: false };
  let temporaryPath;

  process.env.DB_URL = "test";
  process.env.GEMINI_API_KEY = "";
  process.env.GEMINI_API_KEYS = "bad-gemini-key, test-gemini-key";
  process.env.GIPHY_API_KEY = "test-giphy-key";
  store.getSetting = async (_namespace, key) => key === "autoStatus" ? statusConfig : null;

  try {
    const botImage = (await import("./plugins/botimage.js")).default;
    assert.equal(botImage.command, "botimage");

    const autoStatus = (await import("./plugins/autostatus.js")).default;
    const statusMessages = [];
    let readCount = 0;
    await autoStatus.handleStatusUpdate({
      user: { id: "bot@s.whatsapp.net" },
      readMessages: async () => { readCount += 1; },
      sendMessage: async (...args) => { statusMessages.push(args); }
    }, {
      key: {
        remoteJid: "status@broadcast",
        participant: "poster@s.whatsapp.net",
        id: "status-id"
      }
    });
    assert.equal(readCount, 0);
    assert.equal(statusMessages.length, 1);
    assert.deepEqual(statusMessages[0][2].statusJidList, [
      "poster@s.whatsapp.net",
      "bot@s.whatsapp.net"
    ]);
    assert.equal(statusMessages[0][1].react.text, "🤍");
    assert.deepEqual(statusMessages[0][1].association, {
      type: "STATUS_REACTION",
      parent: {
        remoteJid: "status@broadcast",
        participant: "poster@s.whatsapp.net",
        id: "status-id"
      }
    });

    let gifRequest;
    axios.get = async (_url, options) => {
      gifRequest = options;
      return {
        data: {
          data: [{
            images: { original_mp4: { mp4: "https://example.test/clip.mp4" } }
          }]
        }
      };
    };
    const gifPlugin = (await import("./plugins/gif.js")).default;
    const gifMessages = [];
    await gifPlugin.handler({
      sendMessage: async (...args) => { gifMessages.push(args); }
    }, { key: { remoteJid: "chat@s.whatsapp.net" } }, ["test"], { config: {} });
    assert.equal(gifRequest.params.api_key, "test-giphy-key");
    assert.equal(gifMessages[0][1].gifPlayback, true);

    const requestedUrls = [];
    globalThis.fetch = async url => {
      const requestedUrl = String(url);
      requestedUrls.push(requestedUrl);
      if (requestedUrl.includes("key=bad-gemini-key")) {
        return {
          ok: false,
          status: 401,
          text: async () => "Invalid API key."
        };
      }
      return {
        ok: true,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: "Environment key works." }] } }]
        })
      };
    };
    const { handleAutoReply } = await import("./plugins/autoreply.js");
    const replies = [];
    await handleAutoReply({
      user: { id: "bot@s.whatsapp.net" },
      sendPresenceUpdate: async () => {},
      sendMessage: async (...args) => { replies.push(args); }
    }, {
      key: { remoteJid: "sender@s.whatsapp.net", fromMe: false },
      message: { conversation: "hello" }
    }, "hello");
    assert.equal(requestedUrls.length, 2);
    assert.match(requestedUrls[0], /key=bad-gemini-key/);
    assert.match(requestedUrls[1], /key=test-gemini-key/);
    assert.equal(replies[0][1].text, "Environment key works.");

    temporaryPath = await mkdtemp(path.join(os.tmpdir(), "samyaza-no-ffmpeg-"));
    process.env.PATH = temporaryPath;
    globalThis.fetch = async url => String(url).includes("nekos.best")
      ? {
          ok: true,
          json: async () => ({ results: [{ url: "https://example.test/hug.gif" }] })
        }
      : {
          ok: true,
          headers: { get: () => "image/gif" },
          arrayBuffer: async () => Buffer.from("GIF89a")
        };
    const { createInteractionHandler } = await import("./lib/interaction-gifs.js");
    const interactionMessages = [];
    await createInteractionHandler("hug")({
      sendMessage: async (...args) => { interactionMessages.push(args); }
    }, {
      key: { remoteJid: "chat@g.us" },
      message: { extendedTextMessage: { contextInfo: { mentionedJid: ["target@s.whatsapp.net"] } } }
    }, [], {});
    assert.equal(interactionMessages[0][1].mimetype, "image/gif");
    assert.equal(interactionMessages[0][1].document.toString(), "GIF89a");
  } finally {
    store.getSetting = originalGetSetting;
    axios.get = originalAxiosGet;
    globalThis.fetch = originalFetch;
    process.env.PATH = originalPath;
    if (temporaryPath) await rm(temporaryPath, { recursive: true, force: true });
    for (const name of envNames) {
      if (originalEnv[name] === undefined) delete process.env[name];
      else process.env[name] = originalEnv[name];
    }
  }
});

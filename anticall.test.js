import assert from "node:assert/strict";
import { test } from "node:test";
import store from "./lib/lightweight_store.js";

test("anticall handles one offer once across call lifecycle updates", async () => {
  const originalDbUrl = process.env.DB_URL;
  const originalGetSetting = store.getSetting;
  process.env.DB_URL = "test";
  store.getSetting = async (_namespace, key) =>
    key === "anticall" ? { enabled: true } : null;

  try {
    const { handleIncomingCall } = await import("./plugins/anticall.js");
    const rejectedCalls = [];
    const warnings = [];
    const sock = {
      rejectCall: async (...args) => { rejectedCalls.push(args); },
      sendMessage: async (...args) => { warnings.push(args); }
    };
    const call = { id: "call-once", from: "caller@s.whatsapp.net" };

    for (const status of ["offer", "ringing", "reject", "timeout", "offer"]) {
      await handleIncomingCall(sock, { ...call, status });
    }

    assert.equal(rejectedCalls.length, 1);
    assert.equal(warnings.length, 1);
  } finally {
    store.getSetting = originalGetSetting;
    if (originalDbUrl === undefined) delete process.env.DB_URL;
    else process.env.DB_URL = originalDbUrl;
  }
});

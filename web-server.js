import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { timingSafeEqual } from 'node:crypto';

const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SAMYAZA-MD // SECURE LINK</title>
<style>
:root{color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,sans-serif}*{box-sizing:border-box}body{margin:0;min-height:100vh;overflow-x:hidden;display:grid;place-items:center;padding:24px;background:#02070c;color:#f4f7f9}#space{position:fixed;inset:0;width:100%;height:100%;z-index:-3;background:radial-gradient(circle at 50% 110%,#063f4d 0,#02070c 52%)}#grid{position:fixed;inset:0;z-index:-2;opacity:.23;background-image:linear-gradient(#27e6ff18 1px,transparent 1px),linear-gradient(90deg,#27e6ff18 1px,transparent 1px);background-size:44px 44px;transform:perspective(520px) rotateX(62deg) scale(1.8) translateY(32%);transform-origin:center bottom;animation:gridMove 8s linear infinite}@keyframes gridMove{to{background-position:0 44px,44px 0}}#scan{position:fixed;inset:0;z-index:4;pointer-events:none;background:linear-gradient(transparent 50%,#55efff08 51%,transparent 52%);background-size:100% 8px;mix-blend-mode:screen;opacity:.35}.sat{position:fixed;width:5px;height:5px;border-radius:50%;background:#b7fff0;box-shadow:0 0 12px 4px #36f2bd;z-index:-1}.sat:after{content:'';position:absolute;width:54px;height:1px;right:4px;top:2px;background:linear-gradient(90deg,#73ffe000,#73ffe0);transform:rotate(-24deg);transform-origin:right}.s1{top:18%;left:-10%;animation:orbit1 18s linear infinite}.s2{top:36%;left:-10%;animation:orbit2 25s linear infinite 3s}.s3{top:68%;left:-10%;animation:orbit3 31s linear infinite 7s}@keyframes orbit1{to{left:110%;top:42%}}@keyframes orbit2{to{left:110%;top:12%}}@keyframes orbit3{to{left:110%;top:84%}}main{position:relative;width:min(94vw,600px);padding:32px;border:1px solid #5df3d044;border-radius:26px;background:linear-gradient(145deg,#0b1f25e8,#071219ef);box-shadow:0 28px 100px #000b,0 0 70px #00d7ff16,inset 0 1px #ffffff20;backdrop-filter:blur(18px)}main:before{content:'LIVE NODE // SECURE CHANNEL';position:absolute;top:14px;right:22px;color:#61f7cb88;font:10px monospace;letter-spacing:1.5px}h1{margin:10px 0 5px;color:#a5ffe5;font-size:clamp(30px,8vw,52px);letter-spacing:.08em;text-shadow:0 0 24px #42ffd466}h1 span{color:#50dfff}p{color:#b8c9d0;line-height:1.5}.telemetry{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0;color:#71f9d0;font:11px monospace}.telemetry span{padding:7px 9px;border:1px solid #57eecb33;border-radius:7px;background:#0b302b88}.tabs{display:flex;gap:10px;margin:24px 0 16px}button{cursor:pointer;border:0;border-radius:10px;padding:13px 17px;font-weight:800;background:linear-gradient(135deg,#4dff9a,#1bbddd);color:#041319;box-shadow:0 8px 25px #16e7ba26;transition:.2s}button:hover{transform:translateY(-2px);filter:brightness(1.12)}button.secondary{background:#ffffff0d;color:#e7ffff;border:1px solid #ffffff2b;box-shadow:none}.panel{padding:20px;border:1px solid #ffffff20;border-radius:16px;background:#031018b8}.hidden{display:none}input{width:100%;padding:14px;border:1px solid #ffffff30;border-radius:10px;background:#020b11;color:#fff;font-size:16px;outline:none}input:focus{border-color:#55f5d1;box-shadow:0 0 0 3px #55f5d122}#qr{display:block;width:min(100%,320px);margin:18px auto 4px;padding:8px;border-radius:14px;background:#fff;box-shadow:0 0 40px #7affdf55}.code{margin:18px 0;text-align:center;color:#62ffd4;font:700 29px monospace;letter-spacing:4px;text-shadow:0 0 18px #42ffc4}.status{margin-top:18px;padding:12px;border-radius:10px;background:#ffffff0c;color:#c7e6e4;font:13px monospace}.status:before{content:'● ';color:#47ffc4}.hint{font-size:12px;color:#83a3aa}@media(max-width:480px){main{padding:24px 18px}.tabs{flex-direction:column}button{width:100%}}
</style></head><body><canvas id="space"></canvas><div id="grid"></div><div id="scan"></div><i class="sat s1"></i><i class="sat s2"></i><i class="sat s3"></i><main><h1>SAMYAZA<span>-MD</span></h1><p>Establish a secure WhatsApp link through the orbital pairing network.</p><div class="telemetry"><span>● LINK: READY</span><span>◉ ENCRYPTION: ON</span><span>◌ NODES: ONLINE</span></div>
<div class="tabs"><button id="qrTab">QR code</button><button id="pairTab" class="secondary">Pairing code</button></div>
<section id="qrPanel" class="panel"><div id="qrMessage">Choose “Start with QR code” to begin.</div><button id="startQr" type="button">Start with QR code</button><img id="qr" class="hidden" alt="WhatsApp QR code"></section>
<section id="pairPanel" class="panel hidden"><form id="pairForm"><label for="phone">Phone number with country code</label><p class="hint">Example: +254700000000</p><input id="phone" required minlength="7" maxlength="16" placeholder="+254700000000"><br><br><button>Get pairing code</button></form><div id="code" class="code"></div><p id="pairMessage"></p></section><div id="status" class="status">Connecting to bot core…</div><section id="sessionPanel" class="panel hidden"><p><strong>WhatsApp linked.</strong> Enter the session reveal token configured on this server.</p><form id="sessionForm"><input id="sessionToken" type="password" autocomplete="off" placeholder="SESSION_ID_ACCESS_TOKEN" required><br><br><button type="submit">Reveal SESSION_ID</button></form><p id="sessionMessage"></p><textarea id="sessionId" class="hidden" readonly rows="5" style="width:100%;padding:12px;border-radius:10px;background:#020b11;color:inherit;overflow-wrap:anywhere"></textarea><br><br><button id="copySession" class="hidden">Copy SESSION_ID</button><p class="hint">This value grants access to the linked WhatsApp account. Keep it private.</p></section><p class="hint">WhatsApp → Linked devices → Link a device</p></main>
<script>
const q=s=>document.querySelector(s),qp=q('#qrPanel'),pp=q('#pairPanel');let shownQrVersion=0;function tab(pair){qp.classList.toggle('hidden',pair);pp.classList.toggle('hidden',!pair);q('#qrTab').classList.toggle('secondary',pair);q('#pairTab').classList.toggle('secondary',!pair)}q('#qrTab').onclick=()=>tab(false);q('#pairTab').onclick=()=>tab(true);
q('#startQr').onclick=async()=>{q('#qrMessage').textContent='Starting QR connection…';try{const r=await fetch('/api/connect',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({method:'qr'})});const d=await r.json();if(!r.ok)q('#qrMessage').textContent=d.message||'Could not start QR connection.'}catch{q('#qrMessage').textContent='Could not reach the pairing server.'}};
async function refresh(){try{const s=await(await fetch('/api/status')).json();q('#status').textContent=s.message||s.status;if(s.qrAvailable&&s.qrVersion>shownQrVersion){tab(false);shownQrVersion=s.qrVersion}q('#sessionPanel').classList.toggle('hidden',!s.sessionIdAvailable);if(!s.sessionIdAvailable){q('#sessionId').value='';q('#sessionId').classList.add('hidden');q('#copySession').classList.add('hidden')}const img=q('#qr'),startQr=q('#startQr');startQr.disabled=['connected','connecting','qr','pairing'].includes(s.status);startQr.classList.toggle('hidden',s.qrAvailable||s.status==='connected');if(s.qrAvailable){img.src='/api/qr.png?v='+s.qrVersion;img.classList.remove('hidden');q('#qrMessage').textContent='Scan this signal with WhatsApp.'}else{img.classList.add('hidden');q('#qrMessage').textContent=s.status==='connected'?'WhatsApp is already connected.':s.status==='choose_method'?'Choose “Start with QR code” or select “Pairing code”.':s.message||'Waiting for a QR code…'}q('#code').textContent=s.pairingCode||''}catch{q('#status').textContent='Web server is waiting for the bot core…'}}q('#pairForm').onsubmit=async e=>{e.preventDefault();q('#pairMessage').textContent='Requesting secure code…';try{const r=await fetch('/api/connect',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({method:'pairing',phone:q('#phone').value})});const d=await r.json();q('#pairMessage').textContent=d.message||'Could not generate a code.';if(d.pairingCode)q('#code').textContent=d.pairingCode}catch{q('#pairMessage').textContent='Could not reach the pairing server.'}};q('#sessionForm').onsubmit=async e=>{e.preventDefault();q('#sessionMessage').textContent='Checking access…';try{const r=await fetch('/api/session-id',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:q('#sessionToken').value})});const d=await r.json();if(!r.ok){q('#sessionMessage').textContent=d.message||'Could not reveal SESSION_ID.';return}q('#sessionToken').value='';q('#sessionId').value=d.sessionId;q('#sessionId').classList.remove('hidden');q('#copySession').classList.remove('hidden');q('#sessionMessage').textContent='Copy this value into SESSION_ID on the bot host.'}catch{q('#sessionMessage').textContent='Could not reach the pairing server.'}};q('#copySession').onclick=async()=>{await navigator.clipboard.writeText(q('#sessionId').value);q('#copySession').textContent='Copied';setTimeout(()=>q('#copySession').textContent='Copy SESSION_ID',1800)};refresh();setInterval(refresh,2000);
const c=q('#space'),x=c.getContext('2d');let stars=[];function resize(){c.width=innerWidth*devicePixelRatio;c.height=innerHeight*devicePixelRatio;x.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);stars=Array.from({length:Math.min(150,Math.floor(innerWidth/7))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.5+.2,v:Math.random()*.24+.04}))}function draw(t=0){const w=innerWidth,h=innerHeight;x.clearRect(0,0,w,h);for(const s of stars){s.y-=s.v;if(s.y<0){s.y=h;s.x=Math.random()*w}x.beginPath();x.fillStyle='rgba(119,245,255,.7)';x.shadowBlur=8;x.shadowColor='#35eaff';x.arc(s.x,s.y,s.r,0,Math.PI*2);x.fill()}x.shadowBlur=0;requestAnimationFrame(draw)}resize();addEventListener('resize',resize);requestAnimationFrame(draw);
</script></body></html>`;

export function createPairingWebServer({ authDir, sessions, normalizePhone, startBot, startSession, waitForPairingCode }) {
    let state = { status: 'starting', qr: null, qrAvailable: false, qrVersion: 0, pairingCode: null, sessionId: null, message: 'Starting WhatsApp…' };
    let qrImageBuffer;
    const securityHeaders = {
        'x-content-type-options': 'nosniff',
        'x-frame-options': 'DENY',
        'referrer-policy': 'no-referrer',
        'permissions-policy': 'camera=(), microphone=(), geolocation=()'
    };
    const json = (response, statusCode, payload) => { response.writeHead(statusCode, { ...securityHeaders, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); response.end(JSON.stringify(payload)); };
    const serverHandler = async (request, response) => {
        for (const [name, value] of Object.entries(securityHeaders)) response.setHeader(name, value);
        const requestUrl = new URL(request.url || '/', 'http://localhost');
        if (request.method === 'GET' && requestUrl.pathname === '/') { response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); response.end(page); return; }
        if (request.method === 'GET' && requestUrl.pathname === '/api/status') { const { sessionId, ...publicState } = state; json(response, 200, { ...publicState, sessionIdAvailable: Boolean(sessionId) }); return; }
        if (request.method === 'POST' && requestUrl.pathname === '/api/connect') {
            let body = '';
            for await (const chunk of request) {
                body += chunk;
                if (Buffer.byteLength(body) > 16 * 1024) {
                    json(response, 413, { message: 'Request body is too large.' });
                    request.destroy();
                    return;
                }
            }
            let method, phoneNumber;
            try {
                const payload = JSON.parse(body);
                method = payload.method;
                phoneNumber = String(payload.phone || '').replace(/\D/g, '');
            } catch {
                json(response, 400, { message: 'Invalid request body.' });
                return;
            }
            if (method !== 'qr' && method !== 'pairing') {
                json(response, 400, { message: 'Choose QR code or phone-number pairing.' });
                return;
            }
            if (method === 'pairing' && (phoneNumber.length < 7 || phoneNumber.length > 15)) {
                json(response, 400, { message: 'Enter a valid international phone number (7–15 digits).' });
                return;
            }
            try {
                const result = await startSession(method, method === 'pairing' ? phoneNumber : null);
                json(response, 200, {
                    method,
                    pairingCode: result.pairingCode,
                    message: method === 'qr'
                        ? 'QR connection started. Scan the code when it appears.'
                        : 'Enter the pairing code in WhatsApp → Linked devices → Link with phone number.'
                });
            } catch (error) {
                console.error('Could not start WhatsApp connection:', error);
                json(response, error.code === 'ALREADY_CONNECTED' ? 409 : 500, {
                    message: error.message || 'Could not start WhatsApp connection.'
                });
            }
            return;
        }
        if (request.method === 'POST' && requestUrl.pathname === '/api/session-id') {
            let body = '';
            for await (const chunk of request) {
                body += chunk;
                if (Buffer.byteLength(body) > 16 * 1024) {
                    json(response, 413, { message: 'Request body is too large.' });
                    request.destroy();
                    return;
                }
            }
            let providedToken = '';
            try { providedToken = String(JSON.parse(body).token || ''); } catch {
                json(response, 400, { message: 'Invalid request body.' });
                return;
            }
            const configuredBuffer = Buffer.from(process.env.SESSION_ID_ACCESS_TOKEN || '');
            const providedBuffer = Buffer.from(providedToken);
            if (configuredBuffer.length < 16) {
                json(response, 503, { message: 'SESSION_ID_ACCESS_TOKEN must be configured with at least 16 characters.' });
                return;
            }
            if (providedBuffer.length !== configuredBuffer.length || !timingSafeEqual(providedBuffer, configuredBuffer)) {
                json(response, 403, { message: 'Invalid session reveal token.' });
                return;
            }
            if (!state.sessionId) {
                json(response, 404, { message: 'No linked WhatsApp session is available yet.' });
                return;
            }
            json(response, 200, { sessionId: state.sessionId });
            return;
        }
        if (request.method === 'GET' && requestUrl.pathname === '/api/qr.png') { if (!qrImageBuffer) { response.writeHead(404); response.end('QR code is not available'); return; } response.writeHead(200, { 'content-type': 'image/png', 'content-length': qrImageBuffer.length, 'cache-control': 'no-store' }); response.end(qrImageBuffer); return; }
        if (request.method === 'POST' && requestUrl.pathname === '/api/pairing') {
            let body = '';
            for await (const chunk of request) {
                body += chunk;
                if (Buffer.byteLength(body) > 16 * 1024) {
                    json(response, 413, { message: 'Request body is too large.' });
                    request.destroy();
                    return;
                }
            }
            try { const phoneNumber = String(JSON.parse(body).phone || '').replace(/\D/g, ''); if (phoneNumber.length < 7 || phoneNumber.length > 15) { json(response, 400, { message: 'Enter a valid international phone number (7–15 digits).' }); return; } const existing = [...sessions.values()].find(session => session.phoneNumber === phoneNumber || normalizePhone(session.sock?.user?.id) === phoneNumber); if (existing) { json(response, 409, { message: `+${phoneNumber} is already connected.` }); return; } const sessionKey = `account:${phoneNumber}`; const sessionDir = path.join(authDir, 'accounts', phoneNumber); state = { ...state, pairingCode: null, sessionId: null, message: 'Starting a new WhatsApp session…' }; await startBot(sessionDir, sessionKey, phoneNumber, false, 'pairing'); const code = await waitForPairingCode(sessionKey); state = { ...state, pairingCode: code, message: 'Enter this code in WhatsApp → Linked devices → Link with phone number.' }; json(response, 200, { code, message: state.message }); } catch (error) { console.error('Could not generate a web pairing code:', error); json(response, error.code === 'ALREADY_CONNECTED' ? 409 : 500, { message: error.message || 'Could not generate a pairing code.' }); }
            return;
        }
        response.writeHead(404); response.end('Not found');
    };
    // This server is deliberately HTTP-only. Put it behind a reverse proxy if
    // public HTTPS termination is required by the deployment platform.
    const server = createHttpServer(serverHandler);
    const protocol = 'http', host = process.env.WEB_HOST || process.env.HOST || '0.0.0.0', port = Number(process.env.WEB_PORT || process.env.PORT || 3000);
    server.listen(port, host, () => console.log(`Pairing web server: ${protocol}://localhost:${port}`));
    return { update(patch) { state = { ...state, ...patch }; }, setQrImage(buffer) { qrImageBuffer = buffer; }, secure: false, server };
}

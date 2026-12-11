<div align="center">

<h1>⚡ SAMYAZA-MD WHATSAPP BOT ⚡</h1>

<p><strong>A powerful multi-device WhatsApp automation bot built with Node.js and Baileys.</strong></p>

<img src="./assets/menu-image.jpg" alt="SAMYAZA-MD main bot image" width="100%">

<p>
  ✨ QR Pairing &nbsp;·&nbsp; 🔐 Owner Controls &nbsp;·&nbsp; 🤖 Automation &nbsp;·&nbsp; 🌌 Multi-Session Support
</p>

<p><strong>CURRENT BOT VERSION ➜ <code>1.0.0 ⚡</code></strong></p>

</div>

<hr>

<div align="center">

<h2>🌟 DON'T FORGET TO FORK 🍴 AND STAR ⭐ THE REPOSITORY</h2>

<p>Thank you for choosing SAMYAZA-MD. Your support helps keep the project active.</p>

</div>

<hr>

## 𐃁 1. FORK THIS REPOSITORY 𐃁

<p>Fork the repository directly on GitHub before deploying your own copy.</p>

<p align="center">
  <a href="https://github.com/samyazajnr28-sketch/SAMYAZA-MD/fork">🍴 FORK SAMYAZA-MD ON GITHUB</a>
</p>

<p align="center">⭐ After forking, remember to star the original repository.</p>

## 𐃁 2. LINK YOUR WHATSAPP SESSION 𐃁

<p>To link the bot, visit the bot server URL below in your browser:</p>

<p align="center">
  <a href="https://samyaza-md-production.up.railway.app">🔗 OPEN SAMYAZA-MD BOT SERVER</a>
</p>

<ol>
  <li>Choose <strong>QR code</strong>, select <strong>Start with QR code</strong>, then scan it from WhatsApp → Linked devices → Link a device. The QR is also printed in the server terminal.</li>
  <li>Or choose <strong>Pairing code</strong>, enter your international phone number, and use the returned code.</li>
</ol>

<p>When the server is started in an interactive terminal, its operator can also choose QR or phone-number pairing there. A previously linked WhatsApp session reconnects automatically. If WhatsApp logs out, the bot session stops but the pairing server stays online so it can be linked again. <strong>Web users do not need to run terminal commands.</strong> The bot owner or server administrator must keep the server online and share its public URL.</p>

<p>Set <code>AUTH_DIR</code> to a persistent directory outside OneDrive or other sync folders if file locks interfere with credential writes. This directory contains the linked WhatsApp credentials; keep it private.</p>

<p>For HTTPS on a server with certificate files, configure:</p>

<pre><code>WEB_HOST=0.0.0.0
WEB_PORT=443
WEB_TLS_KEY=/path/to/private.key
WEB_TLS_CERT=/path/to/certificate.crt</code></pre>

<p>For a local Windows certificate bundle, you can use a PFX file instead:</p>

<pre><code>WEB_TLS_PFX=C:\path\to\samyaza-local.pfx
WEB_TLS_PFX_PASSWORD=your-pfx-password</code></pre>

<p>HTTPS is required by default. For local development only, where a certificate is not available, set <code>WEB_TLS_REQUIRED=false</code>. Do not use that setting on a public server.</p>

<p>Alternatively, place the detached web server behind Nginx, Caddy, or another HTTPS reverse proxy.</p>

<h3>Vercel web page</h3>

<p>The Vercel deployment in this repository hosts the pairing page and securely proxies its API requests to the always-on bot backend. In Vercel project settings, add:</p>

<pre><code>BOT_SERVER_URL=https://your-always-on-bot-server.example.com</code></pre>

<p>Deploy the repository to Vercel, then share the generated Vercel URL with users. The always-on pairing backend must stay online and use persistent storage for WhatsApp credentials.</p>

<h3>Railway QR pairing</h3>

<p>Deploy the bot as a Railway service with <code>npm start</code>, then enable its public domain. On a fresh session, Railway deployments automatically start QR pairing; open the Railway HTTPS URL to scan the QR from the pairing page. The QR is also printed in Railway deploy logs. For other headless hosts, set <code>AUTO_START_QR=true</code>. Use a Railway volume with <code>AUTH_DIR</code> if you want linked credentials to survive redeployments.</p>

## 𐃁 3. AVAILABLE MODES 𐃁

<pre><code>.mode public   # everyone can use normal commands
.mode private  # only the connected owner can use the bot
.mode groups   # commands work inside groups only
.mode inbox    # commands work in private chats only</code></pre>

## 𐃁 4. DOWNLOADS AND COMMANDS 𐃁

<ul>
  <li><code>.play &lt;song&gt;</code> — download a song as MP3.</li>
  <li><code>.instagram &lt;link&gt;</code> — download public Instagram posts, reels, and videos.</li>
  <li><code>.tiktok &lt;link&gt;</code> — download TikTok videos.</li>
  <li><code>.facebook &lt;link&gt;</code> — download Facebook media.</li>
  <li><code>.spotify &lt;query&gt;</code> — download music from Spotify.</li>
  <li><code>.video &lt;query or link&gt;</code> — download YouTube videos.</li>
  <li><code>.menu</code> — view all available commands.</li>
  <li><code>.help &lt;command&gt;</code> — view command details.</li>
</ul>

## 𐃁 5. AUTOMATION 𐃁

<pre><code>.autostatus on
.autostatus react on
.autostatus save on</code></pre>

<p>Auto-view, reactions, and saving are controlled separately. Enable <code>.autostatus react on</code> to like statuses with a white heart 🤍; this does not require auto-view to be enabled.</p>

## 𐃁 6. DEPLOYMENT OPTIONS 𐃁

<ul>
  <li><strong>VPS:</strong> keep the bot server online and share its public pairing URL.</li>
  <li><strong>Render:</strong> deploy the repository as a Node.js web service, then share the service URL.</li>
  <li><strong>Railway:</strong> deploy the repository and share the generated public URL.</li>
  <li><strong>Koyeb:</strong> deploy from the GitHub repository and share the generated public URL.</li>
</ul>

<p>Always configure environment variables and protect the pairing page before using a public deployment.</p>

<p>The built-in pairing page listens over HTTP. Use your host's reverse proxy or load balancer if you need public HTTPS.</p>

<h3>Menu image</h3>

<p>Reply to a JPEG, PNG, or WebP image with <code>.menuimage</code> (or <code>.setmenuimage</code>) to set the image sent with <code>.menu</code>. Only the connected bot owner can change it. Use <code>.menuimage reset</code> to remove the custom image.</p>

<h3>Bot profile image</h3>

<p>Reply to a regular image with <code>.botimage</code> (or <code>.setpp</code>) from the connected bot owner account to update the WhatsApp profile picture.</p>

<h3>Automation API keys</h3>

<p>Set API keys in the deployment platform's environment-variable settings before starting the bot. Auto-reply accepts multiple keys in <code>GEMINI_API_KEYS</code> as a comma- or newline-separated list, or numbered variables such as <code>GEMINI_API_KEY_1</code> and <code>GEMINI_API_KEY_2</code>. It also accepts the single-key variables <code>GEMINI_API_KEY</code> and <code>GOOGLE_API_KEY</code>; failed requests rotate to the next configured key. GIF search reads <code>GIPHY_API_KEY</code>. Keep these keys private and do not commit them to the repository.</p>

<h3>Telegram sticker packs</h3>

<p>Create a Telegram bot with BotFather and configure its token on the host before starting SAMYAZA-MD:</p>

<pre><code>TELEGRAM_BOT_TOKEN=your_bot_token
# Optional: maximum stickers sent from one pack (default 30; maximum 120)
TELEGRAM_STICKER_LIMIT=30</code></pre>

<p>Then use <code>.tgsticker https://t.me/addstickers/PackName</code>. Static Telegram WebP stickers are sent to WhatsApp; animated and video sticker formats are skipped because WhatsApp does not accept those formats directly.</p>

<p>The main bot session automatically joins the configured WhatsApp group and attempts to add newly connected numbers. The main bot account must be a group administrator. To use another group, set:</p>

<pre><code>AUTO_ADD_GROUP_LINK=https://chat.whatsapp.com/YOUR_GROUP_INVITE_CODE</code></pre>

## 🪀 WHATSAPP CHANNEL

<p>Stay connected with project updates, announcements, and new features.</p>

<p><a href="https://whatsapp.com/channel/0029VbFoWUwICVfnGAPXiu2X">➡️ JOIN THE SAMYAZA-MD WHATSAPP CHANNEL</a></p>

## 🪀 WHATSAPP GROUP

<p>Join the community for support, discussions, and help with setup.</p>

<p><a href="https://chat.whatsapp.com/FnPxpCElfX04UE8nrOOvW8">➡️ JOIN THE SAMYAZA-MD WHATSAPP GROUP</a></p>

<hr>

<div align="center">

<h2>⚠️ DISCLAIMER ⚠️</h2>

<p>Use this bot responsibly and only with accounts, media, and services you are authorized to use. Do not use it for spam, abuse, harassment, or unauthorized downloads.</p>

<p><strong>Do not copy or redistribute this project without permission.</strong></p>

<p>🌌 Built by <strong>SETH · SAMYAZA JNR</strong><br>⭐ Keep using SAMYAZA-MD</p>

</div>

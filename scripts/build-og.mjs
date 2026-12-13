// Builds the social preview image (WhatsApp, LinkedIn, Instagram, X): site/og.jpg, 1200×630.
// The card is HTML in the site's own fonts with the real Gogo; headless Chrome takes the picture.
// Run: node scripts/build-og.mjs   (set CHROME to your Chrome / chrome-headless-shell if not found)
import { writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homedir } from 'node:os';

const site = fileURLToPath(new URL('../site/', import.meta.url));
const gogo = readFileSync(site + 'gogo.js', 'utf8');

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;background:#0b0a08;color:#f6f1e9;font-family:Manrope,sans-serif}
/* a faint grid, like squared paper in a notebook */
body::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgb(255 255 255/.035) 1px,transparent 1px),linear-gradient(90deg,rgb(255 255 255/.035) 1px,transparent 1px);background-size:42px 42px}
.l{position:absolute;left:72px;top:64px;width:600px}
.logo{display:flex;align-items:center;gap:10px;font:800 34px/1 "Baloo 2";color:#ffb21e;letter-spacing:-.5px}
.logo .gogo{width:40px;height:41px}
h1{margin-top:58px;font:800 92px/.94 "Baloo 2";letter-spacing:-2.5px}
h1 .hl{position:relative;display:inline-block;color:#0b0a08;padding:0 16px 0 14px;margin-left:-4px}
h1 .hl::before{content:"";position:absolute;inset:10px 0 2px;background:#ffb21e;border-radius:14px;transform:rotate(-2.5deg);z-index:-1}
h1 .hl span{position:relative}
p.sub{margin-top:26px;font:600 27px/1.35 Manrope;color:#c9c0b3;max-width:540px}
p.sub b{color:#f6f1e9}
.free{position:absolute;left:72px;bottom:58px;display:flex;align-items:center;gap:12px;font:700 22px/1 Manrope;color:#f6f1e9}
.free i{display:inline-block;width:12px;height:12px;border-radius:50%;background:#7ee0b5;box-shadow:0 0 0 6px rgb(126 224 181/.18)}
/* the decision card */
.card{position:absolute;right:66px;top:104px;width:420px;padding:26px 24px 24px;border-radius:30px;background:#1a1713;box-shadow:inset 0 0 0 2px #3a332b,0 40px 60px -30px #000;transform:rotate(3deg)}
.k{font:800 15px/1 Manrope;letter-spacing:1.4px;text-transform:uppercase;color:#ffb21e}
.q{margin:12px 0 18px;font:800 29px/1.12 "Baloo 2";letter-spacing:-.4px}
.o{display:flex;align-items:center;gap:12px;padding:13px 14px;border-radius:16px;box-shadow:inset 0 0 0 2px #3a332b;font:700 18px/1.25 Manrope;color:#d9d1c4}
.o+.o{margin-top:10px}
.o b{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:#2a251f;font:800 15px/1 Manrope;color:#b0a79a}
.o.on{background:#2b220f;box-shadow:inset 0 0 0 2.5px #ffb21e;color:#fff}
.o.on b{background:#ffb21e;color:#241300}
/* stickers */
.st{position:absolute;padding:12px 18px;border-radius:14px;font:800 20px/1 Manrope;white-space:nowrap;box-shadow:0 14px 24px -12px #000}
.pov{right:300px;top:62px;background:#f6f1e9;color:#0b0a08;transform:rotate(-5deg)}
.pov em{font-style:normal;color:#c26a00}
.hit{right:86px;top:440px;background:#7ee0b5;color:#06261a;transform:rotate(-4deg);font-size:21px}
.hit small{font:800 16px Manrope;opacity:.75;margin-left:6px}
.g{position:absolute;right:16px;top:14px;width:150px;height:154px;transform:rotate(8deg)}
.g .gogo{width:100%;height:100%}
</style></head><body>
<div class="l">
  <div class="logo"><span class="gogo" data-gogo="happy"></span>planigo</div>
  <h1>Business cases<br>you <span class="hl"><span>play.</span></span></h1>
  <p class="sub">Sit in the chair at <b>real Indian companies</b>, make the call, then see what they actually did. Ten minutes a case.</p>
</div>
<div class="free"><i></i>One free case every day · in your browser</div>

<div class="card">
  <div class="k">Reliance Jio · Sep 2016</div>
  <div class="q">How should Jio price its launch?</div>
  <div class="o"><b>A</b>Match Airtel's prices</div>
  <div class="o on"><b>B</b>Give data and calls free</div>
  <div class="o"><b>C</b>Price 20% under rivals</div>
</div>
<div class="st pov">POV: you're <em>Head of Strategy</em></div>
<div class="g"><span class="gogo" data-gogo="cool"></span></div>
<div class="st hit">Same call as Jio!<small>+15 XP</small></div>
<script>${gogo}</script>
<script>document.querySelectorAll('[data-gogo]').forEach(function(el){el.innerHTML=Gogo.svg(el.dataset.gogo)})</script>
</body></html>`;

const tmp = site + '_og.html', png = site + '_og.png';
writeFileSync(tmp, html);
const guesses = [
  process.env.CHROME,
  homedir() + '/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const chrome = guesses.find((p) => existsSync(p));
if (!chrome) { rmSync(tmp); console.error('build-og: Chrome not found, set CHROME=/path/to/chrome'); process.exit(1); }
try {
  execFileSync(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--window-size=1200,630', '--virtual-time-budget=6000', '--screenshot=' + png, pathToFileURL(tmp).href], { stdio: 'ignore' });
} finally { rmSync(tmp, { force: true }); }
const ff = process.env.FFMPEG || 'ffmpeg';
try {
  execFileSync(ff, ['-y', '-loglevel', 'error', '-i', png, '-q:v', '3', site + 'og.jpg']);
} finally { rmSync(png, { force: true }); }
console.log('build-og: wrote site/og.jpg');

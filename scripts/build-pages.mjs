// Builds Planigo's text pages (Q&A, terms, privacy, refunds, contact) into site/.
// Edit the text below, then run: node scripts/build-pages.mjs
// Highlighted [placeholders] (class "todo") are business details to fill in before launch.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../site/', import.meta.url));
const UPDATED = '13 December 2026';
const todo = (t) => `<mark class="todo">[${t}]</mark>`;
const LEGAL_NAME = todo('Your legal business name');
const ADDRESS = todo('Registered address');
const EMAIL = todo('support email');
const CITY = todo('City');
const GRIEVANCE = todo('Name of the grievance officer');

const plus = '<svg class="i"><use href="#i-plus"/></svg>';
const qa = (q, a) => `<details><summary>${q}${plus}</summary><p>${a}</p></details>`;

function page({ file, title, description, h1, body }) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>${title} · Planigo</title>
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title} · Planigo">
<meta property="og:description" content="${description}">
<meta property="og:site_name" content="Planigo">
<meta property="og:url" content="/${file}">
<meta property="og:image" content="/og.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Planigo: business cases you play. A Reliance Jio decision card with Gogo the mascot in sunglasses.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title} · Planigo">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="/og.jpg">
<meta name="theme-color" content="#0b0a08">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css">
<script src="theme.js"></script>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></symbol>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></symbol>
  <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></symbol>
  <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></symbol>
</svg>
<header class="pagebar">
  <div class="wrap pagebar__in">
    <a class="logo" href="./" aria-label="Planigo home"><span class="logo__mark gogo" data-gogo="happy"></span><span class="logo__word">planigo</span></a>
    <button class="theme-btn" type="button" data-theme-toggle aria-pressed="false" aria-label="Switch to light theme"><svg class="i i-moon"><use href="#i-moon"/></svg><svg class="i i-sun"><use href="#i-sun"/></svg></button>
    <a class="btn btn--primary btn--sm" href="./#case">Play today's case</a>
  </div>
</header>
<main class="doc">
  <div class="wrap doc__in">
    <h1>${h1}</h1>
    <p class="doc__meta">Last updated ${UPDATED}</p>
${body.trim().split('\n').map((l) => '    ' + l).join('\n')}
  </div>
</main>
<footer class="footer">
  <div class="wrap footer__top">
    <a class="logo" href="./"><span class="logo__mark gogo" data-gogo="happy"></span><span class="logo__word">planigo</span></a>
    <nav class="footer__links" aria-label="Footer"><a href="./#how">How a case works</a><a href="./#pricing">Pricing</a><a href="faq.html">Q&amp;A</a><a href="contact.html">Contact</a></nav>
  </div>
  <div class="wrap footer__legal"><span>© 2026 Planigo</span><nav class="legal-links" aria-label="Legal"><a href="terms.html">Terms</a><a href="privacy.html">Privacy</a><a href="refund.html">Refunds</a></nav></div>
</footer>
<script src="gogo.js"></script>
</body>
</html>
`;
  writeFileSync(site + file, html);
  console.log('wrote site/' + file);
}

page({
  file: 'faq.html',
  title: 'Questions and answers',
  description: 'How Planigo cases work, accounts and guest play, streaks and leagues, plans, payments and privacy.',
  h1: 'Questions and answers',
  body: `
<nav class="doc__toc" aria-label="Topics"><a href="#playing">Playing</a><a href="#accounts">Accounts</a><a href="#streaks">Streaks and leagues</a><a href="#plans">Plans and payments</a><a href="#data">Your data</a></nav>

<h2 id="playing">Playing a case</h2>
<div class="faq">
${qa('What is a Planigo case?', 'A real decision from an Indian company, told in about ten minutes. You get the context, a one-minute lesson, the numbers, then four decisions. After each one you see what the company actually did and why. You finish with a GD card: points for, points against, and the question a panel is likely to ask.')}
${qa('Are these Harvard cases?', 'No. We write every case from public records: annual reports, SEBI and RBI orders, earnings calls and news. Each case lists its sources. Planigo is not linked to, or endorsed by, the companies in the cases.')}
${qa('Is there a right answer?', 'Nothing is marked wrong. You see whether you made the same call as the company, and what they weighed. A different call can still be a good one if you can defend it.')}
${qa('Do I need a business degree?', 'No. Each case opens with the context and a one-minute lesson before the first decision.')}
${qa('Do I need to install anything?', 'No. Planigo runs in your browser on a phone or a laptop.')}
${qa('Can I play without signing up?', 'Yes. Today\'s free case plays without an account. When you finish, your result is saved to a guest account on this browser. Create a free account any time to keep it on every device.')}
</div>

<h2 id="accounts">Accounts and guests</h2>
<div class="faq">
${qa('What is a guest account?', 'When you finish a case without logging in, Planigo makes a guest account for this browser so your XP, streak and GD card are saved. It has no name or email. If you clear your browser data, the guest account is lost.')}
${qa('How do I keep my guest progress?', 'Tap Guest, then Create a free account. Add your name and email, open the link we send, and choose a password. Everything you did as a guest stays with you.')}
${qa('I forgot my password.', 'On the log-in screen, tap Forgot password? and we will email you a link to set a new one.')}
${qa('How do I delete my account?', 'Write to us at ' + EMAIL + ' from the email on your account. We delete your account and your saved cases within 30 days.')}
</div>

<h2 id="streaks">Streaks and leagues</h2>
<div class="faq">
${qa('How does the streak work?', 'Finish one case a day to keep your streak going. Days end at midnight India time.')}
${qa('What is a streak freeze?', 'If you miss one day, a freeze covers it and your streak carries on. You start with one, earn one for every 7 days in a row, and can hold two.')}
${qa('How does the batch league work?', 'Share your friend code with your coaching batch or friends. Everyone you add sees a table of XP earned this week. It resets every Monday. Leagues need a free account.')}
${qa('Does replaying a case earn XP?', 'No. XP counts the first time you finish each case. Replays still count for your streak.')}
</div>

<h2 id="plans">Plans and payments</h2>
<div class="faq">
${qa('What is free?', 'Today\'s case, its GD card, streaks, leagues and share cards.')}
${qa('What do Season pass and Pro add?', 'Season pass (₹399, January to April) opens every case for one GD-PI season. Pro (₹999 a year) opens all 30 cases, new ones each week, and your full decision profile. Paid plans are opening soon.')}
${qa('How do I pay?', 'With UPI or a card, through our payment provider. Planigo never sees or stores your card or UPI details.')}
${qa('How do I cancel?', 'Turn off renewal from your account and you are not charged again. Your plan stays active until the end of the period you paid for. See the <a href="refund.html">refund policy</a>.')}
${qa('Do you have team plans?', 'Yes, for companies and coaching institutes. Write to ' + EMAIL + '.')}
</div>

<h2 id="data">Your data</h2>
<div class="faq">
${qa('What do you store about me?', 'Your name and email (if you sign up), your answers and reasons in each case, your XP, streak and league. The full list is in the <a href="privacy.html">privacy policy</a>.')}
${qa('Do you sell my data or show ads?', 'No. Planigo has no ads and does not sell or share your data for advertising.')}
${qa('Who can see my answers?', 'Only you. Friends in your league see your display name and your weekly XP, nothing else.')}
</div>

<h2>Still stuck?</h2>
<p>Write to us at ${EMAIL}. We reply within two working days. <a href="contact.html">All the ways to reach us</a>.</p>`,
});

page({
  file: 'terms.html',
  title: 'Terms and conditions',
  description: 'The terms for using Planigo.',
  h1: 'Terms and conditions',
  body: `
<p>These terms are an agreement between you and ${LEGAL_NAME} ("Planigo", "we", "us"), ${ADDRESS}. By using Planigo or creating an account, you agree to them. If you do not agree, please do not use Planigo.</p>

<h2>1. Who can use Planigo</h2>
<p>You can use Planigo if you can form a binding contract under Indian law. If you are under 18, use Planigo only with the consent of a parent or guardian, who agrees to these terms for you.</p>

<h2>2. Accounts and guest play</h2>
<ul>
<li>You can play the free case without an account. To save your result, Planigo creates a guest account on your browser. Clearing your browser data removes access to it.</li>
<li>If you create an account, give a real email address and keep your password private. You are responsible for what happens under your account.</li>
<li>Tell us at ${EMAIL} if you think someone else is using your account.</li>
</ul>

<h2>3. Plans, payment and renewal</h2>
<ul>
<li>The free plan includes today's case, its GD card, streaks and leagues. Paid plans (Season pass and Pro) are described on the pricing section of our site, with their prices in Indian rupees including taxes, unless stated otherwise.</li>
<li>Payments are processed by our payment provider. We do not receive or store your full card or UPI details.</li>
<li>Pro renews automatically at the end of each period until you turn off renewal from your account. A Season pass does not renew.</li>
<li>We may change prices for future periods. We will tell you before a change applies to a renewal, and you can cancel before it does.</li>
<li>Refunds follow our <a href="refund.html">refund policy</a>.</li>
</ul>

<h2>4. The cases are for learning</h2>
<p>Cases are written from public sources such as annual reports, regulatory orders and news, for education and practice. They simplify real events and may contain errors. They are not investment, legal, financial or business advice. Company names and trademarks belong to their owners, and Planigo is not affiliated with or endorsed by them.</p>

<h2>5. What you may not do</h2>
<ul>
<li>Copy, resell or publish our cases, videos or GD cards, other than sharing your own result card.</li>
<li>Scrape the site, use bots, or try to get around plan limits, streak rules or security.</li>
<li>Share a paid account with others, or create accounts to farm XP or league places.</li>
<li>Post anything unlawful, abusive or that infringes someone else's rights in your name or reasons.</li>
</ul>

<h2>6. Your content</h2>
<p>The reasons and reflections you write stay yours. You allow us to store and process them to run Planigo for you, for example to show them back to you on your GD cards. In a league, friends see your display name and weekly XP.</p>

<h2>7. Our content</h2>
<p>Planigo's cases, lessons, videos, the mascot Gogo, the design and the software belong to us or our licensors. We give you a personal, non-transferable right to use them on Planigo while your account is in good standing.</p>

<h2>8. Suspending or closing accounts</h2>
<p>You can stop using Planigo and ask us to delete your account at any time. We may suspend or close an account that breaks these terms. If we close a paid account without a breach on your part, we refund the unused part of your plan.</p>

<h2>9. Disclaimers and liability</h2>
<p>We work to keep Planigo available and accurate, but we provide it "as is" and cannot promise it will always be uninterrupted or error-free. To the extent the law allows, our total liability to you for any claim is limited to the amount you paid us in the 12 months before the claim. Nothing in these terms limits rights you have under the Consumer Protection Act, 2019 or other laws that cannot be excluded.</p>

<h2>10. Changes to these terms</h2>
<p>We may update these terms. If a change is significant, we will tell you on the site or by email before it takes effect. Continuing to use Planigo after that means you accept the new terms.</p>

<h2>11. Law and disputes</h2>
<p>These terms are governed by the laws of India. Courts at ${CITY} have jurisdiction, subject to any rights you have as a consumer to bring a claim where you live.</p>

<h2>12. Contact and grievances</h2>
<p>Questions or complaints: ${EMAIL}. Grievance officer: ${GRIEVANCE}, ${EMAIL}. We acknowledge complaints within 48 hours and aim to resolve them within 15 days.</p>`,
});

page({
  file: 'privacy.html',
  title: 'Privacy policy',
  description: 'What Planigo collects, why, who processes it, and your rights.',
  h1: 'Privacy policy',
  body: `
<p>This policy explains what ${LEGAL_NAME} ("Planigo", "we") collects when you use Planigo, why, and the choices you have. We follow the Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000.</p>

<h2>What we collect</h2>
<h3>If you play as a guest</h3>
<ul>
<li>A random guest ID, created when you finish a case, so your result can be saved.</li>
<li>Your picks, the reasons and reflection you choose to write, your XP and your streak.</li>
</ul>
<h3>If you create an account</h3>
<ul>
<li>Your name (shown in leagues) and email address.</li>
<li>Your password, which our authentication provider stores only in a hashed form. We never see it.</li>
<li>Your friend code and the friends you add.</li>
<li>Your plan, and when it started and ends.</li>
</ul>
<h3>When you pay (once paid plans open)</h3>
<p>Our payment provider collects your payment details. We receive only what we need to confirm the payment, such as the amount, date and a reference ID, never your full card or UPI details.</p>
<h3>Automatically</h3>
<p>Like any website, our hosting and database providers log technical data such as your IP address, browser type and the time of each request, to run the service and keep it secure. We do not use advertising or tracking cookies, and we have no analytics that follow you across sites. Your browser stores your login session and a short-lived copy of an unsaved result in its local storage.</p>

<h2>Why we use it</h2>
<ul>
<li>To run Planigo: save your progress, streak and GD cards, and show your league.</li>
<li>To manage your account and plan, including emails to confirm your address or reset your password.</li>
<li>To keep Planigo secure and stop abuse.</li>
<li>To answer you when you write to us.</li>
</ul>
<p>We do not sell your personal data or share it for advertising. We do not send marketing emails unless you ask for them.</p>

<h2>Who processes it for us</h2>
<ul>
<li><b>Supabase</b>: our database, login and file storage.</li>
<li><b>Vercel</b>: hosts the website.</li>
<li><b>Google Fonts</b> and <b>jsDelivr</b>: deliver fonts and code to your browser, so they receive your IP address.</li>
<li><b>Our payment provider</b>, once paid plans open.</li>
</ul>
<p>Some of these providers may store data outside India. We use them under agreements that require them to protect it.</p>

<h2>How long we keep it</h2>
<p>We keep your account data while your account is open. When you ask us to delete your account, we delete your data within 30 days, except what the law requires us to keep, such as payment records for tax purposes. Guest accounts that are never turned into a full account may be deleted after 12 months without activity.</p>

<h2>Your rights</h2>
<p>You can ask us to show you the personal data we hold about you, correct it, or delete it. You can withdraw your consent at any time by deleting your account. You can also nominate someone to exercise these rights for you. Write to ${EMAIL}. If you are unhappy with our answer, you can complain to the Data Protection Board of India.</p>

<h2>Children</h2>
<p>Planigo is meant for students and working people. If you are under 18, use it only with your parent or guardian's consent. We do not knowingly track children or show them targeted advertising.</p>

<h2>Security</h2>
<p>Data travels over encrypted connections. Each person's data in our database is locked to their own account, and XP, streaks and plans can only change through checked server functions. No system is perfectly secure; if a breach affects you, we will tell you and the authorities as the law requires.</p>

<h2>Changes</h2>
<p>If we change this policy in a significant way, we will tell you on the site or by email before it takes effect.</p>

<h2>Contact</h2>
<p>${LEGAL_NAME}, ${ADDRESS}. Email ${EMAIL}. Grievance officer: ${GRIEVANCE}, ${EMAIL}.</p>`,
});

page({
  file: 'refund.html',
  title: 'Refunds and cancellation',
  description: 'How to cancel a Planigo plan and when you get a refund.',
  h1: 'Refunds and cancellation',
  body: `
<p>Planigo's free plan costs nothing. This page covers the paid Season pass and Pro plans.</p>

<h2>Cancelling</h2>
<ul>
<li><b>Pro</b> renews every year. Turn off renewal from your account at any time and you are not charged again. Pro stays active until the end of the year you paid for.</li>
<li><b>Season pass</b> is a one-time payment for January to April and does not renew.</li>
</ul>

<h2>Refunds</h2>
<ul>
<li><b>Within 7 days of your first purchase</b> of a plan, you can ask for a full refund, for any reason.</li>
<li><b>Renewals</b>: if Pro renewed and you meant to cancel, ask within 7 days of the renewal and we refund it in full.</li>
<li>After 7 days, payments are not refunded, except where the law requires it or Planigo did not work as described and we could not fix it.</li>
<li>If you were charged twice or charged by mistake, we refund the extra payment in full.</li>
</ul>

<h2>How to ask</h2>
<p>Write to ${EMAIL} from the email on your account, with the date and amount of the payment. We reply within two working days. Approved refunds go back to the original payment method within 5 to 7 working days, depending on your bank.</p>

<p><a href="terms.html">Terms and conditions</a> · <a href="faq.html#plans">Questions about plans</a></p>`,
});

page({
  file: 'contact.html',
  title: 'Contact',
  description: 'How to reach Planigo.',
  h1: 'Contact us',
  body: `
<p>We are a small team and we read everything.</p>
<h2>Help with your account or a case</h2>
<p>Email ${EMAIL}. We reply within two working days.</p>
<h2>Team plans for companies and coaching institutes</h2>
<p>Email ${EMAIL} with your organisation's name and how many people will play.</p>
<h2>Complaints and grievances</h2>
<p>Grievance officer: ${GRIEVANCE}, ${EMAIL}. We acknowledge complaints within 48 hours and aim to resolve them within 15 days.</p>
<h2>Address</h2>
<p>${LEGAL_NAME}<br>${ADDRESS}</p>
<p>Many answers are already on the <a href="faq.html">questions and answers</a> page.</p>`,
});

import type { Metadata } from "next";
import { site } from "@/components/sites/portfolio/content";
import { MailLink } from "./MailLink";
import "./legal.css";

export const metadata: Metadata = {
  title: `Privacy & credits — ${site.name}`,
  description: "How this portfolio handles your data, and the credits and licences for what it is built with.",
};

const [mailUser, mailDomain] = site.email.split("@");

const CREDITS: [string, string, string][] = [
  ["Next.js 16 — © 2025 Vercel, Inc.", "The framework the site is built with", "MIT"],
  ["React 19 — © Meta Platforms, Inc. and affiliates", "Rendering the pages", "MIT"],
  ["three.js r180 — © 2010–2025 three.js authors", "The 3D ability card", "MIT"],
  ["ThreeUI holo card component — © 2026 Meng To", "The ability card's renderer and frame art", "MIT (ThreeUI Community)"],
  ["Lenis 1.3.23 — © 2024 darkroom.engineering", "Smooth scrolling on desktop", "MIT"],
  ["Onest — © 2021 The Onest Project Authors", "The site's typeface", "SIL Open Font License 1.1"],
  ["EB Garamond — © 2017 The EB Garamond Project Authors", "Small captions on the ability card", "SIL Open Font License 1.1"],
];

export default function LegalPage() {
  return (
    <main className="wrap">
      <div className="top">
        {/* a full page load, so the homepage starts fresh */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="chip" href="/">
          ← Back to the portfolio
        </a>
      </div>
      <p className="eye">Privacy &amp; credits</p>
      <h1>Your privacy, and who made what.</h1>
      <p className="lead">
        This site is a personal portfolio. It sets no cookies, shows no ads and doesn&apos;t follow you around the web. I only learn who you are if
        you choose to contact me.
      </p>

      <h2>Privacy notice</h2>
      <div className="box">
        <p>
          <b>In short:</b> no advertising, no tracking pixels and no cookies. Page visits are counted anonymously. What you send with the Hire me
          form or ask the chatbot is used only to answer you.
        </p>
      </div>

      <h3>Who is responsible</h3>
      <p>
        {site.name}, based in India. You can reach me at{" "}
        <MailLink user={mailUser} domain={mailDomain}>
          my email address
        </MailLink>{" "}
        ({mailUser} at {mailDomain.replace(".", " dot ")}).
      </p>

      <h3>What this site stores on your device</h3>
      <p>
        Your choices, in your browser&apos;s local storage: light or dark mode (key <code>site-mode</code>), whether sound effects are on (key{" "}
        <code>site-sound</code>) and your answer to the &ldquo;Install my portfolio&rdquo; card (keys <code>install-later</code> and{" "}
        <code>install-done</code>), so it doesn&apos;t keep asking. Your browser also keeps one small page from this site, to show when you&apos;re
        offline. While the tab is open it also keeps your chat with the chatbot (key <code>gc-chat</code>) and whether you have
        seen the intro (key <code>intro-seen</code>); both disappear when you close the tab. None of these are cookies.
        You can clear them any time from your browser settings.
      </p>

      <h3>Analytics</h3>
      <p>
        This site uses Vercel Web Analytics to count page visits. It sets no cookies and doesn&apos;t identify you: I see totals such as which pages
        were opened, which site linked to them, and the country, browser and type of device.
      </p>

      <h3>When you contact me</h3>
      <p>
        When you press send on the &ldquo;Hire me&rdquo; form, your answers (the kind of work, start date and who the project is for), your name,
        email address, phone number, company or website (if you give one) and your message are saved in my private database, run by Supabase.
        Resend then emails me a copy, which arrives in my Gmail inbox (run by Google). I&apos;m the only one with access to that database. If saving fails, the form opens your own
        email app instead, and nothing is sent until you press send there.
      </p>
      <p>
        I ask for your phone number so I can reach you quickly about your project. I will only call or message you about the enquiry you send,
        never for marketing. I use what you send only to reply to you and to discuss your project, keep it only as long as it is useful for our
        work together, and delete it if you ask.
      </p>

      <h3>When you ask the chatbot</h3>
      <p>
        Common questions are answered inside your browser and go nowhere else. Other questions are sent through this site&apos;s host to Qwen, an AI
        model that runs on my own computer, over an encrypted connection provided by Tailscale. Neither the question nor the answer is saved there.
        Please don&apos;t type personal details into the chat, and remember that an AI can make mistakes.
      </p>

      <h3>The hosting provider</h3>
      <p>
        This site is hosted by Vercel, Inc. (USA). Like every host, its servers briefly process technical details such as your IP address and
        browser type to deliver the pages and protect them from abuse. That is governed by Vercel&apos;s own privacy policy. I don&apos;t receive
        or use those logs to identify visitors.
      </p>

      <h3>Links to other websites</h3>
      <p>
        Each project links to its live website. Most are hosted on Vercel; one app runs on Streamlit Community Cloud. Once you follow a link you
        are on that site and under its host&apos;s privacy policy.
      </p>

      <h3>Your rights</h3>
      <p>
        You can ask me what personal data I hold about you, ask me to correct it, or ask me to delete it, by emailing me. I&apos;ll respond within
        30 days. This notice is written with India&apos;s Digital Personal Data Protection Act, 2023 and the EU and UK GDPR in mind.
      </p>

      <h2>Credits &amp; licences</h2>
      <p>
        This site is built with the open-source work below. Their full licence texts are in <a href="/legal/licenses.txt">licenses.txt</a>.
      </p>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Software or font</th>
              <th>Used for</th>
              <th>Licence</th>
            </tr>
          </thead>
          <tbody>
            {CREDITS.map(([what, use, licence]) => (
              <tr key={what}>
                <td>{what}</td>
                <td>{use}</td>
                <td>{licence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>No warranty</h2>
      <p>This site is provided for information about my work. I try to keep it accurate and up to date, but it is provided as is, without any guarantee.</p>
      <p className="small">
        Last updated 28 December 2026. © 2026 {site.name}.
      </p>
    </main>
  );
}

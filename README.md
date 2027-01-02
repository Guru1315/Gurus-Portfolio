<div align="center">

# Guru Charan · Portfolio

**An interactive portfolio where every skill has its own door.**<br/>
Web development, AI projects, machine learning, UI/UX and graphic design, each behind a door you can open.

<a href="https://www.gurucharan.me"><img src="https://img.shields.io/badge/Live_site-gurucharan.me-8C2A3C?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live site: gurucharan.me"/></a>
<a href="https://www.gurucharan.me/Guru-Charan-Resume.pdf"><img src="https://img.shields.io/badge/Résumé-Download-C9935E?style=for-the-badge&logo=readdotcv&logoColor=white" alt="Download résumé"/></a>

<img src="https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16"/>
<img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
<img src="https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js"/>
<img src="https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase"/>
<img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel"/>

<br/><br/>

<a href="https://www.gurucharan.me"><img src="docs/readme/home.jpg" width="100%" alt="The home page: 'Hi, I'm Guru. I do…' with a flip calendar of skills, Hire me, See my work and Download CV buttons, my photo beside them, and a small smiling robot in the corner labelled Ask about me"/></a>

</div>

## ✨ What's inside

### 🏠 Home
- **Me, front and centre.** My photo stands beside the greeting, cut out of its background, in light and dark mode. To change it, set `portrait` in `content.ts`; with `portrait` set to `null`, large GC initials (`monogram`) take its place and fill with colour under the cursor.
- **A flip calendar of skills.** "I do…" flips through Web Development, AI Development, ML Development, UI/UX Design and Graphic Design, like a desk calendar.
- **A lamp you can pull.** Tug the hanging cord to switch between light and dark mode.
- **A page loader made of doors.** The doors' colours stack up while the page loads, then slide apart to open it.

### 🚪 Magic happens behind the doors
Five doors, one per skill. Hover and a door cracks open; click and it swings open and carries you through into that skill's room.

| Door | What's in the room |
|:--|:--|
| **Web Development** | Immersive launch sites: Lay's Crunch Lab, Écorce Parfums, Movade and Matchday Arena |
| **AI Project Development** | RAG apps and AI agents: DocuMind AI, MindLab AI, Voice Support Agent, Develop Team, AI Fraud Investigation and Campus Foodie Bot |
| **ML Development** | 11 algorithms, each on a real dataset, with its headline score on the card (0.97 ROC-AUC, 97.8% accuracy, R² 0.87…) |
| **UI/UX Design** | Product pages, 3D showcases and visual stories |
| **Graphic Design** | Brand identities, social carousels you can flip through, posters and logos |

Each project sits on a device mock-up (laptop, phone or monitor) with a short write-up, tags and, where it's live, a link to visit it.

### 🕰️ My story
"Let's go back in time": a scrolling timeline, from today back to the start, covering Google Developers Group On Campus, my internships at Incode Vision (AI) and Rinex (web development), earlier roles, study and cricket.

### 🃏 3D ability card
A collectible-style card of my skills at [`/ability-card`](https://www.gurucharan.me/ability-card), rendered in WebGL with Three.js. Hover to tilt it, drag to rotate it, double-click to flip it. On devices that can't run it smoothly, a lighter CSS version of the card is shown instead.

### 💼 Hire me
A four-question flow (what you need, who you are, when, and how to reach you) that saves each enquiry to a Supabase database and emails me the moment it arrives.

### 💬 Ask about me
A small robot sits in the corner of the home page and every room. It blinks, watches your cursor and smiles when you point at it; click it to chat with an assistant that knows my projects, skills and experience.

- **Instant answers.** Common questions are answered in the browser from my site and résumé, with buttons that open the right door, the résumé or the Hire me form.
- **Qwen for the rest.** Anything else goes to Qwen, an AI model running on my own laptop, which may use only facts from this site. When the laptop is off, the chat still answers the common questions.

### 📜 Certificates on a line
Every certificate has a place at [`/certifications`](https://www.gurucharan.me/certifications), pegged to a rope, and the first eight also hang under "My story" on the home page. The ropes stretch and the sheets bend: pull one, fling it, or brush past with the mouse and the whole line moves.

<img src="docs/readme/certificates.jpg" width="100%" alt="The Achievements and Certifications page: ropes with brass rings, and certificates hanging from them on wooden pegs, each with its name, issuer and date"/>

- **Up close.** Tap one to open it large, then step through the rest with the arrow keys or a swipe.
- **Checkable.** Certificates with a public record have a Verify link to the issuer's own page.
- **Easy to add to.** Save two pictures and add one line in `certs/list.ts`. The ropes, the viewer and the chatbot follow by themselves.

### 📲 Install it as an app
The site installs on a phone or computer and opens in its own window, with its own icon.

<img src="docs/readme/install.jpg" width="100%" alt="The Install my portfolio card, with Not now and Install buttons, at the bottom of the home page on a laptop and on a phone, and the app's offline page: The doors are shut"/>

- **It asks by itself.** A small card slides in on the home page and in every room, and its Install button opens the browser's install box. After "Not now" it stays quiet for a week (`QUIET_DAYS` in `install/Install.tsx`), and it stops once the app is installed in that browser. It steps aside while the chat is open or one of the page's buttons is underneath it.
- **On iPhone and iPad**, where websites can't open an install box, the card shows where to find Add to Home Screen.
- **Offline**, the app shows a small "The doors are shut" page and reopens when the connection is back.

### 🔐 Admin page
A private dashboard at `/admin`, behind a sign-in, where I follow up on each enquiry.

- **Everything in one place.** Every enquiry with its contact details, plus totals for new, replied, won, this month and all time.
- **Track each one.** Mark it New, Replied, Won or Archived, and keep a private note on it.
- **Find it fast.** Filter by status, or search by name, email, project or note.
- **Private by design.** The database itself checks who is asking: only an approved admin can read enquiries, and nobody can delete one from the site. The page isn't linked from the site and asks search engines not to list it.

### 🔊 Sound effects
Off until you turn them on with the speaker button in the header, on the home page and in every room. The site remembers your choice. Every sound is made in the browser with the Web Audio API, so there are no audio files to download.

| When you… | You hear |
|:--|:--|
| Pull the lamp cord | The click of a pull switch, deeper when going dark |
| Hover over a door | A door handle's latch clicking |
| Go through a door | The latch, then a whoosh of air |
| Come back to the doors | A whoosh, then the door settling shut |
| Open the ability card | A little glitter of bells |
| Flip the card | A quick turn |
| Click any other button or link | A soft tap |

### 🔧 And the details
- Smooth scrolling with Lenis, and spring-based motion throughout.
- Clean addresses: the address bar reads `/home`, `/work` or `/my-story` as you move down the page, and every room has its own URL (`/web-developer`, `/ml-developer`…).
- A downloadable one-page résumé, with short links (`/go/…`) so a PDF reader asks permission only once.
- Share images for link previews, a sitemap, `robots.txt` and canonical links on every page.
- Respects "reduce motion" and works with a keyboard and screen readers.

## 📸 A look around

<table>
<tr>
<td width="50%"><img src="docs/readme/doors.jpg" alt="Five arched doors labelled Web Development, AI Development, ML Development, UI/UX Design and Graphic Design under the heading Magic happens behind the doors"/></td>
<td width="50%"><img src="docs/readme/web.jpg" alt="The Web Development room showing Lay's Crunch Lab on a monitor"/></td>
</tr>
<tr>
<td><img src="docs/readme/ai.jpg" alt="The AI Project Development room showing MindLab AI on a phone"/></td>
<td><img src="docs/readme/ml.jpg" alt="The ML Development room showing the Insurance Cost Predictor with an R² of 0.87"/></td>
</tr>
<tr>
<td><img src="docs/readme/story.jpg" alt="My story: a timeline starting at 2026 with Google Developers Group On Campus"/></td>
<td align="center"><img src="docs/readme/card.jpg" width="62%" alt="The 3D ability card: Guru Charan, with my photo in the window, with Web Development 90, UI/UX Design 85, ML Development 85 and AI Development 75"/></td>
</tr>
</table>

## 🧱 Built with

| Part | Tools |
|:--|:--|
| Site | Next.js 16 (App Router), React 19, TypeScript |
| Motion | Hand-written vanilla JavaScript, CSS animations, view transitions, Lenis smooth scroll |
| 3D | Three.js (WebGL) for the ability card |
| Sound | The Web Audio API: every sound is synthesised in the browser |
| Enquiries | Supabase (Postgres with row-level security), a Supabase Edge Function, Resend for email |
| Chatbot | Ready answers in TypeScript, plus Qwen on [Ollama](https://ollama.com), reached through Tailscale Funnel |
| Admin page | Supabase Auth for the sign-in, with row-level security deciding who can read enquiries |
| Hosting | Vercel, deployed from `main`, on the custom domain [gurucharan.me](https://www.gurucharan.me) |

## 📁 Project structure

```text
src/
  app/
    page.tsx                  home page
    [room]/page.tsx           one page per door (web-developer, ml-developer…)
    admin/                    the private enquiries dashboard
    api/ask/                  passes the chatbot's harder questions to Qwen
    legal/                    the privacy page
    layout.tsx                site-wide metadata and share images
    manifest.ts               the installed app's name, icons and screenshots
    robots.ts, sitemap.ts
  components/sites/portfolio/
    content.ts                my details, roles and timeline
    rooms.ts                  every room and its projects
    markup.ts                 the home page's HTML
    runtime.js                everything that moves: doors, calendar, the photo (or the GC initials without one), lamp, form, scroll
    sfx.ts                    the sound effects and the speaker button
    chat/                     the robot button, the chat, and what it knows about me (knowledge.ts)
    install/                  the card that offers the app
    certs/                    the certificates page: what hangs there (list.ts) and how
    Room.tsx, room.css        the room pages
    portfolio.css             the home page's styles
public/
  sites/portfolio/            project screenshots, design work, card images, fonts
  ability-card/               the 3D ability card
  app/                        the app's icons and screenshots
  sw.js, offline.html         what the app shows without a connection
  Guru-Charan-Resume.pdf
scripts/
  qwen-bridge.mjs             lets the live site use Qwen on my laptop
supabase/
  migrations/                 the enquiries table, the email trigger and admin access
  functions/notify-enquiry/   emails me each new enquiry
docs/
  resume/                     the résumé's source and how to rebuild the PDF
```

## 🚀 Run it locally

You need Node.js 24 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Before pushing, `npm run check` runs the linter, the type checker and a production build.

To see the admin page's layout without signing in, open `/admin?preview` while the dev server is running. It shows sample enquiries, and works only in development.

To point the Hire me form and the admin page at your own Supabase project, create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your publishable key>
```

## ✉️ Enquiry emails

The migrations in `supabase/migrations` create the `enquiries` table (visitors can add an enquiry but can't read any back) and a trigger that calls the `notify-enquiry` Edge Function for each new row. The function emails the enquiry through Resend. It needs these secrets in the Supabase dashboard (Edge Functions → Secrets):

| Secret | |
|:--|:--|
| `RESEND_API_KEY` | required |
| `NOTIFY_EMAIL` | optional: where the emails go |
| `NOTIFY_FROM` | optional: the sender address |

In your own project, also put your project's address in the trigger (`20261113153500_notify_on_new_enquiry.sql`), and turn off "Verify JWT" in the function's settings, because the trigger calls it without a token.

## 💬 Chatbot and Qwen

What the chatbot knows is in `src/components/sites/portfolio/chat/knowledge.ts`. Projects are read from `rooms.ts`, so they stay up to date; edit the rest there when my details change.

To let the live site use Qwen, keep these running on the laptop:

```bash
ollama pull qwen3:4b                                            # once
npm run qwen                                                    # the helper that talks to Ollama
tailscale funnel --bg --https=8443 http://127.0.0.1:8787        # once: gives the helper a public address
```

The helper accepts requests only from this project's production site, checked with the pass Vercel signs for each one, so there is no key to keep. It answers one question at a time, at most 60 an hour, and saves none of them. To try Qwen while developing, run `node scripts/qwen-bridge.mjs --test` next to `npm run dev`.

## 🔑 Admin access

Signing in isn't enough on its own: the login also has to be listed in the `admins` table. To add one:

1. In the Supabase dashboard, open Authentication → Users and create a user with an email and password.
2. In the SQL editor, add that user to the list:

```sql
insert into public.admins (user_id)
select id from auth.users where email = '<the email you used>';
```

Then sign in at `/admin`. To take access away, delete that user's row from `admins`.

## 📄 Résumé

The résumé is a one-page HTML file, `docs/resume/resume.html`, printed to `public/Guru-Charan-Resume.pdf`. [`docs/resume/README.md`](docs/resume/README.md) explains how to edit and rebuild it.

## 📫 Contact

[gurucharan.me](https://www.gurucharan.me) · [LinkedIn](https://www.linkedin.com/in/guru-charan-m-436b26435) · [GitHub](https://github.com/Guru1315) · [gurumurugan291@gmail.com](mailto:gurumurugan291@gmail.com)

<div align="center"><sub>Designed and built by Guru Charan.</sub></div>

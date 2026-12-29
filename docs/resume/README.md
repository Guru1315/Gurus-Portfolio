# Résumé source

`resume.html` is the source of `public/Guru-Charan-Resume.pdf` (the "Download CV" file on the site).
Edit the HTML, then print it to a one-page A4 PDF with headless Chrome:

```bash
chrome --headless=new --no-pdf-header-footer --virtual-time-budget=3000 --print-to-pdf=public/Guru-Charan-Resume.pdf docs/resume/resume.html
```

The résumé is text only (no photo or images), so it reads well in applicant-tracking systems. Skills, education and
contact sit in a side column on the left; in the file they come after the main column, so those systems read name,
experience and projects first. Projects are written in
STAR format (Situation, Task, Action, Result). Keep it to one A4 page: if an edit makes it longer, the bottom is cut off.

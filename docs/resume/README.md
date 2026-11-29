# Résumé source

`resume.html` is the source of `public/Guru-Charan-Resume.pdf` (the "Download CV" file on the site).
Edit the HTML, then print it to a one-page A4 PDF with headless Chrome:

```bash
chrome --headless=new --no-pdf-header-footer --virtual-time-budget=3000 --print-to-pdf=public/Guru-Charan-Resume.pdf docs/resume/resume.html
```

The layout follows the conventions of strong engineering résumés: one A4 page, black on white, a classic serif
(Cambria, which Windows provides), ruled small-caps section headings, and dates on the right. It is text only, with no
photo or graphics, so applicant-tracking systems read it cleanly.

Each project has two one-line bullets that carry its STAR story: what was built and why (situation and task), how
(action), and what it achieved (result), with numbers wherever the project has them. Keep every bullet to one line and
the whole résumé to one page: anything past the bottom of the page is cut off.

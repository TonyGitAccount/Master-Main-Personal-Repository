# BNI Education Moment — weekly agent

Every Thursday evening, a scheduled Routine fires a **fresh** Claude Code
session (no shared chat history with past weeks — that's the point: it keeps
token cost flat instead of growing forever). That session does this:

1. `git pull` this repo, then read `topics_used.md` in full (it's short) to
   see every topic already covered. Never repeat one.
2. Web search for fresh, current networking/referral psychology or BNI
   framework material — something with a real insight or stat behind it.
3. Pick **three new, distinct** topics not in `topics_used.md`.
4. Write each as a read-aloud script: opens with "Good morning" (or similar),
   short teleprompter-style paragraphs, a concrete example/story, a clear
   structural device, ties back to referrals/trust/BNI, ends with a specific
   "challenge this week" call-to-action box and "Thank you." Each ~350-550
   words (2-3 minutes read aloud).
5. Write that week's content into a JSON file matching the shape of
   `week-template.json` (see that file for the exact schema: `dateLabel`,
   `outputName`, and `options[]`, each with `title`, `meta`, and a `body[]`
   array of plain strings / `{bold}` / `{cta: [...]}` blocks).
6. Run `npm install` (only needed on a brand-new container) then
   `node build_doc.js <that-week>.json` to produce the .docx.
7. Verify visually: convert to PDF with
   `/mnt/skills/public/docx/scripts/office/soffice.py`, render with
   `pdftoppm`, and Read at least the cover page and each option's first page.
8. Copy the .docx into `archive/` (e.g. `archive/2026-12-24.docx`) so there's
   one durable place to browse every past week's scripts — `.gitignore` has a
   specific exception for this folder even though `*.docx` is ignored
   elsewhere in the repo. Append the three new topics to `topics_used.md`
   (same one-line format, below the `<!-- APPEND NEW WEEKS BELOW -->`
   marker), `git add` both, commit, and push.
9. Send the .docx to the user with `SendUserFile` (status: "proactive"),
   caption naming the three topics, then a short confirmation message.

## Where to find things

- **This week's file**: sent into that week's own (fresh) session — check
  your Claude Code sessions list on Thursday evening / Friday morning, or a
  push notification if you have those enabled.
- **Every past week's file**: `bni-education-moments/archive/` on the
  `claude/bni-education-web-agent-mehow8` branch — browse or download
  directly from GitHub, no need to dig through old sessions.
- **Just the list of topics covered** (titles only, no script text):
  `bni-education-moments/topics_used.md` on the same branch.

## Why this exists

The routine used to run inside one long-lived chat session so it could see
its own history and avoid repeating topics. That worked, but the session's
context (and token cost per firing) grew every single week with no ceiling.
Moving the "what's already been covered" memory into `topics_used.md` —
a few hundred bytes, committed to git — gets the same anti-repeat behavior
at a flat, trivial cost per week, because each firing starts a clean session
instead of re-reading 13+ weeks of transcript.

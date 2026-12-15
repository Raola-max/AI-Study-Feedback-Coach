AI Study Feedback Coach - Separate Files Version

Files
index.html - structure, all pages
style.css - all colours, layout, dark mode, clean white/grey/black with purple accent only
app.js - all logic, course lists, Gemini real AI, reports, auth demo
README.md - this file

Courses included
Computer Engineering: CPE 201 to CPE 405 (Digital Logic, Architecture, Data Structures, OS, Networks, Database, Microprocessors, Embedded, AI, Cybersecurity)
Software Engineering: SEN 201 to SEN 405 (Programming, Web, Mobile, Testing, Cloud, ML, DevOps, HCI)
Administration: ADM 201 to ADM 405 (Management, HR, Marketing, Finance, Business Law, Entrepreneurship, Strategic Management, Public Admin, Project Management)
General / Other: MTH, ENG, PHY, CHM, BIO, GST, ECO, ACC
Plus: Type any course - pick "Other - Type my course below" and edit code + title freely.

Run locally in VS Code (do this BEFORE GitHub)
Create a folder on your laptop, e.g. AI-Study-Feedback-Coach
Copy index.html, style.css, app.js into that SAME folder. Do not put them in subfolders.
Open VS Code > File > Open Folder > pick that folder.
Right-click index.html > Open with Live Server. If you do not have Live Server, install it: Extensions > search "Live Server" > Install.
Alternative without extension: double-click index.html, or in VS Code terminal run: npx serve . then open the link shown.
Test:
Home loads, Sign in / Sign up visible top right
New Feedback > University > Department = Computer Engineering > Pick CPE 203
Change Department to Software Engineering > Pick SEN 301, then Administration > Pick ADM 301
Type your own course: pick Other, edit code/title
Add score, paste 1 answer, tick consent, Get feedback
Settings > paste Gemini key > Save > create another report to see REAL AI label
Dark mode toggle works, My Reports saves, Download CSV works
Fix anything in VS Code, refresh browser, test again.

Push to GitHub (only after local test passes)
In VS Code terminal, in the project folder:
   git init
   git add index.html style.css app.js README.md
   git commit -m "Separate files + CPE SEN ADM courses + real AI"
   git branch -M main
   git remote add origin https://github.com/Raola-max/AI-Study-Feedback-Coach.git
   git push -u origin main
If repo already exists, skip git init and remote add, just do add/commit/push.
If GitHub asks, replace existing files. Do NOT keep old single-file index.html and new files mixed - the new index.html needs style.css and app.js in the same folder.
On Netlify: Site settings > Build - Publish directory should be . or blank, not a subfolder. Redeploy. Check live link again.

Real AI - Gemini key
Get free key at aistudio.google.com > Get API Key
Paste in app > Settings > Save key. Key stays in browser localStorage only, never in code.
Without key: app shows SMART DEMO label, never pretends to be real AI.

Privacy
Use codes like S01. No real names, schools, exam numbers, or matric numbers. Crop photos to show only marks/questions.

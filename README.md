AI Study Feedback Coach
Know why you failed, not just your score.
For secondary and university students in Nigeria.

Built for The AI Academy Nigeria Ideathon.
Implemented by RAIN. Sponsored by Meta, with 3MTT, NITDA / NCAIR.

Live demo: https://ai-study-feedback-coach.netlify.app/

What it does
Pick Secondary or University. Pick your course. Snap your result. Paste one answer you got wrong.

Real AI reads that answer and gives you the real reason you lost marks, your top 3 fixes, your weakest concept, and a simple 7 day plan.

Use a code like S01. No real names, no school, no exam number, no matric number.

Files
index.html - Pages.
style.css - Colours and layout
app.js - Logic.
README.md - This file
netlify/functions/feedback.js - Small server part for Gemini
Please use small letters: index.html, app.js. Netlify will show a blank page for Index.html or App.js.

Courses
Computer Engineering: CPE 201 to CPE 405 - Digital Logic, Architecture, Data Structures, OS, Networks, Database, Embedded, AI, Cybersecurity
Software Engineering: SEN 201 to SEN 405 - Programming, Web, Mobile, Testing, Cloud, ML, DevOps, HCI
Administration: ADM 201 to ADM 405 - Management, HR, Marketing, Finance, Business Law, Entrepreneurship, Strategic Management
General: MTH, ENG, PHY, CHM, BIO, GST, ECO, ACC
Not listed? Pick Other and type any course. The code and title boxes are editable.

Sign up and Sign in
Top right, on every page.

Sign up: For someone new. Creates an account on that device. Example: S01 / 1234.
Sign in: For someone returning. Checks the same code and password.
If the password is wrong, it says Wrong password. This is a demo login for the Ideathon.

Real AI - No key for users
Students, parents and teachers do not need a key. They just open the link and use the app.


If the app shows SMART DEMO, the key is not in Netlify yet, or Netlify has not redeployed.


Push to GitHub
This project uses branch master. Netlify Production branch is master.

git checkout master
git add .
git commit -m "Final: separate files + CPE SEN ADM + Real AI via Netlify"
git push



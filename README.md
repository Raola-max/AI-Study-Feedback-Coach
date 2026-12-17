**The AI Academy Nigeria (including this Ideathon stage) is sponsored by Meta, implemented by RAIN (Robotics and Artificial Intelligence Nigeria), and run in collaboration with 3MTT, NITDA/NCAIR, and FMCIDE (Federal Ministry of Communications, Innovation and Digital Economy).**

**By Rizqah Olajide Adedokun**

# AI Study Feedback Coach

An independent AI study aid built for **Secondary and University students in Nigeria** as an entry for **The AI Academy Nigeria Ideathon**. Students can paste their exam answers or snap/upload a photo of a marked script to get clear error breakdowns, topic-level score mapping, encouraging plain-English feedback, and a personalized 7-day study plan.

**Live App:** https://ai-study-feedback-coach.pages.dev/

> **Note:** AI Study Feedback Coach is an independent study aid and does not officially grade or represent WAEC, NECO, JAMB, or university senate examinations.

---

## Features

- **Dual Input Modes:** Paste questions, student answers, and teacher corrections as text, or snap/upload a photo of a marked exam script.
- **Error Classifier:** Categorizes every mistake into one of four actionable types:
  - Concept error
  - Calculation error
  - Misreading the question
  - Incomplete answer
- **Topic Mapper:** Maps questions to curriculum topics with estimated percentage scores and visual progress bars.
- **Encouraging Feedback Generator:** Delivers kind, specific, plain-English tips tailored to the student's work.
- **7-Day Study Plan:** Builds a day-by-day plan focused on weakest topics to bridge the gap between the student's current score and target score.
- **Onboarding & Theme Support:** Guided onboarding for role/level/target score plus Light/Dark mode toggle and sample script loader.

---

## Tech Stack

- **Frontend:** HTML, CSS, Vanilla JavaScript (`index.html`, `style.css`, `app.js`)
- **Cloud Hosting & Serverless API:** Cloudflare Pages + Pages Functions (`functions/api/feedback.js` → `/api/feedback`)
- **Local Development Backend:** Python Flask (`app.py`)
- **AI Model:** Google Gemini API (`gemini-3.5-flash-lite`)

Acknowledgments & Sponsors
Organizer: The AI Academy Nigeria (Ideathon)

Sponsors & Partners: [Replace with the official sponsor names/links listed on your Ideathon flyer or portal]

Technology: Google Gemini API & Cloudflare Pages

License
Built for The AI Academy Nigeria Ideathon by Raola-max.
---

## Project Structure

```text
AI-Study-Feedback-Coach/
├── index.html
├── style.css
├── app.js
├── app.py                  # Local Flask server for development/testing
└── functions/
    └── api/
        └── feedback.js     # Cloudflare Pages Function (/api/feedback)

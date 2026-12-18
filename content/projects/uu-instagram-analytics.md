---
title: UU Instagram Analytics
summary: Fills University Union's Instagram analyst workbook from the Instagram Insights API, turning a 45-minute weekly routine into one command.
stack: [Python, Instagram API, Excel, openpyxl]
weight: 3
---

Built for my job as University Union's Social Media Analyst. It fills the analyst workbook for
@universityunion from the Instagram Insights API, so the weekly routine is one command instead of
45 minutes of copying numbers out of the app.

- A backfill walks any date range a week at a time and fills the Post Log and Weekly Overview
  sheets. The first backfill covered two years: 126 posts, about 15 minutes.
- Built so someone else on the team can run it: a setup check names whatever is misconfigured, the
  workbook's formulas and formatting carry over as it grows, and an interrupted run resumes where it
  stopped.

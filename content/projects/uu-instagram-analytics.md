---
title: UU Instagram Analytics
summary: Fills University Union's Instagram analyst workbook from the Instagram Insights API, turning a 45-minute weekly routine into one command.
stack: [Python, Instagram API, Excel, openpyxl]
weight: 3
---

Fills the analyst workbook for @universityunion from the Instagram Insights API, so the weekly
routine is one command instead of 45 minutes of copying numbers out of the app.

- Uses the Instagram API with Instagram Login, so no Facebook Page is needed.
- A `whoami` check covers the four things that can go wrong: the token, a professional account,
  100+ followers, and the insights permission.
- A backfill walks any date range a week at a time and fills the Post Log and Weekly Overview
  sheets. The first run covered two years: 126 posts, about 15 minutes.
- Extends the workbook's template rows (formulas, number formats, conditional formatting) when a
  range needs more than the template holds.
- Saves progress after every finished week, so an interrupted run resumes instead of starting over.

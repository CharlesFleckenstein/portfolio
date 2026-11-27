---
title: SuperCal
summary: A lightweight, highly extensible calendar app — IST300 capstone (Syracuse iSchool, Fall 2026).
stack: [Python, Django, SQLite, FullCalendar]
weight: 2
---

A lightweight, highly customizable calendar you run on your own machine. It pulls your existing
calendars and birthdays into one place, so you stop copying events between tools by hand. Built as
the IST300 capstone (Syracuse iSchool, Fall 2026).

It's for people who keep events in more than one calendar and are tired of retyping them.

- Runs locally with one command (`uv run supercal`). No Node, no database server, no build step.
  The database migrates itself and the app opens in your browser.
- Your event data stays on your machine in a local SQLite database. Nothing is sent anywhere except
  to calendar providers you choose to connect.
- Reads Google Calendar read-only, through an OAuth client you create yourself, so the app ships
  with no Google credentials.
- Accounts, plus a demo mode that seeds sample calendars and events.

A live demo runs at [supercal.onrender.com](https://supercal.onrender.com). It's on a free plan that
sleeps, so the first visit after a while can take up to two minutes to load.

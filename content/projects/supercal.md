---
title: SuperCal
summary: A lightweight, highly customizable calendar app — IST300 capstone (Syracuse iSchool, Fall 2026).
stack: [Python, Django, SQLite, PostgreSQL, FullCalendar]
weight: 2
---

A lightweight, highly customizable calendar you can run on your own machine or host online. It pulls
your existing calendars and birthdays into one place, so you stop copying events between tools by hand. Built as
the IST300 capstone (Syracuse iSchool, Fall 2026).

It's for people who want their own personalized and private calendar experience:

- Runs locally with one command (`uv run supercal`). No Node, no database server, no build step.
  The database migrates itself and the app opens in your browser.
- When run locally, your event data stays on your machine in a SQLite database. Nothing is sent anywhere
  except to calendar providers you choose to connect. The hosted version runs on Postgres, with
  each calendar owned by one account.
- Reads Google Calendar read-only, through an OAuth client you create yourself, so the app ships
  with no Google credentials.
- Imports and exports `.ics` and CSV files. A birthday list becomes a Birthdays calendar that
  repeats every year.
- A color-theme editor with contrast warnings, and a time zone you can see and change per event.
- Accounts, plus a demo mode that seeds sample calendars and events.
- A built-in MCP server lets your own AI assistant (Claude Code or Claude Desktop) read and edit
  your calendar, bridging the gap between human and AI-friendly organization. It runs on a local
  install only and opens no network port.

The live demo, previously hosted on Render, is currently offline.

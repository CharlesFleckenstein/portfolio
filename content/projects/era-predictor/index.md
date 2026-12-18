---
title: Era Predictor
summary: Finds the eras in ten years of my Spotify listening, the songs that defined a stretch of time and a vibe, and turns each one into a playlist.
stack: [Python, SQLite, NumPy, SciPy, scikit-learn, Spotify Web API]
weight: 8
---

A personal project that finds the eras in ten years of my own Spotify listening. An era in this case is a group of songs I listened to during a certain period of time, which together represent a certain vibe. The end goal is for each era to become a playlist with a timeline of when it was active.

![The listening dashboard: totals for live plays, lifetime history, listening time and tracks, then top artists, top tracks, and plays by hour of day and day of week](dashboard.jpg)

## Collecting

- Spotify's lifetime listening data export is used to detail my full history. For me, it contains about 140,000 plays from 2016 to 2026.
- A scheduled job polls Spotify every 15 minutes. The API only returns your last 50 plays, so anything older than that requires a full listening history export.
- Everything lands in a local SQLite database, and a local dashboard sits on top. 

## Finding eras

Songs are grouped by co-listening: which songs get played in the same sittings. There's no fixed
number of groups. The similarity tree is cut at a distance, and the count falls out of the data:
70 groups across 3,786 songs and 6,848 sessions. Each group gets an `.m3u` playlist and a
month-by-month activity strip.

![The vibes page: each learned group with its song count, listening time, peak month, active window, a month-by-month activity strip and its top songs](vibes.jpg)

## Checking the groups

A labelling page asks two questions of each drafted playlist: is this song in the era, and does it
fit the vibe? The answers score the different grouping methods against each other, and each era
also gets a name that's judged against its songs. Which method works best is still open.

![The labelling page, "Right era? Right vibe?": a drafted playlist with its defining songs, top artists, and a row of check and cross buttons per song](labeling.jpg)

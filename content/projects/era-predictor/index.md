---
title: Era Predictor
summary: Finds the eras in ten years of Spotify listening, groups of songs that travelled together, and turns each one into a playlist.
stack: [Python, SQLite, NumPy, SciPy, scikit-learn, Spotify Web API]
weight: 8
---

A personal project that finds the eras in ten years of Spotify listening: groups of songs that got played
together over a stretch of time. Each group becomes a playlist with a timeline of when it was active.

![The listening dashboard: totals for live plays, lifetime history, listening time and tracks, then top artists, top tracks, and plays by hour of day and day of week](dashboard.jpg)

## Collecting

- A scheduled job polls Spotify every 15 minutes. The API only returns your last 50 plays, so
  anything older than that window is lost for good if it isn't caught in time.
- Spotify's lifetime data export is imported alongside: about 140,000 plays from 2016 to 2026.
- Everything lands in a local SQLite database, and a local dashboard sits on top. The only network
  calls are to Spotify's own API.

## Finding eras

Songs are grouped by co-listening: which songs get played in the same sittings. There's no fixed
number of groups. The similarity tree is cut at a distance, and the count falls out of the data:
70 groups across 3,786 songs and 6,848 sessions. Each group gets an `.m3u` playlist and a
month-by-month activity strip.

![The vibes page: each learned group with its song count, listening time, peak month, active window, a month-by-month activity strip and its top songs](vibes.jpg)

## Checking the groups

A labelling page asks two questions of each drafted playlist: is this song in the era, and does it
fit the vibe? The answers score the different grouping methods against each other, and each era
also gets a name that's judged against its songs.

![The labelling page, "Right era? Right vibe?": a drafted playlist with its defining songs, top artists, and a row of check and cross buttons per song](labeling.jpg)

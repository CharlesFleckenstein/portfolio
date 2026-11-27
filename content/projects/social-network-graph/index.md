---
title: Social Network Graph
summary: An interactive map of a music scene, built from public social media data.
stack: [Python, JavaScript, NumPy, scikit-learn, umap-learn, SQLite]
weight: 1
---

A personal project: an interactive network map of music (and adjacent) accounts, built from public
social media data. About 1,500 accounts are drawn, and around 99,000 are scored. The code and data
are local for now, so this page shows snapshots. Exact scores and metrics are hidden.

![The map with one account selected: lines run to every account behind its score, coloured by scene, and the side panel shows its rank and a treemap of where the score comes from](a-account.jpg)

## Scoring

An influence score built from who backs an account through any social activity (edges): think
follows, tags, mentions, co-posts and so on. It runs over two rounds, so an edge from a well-backed,
influential account means more, and each account's backing is split out over its total activity.
The breakdown shown adds up to the account's total score. The display scales the score to an
easy-to-interpret number (more on interpretability later), like 100 or 25 instead of 0.000025.

## Map

Position comes from how similar two accounts' backers are. The starting layout is a UMAP
projection, then ForceAtlas2 refines it in the browser. Colour is a "scene" found by density
clustering (HDBSCAN), so scenes aren't predefined, and nearby scenes get neighbouring hues. The
legend has a similarity gradient for the selected account.

## Breakdown views

Three views, all area-accurate:

- Squarified treemap.
- Weighted Voronoi treemap in a circle (Nocaj & Brandes 2012), with every cell within 0.5 points of
  its share.
- Simple bars.

![The same panel with the breakdown drawn as a Voronoi treemap: a circle split into cells by scene, with each cell's area matching that scene's share of the score](c-voronoi.jpg)

## Other features

- Rankings list with ▲/▼ movement since the last data update.
- Compare two accounts (shared backers, score ratio, share by scene).
- Filters by follower size, score, scene and editorial accounts.
- Name → handle lookup through Claude with web search.
- Phone layout with a bottom sheet.
- Private remote access, passcode-gated, over a NetBird mesh VPN.

![The Rankings panel: every scored account in rank order, with arrows showing movement since the last data update](b-rankings.jpg)

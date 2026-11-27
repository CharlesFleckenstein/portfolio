---
title: Gallery of Possibilities
summary: A feminist map icon gallery website and API for a QGIS plugin — team project.
stack: [Django, Django REST Framework, PostgreSQL, React]
upstream: https://github.com/su-cartography/feminist-map-icons
repo: https://github.com/CharlesFleckenstein/feminist-map-icons
weight: 7
---

A feminist map icon gallery website and API for a QGIS plugin: a place to store, browse, upload and
manage map icons. The website and the plugin share one backend.

A team project, split between backend (Django, PostgreSQL, APIs, file storage) and frontend (a
React and Vite gallery, forms and pages).

- Django + Django REST Framework API and admin over PostgreSQL.
- An import command loads the shared icon set (PNG and SVG files plus a metadata CSV) into the
  database.

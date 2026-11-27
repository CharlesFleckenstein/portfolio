---
title: design-studio
summary: A lightweight vector design app for macOS and Windows where every object stays editable.
stack: [Python, PySide6]
weight: 6
---

A lightweight vector design app for macOS and Windows. You place shapes, lines, text and images on
layers, and every object stays editable. Built on PySide6 (Qt).

- Rectangles, ellipses, lines, arrows, triangles, stars, freehand paths, text and images, each on
  its own layer.
- Each layer's fill, stroke, opacity, position, size and rotation can be edited, plus font and size
  for text.
- Layers can be reordered, hidden, locked and renamed. Undo/redo, copy/paste, duplicate and nudge
  all work.
- Projects save as `.design`, a JSON file with the images embedded.
- Exports to every image format Qt can write on the machine, plus SVG and PDF. Icon formats (ICO,
  ICNS) get the document fitted onto a transparent square.

Deliberately out of scope: pixel painting, filters, masks, gradients, boolean shape operations,
multiple artboards, and PSD/AI files.

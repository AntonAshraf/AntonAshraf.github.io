---
title: TrashFall
year: 2024
type: Games and VR
summary: A 2D arcade game drawn from scratch in OpenGL. Catch the falling trash before it hits the ground.
why: "Drawing, movement and collisions that a game engine normally handles, all written by hand."
download: https://github.com/AntonAshraf/TrashFall-game/releases/download/v1.0.0/TrashFall.zip
download_note: 35 MB
links:
  - { icon: image, label: Screenshots, url: "https://github.com/AntonAshraf/TrashFall-game#screenshots" }
demo: trashfall
repo: https://github.com/AntonAshraf/TrashFall-game
role: Game and graphics code
highlights:
  - { icon: controller, value: "Playable here", label: "in your browser" }
  - { icon: code, value: "800 lines", label: "of Python" }
  - { icon: bolt, value: "No game engine", label: "every shape drawn with OpenGL" }
tech:
  Python: Game logic
  OpenGL: Every shape on screen, through PyOpenGL and GLUT
  Pygame: Music and sound effects
---

You have three lives. Each miss costs one, and every ten catches earns one back.

The demo is a browser port that uses the constants from the original settings file: an 800 by 600 field, an 80-pixel bin and trash that falls 5 pixels a frame.

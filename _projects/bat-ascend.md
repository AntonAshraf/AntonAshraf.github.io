---
title: Bat Ascend
year: 2023
type: Games and VR
summary: A 3D climbing game. Guide a bat up a mountain through falling meteors.
why: "A complete game from start to finish: rules, physics, lives and an ending."
download: https://github.com/AntonAshraf/Bat-Ascend/releases/download/v1.1/Bat-ascend.zip
download_note: 48 MB
repo: https://github.com/AntonAshraf/Bat-Ascend
video: https://github.com/AntonAshraf/Bat-Ascend#video-demonstration
role: Developer
highlights:
  - { icon: controller, value: "3 lives", label: "to reach the top" }
  - { icon: bolt, value: "Limited flight", label: "from a power-up" }
  - { icon: code, value: "6 scripts", label: "control the game" }
tech:
  Unity: Physics, camera and scene
  C#: Movement, meteors, power-ups and lives
---

You have three lives to reach the top. A meteor sends you back to the foot of the mountain, and a power-up lets you fly for a short time.

**How it is built.** Six scripts split the work: movement, meteors, collisions, lives, flight time, and winning or losing. The bat turns smoothly toward the camera's direction, meteors are created above the mountain and fall with real physics, and a hit sends the bat back to the start. A meteor that strikes a power-up destroys it, so waiting too long has a price.

---
title: Mummy, Spin of Death
year: 2023
type: Games and VR
summary: A 3D stealth game. Slip past a mummy whose gaze changes color as it grows alert.
why: "An enemy the player can read: color, speed and timing all signal the danger."
download_note: 59 MB
repo: https://github.com/AntonAshraf/Mummy-SoD
download: https://github.com/AntonAshraf/Mummy-SoD/releases/download/V1.0/Mummy.-.Spin.of.Death.zip
video: https://github.com/AntonAshraf/Mummy-SoD#overview
role: Developer
highlights:
  - { icon: eye, value: "Alert level", label: "rises with every fast move" }
  - { icon: controller, value: "3 lives", label: "to reach the pillar" }
  - { icon: code, value: "7 scripts", label: "control the game" }
tech:
  Unity: Terrain, lighting, camera and animation
  C#: Alertness, lives and enemy behavior
---

Walk slowly to stay unnoticed, or leap forward and raise the mummy's alert level. If it catches you while facing you, you lose one of three lives. The pillar you must reach is somewhere new each time.

**How it is built.** The mummy waits a random 10 to 60 seconds, then turns 180 degrees. The higher the player's alert level, the faster it spins. If the player is moving while it looks around, it costs a life. A spotlight in its eye shows the alert level by color, and the pillar moves to a random spot every game.

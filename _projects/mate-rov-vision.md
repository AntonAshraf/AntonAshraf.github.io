---
title: MATE ROV vision missions
year: 2022
type: Vision and AI
summary: "Computer vision missions for RobEn's underwater robot: mapping a shipwreck, measuring fish, docking and following a transect line."
why: "The pilot gets a map and measurements instead of raw video."
certificates: [MATE ROV Egypt 2022]
links:
  - { icon: box, label: rovlib on PyPI, url: "https://pypi.org/project/rovlib/" }
repo: https://github.com/RobEn-AAST/AI-MATE-ROV-2022
role: Vision developer
team: RobEn club, AASTMT
highlights:
  - { icon: target, value: "Vision missions", label: "map, measure, dock and follow" }
  - { icon: image, value: "8 photos", label: "stitched into one map of the wreck" }
  - { icon: camera, value: "rovlib", label: "our own camera library, on PyPI" }
tech:
  Python: Mission programs
  OpenCV: Color detection, cropping, stitching and measurement
  YOLO: YOLOv4 model for the healthy environment mission
  rovlib: RobEn's own camera and control library, published on PyPI
  Tkinter: Launcher for the missions
media:
  - src: rov-wreck-map.webp
    alt: Blank map of the wreck site, a grid of eight rectangles
    caption: The map template that the program fills in.
---

- **Shipwreck map.** The robot flies over a 3 by 1 meter grid and takes eight photos. The program crops and stitches them into one mosaic, then marks the wreck on a map.
- **Fish.** Measures length from the camera image.
- **Docking and transect.** Guide the robot by what its cameras see.

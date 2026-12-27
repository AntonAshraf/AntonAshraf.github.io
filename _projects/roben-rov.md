---
title: RobEn underwater robot
year: 2025
years: 2022 – 2025
type: Robotics and hardware
summary: "Four seasons of software for RobEn's competition robot: three live cameras, vision missions, the pilot's screen and a 3D model of what the robot sees."
why: "The pilot gets three live views, a map and measurements from one small computer inside the robot."
award: true
result: 2nd place, MATE ROV Egypt 2025
post: https://www.linkedin.com/posts/anton-ashraf_mate2024-rovcomeptition-software-activity-7201890227467071489-yCEH
certificates: [MATE ROV Egypt 2025]
links:
  - { icon: trophy, label: Seasons, url: "/competitions/#mate-rov-egypt-and-fugro-auv" }
  - { icon: box, label: rovlib, url: "https://pypi.org/project/rovlib/" }
repo: https://github.com/RobEn-AAST/AI-MATE-ROV-2022
code_note: The public code is the 2022 vision missions. The team keeps the rest private.
featured: 4
demo: rov
image: cards/roben-rov.webp
alt: RobEn's underwater robot at the edge of the pool, next to a team member
model:
  name: rov
  note: The parts are typical of a robot like this one, not the team's exact design.
  parts:
    - { at: lens, name: Camera, text: "One of three. OpenCV reads its frames." }
    - { at: tube, name: Raspberry Pi, text: "Runs the C++ program that sends all three cameras." }
    - { at: tether, name: Tether, text: "Carries the video to the surface over sockets, where Python and Flask pick it up." }
    - { at: thrusters, name: Thrusters, text: "Move the robot while the pilot steers by the video." }
    - { at: lamps, name: Lamps, text: "Light the scene for the cameras." }
    - { at: float, name: Foam float, text: "Keeps the robot level in the water." }
role: Software and AI, then team lead
team: RobEn club, AASTMT
highlights:
  - { icon: trophy, value: "2nd place", label: "MATE ROV Egypt 2025, with two more awards" }
  - { icon: camera, value: "3 cameras", label: "streaming live from one Raspberry Pi" }
  - { icon: target, value: "Vision missions", label: "map, measure, dock and follow" }
  - { icon: box, value: "3D model", label: "of an underwater object, from stereo cameras" }
tech:
  Python: Vision missions, and the receiver at the station
  C++: Captures and sends frames on the robot, where speed matters
  OpenCV: Reads the cameras, finds colors, stitches and measures
  Raspberry Pi: Onboard computer connected to all three cameras
  Sockets: Carry the video from the robot to the surface
  Flask: Serves the video to the existing control station
  YOLO: YOLOv4 model for the healthy environment mission
  Gaussian Splatting: Builds the 3D model of the underwater object
  rovlib: RobEn's own camera and control library, published on PyPI
  Tkinter: Launcher for the missions
won:
  - rank: 2nd
    title: MATE ROV Egypt
    year: 2025
    text: Also Best Product Demonstration and Bang for the Buck.
    link: https://www.linkedin.com/posts/anton-ashraf_rov-auv-marinerobotics-activity-7324411283351465984-Izuq
  - rank: 3rd
    title: Fugro AUV Challenge
    year: 2025
    text: An autonomous underwater vehicle challenge.
    link: https://www.linkedin.com/posts/anton-ashraf_rov-auv-marinerobotics-activity-7324411283351465984-Izuq
media:
  - src: rov-robot.webp
    alt: "The robot from the front, with three round housings above two red thrusters"
    caption: The 2023 robot, ready for the pool.
  - src: rov-team-2024.webp
    alt: Three team members in blue shirts holding the 2024 robot
    caption: The 2024 robot.
  - src: rov-team-2023.webp
    alt: The RobEn team at the MATE ROV Egypt finals in 2023
    caption: Team RobEn at the 2023 finals.
  - src: rov-wreck-map.webp
    alt: Blank map of the wreck site, a grid of eight rectangles
    caption: The map template that the 2022 program fills in.
---

- **2025: the last season.** I headed the software and AI team. RobEn came second and won Best Product Demonstration and Bang for the Buck.
- **2024: the pilot's screen and a 3D model.** I led the software and AI team. We improved the interface the pilot steers with, and made a 3D model of an underwater object with Gaussian Splatting, sized with a stereo camera. RobEn placed 5th of 12 teams.
- **2023: live video.** A C++ program on a Raspberry Pi streams three cameras over sockets, up the tether. Python picks up each stream at the surface, and Flask serves it to the station the team already had.
- **2022: vision missions.** The robot takes eight photos over a 3 by 1 meter grid, and the program stitches them into one map of a shipwreck. Others measure fish, dock the robot and follow a line.

The pilot depends on the video, which is why delay matters. Change it in the demo to feel the difference.

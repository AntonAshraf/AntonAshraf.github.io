---
title: ROV camera streaming
year: 2023
type: Robotics and hardware
summary: Live video from three cameras on an underwater robot. A Raspberry Pi sends the frames over C++ sockets, and a Python and Flask receiver plugs into the team's control station.
why: "The pilot sees three views at once, from one small computer inside the robot."
certificates: [MATE ROV Egypt 2023]
featured: 6
demo: rov
image: rov.webp
alt: 3D model of an underwater robot with its lamps on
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
role: Software developer
team: RobEn club, AASTMT
code_note: The team keeps this code private.
highlights:
  - { icon: camera, value: "3 cameras", label: "streaming at the same time" }
  - { icon: cpu, value: "1 Raspberry Pi", label: "inside the robot" }
  - { icon: bolt, value: "C++ sender", label: "for speed on small hardware" }
  - { icon: server, value: "Flask receiver", label: "fits the existing control station" }
tech:
  C++: Captures and sends frames on the robot, where speed matters
  Sockets: Carry the video from the robot to the surface
  Raspberry Pi: Onboard computer connected to all three cameras
  OpenCV: Reads and handles the camera frames
  Python: Receives the streams at the station
  Flask: Serves the video to the existing control station
---

1. **Capture.** Three cameras connect to one Raspberry Pi inside the robot.
2. **Send.** A C++ program streams the frames over sockets, up the tether.
3. **Receive.** A Python service at the surface picks up each stream.
4. **Show.** Flask serves the feeds, so they slot into the station software the team already had.

The pilot depends on these feeds, which is why delay matters. Change it in the demo to feel the difference.

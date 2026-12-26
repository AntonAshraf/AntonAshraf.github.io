---
title: RobEn UAV system
year: 2024
type: Robotics and hardware
summary: The software behind the fixed-wing aircraft RobEn entered in the Military Technical College's UAV competition. I designed the full software architecture and led the engineering team.
why: "The aircraft searches the field and recognizes targets, so people on the ground don't have to."
certificates: [UAV Competition 2024]
featured: 2
demo: uav
image: uav.webp
alt: The RobEn fixed-wing UAV on desert sand before a flight, with the team in the background
boxes: # x, y, width, height in % of the image, then an optional label
  - [2.0, 44.7, 72.8, 40.6, "airplane 99%"]
  - [86.7, 34.0, 3.0, 10.5]
  - [77.4, 34.2, 1.9, 10.8]
  - [70.4, 34.0, 2.2, 10.9]
  - [63.1, 35.7, 1.3, 9.2]
  - [48.1, 37.9, 1.5, 6.6]
  - [41.1, 36.9, 1.7, 8.4]
  - [37.2, 36.4, 2.7, 9.2]
caption: Boxes are unedited output from a stock object detector, run on this photo.
facts:
  Event: Military Technical College, Cairo
  Dates: July 27 to August 1, 2024
model:
  name: uav
  note: Its shape follows the photo of the aircraft below.
  parts:
    - { at: camera, name: Camera, text: "Looks at the ground. OpenCV searches these images for targets." }
    - { at: body, name: Fuselage, text: "Carries the electronics." }
    - { at: wing, name: Wing, text: "Mounted high, which keeps the aircraft stable at low speed." }
    - { at: tail, name: Tail, text: "The fin and tailplane hold its heading and pitch." }
    - { at: prop, name: Propeller, text: "Pulls the aircraft along the search route." }
    - { at: gear, name: Landing gear, text: "Wheels for taking off and landing on sand." }
role: Software architect and team lead
team: RobEn club, AASTMT
code_note: The team keeps this code private.
highlights:
  - { icon: person, value: "Architect", label: "designed the full software structure" }
  - { icon: people, value: "Team lead", label: "led the engineers who built it" }
  - { icon: award, value: "UAV Competition", label: "Military Technical College, 2024" }
tech:
  Python: Main language for the mission software
  OpenCV: Image recognition on what the aircraft sees
---

I was responsible for the software structure as a whole and led the engineers who built it. The team competed at the Military Technical College in Cairo from July 27 to August 1, 2024.

The demo shows why this kind of mission is hard. The camera sees only a small patch of ground at a time, so the route decides what can be found, and every target has to be recognized from a moving aircraft.

Two years earlier I trained the [flag recognition model]({{ '/projects/uav-flag-recognition/' | relative_url }}) for the Anubis team.

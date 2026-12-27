---
title: RobEn UAV system
year: 2024
years: 2022 – 2024
type: Robotics and hardware
summary: The software behind RobEn's competition aircraft. I trained its flag recognition in 2022, then designed the full architecture and led the team in 2024.
why: "The aircraft searches the field and recognizes targets, so people on the ground don't have to."
award: true
result: Rapid Prototyping Award, 2022
post: https://www.linkedin.com/posts/anton-ashraf_uav-ai-competition-activity-6973743609539891200-7m_G
certificates: [UAV Competition 2024]
links:
  - { icon: trophy, label: Both competitions, url: "/competitions/#uav-competition-military-technical-college" }
featured: 2
demo: uav
image: uav.webp
alt: The RobEn fixed-wing UAV on desert sand before a flight, with the team in the background
won:
  - rank: Award
    title: Rapid Prototyping Award
    year: 2022
    text: For RobEn at UMSIC 2022, the Military Technical College's international competition.
    link: https://www.linkedin.com/posts/anton-ashraf_uav-yolov7-robencompetes-activity-6975412368025501696-vin2
    image: uav-award-2022.webp
    alt: The Rapid Prototyping Award certificate for RobEn from UMSIC 2022
media:
  - src: uav-flags-2022.webp
    alt: Desert ground from the air, with four small targets marked by labeled boxes
    caption: The model's output in 2022. Four flags found and named from the air.
  - src: uav-team-2022.webp
    alt: The RobEn team in the desert with their aircraft
    caption: The team after the 2022 competition.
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
  Event: UAV Competition, Military Technical College, Cairo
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
  - { icon: trophy, value: "Prototyping award", label: "for RobEn at UMSIC 2022, with two aircraft" }
  - { icon: eye, value: "70 m up", label: "the height flags were recognized from" }
tech:
  Python: Mission software and model training
  YOLO: YOLOv7 model that finds and names flags on the ground
  OpenCV: Image recognition on what the aircraft sees
---

- **2024: the full system.** I was responsible for the software structure as a whole and led the engineers who built it.
- **2022: flag recognition.** I trained the YOLOv7 model that finds and names flags on the ground. RobEn flew two aircraft and won the Rapid Prototyping Award.

The demo shows why this kind of mission is hard. The camera sees only a small patch of ground at a time, so the route decides what can be found, and every target has to be recognized from a moving aircraft.

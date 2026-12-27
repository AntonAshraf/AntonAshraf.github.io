---
title: Smart home on a PIC16F877A
year: 2024
type: Robotics and hardware
summary: A working model house with an RFID door lock, fire alarm and laser tripwire, all run by one microcontroller. Built by a team of four, down to the laser-cut body.
why: "Door, fire and intruder alarms on one low-cost chip, with no internet connection needed."
post: https://www.linkedin.com/posts/anton-ashraf_smarthome-automation-iot-activity-7204794561213247488-jl-f
video: https://github.com/AntonAshraf/Smart-Home-PIC16f877A#scenario-1-rfid-based-door-lock
links:
  - { icon: doc, label: Body drawing, url: "https://github.com/AntonAshraf/Smart-Home-PIC16f877A/blob/main/Body%20Frame.pdf" }
featured: 6
demo: home
image: demo-home.webp
alt: Simulated model house with a door lock, fire alarm and laser tripwire
repo: https://github.com/AntonAshraf/Smart-Home-PIC16f877A
role: Firmware and circuit
team: Four students
highlights:
  - { icon: cpu, value: "1 microcontroller", label: "PIC16F877A runs the whole house" }
  - { icon: lock, value: "RFID door", label: "opens only for a known card" }
  - { icon: bolt, value: "3 systems", label: "door, fire and intruder" }
  - { icon: box, value: "Laser-cut body", label: "drawn in AutoCAD" }
tech:
  C: Firmware for the microcontroller, written in mikroC
  PIC: PIC16F877A that reads every sensor and drives every output
  Arduino: Uno that reads the RFID card and passes its number on
  Proteus: Circuit design and simulation
  AutoCAD: Drawings for the laser-cut MDF house
media:
  - src: smart-home-circuit.webp
    alt: Circuit diagram with the PIC16F877A, display, servo, flame sensor, fan, buzzer, LEDs and RFID reader
    caption: The full circuit, drawn in Proteus.
---

The firmware is one loop that checks three things in turn:

1. **The door.** The Arduino reads an RFID card and sends its number to the PIC over a serial link. A known card opens the door with a servo and lights the green LED. An unknown card gets a red LED and an alert tone.
2. **Fire.** When the flame sensor trips, the fan starts through a relay, the blue LED lights and the display says to evacuate.
3. **The laser.** A light sensor watches a laser beam. When someone breaks it, every LED flashes with the buzzer.

The demo follows the logic and the display messages of the real firmware.

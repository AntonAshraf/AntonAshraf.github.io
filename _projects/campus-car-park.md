---
title: Campus car park
year: 2022
type: Robotics and hardware
summary: A 50-space parking system in VHDL with ID checks, guest tickets, payment and a fire sensor.
why: "Designed so drivers see the free spaces before they enter and the gate opens without an attendant."
links:
  - { icon: image, label: Screenshots, url: "https://github.com/MahmoudHanyFathalla/Car-parking-system#screenshots" }
repo: https://github.com/MahmoudHanyFathalla/Car-parking-system
team: Six students
highlights:
  - { icon: pin, value: "50 spaces", label: "each with an ultrasonic sensor" }
  - { icon: card, value: "Guest tickets", label: "with payment on the way out" }
  - { icon: thermo, value: "Fire sensor", label: "raises the alarm" }
media:
  - { src: car-park-block.webp, alt: "Block diagram of the parking system with its inputs and outputs", caption: "Every input and output of the design, drawn by the VHDL tool." }
tech:
  VHDL: The whole digital design
---

A valid university ID opens the gate. Guests get a ticket with their entry time and pay on exit. An ultrasonic sensor in each space keeps the count of free places on a seven-segment display at the entrance.

**How it is built.** One VHDL entity with 34 inputs and outputs runs everything in parallel: entry, tickets, payment, counting, the display, the fire alarm and a small vending machine. A separate simulation file tests it without hardware.

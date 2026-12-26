---
title: Temperature monitor
year: 2023
type: Robotics and hardware
summary: A microcontroller that reads a sensor, shows the temperature on a display, and switches motors when it gets too hot.
why: "Motors start on their own as it gets hotter, with a warning on the display before it is dangerous."
links:
  - { icon: image, label: Circuit, url: "https://github.com/AntonAshraf/Microprocessor-Temperature-Monitoring#overview" }
repo: https://github.com/AntonAshraf/Microprocessor-Temperature-Monitoring
role: Firmware
highlights:
  - { icon: thermo, value: "4 ranges", label: "low, normal, high and danger" }
  - { icon: target, value: "28, 35, 39 °C", label: "the limits between them" }
  - { icon: cpu, value: "180 lines", label: "of 8051 assembly" }
prints:
  - title: "The ranges set in main.asm"
    text: |
      Below 28 °C    LOW      both motors off
      28 to 35 °C    NORMAL   motor 1 on
      35 to 39 °C    HIGH     motor 1 on, display warning
      Above 39 °C    DANGER   motor 2 on, display alert
tech:
  Assembly: All firmware, written for the AT89C52
  AT89C52: "8051-family microcontroller, using interrupts"
  LM35 sensor: Temperature input, read through an ADC
---

The reading falls into one of four ranges. Low turns both motors off, normal runs the first motor, high adds a warning on the display, and dangerous switches to the second motor and shows an alert.

**How it is built.** The program starts the converter, waits for it to finish, turns the number into digits for the 16 by 2 display and compares it with three limits held in memory. It was written by hand in 8051 assembly and tested in Proteus.

---
title: Temperature monitor
year: 2023
type: Robotics and hardware
summary: A microcontroller that reads a sensor, shows the temperature on a display, and switches motors and a buzzer when it gets too hot.
repo: https://github.com/AntonAshraf/Microprocessor-Temperature-Monitoring
tech:
  Assembly: All firmware, written for the AT89C52
  AT89C52: "8051-family microcontroller, using interrupts"
  LM35 sensor: Temperature input, read through an ADC
---

The reading falls into one of four ranges. Low turns both motors off, normal runs the first motor, high adds a warning on the display, and dangerous switches to the second motor and shows an alert.

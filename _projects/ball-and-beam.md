---
title: Ball and beam control
year: 2023
type: Robotics and hardware
summary: A PID controller that keeps a ball balanced on a tilting beam. An ultrasonic sensor finds the ball and a servo tilts the beam to correct it.
why: "Feedback control is what keeps drones level and ovens at temperature. Here you can see what each setting does."
post: https://www.linkedin.com/posts/anton-ashraf_automaticcontrolsystems-arduinouno-pidcontrol-activity-7143148024893014017-C6ra
video: https://github.com/AntonAshraf/Ball-Beam-PID-Control#readme
featured: 8
demo: beam
image: cards/ball-and-beam.webp
alt: "The real rig: a wooden beam with a sensor and servo, wired to an Arduino next to a laptop"
repo: https://github.com/AntonAshraf/Ball-Beam-PID-Control
role: Hardware and control code
team: Two students
highlights:
  - { icon: sliders, value: "PID control", label: "P 2.05, I 0, D 0.85" }
  - { icon: clock, value: "7 times a second", label: "measure, compare and correct" }
  - { icon: target, value: "15 cm", label: "the point it holds the ball at" }
tech:
  Arduino: Uno that runs the control loop
  C++: Control code, using the Arduino PID library
  PID control: Turns the position error into a servo angle
  Ultrasonic sensor: Measures where the ball is
  Servo motor: Tilts the beam
media:
  - src: ball-beam.mp4
    poster: ball-beam-poster.webp
    caption: The real rig recovering from a push.
  - src: ball-beam-wiring.webp
    alt: "Wiring diagram: Arduino Uno, ultrasonic sensor, servo and breadboard"
    caption: Wiring for the Arduino, sensor and servo.
---

1. **Measure.** The sensor times an echo to find the ball's distance, in centimeters.
2. **Compare.** The target is 15 cm from the sensor. The difference is the error.
3. **Correct.** The PID controller turns that error into a servo angle around 102°, where the beam is level.
4. **Repeat.** About seven times a second.

The demo starts with the gains from the real Arduino sketch: P 2.05, I 0, D 0.85.

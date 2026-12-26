---
title: Numerical calculator
year: 2023
type: Systems
summary: Finds the root of an equation with five numerical methods, then plots the function and shows the working for every iteration.
why: "Students can check every step of their working, not only the final answer."
download: https://github.com/AntonAshraf/Numerical-Calculator/raw/main/Application.exe
download_note: Windows, 87 MB
demo: roots
repo: https://github.com/AntonAshraf/Numerical-Calculator
role: Desktop app and methods
highlights:
  - { icon: chart, value: "5 methods", label: "to find the root of an equation" }
  - { icon: check, value: "Step by step", label: "shows the working, not only the answer" }
  - { icon: target, value: "3.027344", label: "bisection gives the same root here and in the app" }
tech:
  Python: Methods and application logic
  Tkinter: Desktop interface
  SymPy: Parses the equation you type
  Matplotlib: Plots the function and its root
media:
  - src: numerical-window.webp
    alt: Numerical Methods Calculator window with the bisection method and a root of 3.027344
    caption: The original desktop app, solving the same equation.
---

You type an equation, choose a method and set the bounds, tolerance and iteration limit. The program returns the root, the error and a table of every step.

It supports bisection, false position, secant, Newton-Raphson and simple fixed-point iteration. The demo opens on the same equation as the screenshot below, so you can compare the numbers.

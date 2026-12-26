---
title: Numerical calculator
year: 2023
type: Systems
summary: Finds the root of an equation with five numerical methods, then plots the function and shows the working for every iteration.
demo: roots
repo: https://github.com/AntonAshraf/Numerical-Calculator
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

---
title: Processes and threads
year: 2024
type: Systems
summary: "Two operating systems programs in C: one splits work across processes, the other runs a restaurant on threads."
why: "Shows how to run work in parallel without lost or mixed-up orders."
repo: https://github.com/AntonAshraf/Multi-Process-and-Threading-Assignments
cover: false
role: Developer
highlights:
  - { icon: layers, value: "3 child processes", label: "each with its own job" }
  - { icon: people, value: "10 customers", label: "ordering at the same time" }
  - { icon: lock, value: "3 semaphores", label: "keep the orders in line" }
prints:
  - title: "Restaurant program, first lines of a real run"
    text: |
      Chef preparing order...
      Customer placing order...
      Order placed by customer
      Customer placing order...
      Order placed by customer
      Waiter serving order...
      Order served by waiter
      Order prepared by chef
  - title: "Process program, given 7 and a list of numbers"
    text: |
      All tasks completed. Results are in their respective files.
      Factorial of 7 = 5040
      Average = 72.166667
tech:
  C: Both programs
  POSIX threads: Customers, chefs and waiters running at once
  Semaphores: Limit customers and orders so nobody collides
---

- **Processes.** A parent forks three children that compute a factorial, list running processes and average a set of numbers, then collects the results.
- **Threads.** Customers order, chefs cook and waiters serve, all at the same time, synchronized with counting semaphores.

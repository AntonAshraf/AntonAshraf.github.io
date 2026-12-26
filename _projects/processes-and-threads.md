---
title: Processes and threads
year: 2024
type: Systems
summary: "Two operating systems programs in C: one splits work across processes, the other runs a restaurant on threads."
repo: https://github.com/AntonAshraf/Multi-Process-and-Threading-Assignments
tech:
  C: Both programs
  POSIX threads: Customers, chefs and waiters running at once
  Semaphores: Limit customers and orders so nobody collides
---

- **Processes.** A parent forks three children that compute a factorial, list running processes and average a set of numbers, then collects the results.
- **Threads.** Customers order, chefs cook and waiters serve, all at the same time, synchronized with counting semaphores.

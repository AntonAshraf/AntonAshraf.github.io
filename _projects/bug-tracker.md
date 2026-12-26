---
title: Bug tracking system
year: 2023
type: Web and software
summary: A desktop app for testers, developers, project managers and admins, with bug assignment, email alerts, live chat and performance reports. Built with four engineers.
why: "Reporting, assigning, chatting and measuring happen in one app instead of scattered messages."
download: https://drive.google.com/file/d/12byXj7YPoz5PnPjLM8Yik39bnZG6mGOt/view
download_note: needs Java
video: https://github.com/AntonAshraf/BugTrackingSystem#users
repo: https://github.com/AntonAshraf/BugTrackingSystem
team: Five engineers
highlights:
  - { icon: people, value: "4 roles", label: "tester, developer, manager, admin" }
  - { icon: code, value: "3,100 lines", label: "of Java across 19 classes" }
  - { icon: server, value: "Live chat", label: "between testers and developers" }
tech:
  Java: Application logic, object-oriented throughout
  Java Swing: Desktop interface for all four roles
  MySQL: Shared online database
  Sockets: Chat rooms between testers and developers
  Maven: Build and dependencies
  jsoup: Web search inside the app
media:
  - src: bug-tracker.mp4
    poster: bug-tracker-poster.webp
    caption: A tester reports a bug, then assigns it with a screenshot and a due date.
  - src: bug-tracker-flow.webp
    alt: Page flow diagram for the developer, tester, project manager and admin roles
    caption: Every screen, by role.
---

- **Testers** report bugs, attach screenshots, assign them and open a chat room. The developer gets an email.
- **Developers** see their bugs, close them and search the web for a fix without leaving the app.
- **Project managers** follow every bug and measure how testers and developers perform.
- **Admins** manage the accounts.

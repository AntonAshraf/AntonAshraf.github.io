---
title: Simple Auto Refresh
year: 2026
type: Web and software
summary: A Chrome and Edge extension that reloads the tabs you choose on a timer, and tells you when a page has changed.
why: "Wait for a page to change without pressing refresh yourself."
repo: https://github.com/AntonAshraf/chrome-auto-refresh
role: Developer
highlights:
  - { icon: code, value: "940 lines", label: "of plain JavaScript, HTML and CSS" }
  - { icon: bolt, value: "0 dependencies", label: "small and quick to review" }
  - { icon: shield, value: "Manifest V3", label: "the current Chrome extension format" }
media:
  - { src: auto-refresh-dashboard.webp, alt: "Dashboard listing two pages that changed, with a countdown to the next refresh", caption: "The dashboard, with sample pages." }
  - { src: auto-refresh-popup.webp, alt: "Popup with a list of tabs, a 30 second timer and a hard reload every 5 refreshes", caption: "The popup, where you pick tabs and timing." }
tech:
  JavaScript: All extension logic, with no dependencies
  Chrome extension API: Manifest V3 service worker, tabs and storage
  HTML: Popup and dashboard pages
  CSS: Popup and dashboard styling
---

- Refreshes one tab or many, with a live countdown on the extension icon.
- Can bypass the cache every few refreshes, or rotate through the tabs.
- Watches pages for changes and lists them per tab on a dashboard.
- Remembers its settings after Chrome restarts.

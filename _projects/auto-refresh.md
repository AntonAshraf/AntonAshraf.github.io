---
title: Simple Auto Refresh
year: 2026
type: Web and software
summary: A Chrome and Edge extension that reloads the tabs you choose on a timer, and tells you when a page has changed.
repo: https://github.com/AntonAshraf/chrome-auto-refresh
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

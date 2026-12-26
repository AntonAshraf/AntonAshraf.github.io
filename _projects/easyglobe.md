---
title: EasyGlobe
year: 2024
type: Mobile
summary: Look up any country's geography, population and culture, and convert currencies at current rates.
why: "What a traveler looks up first, in one place: currency, language, time zone and dialing code."
repo: https://github.com/AntonAshraf/EasyGlobe
role: Developer
highlights:
  - { icon: globe, value: "REST Countries", label: "facts about any country" }
  - { icon: chart, value: "Live rates", label: "for converting currencies" }
  - { icon: phone, value: "1 codebase", label: "for every platform" }
tech:
  Flutter: App for every platform from one codebase
  Dart: App logic
  REST APIs: REST Countries for facts, CurrencyFreaks for rates
---

Search for a country and the app fetches its details from a public API. The currency converter uses a second API for the latest exchange rates.

**What you see.** Flag, official name, capital, region, languages, population, time zone, dialing code and currency, plus a link that opens the country in Google Maps. If a country isn't found or the network fails, the app says so instead of crashing.

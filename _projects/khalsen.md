---
title: Khalsen
year: 2026
type: Mobile
summary: An app for splitting bills with friends, live on Google Play and the App Store in Arabic and English. It reads receipts, works out who owes whom, and settles up by InstaPay or cash.
why: "No one does the math after dinner. Everyone sees what they owe and how to settle it."
links:
  - { icon: phone, label: App Store, url: "https://apps.apple.com/app/id6829503287" }
  - { icon: phone, label: Google Play, url: "https://play.google.com/store/apps/details?id=com.khalsen.app" }
  - { icon: card, label: Sample bill, url: "https://khalsen.com/claim.html?t=demo" }
featured: 3
image: cards/khalsen.webp
alt: The Khalsen website and app
logo: khalsen.webp
app: https://khalsen.com/app
live: https://khalsen.com
facts:
  Platforms: Android and iPhone
  Languages: Arabic and English
role: App developer and operator
result: Live on both app stores
highlights:
  - { icon: phone, value: "2 stores", label: "Google Play and the App Store" }
  - { icon: check, value: "230+ tests", label: "run before every release" }
  - { icon: bolt, value: "130+ updates", label: "sent straight to phones" }
  - { icon: shield, value: "44 tables", label: "each one with row-level security" }
tech:
  React Native: One app for Android and iPhone, built with Expo
  TypeScript: Used across the app and its server functions
  Supabase: Sign-in, storage, live updates and 12 server functions
  PostgreSQL: Stores bills and payments, with 125 versioned migrations and row-level security on every table
  Google Cloud Vision: Reads the text on receipt photos
  Sentry: Crash reports, logs and issue alerts from the live app
  PostHog: Product analytics
  Vercel: Hosts the website
media:
  - src: khalsen-site.webp
    alt: The Khalsen website, with a phone showing a shared weekend trip, who owes whom, and a settle up button
    caption: The Khalsen website, showing the app with sample data.
---

Khalsen (خالصين) means "we're even". Get it on the [App Store](https://apps.apple.com/app/id6829503287) or [Google Play](https://play.google.com/store/apps/details?id=com.khalsen.app), or [pick your items from a sample bill](https://khalsen.com/claim.html?t=demo) in the browser.

1. **Add a bill.** Type it in, or photograph the receipt and the app reads every item, service charge and VAT.
2. **Split it.** Equally, by amount, or by item. Friends can pick what they had from a link, without the app.
3. **Settle up.** The app works out who owes whom, then people pay by InstaPay or cash.

**How it is released.** An automated check runs type checks and more than 230 tests, and blocks publishing if anything fails. So far there have been seven store builds and more than 130 over-the-air updates.

**How it runs.** The backend is serverless. Scheduled jobs handle reminders, repeating bills and clean-up, rate limits protect the server functions, and Sentry reports problems from real phones.

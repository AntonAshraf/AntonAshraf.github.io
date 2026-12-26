---
title: Spotify Search
year: 2024
type: Mobile
summary: Search for an artist's top tracks or a song's lyrics, with explicit lyrics hidden.
why: "Music and lyrics in one search, with explicit words hidden."
links:
  - { icon: image, label: Screenshots, url: "https://github.com/AntonAshraf/Spotify-Search#screenshots" }
repo: https://github.com/AntonAshraf/Spotify-Search
role: Developer
highlights:
  - { icon: phone, value: "5 platforms", label: "phones, web, Windows and Linux" }
  - { icon: sound, value: "2 services", label: "Spotify for music, Lyrics.ovh for words" }
  - { icon: shield, value: "Word filter", label: "hides explicit lyrics" }
tech:
  Flutter: iOS, Android, web, Linux and Windows from one codebase
  Dart: App logic
  REST APIs: Spotify for artists and songs, Lyrics.ovh for lyrics
---

The app signs in to the Spotify API to find artists and songs, then fetches the lyrics from a separate service. The layout adapts from a phone to a desktop window.

**How it is built.** The app requests an access token from Spotify first, then uses it to search artists and songs and to load an artist's top tracks. Lyrics pass through a word filter that replaces each letter of an explicit word with a star.

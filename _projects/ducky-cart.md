---
title: Ducky Cart
year: 2025
type: Robotics and hardware
summary: A smart shopping cart that reads each product's barcode, weighs it to make sure, and lets you pay without a checkout line. Tested in a Spinneys supermarket.
why: "Shoppers skip the checkout line, and the store catches unscanned items at the cart."
post: https://www.linkedin.com/posts/arabiotaichallenge_arabaiotchallenge-expandnorthstar-innovationshowcase-activity-7385666444224700416-62Jm
links:
  - { icon: award, label: Certificate, url: "/assets/media/nrsc-2025.webp" }
  - { icon: board, label: Circuit board, url: "/projects/cart-pcb/" }
featured: 1
demo: cart
image: ../media/ducky-cart.webp
alt: The Ducky Cart outside a Spinneys store, black with a yellow back panel, a tablet on the handle and a light bar at the front
award: true
result: 1st place, Arab IoT & AI Challenge
role: DevOps and IoT engineer
team: Six students, graduation project
repo: https://github.com/Smart-Cart-System
live: https://duckycart.com
film: ducky-cart.mp4
highlights:
  - { icon: trophy, value: 1st place, label: "Egypt, then the Arab region" }
  - { icon: camera, value: 3 cameras, label: two scan and one finds the aisle }
  - { icon: scale, value: 4 load cells, label: weigh every item as it goes in }
  - { icon: target, value: 90%, label: "recognition accuracy, team figure" }
facts:
  Grade: A+
  Dates: October 2024 to June 2025
  Sponsors: QUANTTRONIX, Spinneys Egypt, XPAY, ASRT
steps:
  - { clip: cart-start, title: Scan to start, text: "The tablet shows a QR code. Scan it with your phone, and the server opens a shopping session and wakes the cart over a WebSocket." }
  - { clip: cart-scan, title: Two cameras read the barcode, text: "One on each side of the opening. The software checks how sharp each picture is and refocuses by itself." }
  - { clip: cart-light, title: The floor weighs it, text: "Four load cells confirm that something really went in. When barcode and weight agree, the light bar turns green." }
  - { clip: cart-aisle, title: It knows the aisle, text: "A camera looks up at AprilTag markers on the ceiling, so the tablet can show the way and offers nearby." }
  - { clip: cart-pay, title: Pay on the cart, text: "Checkout runs on the tablet through XPAY, and you walk out." }
model:
  name: cart
  note: Its shape follows the photos of the real cart, with the box underneath opened up.
  parts:
    - { at: camera, name: Scanning cameras, text: "Two OV5640 autofocus cameras in 3D-printed brackets read EAN-13 barcodes with OpenCV and pyzbar." }
    - { at: scale, name: Weighing floor, text: "A 5 mm laser-cut platform on four load cells. The median of the last 10 readings filters out bumps." }
    - { at: light, name: Light bar and speakers, text: "Blue for scanned, green for added, yellow for removed, red for not scanned. It quacks when it starts." }
    - { at: nav, name: Navigation camera, text: "Looks up at AprilTag markers on the store's ceiling to work out which aisle it is in." }
    - { at: pi, name: Raspberry Pi 5 and custom board, text: "Runs all the Python software. The board under it is a project of its own." }
    - { at: battery, name: Battery, text: "12 V, 15,000 mAh. The cart warns the store at 20% and 10%, and shuts down safely at 5%." }
    - { at: tablet, name: Tablet, text: "A React screen in Arabic and English with the basket, offers, a store map and payment." }
won:
  - { rank: 1st, title: Arab IoT & AI Challenge, year: 2025, text: "Regional winner in the graduation projects track, at GITEX Expand North Star in Dubai.", link: "https://www.linkedin.com/posts/arabiotaichallenge_arabaiotchallenge-expandnorthstar-innovationshowcase-activity-7385666444224700416-62Jm", image: arab-winner.webp, full: arab-winner-full.webp, alt: "Two team members on stage in Dubai with the first place award and the Egyptian flag" }
  - { rank: 1st, title: Egypt IoT & AI Challenge, year: 2025, text: "First place and EGP 30,000 in the graduation projects track, which led to the regional final.", link: "https://www.linkedin.com/posts/egyptaiiot_closingceremony-egyptiotaichallenge-egyptiotai-activity-7374182389582925824-lLGA", image: egypt-winner.webp, full: egypt-winner-full.webp, alt: "The team on stage at the Egypt IoT & AI Challenge finals with the first place check" }
  - { rank: On TV, title: Interview on Al-Hayat TV, year: 2025, text: "I presented the cart as the guest of Success Story, with Mona El-Maraghy.", link: "https://youtu.be/5Nz7k-L29yA?t=744", image: tv-interview.webp, full: tv-interview-full.webp, alt: "Anton Ashraf, the guest, and host Mona El-Maraghy during the television interview" }
  - { rank: 2nd, title: "Hack24, AUC and e& Egypt", year: 2024, text: "86 teams, chosen from 141 applications. $500 prize.", link: "https://www.linkedin.com/posts/anton-ashraf_hack24-innovationchallenge-aastmt-activity-7271939238928019460-_LPF", image: hack24.webp, alt: "The team on stage at Hack24 with the second place check" }
  - { rank: Best poster, title: "National Radio Science Conference, NRSC 2025", year: 2025, text: "Best graduation project poster.", image: nrsc-2025.webp, alt: "Certificate of Best Graduation Project Poster from NRSC 2025, listing the six team members" }
related: [cart-pcb, barcode-detector]
tech:
  Python: "All the software on the cart: cameras, weight, lights, sound and network"
  OpenCV: Reads the cameras, checks focus and finds AprilTags
  Raspberry Pi: "Raspberry Pi 5, the cart's computer"
  Load cells: Four of them, read through an HX711 amplifier
  AprilTags: Ceiling markers that tell the cart where it is
  YOLO: "A trained barcode detector, kept with the cart's code"
  FastAPI: The server, with more than 60 API routes for carts, products, offers and payment
  WebSockets: Keeps cart, tablet and server in step
  MySQL: Products, sessions and purchases
  Docker: Packages the server so it runs the same everywhere
  GitHub Actions: Deploys every push to main
  DigitalOcean: Hosts the server
  React: The tablet screen
  TypeScript: Used across the tablet screen
  Google Cloud Vision: Turns a photo of a paper shopping list into a checklist
  OpenAI: Suggests recipes from what you bought
media:
  - { src: cart-wiring.webp, alt: "Wiring diagram: battery, buck converter, custom board, load cells, light strip, Raspberry Pi, cameras and speakers", caption: "How everything connects. From the graduation book." }
  - { src: egypt-iot-ai.webp, alt: Two team members at a laptop during the hackathon, caption: Working on the cart during the Egypt IoT & AI Challenge hackathon. }
  - { src: cart-scan-camera.webp, alt: A small camera in a black 3D-printed bracket on the side of the yellow basket, caption: One of the two scanning cameras in its 3D-printed bracket. }
  - { src: cart-light-bar.webp, alt: The light bar on the cart, with speaker grilles at both ends, caption: The light bar with a speaker at each end. }
  - { src: cart-nav-camera.webp, alt: Top view of the light bar with the small navigation camera marked, caption: The navigation camera sits on top and looks at the ceiling. }
  - { src: cart-load-cells.webp, alt: The black platform inside the cart with four load cells marked, caption: Four load cells under the platform. }
---

**The rule that makes it work: a barcode alone is not enough.** The cart adds a product only when the cameras read its barcode *and* the floor feels it arrive. The two checks catch most mistakes, and most tricks.

1. **Added without scanning?** The weight rises with no barcode, so the light bar turns red and the tablet asks you to scan. Take the item out, or scan it, and the warning clears.
2. **Taken out?** The cart compares the lost weight with everything in the basket. If one product matches within 10%, it is removed. If two weigh about the same, it asks which one.
3. **A bump in the floor?** Changes under 50 g are ignored.

**Behind the cart.** The Raspberry Pi talks to a FastAPI server in two ways: WebSockets for live events, such as a session starting or a payment, and REST calls for each item. The server finds routes between aisles with the A* algorithm, preferring paths that pass an offer.

**What I did.** I wrote the software on the cart, all of it in the public repository. I packaged the server with Docker, cut its Python dependencies from 109 to 23, and set up automatic deployment to DigitalOcean. I also wrote the battery service, which restarts itself if it fails. The [custom circuit board]({{ '/projects/cart-pcb/' | relative_url }}) has its own page.

**Support.** QUANTTRONIX backed the project with EGP 18,000 and cameras. The Egypt IoT & AI Challenge provided 3D printing and parts.

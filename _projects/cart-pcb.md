---
title: Ducky Cart circuit board
year: 2025
type: Robotics and hardware
summary: The custom board that runs the smart cart. It plugs onto a Raspberry Pi 5 and replaces a tangle of jumper wires with one connector for power, weight, lights and battery monitoring.
why: "One plug-in board replaces loose wires, so the weight readings are steadier and a cart is quick to repair."
links:
  - { icon: cart, label: The cart, url: "/projects/ducky-cart/" }
featured: 3
demo: pcb
image: ../media/cart-pcb.webp
alt: The assembled dark blue circuit board with white connectors, green terminals and a duck in a shopping cart printed on it
result: Used in the winning cart
role: PCB design
team: Part of Ducky Cart
design: https://oshwlab.com/anton0ashraf/ducky-cart-pi5-hat
highlights:
  - { icon: layers, value: 2 versions, label: "84 × 84 mm, then 84 × 57 mm" }
  - { icon: check, value: A third smaller, label: "by sharing one amplifier, not four" }
  - { icon: bolt, value: 4 circuits, label: "power, weight, lights, battery" }
  - { icon: cpu, value: 1 connector, label: 40 pins onto the Raspberry Pi }
facts:
  Fits: Raspberry Pi 5
  Input: 12 V battery and 5 V, 5 A
model:
  name: pcb
  note: Laid out after the real second version, with a Raspberry Pi 5 below.
  parts:
    - { at: hx, name: HX711 amplifier, text: "Turns the tiny load cell signal into a 24-bit number. Version one needed four of these." }
    - { at: cells, name: Load cell connectors, text: "Four locking JST plugs, all wired in parallel to the one amplifier." }
    - { at: adc, name: MCP3008 converter, text: "Lets the Raspberry Pi, which has no analog inputs, measure the battery through a voltage divider." }
    - { at: driver, name: Light driver, text: "Three small 2N2222 transistors switch three IRF1010 MOSFETs, one each for red, green and blue." }
    - { at: power, name: 5 V input and protection, text: "Powers the Raspberry Pi through its pins. A resettable fuse trips on a fault and recovers by itself." }
    - { at: volt, name: 12 V input, text: "Straight from the battery, for the light strip and the battery monitor." }
    - { at: header, name: 40-pin header, text: "The only connection to the Raspberry Pi, so a cart can be fitted or repaired in seconds." }
    - { at: pi, name: Raspberry Pi 5, text: "Sits underneath and runs the cart's software." }
related: [ducky-cart, ball-and-beam]
tech:
  EasyEDA: Schematics and board layout
  Raspberry Pi: The board follows its HAT add-on format
  Load cells: Four, read through one HX711 amplifier
  Python: Reads every sensor on the board
media:
  - { src: cart-pcb-labels.webp, alt: "Labeled render of the board: 5 V input, protection, 40-pin header, battery converter, light output, HX711, 12 V input and load cell inputs", caption: What each part of the board does. }
  - { src: cart-pcb-v1.webp, alt: Square red board layout measuring 84.9 by 84.3 millimeters, caption: "Version one, with four separate amplifiers." }
  - { src: cart-pcb-v2.webp, alt: Blue board layout measuring 84.2 by 56.9 millimeters, caption: "Version two, with one amplifier. It matches the width of the Raspberry Pi." }
  - { src: cart-pcb-pi.webp, alt: "The board mounted on a Raspberry Pi 5 and wired to a voltage converter, next to an empty board", caption: "Mounted on the Raspberry Pi, with the 5 V converter and a spare board." }
  - { src: cart-pcb-led.webp, alt: Schematic with three transistors and three MOSFETs driving an LED strip, caption: The light driver. }
  - { src: cart-underside.webp, alt: The underside of the shopping cart with the board and battery wired in place, caption: In place under the cart. }
---

**The problem.** The first prototype was wired on breadboards. Jumper wires came loose whenever the cart moved, added electrical noise to the weight readings and made faults hard to find.

**Version one** put every circuit on a single board, with one HX711 amplifier per load cell. It worked on paper, but at 84 by 84 mm it was too big for the space under the cart.

**Version two** wires all four load cells in parallel to one amplifier. The weight comes out the same wherever an item sits, and the board shrank by a third, to the width of the Raspberry Pi.

**How the circuits work**

- **Lights.** The strip needs 12 V, far more than a Raspberry Pi pin can switch. Each color has a small transistor that controls a power MOSFET, with a 10 kΩ resistor holding the gate steady.
- **Battery.** Two resistors divide up to 12.6 V down to under 3.3 V, and a small capacitor smooths it before the converter reads it.
- **Protection.** The resettable fuse and capacitors next to each chip keep the supply clean, since weight signals and switching lights share one board.

---
title: Networks and sockets
year: 2024
type: Systems
summary: A wide-area network for a mock bank branch, and client-server programs over TCP and UDP.
why: "Departments stay separate on one network, and the devices are managed over encrypted connections."
repo: https://github.com/AntonAshraf/Network-Config-and-Sockets
role: Developer
highlights:
  - { icon: server, value: "3 networks", label: "joined into one wide-area network" }
  - { icon: layers, value: "3 VLANs", label: "management, marketing and accounting" }
  - { icon: code, value: "TCP and UDP", label: "both servers written in Python" }
prints:
  - title: "TCP client and server, from a real run"
    text: |
      server   Listening on 0.0.0.0:5000...
      server   Accepted connection from 127.0.0.1:58878
      client   Enter a string (or 'exit' to quit): hello
      client   Reversed string: olleh
tech:
  Cisco Packet Tracer: Network design and simulation
  Cisco IOS: VLANs, routing and SSH access
  Python: Client and server programs
  Sockets: TCP and UDP communication
---

The network joins three LANs, with VLANs for management, marketing and accounting, static routing between them, and secured device access over SSH. The second part implements client and server communication with sockets.

**Client and server.** The TCP server starts a new thread for every client, so several can connect at once. The UDP version does the same job without a connection.

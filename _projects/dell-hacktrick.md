---
title: Dell HackTrick solution
year: 2023
type: Vision and AI
summary: An agent that finds its way through a maze and rescues children by solving security riddles. Placed 7th of more than 250 teams in Dell's hackathon.
why: "We tested two learning approaches, saw they would not finish training in time, and switched to a solver that placed 7th."
video: https://drive.google.com/file/d/1LxfVQ65y8XL_YCMNslwYWoG3N1_UGquq/view
post: https://www.linkedin.com/posts/anton-ashraf_delltechnologies-hackathon-hacktrick-activity-7045016044549095426-_ljc
facts:
  Result: "7th of 250+ teams"
  Team: Digital Squad
repo: https://github.com/OmarAhmed-A/DigitalSquad
award: true
result: 7th of 250+ teams, Best Spirit Team
role: Problem-solving team
team: Digital Squad
highlights:
  - { icon: trophy, value: "7th place", label: "of more than 250 teams" }
  - { icon: lock, value: "4 riddles", label: "captcha, login token, cipher, network capture" }
  - { icon: award, value: "Best Spirit", label: "team award" }
tech:
  Python: Maze agent and riddle solvers
  PyTorch: Deep Q-network trained during the first attempt
  Jupyter: Training and evaluation notebooks
media:
  - src: hacktrick.webp
    alt: Team Digital Squad receiving the Best Spirit award at Dell HackTrick
    caption: Best Spirit Team award, 2023.
---

We began with reinforcement learning, first with an existing library and then with a deep Q-network written from scratch in PyTorch. The training did not converge, so we switched to an algorithmic solver, and that is what we submitted.

Rescuing each child also meant solving a cybersecurity riddle, handled by our security group. We won Best Spirit Team as well.

**How the final solver works.** It reads the maze, finds the shortest path to each child and then to the exit. At every child it solves one of four riddles: reading a captcha, editing a signed login token (JWT), breaking a cipher, or finding a flag in a network capture.

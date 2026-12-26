---
title: C compiler and SIC assembler
year: 2023
type: Systems
summary: A small compiler for C while loops, built phase by phase, and an assembler for the SIC teaching computer.
repo: https://github.com/AntonAshraf/C-Compiler
tech:
  C++: Lexer, syntax tree and LR parser
  C: The SIC assembler
  Assembly: Example SIC programs
---

The compiler splits source code into tokens, builds a syntax tree, parses it with a shift-reduce parser and generates assembly. The assembler reads SIC assembly, builds the symbol table and writes the object program.

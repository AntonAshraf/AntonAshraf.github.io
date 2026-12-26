---
title: C compiler and SIC assembler
year: 2023
type: Systems
summary: A small compiler for C while loops, built phase by phase, and an assembler for the SIC teaching computer.
why: "Every stage between source code and object code is visible, so each step can be checked."
repo: https://github.com/AntonAshraf/C-Compiler
cover: false
role: Compiler phases and assembler
highlights:
  - { icon: layers, value: "3 phases", label: "tokens, syntax tree and parser" }
  - { icon: code, value: "19 grammar rules", label: "drive the shift-reduce parser" }
  - { icon: cpu, value: "SIC assembler", label: "a second program, in C" }
prints:
  - title: "Syntax tree for a while loop, from a real run"
    text: |
      while (a < b) { x = z++ -y*2 + 3; ... }
      
      Statement
        WhileLoop
          Expression
            Identifiers: a
            comparison: <
            Identifiers: b
          CompoundStatement
            Statements
              Statement
                Expression Statement
                  Identifiers: x
                  assignment: =
  - title: "The assembler places each instruction and builds the symbol table"
    text: |
      0        LDA  ZERO            LOOP    6
      3        STA  INDEX           INDEX   21
      6  LOOP  LDX  INDEX           ALPHA   24
      9        LDA  ZERO            ZERO    150
      C        STA  ALPHA,X         K300    153
tech:
  C++: Lexer, syntax tree and LR parser
  C: The SIC assembler
  Assembly: Example SIC programs
---

The compiler splits source code into tokens, builds a syntax tree, parses it with a shift-reduce parser and generates assembly. The assembler reads SIC assembly, builds the symbol table and writes the object program.

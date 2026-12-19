---
number: 1
title: "Count the words in hundreds of files at once"
description: "A short Python script shares the files between your computer's processors and puts the results in one spreadsheet."
cover: "Count words in 100s of files at once"
date: 2026-12-19
tool: Python
pattern: split
related:
  - https://dagaledattatray.github.io/python.html
  - https://www.youtube.com/watch?v=33llzc9MS_0
needs: "Python on your computer and a folder of text files."
steps:
  - ["It finds your files", "Everything in one folder"]
  - ["It shares them out", "Several at the same time"]
  - ["It counts each one", "The part you can change"]
  - ["It joins the results", "One row per file"]
code: split.py
---

## Set it up

1. Install Python, then save the code as split.py.
2. Put your text files in a folder called documents, next to split.py.
3. Open a terminal in that place and run python3 split.py. On Windows, use py split.py.
4. Open summary.csv. When it works, change count_words to the job you need.

## What can go wrong

- One bad file stops everything. Try five files before you try 500.
- The pieces come back in the wrong order. This code keeps the order of the file names.
- Splitting a tiny job can make it slower. Use this when one run takes minutes, not seconds.

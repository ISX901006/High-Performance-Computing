# High-Performance Computing and Simulation

Interactive study notes for an introductory HPC course (NTU MH6543), covering performance models, shared memory, OpenMP, data partitioning and MPI. The notes are written in **Traditional Chinese with English technical terms** and ship as one self-contained HTML file. Every topic comes with diagrams, and many code examples are given in both C and Python.

**[Read the notes online](https://claude.ai/artifact/86jRTeMpGKg1RDWxSxqprS)**, or download [`index.html`](index.html) and open it in a browser.

![Flynn's taxonomy explained with four small diagrams](docs/screenshot.png)

## What is covered

| Chapter | Topics |
|---|---|
| Prerequisites | How HPC is used in industry, processes and threads, cache, latency and bandwidth, reading C, finite differences, eigenvalues |
| L1 Parallel computing and performance models | Flynn's taxonomy, speedup, efficiency, Amdahl's law, Gustafson's law, roofline model |
| L2 Linux and development tools | GCC stages, Makefile, shell scripts, PBS job scripts |
| L3 Shared memory | NUMA, cache coherence, MESI and MOESI, false sharing, SMT |
| L4 OpenMP | Race conditions, synchronization, reduction, variable scoping, scheduling, tasks, thread affinity |
| L5 OpenMP exercises | Three worked problems, each with two variations |
| L6 Data partitioning | Block, cyclic and block-cyclic layouts, graph, spectral and multilevel partitioning |
| L5 Networks and MPI | Message cost, topologies, point-to-point and collective communication, deadlock |
| Quick reference | Formulas, OpenMP and MPI cheat sheets, glossary, common mistakes |

The course has two lectures numbered 5, so the second one (networks and MPI) follows L6. CUDA and multi-GPU chapters are planned.

Each chapter ends with a short takeaway that links it to the previous and next chapters. The notes also include 14 interactive figures, such as an Amdahl and Gustafson calculator, a roofline plot, a MOESI simulator and an MPI deadlock demo.

## Repository layout

```
index.html     Built page. Do not edit it directly.
chapters/      Source text, one HTML fragment per chapter
js/            Interactive figures, one file per chapter, plus shared helpers in core.js
code/          C and Python examples (l6/ partitioning, mpi/ MPI, proj/ Makefile and shell)
style.css      Page styles
build.mjs      Build script: renders math, highlights code, draws diagrams
```

## Build the page

You need Node.js. The committed page was built with version 22.

```bash
npm install
npm run build
```

The build stops if a formula has a syntax error or a graph diagram refers to a missing node.

## Run the examples

The examples were run on 4-core x86-64 Linux with GCC 13.3, Open MPI 4.1.6 and Python 3.13.

```bash
# OpenMP, C
gcc -O2 -fopenmp code/pi_scaling.c -o pi_scaling -lm
./pi_scaling

# MPI, C (on Ubuntu: apt install openmpi-bin libopenmpi-dev)
mpicc -O2 code/mpi/pi_mpi.c -o pi_mpi -lm
mpirun -n 4 ./pi_mpi

# Python
pip install numpy numba pyomp mpi4py
python code/pi_scaling.py
mpirun -n 4 python code/mpi/pi_mpi.py
```

Timings depend on the machine, so yours will differ from those in the notes.

Some examples are **wrong on purpose** to show a bug:

- `q1_race.c`, `race_visible.c` and `j_shared.c` have data races.
- `intdiv.c` loses the fraction in an integer division.
- `mpi/ring.c` can deadlock when messages are large. `mpi/ring_fix.c` is the corrected version.
- `proj/buggy.sh` has three shell mistakes. `proj/fixed.sh` is the corrected version.

The PBS script `proj/job.pbs` has not been tested on a real cluster.

## Add a chapter

1. Create `chapters/<id>.html` with `<section class="view" id="<id>">` as the outer element. Add `js/<id>.js` if the chapter has interactive figures.
2. Add an entry to the `chapters` list in `build.mjs`. The navigation and course map update themselves.
3. End the chapter with a takeaway box, and update the "next chapter" part of the previous one.
4. Add the new formulas and common mistakes to `chapters/sheet.html`, then rebuild.

The custom tags for code, diagrams and glossary terms are documented in the comments in `build.mjs`.

## Notes

These are unofficial study notes. The lecture slides are not included because they belong to the course. Where the notes correct something in the slides, both the original and the correction are shown.

Math is rendered with [KaTeX](https://katex.org/) and code is highlighted with [highlight.js](https://highlightjs.org/).

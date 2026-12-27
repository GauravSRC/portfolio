---
title: Low-latency inference for peptide sequencing
summary: I traced Casanovo’s bottleneck to sequential decoding, tested a parallel alternative and helped move beam scoring onto the GPU.
category: Scientific ML
role: GSoC Contributor
team: OpenMS
dates: May – Aug 2026
featured: 1
study: true
status: Research and upstream contributions
tools: [PyTorch, CUDA, Mass spectrometry]
repository: https://github.com/GauravSRC/optimized_profiled_jupyter_notebooks_and_simulation_zip
report: https://gist.github.com/GauravSRC/3b255b89e65e1acd1b83b368ee665ba8
sources:
  - label: GSoC project
    url: https://summerofcode.withgoogle.com/programs/2026/projects/ogwhB7zA
  - label: "Casanovo #651"
    url: https://github.com/Noble-Lab/casanovo/pull/651
  - label: "Casanovo #582"
    url: https://github.com/Noble-Lab/casanovo/pull/582
checked: "2026-12-27"
---
## Where the time went

A mass spectrometer can acquire another spectrum while a model is still predicting the previous peptide. During Google Summer of Code with OpenMS, I wanted to know which parts of Casanovo could keep up with that stream. I started with a single spectrum because waiting to fill a batch can itself delay a decision.

Profiling the autoregressive (AR) model put about 97% of model time in the decode loop at batch size one. Each new amino acid depends on earlier predictions. Even a fast GPU spends time waiting for the host to launch the next set of operations.

## Timing a parallel decoder

I tested the cost of predicting positions in parallel. I traced breaks in the compiled graph to data-dependent operations in the encoder, including a nested-tensor check that synchronized with the host. With the check disabled in the experiment, I could capture the forward pass as one CUDA graph.

**Architectural latency only.** On an NVIDIA L4 at batch size one, the notebooks report 377 ms per spectrum for AR beam search and 4.47 ms for the optimized parallel path (about 84×). I patched an **AR-trained checkpoint** to run non-autoregressively. Neither amino-acid nor peptide accuracy was measured. This comparison cannot establish a usable sequencing speedup.

The profiling setup used Casanovo 5.0.0, PyTorch 2.7.1 and the [multi-enzyme test spectra](https://zenodo.org/records/12587317). An important distinction for a streaming instrument is the time a spectrum spends waiting in a queue. I also simulated arrivals to study that delay separately.

## What reached Casanovo

For [pull request #651](https://github.com/Noble-Lab/casanovo/pull/651), I adapted vectorization work by [haleelsada](https://github.com/haleelsada/casanovo_cpu/commit/37d9ea2). I deferred CPU transfers of finished scores and let the scoring function accept tensors while retaining its NumPy interface. This path keeps sequential beam search.

The PR reports **autoregressive throughput** on an NVIDIA L4 with 5,000 spectra per measurement. The before and patched columns show spectra per second for the same batch size. Each ratio covers the bundle of patches tested in the PR.

| Batch | Before | Patched | Ratio |
| ---: | ---: | ---: | ---: |
| 8 | 14.1 | 14.7 | 1.04× |
| 32 | 43.1 | 46.4 | 1.08× |
| 128 | 81.5 | 91.2 | 1.12× |
| 512 | 97.5 | 110.7 | 1.14× |

In a separate [scan identifier change](https://github.com/Noble-Lab/casanovo/pull/582), I preserved instrument-assigned MGF scan numbers in mzTab output so a prediction can be traced back to its spectrum.

## The next experiment

I would first establish an accuracy baseline on labeled spectra. Then I’d train a parallel student using sequence-level distillation from the AR teacher and compare both peptide and amino-acid recovery at matched latency budgets. Until that evaluation exists, the timing experiment answers only how much computation the architecture requires.

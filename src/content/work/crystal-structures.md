---
title: Learning representations of crystal structures
summary: I encoded 6,765 binary compounds as 3D grids and studied how well models could reconstruct a crystal or generate one from a target band gap.
category: Scientific ML
role: Research Intern
team: IISc Bangalore
dates: May – Jul 2025
featured: 2
study: true
status: Internship research
tools: [3D CNNs, Autoencoders, Conditional GANs]
checked: "2026-12-28"
---
## Two descriptions of a crystal

A crystal is described by both its repeating cell and the arrangement of atoms inside it. At the Indian Institute of Science in Bangalore, I studied how a model could learn both descriptions. A plausible arrangement of sites can still sit inside the wrong cell, so I evaluated the two outputs separately.

## From structures to voxels

I curated 6,765 binary compounds from the Materials Project API, filtering on energy above the convex hull, formation energy and structural stability. I converted the structures to three-dimensional grids so a convolutional model could learn spatial patterns from neighboring voxels.

Voxelization makes a regular input for a 3D network, but it raises a practical question. How much detail survives discretization? I used an autoencoder to test how well the encoded representation could recover the input sites, alongside regression of the lattice parameters.

## Conditioning on a band gap

I then implemented a dual conditional generative adversarial network (CGAN). The conditioning signal was a target band gap. The model had to generate sites and lattice parameters with that property as context. Many structures can share a similar band gap, making this a different task from reconstructing an observed crystal.

## Evaluating each task

These are the results recorded during my internship. R² measures fit to the reference values. The reconstruction error is reported separately on the original evaluation scale.

| Model | Target | Reported result |
| --- | --- | ---: |
| 3D autoencoder | Site reconstruction | RMSE ≈ 0.005 |
| 3D autoencoder | Lattice regression | R² > 0.99 |
| Conditional GAN | Sites | R² ≈ 0.96 |
| Conditional GAN | Lattice | R² ≈ 0.63 |

The gap between the two conditional results makes lattice generation the first place I would investigate. The autoencoder had access to the input structure, so its lattice score cannot stand in for the generative model’s performance.

## Physical validity

These metrics measure agreement with reference structures. They leave stability and the realized electronic properties of generated candidates unresolved. I would next test geometric validity, relax the generated structures and independently recompute their band gaps. I have no experimental confirmation of new materials to report.

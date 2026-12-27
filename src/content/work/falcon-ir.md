---
title: FALCON-IR thermal-to-satellite geolocation
summary: We built an offline pipeline that matches thermal camera frames to satellite maps when a UAV has no satellite navigation signal.
category: Computer vision
role: Team co-developer
team: Inter IIT Tech Meet 15.0
featured: 3
study: true
status: ideaForge challenge
tools: [LoFTR, TensorRT, Jetson]
checked: "2026-12-27"
---
## Matching across sensors

For the ideaForge challenge at Inter IIT Tech Meet 15.0, our team needed to localize a UAV offline without GNSS. Each input was a 320 × 256 long-wave infrared frame, a CartoSat-3 panchromatic map and an initial location estimate within ±5 km.

A warm roof can appear bright in thermal imagery and dark in the satellite map. Matching intensities directly is unreliable. I co-developed the localization pipeline with the team. The architecture and results here describe our joint work.

## A coarse search and a geometric check

We split the problem into finding a promising map region and testing whether its geometry fit the camera view. That kept expensive point matching focused on a smaller area.

1. **Represent the scene.** MIND descriptors and Log-Gabor features emphasize local structure across sensing modalities.
2. **Search the map.** A dual-CNN pipeline uses FFT-based masked normalized cross-correlation to score candidate alignments.
3. **Refine correspondences.** Fine-tuned LoFTR and XoFTR match features between the frame and candidate map regions.
4. **Estimate pose.** A four-degree-of-freedom perspective-n-point solver turns correspondences into a pose. Lucas–Kanade and MIND tracking, plus a tilted-view fallback, give the pipeline alternatives when a direct match is weak.

## Two locations, two devices

The challenge evaluated 500 frames per location on a 15 W Jetson Orin NX. The middle column shows challenge points out of 5,000. The last column comes from a **separate Orin Nano timing run**.

| Location | NX score | NX wrong fixes | Nano time/frame |
| --- | ---: | ---: | ---: |
| Dahisar | 4,371 / 5,000 | 4 | 8.23 s |
| Pokhran | 3,507 / 5,000 | 0 | 10.69 s |

Pokhran had fewer wrong fixes and still earned fewer points. The challenge score alone cannot tell us how often the system could confidently return a location. On the Nano, processing took several seconds per frame, too slow for real-time tracking.

## Where I’d test next

I would break down the errors by camera tilt and scene texture, then report how often the system abstains alongside the error on accepted fixes. Two challenge sequences leave performance in other terrain and thermal conditions open.

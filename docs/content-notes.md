# Content notes

The page was checked against the project manuscript on 6 December 2026. The author order is supplied by the project owner. Institutional affiliations and contribution symbols are not inferred.

## Evaluation data

Tool order: phone, marker, scissors, spray bottle, pliers, wrench.

| Setting | FIRE per-tool success (%) | FIRE mean | GfR mean |
| --- | --- | --- | --- |
| Isaac Lab | 99.9, 100.0, 90.7, 99.2, 92.8, 100.0 | 97.1 | 76.2 |
| MuJoCo | 93.3, 67.4, 72.1, 67.5, 85.4, 95.2 | 80.1 | 62.5 |
| Real robot | 100, 50, 40, 70, 80, 90 | 71.7 | 36.7 |

Real-world evaluation uses ten trials per tool: 43 successes in 60 trials. In-domain ablation means: direct distillation 50.2%, reference-wise specialists without RL 49.7%, object-wise specialists with RL 66.0%, and FIRE 97.1%.

## Scope

- 76 demonstrations across six tool geometries.
- Training uses human motion capture and a glove. Deployment uses robot observations, object pose estimates, and object identity; no reference trajectory or explicit goal is supplied.
- A UR10e arm and 20-joint WUJI2 hand run the policy at 30 Hz. Four cameras and FoundationPose provide object pose estimation.
- Demonstrations show reorientation of 3D-printed tool shapes from an object already held in the hand. They do not establish autonomous pickup or force-intensive tool use.
- The four supplied videos contain separate rollouts in a four-panel layout. Original dimensions, frame rate, timing, and visual content are preserved.
- Unseen tools and substantially different initial grasps remain limitations. No publication venue or acceptance status is asserted.

The website is public-facing. The manuscript files and research implementation are intentionally excluded.

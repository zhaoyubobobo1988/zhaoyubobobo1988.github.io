# Data augmentation showcase draft

Local route: `/#/projects/flood-augmentation`.

This is a portfolio draft, not a live frontend for the augmentation service. It
does not call any private service or database. Existing portfolio changes and
the original resume PDF are preserved. No deployment is performed.

## Asset provenance

Files are copied without image modification. Project-relative paths below are
under `D:/code/flooddataaugmentation`; the hydrograph is a user-supplied capture.

| Public asset | Original relative path |
| --- | --- |
| `hydrograph-system.png` | User attachment `codex-clipboard-16674d99-7b0c-4fc4-8ab6-d4be3cbca0a2.png`, supplied on 2026-09-23 (2551 x 1280) |
| `data-table.png` | `docs/assets/images/table.png` |
| `model-parameters.png` | `docs/assets/images/parameter_setting.png` |
| `rainfall-method.png` | `paper/figures/generated/figure3_step1_rainfall_scenarios_zh_v1_preview.png` |

The hydrograph screenshot is supplied by the user as the actual system UI. It
replaces the older documentation chart and retains the complete image, including
the parameter panel and event list. Its original capture date and code revision
are not established. The displayed metrics describe individual events and are
not evidence of overall project performance or improvements.

The data-editing and model-configuration screenshots remain historical
documentation assets. The rainfall diagram uses illustrative data, not observed
events or measured experimental results.

## Text sources

- `docs/usage.md`
- `docs/development/RabbitMQ消息队列设计.md`
- `docs/development/Worker可靠性修复记录.md`
- `paper/figures/generated/figure3_step1_rainfall_scenarios_v1_notes.md`

Source documents remain in the original project. They are not copied into the
public website. Engineering descriptions represent documented system behavior,
not verified personal authorship or a claim that regression tests passed.

## Missing material shown in the draft

- End-to-end recording from editing through results.
- Verified individual contribution boundaries and code references.
- Reproducible reliability checks and actual outcomes.
- Experimental and performance data, with context and methodology.
- Remaining current UI captures, capture dates, code revision, and public-release
  review. The actual rainfall/runoff screen has been supplied.

## Preview checks

Run `npm run build`. Verify the portfolio-to-detail link and return navigation,
gallery tabs (including keyboard arrows), image modal and Escape behavior,
architecture tabs, disclosure sections, and the five visible missing items.
Check desktop, tablet and mobile sizes for clipping and horizontal overflow.

### Verification on 2026-09-23

- Type checking and production build passed using the bundled Node v24.19.0.
- System Node v24.12.0 aborted during Vite bundling with Windows native exit
  code `-1073740791`; no project source workaround was applied.
- Browser checks covered 1280, 1920, 768, 390 and 360 CSS-pixel widths.
  No horizontal content overflow was found on the detail page.
- Gallery click/keyboard navigation, image modal opening and Escape closing,
  flow click/keyboard navigation, disclosure expansion, section navigation,
  and portfolio-to-detail/return navigation passed.
- All four selected source images rendered. The recording remains explicitly
  unavailable, and five missing-material entries are displayed.
- Browser console had no errors or warnings during the preview checks.
- `git diff --check` passed. Existing resume and unrelated assets were preserved.
- Dependency installation reported five existing dependency advisories
  (one moderate, four high). This task did not upgrade the existing Vite stack.
- No augmentation service, live model, database, reliability regression suite,
  deployment, or remote push was run as part of this portfolio-only task.

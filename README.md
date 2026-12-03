# System Monitor Dashboard

A lightweight, responsive system monitoring dashboard built with vanilla **HTML5**, **CSS3**, and **JavaScript**. It simulates real-time **CPU**, **RAM**, and **Storage** usage, evaluates overall system health through an intelligent insight banner, and triggers dismissible toast alerts when resources enter critical thresholds.

**Live Demo:** https://prashantydv2007.github.io/System-monitor/

> **Note:** All resource metrics are simulated in the browser (`script.js`) for UI and analytics demonstration rather than reading live host OS telemetry.

## Preview

![System Monitor Dashboard](assets/screenshot.png)

## Features

- **Real-Time Simulated Telemetry:** Updates CPU, RAM (`16 GB` default), and Storage (`512 GB` default) every `1.5` seconds with realistic fluctuations and periodic load spikes.
- **Intelligent Insight Engine:** Evaluates combined CPU, RAM, and Storage levels to display human-readable diagnostics and update the global header status (`Online & Healthy`, `Moderate Load`, `Critical Warning`, `System Overload`).
- **Threshold-Based Visual Feedback:** Dynamically transitions progress bars, status indicators, and glassmorphic card accents across healthy (green), warning (amber), and critical (red) states.
- **Smart Alert Toasts:** Fires non-spamming critical notifications with a `5%` cooldown hysteresis, duplicate-toast prevention, manual close controls, and an `8`-second auto-dismiss timer.
- **Automatic Storage Cleanup Simulation:** After remaining at critical storage capacity (`95%+`) for several ticks, the simulation reclaims temporary space automatically so continuous sessions do not stay permanently locked at `100%`.
- **Responsive & Accessible UI:** Adapts cleanly across desktop and mobile viewports and includes `progressbar` ARIA attributes, live regions (`aria-live`), and keyboard-accessible dismiss buttons.

## Resource Thresholds

Configured in `THRESHOLDS` inside [`script.js`](script.js):

| Metric | Healthy | Warning | Critical |
| :--- | :--- | :--- | :--- |
| **CPU Usage** | `< 60%` | `60% – 79%` | `>= 80%` |
| **RAM Usage** | `< 70%` | `70% – 84%` | `>= 85%` |
| **Storage** | `< 80%` | `80% – 94%` | `>= 95%` |

## Project Structure

```text
System-monitor/
├── assets/
│   └── screenshot.png   # Dashboard preview screenshot
├── index.html           # Semantic dashboard layout, metric cards, and alert container
├── style.css            # Dark glassmorphic theme, status classes, animations, and responsive grid
├── script.js            # Metric simulation, threshold evaluation, insights, and toast alert logic
└── README.md            # Project documentation
```

## Getting Started

No build tools, package managers, or backend servers are required.

### Option 1: Open Directly
1. Clone the repository:
   ```bash
   git clone https://github.com/prashantydv2007/System-monitor.git
   cd System-monitor
   ```
2. Open `index.html` in any modern web browser.

### Option 2: Serve Locally
Run any static file server from the project root, for example with Python:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

> **External Asset Note:** `index.html` loads the `Inter` font from Google Fonts; if viewed offline, the dashboard automatically falls back to the system `sans-serif` font.

## Customization

- **Thresholds & Capacities:** Edit `THRESHOLDS`, `state.maxRamGB`, and `state.maxStorageGB` in [`script.js`](script.js).
- **Update Interval & Alert Timing:** Adjust the `1500` ms `setInterval` cadence or `ALERT_AUTO_DISMISS_MS` (`8000` ms) in [`script.js`](script.js).
- **Theme Colors:** Update CSS custom properties (`--bg-dark`, `--card-bg`, `--color-good`, `--color-warning`, `--color-critical`) under `:root` in [`style.css`](style.css).

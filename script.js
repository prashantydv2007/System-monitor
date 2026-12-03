/**
 * System Monitoring Dashboard Logic
 * Handles real-time simulation of CPU, RAM, and Storage metrics,
 * intelligently analyzes the data for insights, and manages visual alerts.
 */

// Configuration thresholds (percentage)
const THRESHOLDS = {
    cpu: { warning: 60, critical: 80 },
    ram: { warning: 70, critical: 85 },
    storage: { warning: 80, critical: 95 }
};

const STATUS_CLASSES = ['status-good', 'status-warning', 'status-critical'];
const ALERT_COOLDOWN_OFFSET = 5;
const ALERT_AUTO_DISMISS_MS = 8000;
const TOAST_EXIT_ANIMATION_MS = 400;
const STORAGE_CRITICAL_TICKS_BEFORE_CLEANUP = 5;

// State variables for metrics
const state = {
    cpu: 25,
    ram: 45,
    storage: 75,
    maxRamGB: 16,
    maxStorageGB: 512
};

let storageCriticalTicks = 0;

// Keeps track of active alerts to prevent spamming
const activeAlerts = {
    cpu: false,
    ram: false,
    storage: false
};

// DOM Elements
const elements = {
    cpu: {
        val: document.getElementById('cpu-value'),
        bar: document.getElementById('cpu-bar'),
        card: document.getElementById('cpu-card')
    },
    ram: {
        val: document.getElementById('ram-value'),
        bar: document.getElementById('ram-bar'),
        details: document.getElementById('ram-details'),
        card: document.getElementById('ram-card')
    },
    storage: {
        val: document.getElementById('storage-value'),
        bar: document.getElementById('storage-bar'),
        details: document.getElementById('storage-details'),
        card: document.getElementById('storage-card')
    },
    insight: {
        text: document.getElementById('insight-text'),
        panel: document.getElementById('insights-panel')
    },
    statusDot: document.getElementById('global-status-dot'),
    statusText: document.getElementById('global-status-text'),
    alertContainer: document.getElementById('alert-container')
};

// Utility to get random number within a range
const getRandom = (min, max) => Math.random() * (max - min) + min;

// Apply a single semantic status class ('good' | 'warning' | 'critical')
function setStatusClass(element, status) {
    element.classList.remove(...STATUS_CLASSES);
    element.classList.add(`status-${status}`);
}

// Evaluate status level using the exact displayed rounded percentage
function getMetricStatus(roundedValue, type) {
    if (roundedValue >= THRESHOLDS[type].critical) return 'critical';
    if (roundedValue >= THRESHOLDS[type].warning) return 'warning';
    return 'good';
}

// Simulation loop
function simulateMetrics() {
    // CPU fluctuates dynamically with occasional demonstration spikes
    const cpuDelta = getRandom(-15, 15);
    state.cpu = Math.max(2, Math.min(100, state.cpu + cpuDelta));
    if (Math.random() > 0.92) {
        state.cpu = getRandom(82, 98);
    }

    // RAM fluctuates gradually with mild mean-reversion when elevated
    const ramDelta = state.ram > 75 ? getRandom(-5, 2) : getRandom(-3, 3.5);
    state.ram = Math.max(10, Math.min(100, state.ram + ramDelta));
    if (Math.random() > 0.95) {
        state.ram = getRandom(86, 95);
    }

    // Storage creeps up gradually, spikes rarely, and simulates log/temp cleanup after critical load
    if (Math.round(state.storage) >= THRESHOLDS.storage.critical) {
        storageCriticalTicks += 1;
        if (storageCriticalTicks >= STORAGE_CRITICAL_TICKS_BEFORE_CLEANUP) {
            state.storage = getRandom(70, 76);
            storageCriticalTicks = 0;
        } else {
            state.storage = Math.min(100, state.storage + getRandom(0, 0.4));
        }
    } else {
        storageCriticalTicks = 0;
        if (Math.random() > 0.75) {
            state.storage = Math.min(100, Math.max(40, state.storage + getRandom(-0.2, 0.5)));
        }
        if (Math.random() > 0.98 && state.storage < 80) {
            state.storage = 96;
        }
    }

    updateUI();
    analyzeSystem();
}

// Update the DOM based on current metrics
function updateUI() {
    const cpuPct = Math.round(state.cpu);
    const ramPct = Math.round(state.ram);
    const storagePct = Math.round(state.storage);

    // --- CPU ---
    elements.cpu.val.textContent = `${cpuPct}%`;
    elements.cpu.bar.style.width = `${cpuPct}%`;
    elements.cpu.bar.setAttribute('aria-valuenow', String(cpuPct));
    updateMetricVisuals(elements.cpu.bar, elements.cpu.card, cpuPct, 'cpu');

    // --- RAM ---
    elements.ram.val.textContent = `${ramPct}%`;
    elements.ram.bar.style.width = `${ramPct}%`;
    elements.ram.bar.setAttribute('aria-valuenow', String(ramPct));
    updateMetricVisuals(elements.ram.bar, elements.ram.card, ramPct, 'ram');

    const currentRamGB = ((ramPct / 100) * state.maxRamGB).toFixed(1);
    elements.ram.details.textContent = `${currentRamGB} GB / ${state.maxRamGB} GB`;

    // --- Storage ---
    elements.storage.val.textContent = `${storagePct}%`;
    elements.storage.bar.style.width = `${storagePct}%`;
    elements.storage.bar.setAttribute('aria-valuenow', String(storagePct));
    updateMetricVisuals(elements.storage.bar, elements.storage.card, storagePct, 'storage');

    const currentStorageGB = ((storagePct / 100) * state.maxStorageGB).toFixed(0);
    elements.storage.details.textContent = `${currentStorageGB} GB / ${state.maxStorageGB} GB`;
}

// Map percentage to bar color and card status class
function updateMetricVisuals(barElement, cardElement, roundedValue, type) {
    const status = getMetricStatus(roundedValue, type);
    barElement.style.backgroundColor = `var(--color-${status})`;
    barElement.style.boxShadow = `0 0 10px var(--glow-${status})`;
    setStatusClass(cardElement, status);
}

// Intelligent Layer: Analyze state and generate human-readable insights & alerts
function analyzeSystem() {
    const cpuPct = Math.round(state.cpu);
    const ramPct = Math.round(state.ram);
    const storagePct = Math.round(state.storage);

    const criticalConditions = [];
    const warningConditions = [];

    if (cpuPct >= THRESHOLDS.cpu.critical) criticalConditions.push('critical_cpu');
    else if (cpuPct >= THRESHOLDS.cpu.warning) warningConditions.push('warning_cpu');

    if (ramPct >= THRESHOLDS.ram.critical) criticalConditions.push('critical_ram');
    else if (ramPct >= THRESHOLDS.ram.warning) warningConditions.push('warning_ram');

    if (storagePct >= THRESHOLDS.storage.critical) criticalConditions.push('critical_storage');
    else if (storagePct >= THRESHOLDS.storage.warning) warningConditions.push('warning_storage');

    // Handle Alerts
    handleAlerts(
        cpuPct,
        THRESHOLDS.cpu.critical,
        'cpu',
        'High CPU Load',
        `CPU usage has reached ${THRESHOLDS.cpu.critical}%+. System may become unresponsive.`
    );
    handleAlerts(
        ramPct,
        THRESHOLDS.ram.critical,
        'ram',
        'Low Memory',
        `RAM usage is at or above ${THRESHOLDS.ram.critical}%. Consider closing unused applications.`
    );
    handleAlerts(
        storagePct,
        THRESHOLDS.storage.critical,
        'storage',
        'Storage Full',
        `Storage usage is at or above ${THRESHOLDS.storage.critical}%. Clean up files soon.`
    );

    // Insights logic
    if (criticalConditions.length === 0) {
        if (warningConditions.length > 0) {
            if (warningConditions.includes('warning_storage') && warningConditions.length === 1) {
                elements.insight.text.textContent = 'Storage capacity is getting low. Consider archiving or removing unused files.';
            } else {
                elements.insight.text.textContent = 'System load is increasing. Monitoring resources for potential bottlenecks.';
            }
            updateGlobalStatus('warning', 'Moderate Load');
        } else {
            elements.insight.text.textContent = 'System is running efficiently. All resources are within normal parameters.';
            updateGlobalStatus('good', 'Online & Healthy');
        }
    } else if (criticalConditions.length === 1) {
        if (criticalConditions.includes('critical_cpu')) {
            elements.insight.text.textContent = 'Heavy processing detected! CPU is maxing out. Tasks might take longer to complete.';
        } else if (criticalConditions.includes('critical_ram')) {
            elements.insight.text.textContent = 'Memory is almost full. The system might start swapping, causing severe slowdowns.';
        } else if (criticalConditions.includes('critical_storage')) {
            elements.insight.text.textContent = 'Your primary drive is almost full. Some applications may fail to save data.';
        }
        updateGlobalStatus('critical', 'Critical Warning');
    } else {
        elements.insight.text.textContent = 'Multiple systems are experiencing critical loads! Immediate action is required to prevent instability.';
        updateGlobalStatus('critical', 'System Overload');
    }
}

function updateGlobalStatus(status, text) {
    elements.statusText.textContent = text;
    setStatusClass(elements.statusDot, status);
    setStatusClass(elements.insight.panel, status);
}

// Creates an alert toast if condition met and not already active
function handleAlerts(value, threshold, type, title, message) {
    if (value >= threshold && !activeAlerts[type]) {
        activeAlerts[type] = true;
        createToastAlert(type, title, message, 'critical');
    } else if (value < threshold - ALERT_COOLDOWN_OFFSET && activeAlerts[type]) {
        // Cooldown: Remove active state when value drops safely below threshold
        activeAlerts[type] = false;
    }
}

function buildAlertIcon(severity) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'alert-icon');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('aria-hidden', 'true');

    if (severity === 'warning') {
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z');
        svg.appendChild(path);
    } else {
        const circle = document.createElementNS(svgNS, 'circle');
        circle.setAttribute('cx', '12');
        circle.setAttribute('cy', '12');
        circle.setAttribute('r', '10');
        svg.appendChild(circle);
    }

    const line1 = document.createElementNS(svgNS, 'line');
    line1.setAttribute('x1', '12');
    line1.setAttribute('y1', severity === 'warning' ? '9' : '8');
    line1.setAttribute('x2', '12');
    line1.setAttribute('y2', severity === 'warning' ? '13' : '12');
    svg.appendChild(line1);

    const line2 = document.createElementNS(svgNS, 'line');
    line2.setAttribute('x1', '12');
    line2.setAttribute('y1', severity === 'warning' ? '17' : '16');
    line2.setAttribute('x2', '12.01');
    line2.setAttribute('y2', severity === 'warning' ? '17' : '16');
    svg.appendChild(line2);

    return svg;
}

function createToastAlert(id, title, message, severity) {
    // Prevent duplicate IDs if the same alert re-triggers before the previous toast fades out
    const existingToast = document.getElementById(`alert-${id}`);
    if (existingToast && existingToast.parentNode) {
        if (existingToast._dismissTimer) {
            clearTimeout(existingToast._dismissTimer);
        }
        existingToast.parentNode.removeChild(existingToast);
    }

    const toast = document.createElement('div');
    toast.className = `alert-toast ${severity}`;
    toast.id = `alert-${id}`;
    toast.setAttribute('role', 'alert');

    const content = document.createElement('div');
    content.className = 'alert-content';

    const heading = document.createElement('h4');
    heading.textContent = title;

    const body = document.createElement('p');
    body.textContent = message;

    content.appendChild(heading);
    content.appendChild(body);

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'alert-close';
    closeButton.setAttribute('aria-label', `Dismiss ${title} alert`);
    closeButton.textContent = '×';
    closeButton.addEventListener('click', () => closeToast(toast));

    toast.appendChild(buildAlertIcon(severity));
    toast.appendChild(content);
    toast.appendChild(closeButton);

    elements.alertContainer.appendChild(toast);

    toast._dismissTimer = setTimeout(() => {
        closeToast(toast);
    }, ALERT_AUTO_DISMISS_MS);
}

function closeToast(toast) {
    if (!toast || toast.dataset.closing === 'true' || !toast.parentNode) {
        return;
    }

    toast.dataset.closing = 'true';
    if (toast._dismissTimer) {
        clearTimeout(toast._dismissTimer);
        toast._dismissTimer = null;
    }

    toast.style.animation = `slideOut ${TOAST_EXIT_ANIMATION_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards`;
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, TOAST_EXIT_ANIMATION_MS);
}

// Init simulation
updateUI();
analyzeSystem();
setInterval(simulateMetrics, 1500);

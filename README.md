# Memory Allocation & Feedback Queue Scheduler

React based OS simulator with linked-list memory partitions, four fit algorithms, a feedback queue dispatcher, reference checks, and a responsive dashboard.

## Run locally

Requirements: Node.js 20 or newer. No Express service or backend is required.

```powershell
npm install
npm run build
npm start
```

Open [http://localhost:4173](http://localhost:4173). The browser loads React, React DOM, Lucide icons, and fonts from their public CDNs, so browser internet access is required. The app logic and static server run locally.

## Use from VS Code

Open this folder in VS Code, select **Terminal → New Terminal**, then run the three commands above. To start the site from a VS Code task, select **Terminal → Run Task → Start Memory Scheduler website**. Keep the task or terminal running while presenting the site in a browser.

## Project modules

- `src/algorithms.js`: doubly linked memory partitions, fit strategies, splitting, coalescing, metrics, and reference allocator checks.
- `src/scheduler.js`: typed demo jobs, raw nine-field assignment records, queue state, and dispatcher ticks with simulated `SIGTSTP`, `SIGCONT`, and `SIGINT` events.
- `src/main.jsx`: React pages, simulator controls, memory map, queue view, event timeline, comparison, explanations, and testing dashboard.
- `src/style.css`: responsive dark dashboard styles.
- `build.mjs`: compiles React JSX to a browser-ready ES module using Babel.
- `server.mjs`: small Node static server on port 4173.

## Assignment data notes

The nine-field sample is reproduced exactly in the Testing page and is kept as raw text. The original process-list specification was not present, so the fields are not mapped to process properties. The Scheduler page uses a separate, small typed demo workload and supports adding and removing jobs.

The expected six-allocation/three-free memory layout is generated through the allocator and compared with the reference layout. The expected offset checks show three passes. First Fit returns offset 108 MB for its final 80 MB request because the earlier 108 MB allocation leaves an 84 MB remainder; the pasted requirements do not specify a minimum fragment size that would explain the expected 480 MB result.

## Start behavior

Use **Step** for one dispatcher quantum or **Start/Pause/Resume** for timed execution. Memory allocation failures remain in the user job queue and are retried after each dispatch tick. The scheduler keeps unfinished jobs and retries once memory becomes available.

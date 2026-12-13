# Weekend Hiking Field Guide

A responsive, local-first hiking planner for beginner and casual weekend hikers. The application includes a filterable trail catalog, inline hike-plan validation, browser-persistent CRUD, accessible detail and confirmation dialogs, and trail safety information.

## Features

- Browse five sample trails by difficulty and maximum distance
- Validate and save hike plans
- Persist plans in `localStorage`
- View complete plan details
- Delete one plan or all plans with visible confirmation
- Safely recover from missing or corrupted stored data
- Navigate by hash links and use the interface on desktop or mobile

## Run locally

This is a static application with no build or server dependency:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Test checklist

1. Confirm the trail catalog displays five trails.
2. Filter to Moderate and 5 miles; verify only Ridge View Path is shown.
3. Enter a non-positive maximum distance and verify an inline error appears.
4. Submit an empty hike form and verify inline errors and focus on the first invalid field.
5. Submit a Challenging hike under 4.5 miles and verify the distance error.
6. Submit valid data, verify success feedback, and find the plan in Saved Plans.
7. Refresh the browser and verify the plan remains.
8. Open plan details and verify all saved values.
9. Cancel and confirm deletion; verify only the intended plan is removed.
10. Reload with corrupted `localStorage` and verify the app treats it as an empty plan list.

## Data and privacy

Plans are stored only in the current browser under `weekend-hiking-plans-v1`. No account, password, API key, database credential, or personal server data is used. Email addresses are kept locally and should not be considered private across shared devices.

## Deployment

The site is deployed with GitHub Pages from the `main` branch and the repository root.

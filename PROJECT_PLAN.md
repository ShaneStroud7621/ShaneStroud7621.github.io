# Final Application Plan: Weekend Hiking Planner

## Repository

- **Application:** [Weekend Hiking Field Guide](https://github.com/ShaneStroud7621/ShaneStroud7621.github.io)
- **Repository:** `ShaneStroud7621/ShaneStroud7621.github.io`
- **Status:** Planning document for the final application

## 1. Problem Statement and Target User

Planning a safe, enjoyable day hike can be difficult for new hikers because trail details, packing needs, weather considerations, and saved plans are often spread across several sources. The Weekend Hiking Planner will give users a simple place to browse sample trails, validate a hike request, save an outing, and review its key details.

The **primary target user** is a beginner or casual weekend hiker who wants to plan a short daytime hike without using a complicated outdoor or fitness application.

## 2. MVP and Stretch Goals

### Minimum Viable Product

1. **Trail catalog** — Display trail name, distance, difficulty, and highlight information.
2. **Trail filtering** — Allow users to filter trails by difficulty and maximum distance.
3. **Hike planning form** — Collect name, email, date, distance, difficulty, and optional notes with accessible inline validation.
4. **Saved hike plans** — Store validated plans in browser local storage and display them in a planning history.
5. **Plan management** — Let users view details and delete a saved plan.

### Stretch Goals

- Add real location search or integration with a public trail API.
- Add weather forecasts for planned hike dates.
- Add editable plans and duplicate-plan actions.
- Add a printable or downloadable packing checklist.
- Add account authentication and cross-device persistence.
- Add map embeds or elevation profiles.

Stretch goals may be added only after the MVP is complete, tested, and deployed.

## 3. User Stories

### User Story 1: Browse and Filter Trails

**As a** casual hiker, **I want** to browse trails and filter them by difficulty and distance, **so that** I can find an outing that matches my ability and available time.

### User Story 2: Create a Valid Hike Plan

**As a** beginner hiker, **I want** to enter and validate the details of my planned outing, **so that** I can avoid incomplete or unrealistic plans.

### User Story 3: Save and Review a Hike Plan

**As a** weekend hiker, **I want** to save my hike plan and reopen it later, **so that** I do not have to repeat my planning work.

### User Story 4: Remove an Outdated Plan

**As a** user, **I want** to delete a hike plan I no longer intend to take, **so that** my saved plan history remains useful.

## 4. Acceptance Criteria

### User Story 1

- The trail catalog shows at least three trails.
- Each trail displays name, distance, difficulty, and highlight.
- The difficulty filter supports All, Easy, Moderate, and Challenging.
- The maximum-distance filter accepts only positive values.
- Applying both filters shows only trails that satisfy both conditions.
- If no trails match, the page displays a clear “No matching trails” message.
- All controls are keyboard accessible and filtering does not reload the page.

### User Story 2

- Name is required and must contain at least two characters after trimming whitespace.
- Email is required and must match a basic email pattern.
- Hike date is required and cannot be earlier than today.
- Distance is required and must be between 0.1 and 20 miles.
- A Challenging hike must be at least 4.5 miles.
- Difficulty is required and must be Easy, Moderate, or Challenging.
- Notes are optional and limited to 300 characters.
- Invalid submission displays inline errors and moves focus to the first invalid field.
- A valid submission creates a success status and clears or preserves the form according to the chosen UX, without a page reload.

### User Story 3

- A valid submission generates a unique plan ID and saves the plan to `localStorage`.
- Saved plans survive a browser refresh.
- Saved-plan storage is handled as JSON and invalid or corrupted stored data is treated safely as an empty plan list.
- The plan history displays saved date, distance, difficulty, and notes summary.
- Selecting a plan displays all of its saved details.
- The user can save the same plan more than once only if submitted as a separate action.

### User Story 4

- Each saved plan has a clearly labeled Delete action.
- The action requires visible confirmation before permanent deletion.
- Confirmed deletion removes only the selected plan.
- The history updates immediately after deletion.
- Deletion is reflected after a page refresh.

## 5. Data Model

### User

The MVP is local-first and does not require authentication. A user is not stored as a server entity.

### Trail

| Field | Type | Notes |
|---|---|---|
| `id` | string | Unique identifier |
| `name` | string | Trail display name |
| `distanceMiles` | number | Trail length |
| `difficulty` | enum | Easy, Moderate, or Challenging |
| `highlight` | string | Primary attraction |

### HikePlan

| Field | Type | Notes |
|---|---|---|
| `id` | string | Locally generated unique identifier |
| `name` | string | Planner's name |
| `email` | string | Contact email |
| `date` | ISO date | Future hike date |
| `distanceMiles` | number | Planned or actual route distance |
| `difficulty` | enum | Easy, Moderate, or Challenging |
| `notes` | string | Optional; maximum 300 characters |
| `createdAt` | ISO timestamp | Creation time |

### Relationship

- A `Trail` may be referenced by zero or many `HikePlan` records.
- A `HikePlan` may reference zero or one `Trail`.
- This relationship can be represented by an optional `trailId` field in the MVP.
- Plans are persisted in the browser rather than in a database.

## 6. Views, Routes, and User Flow

Because GitHub Pages hosts a static site, the MVP will use accessible in-page views and hash routes.

| View | Route | Purpose |
|---|---|---|
| Home / About | `/` or `/#about` | Introduce the guide |
| Packing Checklist | `/#checklist` | Display essential items |
| Trail Options | `/#trails` | Browse and filter trails |
| Plan a Hike | `/#plan` | Create a hike plan |
| Saved Plans | `/#saved-plans` | Review and delete saved plans |
| Trail Safety | `/#safety` | Provide safety guidance |

### Main User Flow

1. The user opens the home page.
2. The user reviews the guide and safety information.
3. The user opens the Trail Options view.
4. The user filters by difficulty and maximum distance.
5. The user chooses or opens the Plan a Hike view.
6. The user enters valid hike details and submits the form.
7. The application saves the plan and confirms success.
8. The user opens Saved Plans to review or delete the plan.

## 7. API Endpoints

This MVP will use a static GitHub Pages implementation and browser `localStorage`, so it does not require a server API. A future server-backed version may expose these REST endpoints:

| Method | Path | Purpose | Authorization |
|---|---|---|---|
| `GET` | `/api/trails` | List trail records | Public |
| `GET` | `/api/trails/:id` | Retrieve one trail | Public |
| `GET` | `/api/plans` | List the user's saved plans | Protected |
| `POST` | `/api/plans` | Create a hike plan | Protected |
| `GET` | `/api/plans/:id` | Retrieve a saved plan | Protected |
| `DELETE` | `/api/plans/:id` | Delete a saved plan | Protected |

For the static MVP, local-storage operations correspond to `create`, `read`, and `delete` plan actions. Authentication and server endpoints are stretch goals and will not block the MVP.

## 8. Milestones and Risks

### Milestone 1: Structure and Content

- Improve semantic page structure and navigation.
- Add a Saved Plans section.
- Organize trails and form data into JavaScript objects.
- Confirm responsive behavior across phone and desktop widths.

### Milestone 2: Trail Filtering and Planning

- Implement difficulty and maximum-distance filters.
- Improve hike-form validation and accessible error messaging.
- Select a trail from the catalog or allow a custom plan.
- Add plan preview and success feedback.

### Milestone 3: Persistence and Management

- Implement safe `localStorage` read/write helpers.
- Generate stable plan IDs and timestamps.
- Display saved plans and plan details.
- Add confirmed deletion and empty-state handling.

### Milestone 4: Testing and Accessibility

- Test all validation and edge cases.
- Test filtering, saving, refreshing, and deleting.
- Test local-storage corruption and empty storage.
- Run keyboard and responsive-layout checks.
- Fix console errors and broken links or assets.

### Milestone 5: Documentation and Deployment

- Update the README with features and setup instructions.
- Document sample test cases and deployment steps.
- Confirm GitHub Pages settings and deploy `main`.
- Verify the final public URL in a clean browser session.

### Technical and Scope Risks

| Risk | Likelihood | Reduction Strategy |
|---|---|---|
| Static browser storage is too limited for later authentication or cross-device sharing | Medium | Keep the MVP local-first, isolate storage logic behind named functions, and define protected API endpoints only as a future implementation. |
| Scope grows through weather, maps, and account features | High | Separate stretch goals from the MVP and complete and demonstrate the core plan flow before adding features. |
| Browser local storage can contain malformed or outdated data | Medium | Validate parsed JSON and default to an empty array if the data is absent or invalid. |
| Form behavior may be inconsistent across browsers | Medium | Use standard HTML constraints, centralized validation functions, and manual testing in at least two browsers. |
| GitHub Pages is public and does not provide server-side authorization | Medium | Do not store passwords or sensitive personal data; state clearly that the MVP's saved plans are device-local. |

## Definition of Done

- The MVP user stories are implemented and visible on the deployed site.
- Every user story has at least one passing manual test or automated test.
- Invalid input is handled without crashing or losing existing plans.
- Plans persist across browser refreshes.
- Deleting a plan updates the interface and storage correctly.
- The application is responsive and keyboard usable.
- The README and `PROJECT_PLAN.md` describe how to use and run the project.
- The final GitHub Pages deployment is publicly accessible.

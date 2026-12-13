# Prompts used with Claude (Anthropic)

Tool: Claude, used in the Claude chat interface (December 2026).
These are my prompts, copied as I typed them, in order. Each one is followed by a short note on what it produced.

---

## Prompt 1 – Features and cleanup

```text
1. ADD DARK/LIGHT MODE WITHOUT BREAKING UI
2. RESTRICT THE OPTION OF VIEW MY BOOKINGS FROM ADMIN LOGIN
3. RESTRICT ADMIN FROM BOOKINGS
4. SLOVE ANY BUG
5. REMOVE FILES AND FOLDER WHICH IS NOT IN USE
```

**Result:** Claude asked for the code. After I uploaded it (Prompt 2), it added dark/light mode, hid "My Bookings" from admins, blocked admins from booking on both frontend and backend, fixed build and runtime bugs, and removed unused files and packages.

## Prompt 2 – Upload the project

```text
Here is the project
```

Attachments: `BACKEND.zip`, `frontend.zip`

## Prompt 3 – Register page and icon

```text
1. fix register page UI it is scrolling make it fix and responsive to screen
2. add icon and update index.html and send
```

**Result:** Compact, responsive Register page; new favicon and app icons; updated `index.html`.

## Prompt 4 – Login page

```text
Now login page looks weird
```

**Result:** Login page restyled to match the Register card layout and fit the screen.

## Prompt 5 – Updated file only

```text
now send updated file only
```

## Prompt 6 – Deployment

```text
Any changes to deploy frontend on vercel and backend on render ????
```

**Result:** Added `vercel.json`, a backend `.gitignore`, and admin credentials via environment variables; gave Render and Vercel settings.

## Prompt 7 – Git commit

```text
create a git commit with ai copartnard with using chatpgt
```

**Result:** Commit messages with `Co-authored-by` trailers for the frontend and backend.

## Prompt 8 – Build errors (pasted logs)

```text
[Pasted Vercel build errors about calendar.tsx, popover.tsx and select.tsx]
```

**Result:** Cause found (old files left in my folder after extracting the zip) and cleanup commands given.

```text
[Pasted Render build errors: Cannot find module 'express', 'mongoose', ...]
```

**Result:** Render build command corrected to `npm install --include=dev && npm run build`.

```text
[Pasted Render start error: Cannot find module dist/server.js]
```

**Result:** Root Directory, build command and start command checked.

## Prompt 9 – Environment variables

```text
[Pasted the Vercel "Environment Variable" form and warning about the public VITE_ prefix]
```

```text
https://event-booking-system-xjlr.onrender.com
```

```text
https://event-booking-system-one-chi.vercel.app is frontend url
```

**Result:** Correct values for `VITE_API_URL` (Vercel) and `CLIENT_URL` (Render).

## Prompt 10 – Remember the submission requirements

```text
remeber this:
A public Git repository link or Git bundle link
A comprehensive README.md file that includes:
- A clear explanation of the project.
- Detailed instructions on how to set up and run the project locally (both backend and frontend).
- Screenshots of your final application in action.
- The mandatory "My AI Usage" section
```

## Prompt 11 – README

```text
create the readme file with required Deliverables, test report already present, git repo link https://github.com/Dp20703/event_booking_system
format test report properly, add step local instruction, public links etc include and ask if you need anything. add screenshot from screenshot folder (root)
```

Attachments: seven screenshots and the pasted backend and frontend coverage reports.

**Result:** `README.md` with project overview, local setup, screenshots, API reference, deployment settings, formatted test report and "My AI Usage" section.

## Prompt 12 – Final touches

```text
commit ?
```

```text
add admin credentails
```

```text
i have to add prompts in prompts folder how can i add this
```

**Result:** Commit message, demo admin credentials added to the README, and this prompts folder.

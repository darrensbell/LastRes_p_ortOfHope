# MIGRATION PROTOCOL: Preview to Production

**Status:** Ready for Deployment  
**Target:** Firebase Hosting (or any static host)  
**Purpose:** Instructions for AI or Developer to convert this Preview codebase into a Production Build.

---

## 1. Environment Setup

Create a file named `.env` in the root directory. Paste the following configuration exactly:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://peebofuxrdjjhlvhglmy.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlZWJvZnV4cmRqamhsdmhnbG15Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwNTMxODgsImV4cCI6MjA2OTYyOTE4OH0.fjEEp99LcRZ8___7hFlmDDn28KQSHDOZ2hk47rhLdzM

# AI Configuration
VITE_GEMINI_API_KEY=AIzaSyB8Uz4wTMa_ehDB6VlyRezPxHu80NfoGx8
```

---

## 2. File Operations (The "Swap")

The current `index.html` is configured for the preview environment (using CDNs). For production, we must switch to the bundler-ready version.

**Action:**

1.  **ARCHIVE** the existing `index.html`. to index.old.html
2.  **RENAME** `index.prod.html` to `index.html`.

---

## 3. Code Modifications (Production Readiness)

Before building, you must update the source code to use production standards.

**A. Enable CSS Build**

1.  Open `src/styles/global.css`.
2.  **UNCOMMENT** the top 3 lines:
    ```css
    @tailwind base;
    @tailwind components;
    @tailwind utilities;
    ```

**B. Switch to Browser Router (Optional but Recommended)**

1.  Open `App.tsx`.
2.  Replace `HashRouter` with `BrowserRouter`.
3.  Ensure `firebase.json` is present to handle the URL rewrites.

**C. Secure Client Secrets**

1.  Open `src/supabaseClient/client.ts`.
2.  Replace the hardcoded strings with:
    ```typescript
    const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
    const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
    ```

---

## 4. Build Process

Run the following commands in the terminal:

1.  **Install Dependencies:**

    ```bash
    npm install
    ```

2.  **Compile Production Build:**
    ```bash
    npm run build
    ```
    _Success Criteria:_ This will create a `dist/` folder containing optimized assets.

---

## 5. Deployment (Firebase)

The project is configured to work with single-page app routing via `firebase.json`.

1.  **Login:**

    ```bash
    firebase login
    ```

2.  **Initialize:**

    ```bash
    firebase init hosting
    ```

    - **Public directory:** `dist`
    - **Configure as single-page app:** Yes
    - **Overwrite index.html:** No (we just built it)

3.  **Deploy:**
    ```bash
    firebase deploy
    ```

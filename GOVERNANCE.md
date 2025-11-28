# GOVERNANCE.md

This file defines how this Supabase backed app is structured and how humans and AI tools must work with it.

The aim is to keep the codebase understandable, predictable, and safe to change.

SCHEMA: The schema for this app is dbce_sales 

YOU ARE NOT ALLOWED TO ACTION CHANGES IF YOU ARE ASKED TO PRESENT INFORMATION, YOU MUST GET PERMISSION TO CHANGE THE CODE IF YOU ARE ASKED TO PRESENT INFORMATION.

YOU ARE NEVER ALLOWED TO CHANGE THIS FILE UNLESS YOU HAVE GAINED AUTHORISATION OR IF ITS BEEN GRANTED PRIOR.

IF I ASK YOU A QUESTION YOU MUST FUCKING ANSWER IT SATISFACTORILY. 

## 1. Tech stack and scope

1. This repository contains a Supabase backed web application.
2. The front end uses React. New code should prefer TypeScript.
3. Styling uses CSS modules and a limited set of global utility classes.
4. The primary database, authentication, and storage are provided by Supabase.
5. Serverless logic can use Supabase Edge Functions or an external backend if documented.

Any deviation from these assumptions must be documented in this file.

## 2. Folder structure

All application code lives in `src`. All Supabase infrastructure lives in `supabase`.

Here is the updated version with the AI folder included. I have kept everything identical except for adding the folder line you requested.

2.1 Top level

root/
  src/
  supabase/
  config/
  public/
  scripts/
  docs/
  ai/

	•	src/ contains React code, hooks, styles, and local utilities.
	•	supabase/ contains database migrations, seed data, and Supabase CLI configuration.
	•	config/ contains app level configuration constants that are safe to version.
	•	public/ contains static assets.
	•	scripts/ contains one off scripts or CLI tools related to this repo.
	•	docs/ contains documentation such as additional design notes or decision logs.
	•	ai/ contains anything to do with AI laws, generation, rules, parameters and code

2.2 src layout

src/
  app/ or pages/           Route level components and main layout
  components/              Reusable UI components
  hooks/                   Reusable React hooks
  services/                API and Supabase service wrappers
  lib/ or utils/           Pure utilities and helpers
  styles/                  Global CSS and shared tokens
  types/                   Shared TypeScript types and interfaces
  config/                  Front end config (non secret)
  supabaseClient/          Client side Supabase init and helpers

Rules:
	1.	components/ contains presentational and low logic components.
	2.	hooks/ contains hooks that are reused by more than 1 component.
	3.	services/ is the only place that should talk directly to Supabase client SDKs from the front end.
	4.	lib/ or utils/ must be pure and contain no React code.
	5.	supabaseClient/ holds:
	•	client.ts or index.ts for createClient.
	•	Any client side auth or storage helpers which wrap Supabase APIs.

## 3. Supabase structure

All Supabase infrastructure files live in `supabase/`.

Typical layout when using the Supabase CLI:

```text
supabase/
  config.toml              Supabase project config
  seed.sql                 Seed data (if used)
  types/                   Generated database types (optional)
  functions/               Edge Functions (if used)
  README.md                Setup, local dev, and deploy instructions
```

Rules:
1.  **Do not create migration files.** Instead, present the raw SQL in the chat window for the user to copy and execute in the Supabase Dashboard SQL Editor.
2.  Row Level Security (RLS) and policies must be defined in the provided SQL, not only in the web dashboard.
3.  If Edge Functions are used, keep each function in its own subfolder inside `supabase/functions/` with a clear name and a short README for any non trivial behaviour.
4.  Generated type definitions from Supabase (for example Database types) should be committed to `supabase/types/` and imported in the app for strict typing.

## 4. Naming conventions

1.  React components use PascalCase. Example: `TicketMatrix`, `SidebarNav`.
2.  Hooks use camelCase and start with use. Example: `useTicketMatrix`.
3.  Service files use camelCase and describe the domain. Example: `ticketService.ts`, `userService.ts`.
4.  Utilities use camelCase. Example: `formatCurrency.ts`, `groupByDate.ts`.
5.  Styles:
    *   Component styles use `ComponentName.module.css`.
    *   Global tokens use `tokens.css` or `globals.css`.
6.  Database tables use snake_case consistently. Example: `ticket_sales`, `performances`, `users`.
7.  Supabase schemas:
    *   The primary schema is `public` unless otherwise documented.
    *   Non public schemas must be described in `docs/database.md` or similar.
8.  Environment variables must use the build system specific prefix. For Vite based apps this is `VITE_`.

Example variable names:
*   `VITE_SUPABASE_URL`
*   `VITE_SUPABASE_ANON_KEY`
*   `VITE_GEMINI_API_KEY`

## 5. File size and complexity limits

To keep code readable and AI friendly, files and functions must remain small.

1.  Target maximum for any source file is 250 lines.
    *   300 lines is a hard limit, except for generated code or large static maps.
2.  Target maximum for any function is 40 lines.
    *   If a function grows beyond 60 lines, split it into smaller helpers in the same file or a nearby helper file.
3.  React components:
    *   Prefer 1 main component per file, plus small helper components.
    *   If a component file grows beyond 250 lines, extract subcomponents to `ComponentName.parts.tsx` or separate files in the same folder.
4.  Hooks:
    *   Hooks should encapsulate 1 clear concern.
    *   If a hook handles unrelated concerns, split it into more focused hooks.
5.  No file should mix unrelated domains. For example, do not combine ticket sales logic and authentication in a single service.

When there is uncertainty, prefer more, smaller files over fewer, very large files.

## 6. Styling rules

1.  Use CSS modules for component styling. Example: `ComponentName.module.css`.
2.  Use global CSS files only for root layout, resets, and shared tokens such as colours, spacing, and typography.
3.  Shared utility classes live in `src/styles`. Do not create new global classes across multiple unrelated files.
4.  Avoid inline styles except for trivial values that would not justify a new class.
5.  Prefer class name composition and conditional class names rather than complex inline style objects.

## 7. Data access and services

All direct Supabase client access lives in `src/services` or `src/supabaseClient`.

1.  React components and hooks must call service functions, not `supabase.from` directly in JSX, except for very simple prototypes.
2.  Service functions must:
    *   Accept typed parameters.
    *   Return typed results or Promise of typed results.
    *   Handle errors explicitly, either by throwing typed errors or returning safe fallbacks.
3.  Common query logic such as pagination, search filters, or shared sort order should be encapsulated in helpers inside the service or grouped utilities.
4.  If both client side and server side access are used, document which paths use which method to avoid duplication and confusion.

## 8. Supabase security and policies

1.  Row Level Security must be enabled for all tables that contain user specific or sensitive data.
2.  Every table with RLS enabled must have:
    *   A clear comment in the schema describing the access model.
    *   At least 1 policy that permits the required operations for the intended roles.
3.  Service role keys must never be exposed to the browser. They belong only in secure server side code or Supabase Edge Functions.
4.  Any use of `rpc` (SQL functions) must be documented with the expected input and output shapes, and the security context.

## 9. Testing, performance, and accessibility

1.  Tests live in `__tests__` folders or `*.test.ts` files next to the code they test.
2.  At minimum, add tests for:
    *   Complex hooks.
    *   Service functions that contain non trivial logic.
    *   Formatting and calculation utilities.
3.  Performance:
    *   Avoid unnecessary re renders by using `React.memo`, `useMemo`, or `useCallback` where appropriate.
    *   Avoid heavy computation inside render paths. Move work into hooks or utilities.
4.  Accessibility:
    *   Interactive components must use semantic HTML elements where possible.
    *   All interactive components must be keyboard accessible and must handle focus correctly.

## 10. Environment variables and secrets

Use environment variables for all secrets and configuration values that differ per environment.

### 10.1 Required variables

For local development the `.env.local` file should include at least:

```text
VITE_SUPABASE_URL="https://peebofuxrdjjhlvhglmy.supabase.co"
VITE_SUPABASE_ANON_KEY="..."
VITE_GEMINI_API_KEY="..."
```

Rules:
1.  `.env.local`, `.env.development`, and `.env.production` must not be committed to the repository.
2.  Commit only a template `.env.example` file with the keys present and placeholder values.
3.  When using AI tools, do not paste real secrets into prompts unless you control the full context. Use placeholder text where possible.
4.  Supabase service role keys and other privileged credentials must never be exposed to client side code.

## 11. AI collaboration rules

AI tools must respect this governance. If AI generated changes conflict with these rules, the changes should be rejected or corrected.

1.  Before starting any new task, run `npm run sync-types` to ensure the local type definitions are in sync with the remote database schema.
2.  AI works on 1 clear task at a time.
3.  AI only edits files that are explicitly mentioned in the request.
4.  AI does not restructure folders or rename files unless the brief explicitly instructs this and explains the new pattern.
5.  AI does not refactor unrelated code when implementing a localised change.
6.  AI keeps all existing comments and documentation unless the brief explicitly allows edits.
7.  AI follows the file size and complexity limits in section 5.
8.  When AI creates a new file, it must:
    *   Use the correct folder, name, and extension.
    *   Include a short comment at the top stating the purpose of the file and its main responsibility.
9.  AI should avoid adding new dependencies without describing:
    *   Why they are needed.
    *   Where they are used.
    *   Any configuration that is required.
10. AI should use the existing patterns in the codebase for imports, naming, and error handling.

## 12. Code style notes

1.  Prefer named exports. Default exports are allowed for top level route components or root layout components only.
2.  Prefer const function expressions or function declarations consistently. Do not mix styles randomly in the same file.
3.  Avoid global mutable state outside React, services, or explicit state management utilities.
4.  Keep imports ordered and grouped:
    *   Framework imports such as React first.
    *   Third party libraries next.
    *   Local modules last.
5.  Remove console logs and temporary debugging code before committing. If logging is required, use a shared logging utility.

## 13. Changes to this governance

1.  Any structural change to folders, naming conventions, Supabase layout, or environment variable usage must update this file in the same pull request.
2.  If there is a conflict between older documentation and this file, this file takes precedence unless another document states otherwise.
3.  Significant decisions about architecture or process should be recorded in a short `docs/decision-log.md` file with date, summary, and rationale.

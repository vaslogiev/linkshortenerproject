---
applyTo: "app/**/*.tsx,components/**/*.tsx"
---

# UI Instructions

This file governs how all user interface work in this app must be done. It applies to every agent, contributor, and automated workflow touching UI code.

## Mandate

- **All UI must be built with [shadcn/ui](https://ui.shadcn.com) components.** No exceptions for new UI.
- **Do not create custom components unless absolutely necessary.** Before writing any custom markup, check whether a shadcn component already covers the need (see [Component Selection](#component-selection)). If you believe a custom component is truly required, prefer composing shadcn primitives into a wrapper component over hand-rolling markup, and keep it minimal.
- **Do not hand-roll styled markup** for things shadcn already provides: no custom `div`-based callouts (use `Alert`), empty states (use `Empty`), loading placeholders (use `Skeleton`), status pills (use `Badge`), dividers (use `Separator`), or chat bubbles/scroll containers (use the chat primitives).
- **For up-to-date information on how to use shadcn in this app, load the `shadcn` skill** (`.agents/skills/shadcn/SKILL.md`) and follow it. It contains the current project context, CLI usage, component docs, and the always-enforced rules. When in doubt, run `npx shadcn@latest docs <component>` and fetch the returned URLs before using a component.

## Project Context

- Framework: Next.js 16 (App Router), React 19, TypeScript
- Styling: Tailwind CSS v4 (config lives in `app/globals.css`, `@theme inline`)
- Import alias: `@/` (e.g. `@/components/ui/button`)
- Server Components by default (`"use client"` required for `useState`, `useEffect`, event handlers, browser APIs)
- Auth: Clerk (`@clerk/nextjs`) — see [Clerk UI integration](#clerk-ui-integration)
- Data: Drizzle ORM + Neon Postgres (`db/`)

## Setup Status

shadcn/ui is **not yet initialized** in this project (no `components.json`, no `components/ui` directory). Before building any UI:

1. Initialize: `npx shadcn@latest init` (choose a preset; the CLI will create `components.json`, set up theme variables in `app/globals.css`, and install dependencies).
2. Add components as needed: `npx shadcn@latest add button card dialog ...`
3. After init, run `npx shadcn@latest info --json` and note the `base` field (`base`, `radix`, `aria`, or `ui-sdk`) — component APIs differ per base (e.g. `render` vs `asChild`, Select `items` prop, ToggleGroup/Accordion props). Follow the base-specific guidance in the skill.

## Workflow

1. **Check installed components first.** List `components/ui/` or run `npx shadcn@latest info` before adding. Never import a component that hasn't been added; never re-add one that's installed.
2. **Search before building.** Use `npx shadcn@latest search` to check registries before writing custom UI.
3. **Get docs.** Run `npx shadcn@latest docs <component>` and fetch the URLs before creating, fixing, or debugging a component.
4. **Add via CLI only.** `npx shadcn@latest add <component>`. Never fetch component source from GitHub or other URLs manually.
5. **Review added components.** After adding anything, read the added files and verify: no missing sub-components, correct composition, imports use the project's alias (`@/`), and icons come from the project's configured icon library.
6. **Update via `--dry-run` / `--diff`.** Never use `--overwrite` without explicit approval.

## Always-Enforced Rules

These are distilled from the shadcn skill's critical rules. See `.agents/skills/shadcn/rules/` for Incorrect/Correct pairs.

### Styling

- **Semantic colors only.** `bg-primary`, `text-muted-foreground`, `bg-background`, etc. Never raw values like `bg-blue-500` or `text-gray-600`.
- **No `space-x-*` / `space-y-*`.** Use `flex` with `gap-*` (e.g. `flex flex-col gap-4`).
- **`size-*` when width and height are equal.** `size-10`, not `w-10 h-10`.
- **`truncate` shorthand**, not `overflow-hidden text-ellipsis whitespace-nowrap`.
- **No manual `dark:` color overrides.** Semantic tokens handle light/dark via CSS variables.
- **`className` is for layout, not styling.** Never override component colors or typography via `className`; use variants, semantic tokens, or CSS variables.
- **Use `cn()` for conditional classes.** No manual template-literal ternaries.
- **No manual `z-index` on overlay components.** Dialog, Sheet, Popover, etc. handle their own stacking.
- **Use built-in variants first.** `variant="outline"`, `size="sm"`, etc. before custom styles.
- **Use `shimmer` / `scroll-fade` utilities** instead of custom animations.

### Forms & Inputs

- **Forms use `FieldGroup` + `Field`.** Never raw `div` with `space-y-*` or `grid gap-*` for form layout.
- **`InputGroup` uses `InputGroupInput` / `InputGroupTextarea`** — never raw `Input`/`Textarea` inside an `InputGroup`.
- **Buttons inside inputs use `InputGroup` + `InputGroupAddon`.** No absolutely-positioned buttons over inputs.
- **Option sets (2–7 choices) use `ToggleGroup`.** Don't loop `Button` with manual active state.
- **`FieldSet` + `FieldLegend` for grouping related checkboxes/radios/switches.**
- **Validation:** `data-invalid` on `Field` + `aria-invalid` on the control. Disabled: `data-disabled` on `Field` + `disabled` on the control.

### Composition

- **Items always inside their Group.** `SelectItem` → `SelectGroup`, `DropdownMenuItem` → `DropdownMenuGroup`, `CommandItem` → `CommandGroup`, etc.
- **Dialog, Sheet, and Drawer always need a Title** (`DialogTitle`, `SheetTitle`, `DrawerTitle`); use `className="sr-only"` if visually hidden.
- **Use full Card composition.** `CardHeader` / `CardTitle` / `CardDescription` / `CardContent` / `CardFooter` — don't dump everything into `CardContent`.
- **`Button` has no `isPending`/`isLoading`.** Compose with `Spinner` + `data-icon` + `disabled`.
- **`TabsTrigger` must be inside `TabsList`.**
- **`Avatar` always needs `AvatarFallback`.**
- **Use `asChild` (radix) or `render` (base/ui-sdk) for custom triggers** — check the project's `base` field. Don't wrap triggers in extra elements.

### Icons

- **Use the project's configured icon library** (check `iconLibrary` from `npx shadcn@latest info`; never assume `lucide-react`).
- **Icons in `Button` use `data-icon`** (`data-icon="inline-start"` / `data-icon="inline-end"`).
- **No sizing classes on icons inside components** (`size-4`, `w-4 h-4` are wrong inside `Button`, `DropdownMenuItem`, `Alert`, etc.).
- **Pass icons as component objects**, not string keys: `icon={CheckIcon}`.

### Feedback & States

- Callouts → `Alert`; empty states → `Empty`; loading → `Skeleton`; status → `Badge`; dividers → `Separator`.
- Toast: follow the project's base (see the skill's composition rules — Base UI uses `toast.add()`, Radix/Aria use `sonner`).

## Component Selection

| Need | Use |
| --- | --- |
| Button/action | `Button` with appropriate variant |
| Form inputs | `Input`, `Select`, `Combobox`, `Switch`, `Checkbox`, `RadioGroup`, `Textarea`, `InputOTP`, `Slider` |
| Toggle between 2–5 options | `ToggleGroup` + `ToggleGroupItem` |
| Data display | `Table`, `Card`, `Badge`, `Avatar` |
| Navigation | `Sidebar`, `NavigationMenu`, `Breadcrumb`, `Tabs`, `Pagination` |
| Overlays | `Dialog` (modal), `Sheet` (side panel), `Drawer` (bottom sheet), `AlertDialog` (confirmation) |
| Feedback | `toast`, `Alert`, `Progress`, `Skeleton`, `Spinner` |
| Command palette | `Command` inside `Dialog` |
| Charts | `Chart` (wraps Recharts) |
| Layout | `Card`, `Separator`, `Resizable`, `ScrollArea`, `Accordion`, `Collapsible` |
| Empty states | `Empty` |
| Menus | `DropdownMenu`, `ContextMenu`, `Menubar` |
| Tooltips/info | `Tooltip`, `HoverCard`, `Popover` |
| Chat / conversation UI | `MessageScroller`, `Message`, `Bubble`, `Attachment`, `Marker`, `Trace` |

## Clerk UI Integration

Clerk's `SignInButton`, `SignUpButton`, and `UserButton` render their own markup. Style them with shadcn `Button` via the base-appropriate mechanism (`asChild` for radix, `render` for base/ui-sdk) instead of wrapping in custom-styled elements. The current `app/layout.tsx` uses a hand-styled `<button>` for Sign Up — replace it with a shadcn `Button` when touching that file.

## Verification

- Run `npm run lint` and `npm run build` after UI changes.
- Check the app in the browser: no console errors, no horizontal overflow, dark mode renders correctly.
- Follow the Next.js agent rules in [`AGENTS.md`](../../AGENTS.md) (read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code).

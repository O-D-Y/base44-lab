# React Playground (Base44-Aligned)

A React playground for prototyping components, “modules”, and mini-app pages locally before importing them into **Base44 (JS/JSX)**, or packaging them for the Base44 marketplace.

Base44’s editor-oriented project structure typically looks like this:

```text
Pages/            # route-level screens (React Router)
Components/       # reusable UI + shadcn primitives (Components/ui/*)
Entities/         # data models / entity helpers (app-specific)
Layout.js         # routing + app shell (sidebar/nav, Routes)
utils.js          # small helpers (e.g., createPageUrl)
functions/        # optional backend endpoints (Deno)
```

## What “Modules” Are (in Base44 terms)

Base44 doesn’t enforce a “modules” system, but you can (and should) use **modules as a convention** for packaging reusable feature UI.

**Recommended convention:** a “module” is a folder under `Components/<module-name>/` with its own internal structure and a small public surface exported from `Components/<module-name>/index.js`.

Example:

```text
Components/
  membership/
    components/
    hooks/
    data/
    types/
    index.js
```

> Note: `Components/<name>/data` is for core constants/defaults (token lists, command maps, small defaults), not demo seed data or screenshot mockups.

> Note: `Components/<name>/types` is for JS-friendly contracts (JSDoc typedefs, runtime schemas, shared shape docs), not TypeScript.

## What “Pages” Are (Base44)

**Pages** are route-level React files under `Pages/` (e.g., `Pages/Dashboard.jsx`, `Pages/Projects.jsx`).

Pages are wired by **`Layout.js`**, which typically:

* defines the app shell (sidebar/topbar)
* defines navigation items
* defines `<Routes>` and which page component renders for each route

If a page file exists but isn’t included in `Layout.js` routes/nav, it may not be reachable.

Pages are used to:

* Showcase modules in realistic layouts
* Host demo/preview screens
* Provide admin/tooling screens (typically access-restricted in real apps)

## What “Entities” Are (Base44)

**Entities** live in `Entities/` and represent app data concepts (e.g., `Project`, `Request`, `Invoice`).
Use them for:

* shared data shapes/contracts (JSDoc), validation helpers, adapters
* lightweight query/CRUD helpers (if you build them)
* keeping Page/Component code thinner and more reusable

Rule of thumb: Entities should be UI-agnostic.

## Module Layers: Core vs Tooling vs Demo

Some modules may ship in three layers:

### 1) Core Module (shippable + embeddable)

The core module is the **UI component(s)** you embed anywhere (cards/containers, display UI, and lightweight helpers).

* Designed to work with **static data** (JSON/props) or your own backend/CMS
* **Does not require the included admin/editor tooling to function**
* No hard dependency on demo pages, mock stores, seed data, or screenshot scaffolding

> The core module can still support editing via props/hooks. It just should not depend on a specific admin page existing.

### 2) Tooling Layer (included, optional)

For marketplace templates and rapid iteration, this repo can include **optional tooling** such as:

* Admin/editor tooling components/hooks (CRUD-style UI building blocks), intended to be access-restricted in real apps

**Location:** `Components/<module-name>/tooling/*`

### 3) Demo Layer (included, optional)

For marketplace templates and iteration, this repo can include **optional demos** such as:

* Demo pages for previewing layouts, generating screenshots, and testing edge cases
* Demo-only adapters and seed/mock content used to make the demo run
* “How it works” / “How to use” walkthrough pages

**Location:** `Pages/` (recommended naming convention below)

Suggested naming:

* `Pages/Demo<ModuleName>.jsx`
* `Pages/Admin<ModuleName>.jsx`
* `Pages/<ModuleName>Lab.jsx`

## Decoupling Rules (must-haves)

### Dependency direction

* Core may be used by tooling and demo pages.
* Tooling may import core — **core must never import tooling**.
* Nothing in `Components/` or `Entities/` should import from `Pages/`.
* `Entities/` should not import UI from `Components/`.

### Where code lives

* **Core module code** lives in `Components/<name>/` (e.g. `components/`, `hooks/`, `types/`, `data/`) and is exported from `Components/<name>/index.js` (**core exports only**).
* **Tooling (editor/admin) components & hooks** live in `Components/<name>/tooling/` and may import core.
* **Tooling pages (admin screens)** live under `Pages/` and import from `Components/<name>/tooling`.
* **Demo pages** live under `Pages/` (e.g., `Pages/Demo<name>.jsx`) and import from `Components/<name>`.

### Exports

* `Components/<name>/index.js` exports **core only**.
* `Components/<name>/tooling/index.js` exports tooling (optional). If you export tooling, it must be explicit and separate from core.

### Types (JS only)

* `Components/<name>/types` contains **real module API contracts** (props/entities/contracts) required to use the module, expressed in JS-friendly ways (JSDoc, runtime schemas, etc.).
* Demo-only types live alongside demo pages under `Pages/` if needed.

> Rule of thumb: deleting demo pages under `Pages/` should not break the core module. If it does, demo-only code leaked into `Components/<name>`.

## Placement-Ready Contract

When a checklist item says **“Placement-ready”**, it means the module’s primary exported component(s) can be safely embedded anywhere in a Base44 app (Card, Sidebar, Dialog, Hero, Tabs, etc.) and behave correctly.

A module is **Placement-ready** when it meets all of the following:

1. **Container-driven sizing**

* No hard-coded viewport sizing (`100vh/100vw`) unless explicitly enabled via a prop
* Accepts `className`, `style`, and prop passthrough on the root component

2. **No layout assumptions**

* Does not assume it’s mounted at the page root
* Avoids `position: fixed` by default (allowed only in an optional overlay mode)

3. **Responsive + resize-aware**

* Responds to parent size changes (ResizeObserver where relevant)
* For canvas/visual modules: correctly handles device pixel ratio (retina)

4. **Scroll + overflow safe**

* Plays nicely inside scroll containers
* Does not render outside its bounds or hijack scroll unintentionally

5. **Dialog / portal compatible**

* Handles frequent mount/unmount cycles (e.g. dialogs opening/closing)
* Cleans up listeners, RAF loops, observers, audio contexts, etc.

6. **Accessibility baseline**

* Keyboard reachable where interactive
* Honors `prefers-reduced-motion` (or provides a `motion="full|reduced|off"` option)

7. **State control options**

* Works out of the box (uncontrolled default)
* Provides optional controlled hooks/props where relevant (`value`/`onChange`, `onComplete`, `onError`, etc.)

8. **Prop passthrough**

* Supports reasonable prop passthrough (`...props`) without breaking layout

## Module Ship Checklist (Standard)

Apply these to every module before shipping:

* [ ] `Components/<name>/index.js` exports only the intended public API (core only)
* [ ] Root component supports `className`, `style`, and prop passthrough
* [ ] Placement-ready (contract above)
* [ ] Demo usages exist in `Pages/` for:

  * [ ] Card (small container)
  * [ ] Sidebar (tall/narrow container)
  * [ ] Dialog (mount/unmount lifecycle)
* [ ] Theming: dark mode + token-friendly styles (shadcn primitives under `Components/ui`)
* [ ] Performance: no runaway loops, verified cleanup on unmount
* [ ] Quick docs: usage snippet + props (README in module folder or doc block)

---

## Module TODO List

### Subscription Plan
- [x] Placement-ready (container-driven, dialog-safe)
- [x] Clarify component surface (pricing components vs admin/simulator "demo" components)
- [x] Storage isolation / namespacing (avoid collisions across pages)

---

### Stretch Goals
- [x] Placement-ready (container-driven, dialog-safe)
- [x] Clarify component surface (plan components vs admin/simulator "demo" components)
- [x] Storage isolation / namespacing (avoid collisions across pages)

---

### Particle Canvas
- [ ] Fix Canvas rendering on it's page. It doesn't.
- [ ] When Image-Sampled is selected, it greys out the other color options. Could we do the same for Pixel-Perfect that greys out Particle Size and Density?
- [ ] Right now all of the colors of the particles look muted, this is ecspecially noticable using the Image-Sampled option which looks like the colors darker than they should be. Could we help get the exact colors of the image-sample and add a brightness slider to adjust the brightness (just in case)?
- [ ] File Refactor (Some files are too big and do too many things.)
- [ ] Canvas Size Support (parent-driven sizing + ResizeObserver)
- [ ] Placement-ready (container-driven, resize-aware, dialog-safe)
- [ ] Add separate demo showing the particle canvas in a mock page, on a hero section, on a landing page, and a few other examples to show it's felxibility.

---

### WYSIWYG Editor

**Goal:** A placement-ready rich text editor with a top menubar + toolbar + output modes + sanitization + import/export, where every feature is a toggleable module.

#### 0) Scope + Architecture
##### 0.1 Core architecture decisions

- [ ] Choose editor engine (ProseMirror / Tiptap / Lexical / Slate) and commit to plugin model
- [ ] Define internal document model (canonical state) and external value model (serialized outputs)
- [ ] Implement plugin/feature loader pattern (tree-shakeable modules)
- [ ] Implement Command Registry:
  - [ ] registerCommand(id, handler, isEnabled?)
  - [ ] exec(id, payload?)
  - [ ] canExec(id) + reasons for disabled state
- [ ] Central undo/redo integration (hooked to engine)
- [ ] Implement Feature Registry:
  - [ ] features: Record<FeatureId, boolean | FeatureConfig>
  - [ ] Presets: comment, document, minimal, full
- [ ] Implement “capability graph”:
  - [ ] feature -> commands -> UI (menu/toolbar) -> schema -> shortcuts
  - [ ] If a feature is disabled, its commands/UI/schema allowances disappear

#### 1) Public Component API (Must support feature toggles)
##### 1.1 `<WYSIWYGEditor /> props`

- [ ] `value` (controlled)
- [ ] `defaultValue` (uncontrolled)
- [ ] `onChange(nextValue, meta)` (meta: `source`, `dirty`, `selection`)
- [ ] `mode`: `"prettyHtml" | "rawHtml" | "markdown" | "text"`
- [ ] `onModeChange(mode)`
- [ ] `placeholder`
- [ ] `readOnly`
- [ ] `disabled`
- [ ] `autoFocus`
- [ ] `preset`: `"comment" | "document" | "full" | "minimal" | string`
- [ ] `features`: partial override of preset feature flags
- [ ] `schemaPreset`: `"comment" | "document" | "custom"`
- [ ] `schemaOverride` (allowed tags/attrs/protocols)
- [ ] `toolbarOptions` (or `toolbar: { enabled, layout, groups }`)
- [ ] `menubar`: `{ enabled, items }` (File/Edit/View/Insert/Format/Help)
- [ ] `shortcuts`: override/add keybindings
- [ ] `uploadHandlers: { image?, file?, media? }`
- [ ] `tableOptions`: grid size limits, default styles
- [ ] `templates`: list of insertable templates
- [ ] `mergeFields`: config + resolvers + preview data
- [ ] `i18n`: language labels + direction + locale
- [ ] `a11y`: accessibility options (screen reader hints, high contrast)
- [ ] `onSubmit` (useful for comment composer mode)
- [ ] `maxChars` + `onMaxCharsReached`

##### 1.2 Value model + serialization contracts

- [ ] Define EditorValue schema:
  - [ ] doc (engine JSON) OR canonical internal
  - [ ] html
  - [ ] markdown
  - [ ] text
  - [ ] meta: { createdAt?, updatedAt?, wordCount? }
- [ ] Provide serialize(doc, format) and deserialize(input, format)
- [ ] Define canonical storage format per preset (ex: comments = text/markdown, docs = html/doc)
- [ ] Ensure mode switching does not lose content (round-trip tests)

#### 2) Placement-Ready Container + UX
##### 2.1 Layout + embedding

- [ ] Placement-ready in Card/Drawer/Dialog/Sidebar
- [ ] Parent-driven sizing (no fixed viewport)
- [ ] Works inside scroll containers (no “scroll jail”)
- [ ] Supports frequent mount/unmount with no leaks
- [ ] Reduced-motion support for UI transitions
- [ ] Mobile-friendly touch targets + sticky toolbars optional

##### 2.2 Focus + keyboard behavior

- [ ] Predictable tab order (menubar -> toolbar -> editor -> footer)
- [ ] Focus management for dialogs/popovers
- [ ] Escape closes popovers, returns focus to invoker
- [ ] Selection preserved when opening/closing tool popovers (link dialog etc.)
- [ ] Optional “comment composer” keyboard behavior:
  - [ ] Cmd/Ctrl+Enter submit
  - [ ] optional Enter submit mode
  - [ ] auto-resize in compact mode

#### 3) Feature Flag System (Everything toggleable)
##### 3.1 Feature IDs (example)

- [ ] file.exportPdf
- [ ] file.exportWord
- [ ] file.importWord
- [ ] edit.undo
- [ ] edit.redo
- [ ] edit.selectAll
- [ ] edit.findReplace
- [ ] view.mergeFieldsPreview
- [ ] insert.image
- [ ] insert.file
- [ ] insert.table
- [ ] insert.link
- [ ] insert.footnote
- [ ] insert.bookmark
- [ ] insert.mergeField
- [ ] insert.emoji
- [ ] insert.media
- [ ] insert.template
- [ ] insert.specialCharacters
- [ ] insert.blockQuote
- [ ] insert.codeBlock
- [ ] insert.horizontalRule
- [ ] insert.pageBreak
- [ ] insert.tableOfContents
- [ ] format.bold
- [ ] format.italic
- [ ] format.underline
- [ ] format.strike
- [ ] format.superscript
- [ ] format.subscript
- [ ] format.inlineCode
- [ ] format.language
- [ ] format.fontSize
- [ ] format.fontFamily
- [ ] format.fontColor
- [ ] format.fontBackground
- [ ] format.highlight
- [ ] format.heading
- [ ] format.bulletedList
- [ ] format.numberedList
- [ ] format.multiLevelList
- [ ] format.todoList
- [ ] format.textAlign
- [ ] format.lineHeight
- [ ] format.indentIncrease
- [ ] format.indentDecrease
- [ ] format.caseChange
- [ ] format.removeFormat
- [ ] help.accessibilityTools

##### 3.2 Presets

preset="comment" defaults:

- [ ] bold/italic/link/inlineCode only (optional underline/strike)
- [ ] no headings/images/media/tables/toc/pagebreak
- [ ] canonical output: text or markdown
- [ ] compact composer mode + Cmd/Ctrl+Enter submit
- [ ] strict schema + link rel nofollow ugc

preset="document" defaults:

- [ ] headings, lists, quotes, code blocks, links, images (optional)

preset="full" includes import/export, templates, merge fields, toc, etc.

- [ ] Allow features override to turn modules on/off per embed

#### 4) UI System: Menubar + Toolbar + Context Menus
##### 4.1 Menubar (File/Edit/View/Insert/Format/Help)

- [ ] Menubar component that is optional (menubar.enabled)
- [ ] Menu item auto-hides if its feature is disabled
- [ ] Menu supports:
  - [ ] separators
  - [ ] nested submenus
  - [ ] command labels + shortcut hints
  - [ ] checkmarks (toggle states)
  - [ ] disabled reasons tooltip (optional)

##### 4.2 Toolbar

- [ ] Modular toolbar with groups (inline, block, insert)
- [ ] Configurable layout per preset
- [ ] Floating toolbar option (for selection)
- [ ] Keyboard accessible + roving tabindex
- [ ] Overflow handling (more menu)

##### 4.3 Context menus

- [ ] Right-click context menu (optional)
- [ ] Contextual items:
  - [ ] link actions when on link
  - [ ] table actions when in table
  - [ ] code block actions when in code block

#### 5) File Menu Features

**Export to PDF**

- [ ] Command: file.exportPdf
- [ ] Export pipeline:
  - [ ] HTML -> print/PDF renderer (client) OR server export hook
  - [ ] Page size/margins options
  - [ ] Include/exclude header/footer
  - [ ] Allow consumer hook: onExportPdf({ html, doc })

**Export to Word**

- [ ] Command: file.exportWord
- [ ] Export pipeline:
  - [ ] HTML/doc -> DOCX conversion hook
  - [ ] Allow consumer hook: onExportWord({ html, doc })

**Import from Word**

- [ ] Command: file.importWord
- [ ] Import pipeline:
  - [ ] DOCX -> HTML/doc conversion hook
  - [ ] Sanitization + normalization after import
  - [ ] Support import via file picker + drag/drop (optional)

#### 6) Edit Menu Features

- [ ] Undo (Ctrl+Z)
- [ ] Redo (Ctrl+Y)
- [ ] Select all (Ctrl+A)
- [ ] Find and replace (Ctrl+F)
- [ ] Find UI (popover/dialog)
- [ ] Match case, whole word, regex (optional)
- [ ] Replace current / replace all
- [ ] Works across doc without breaking selection

#### 7) View Menu Features

**Merge fields preview**

- [ ] view.mergeFieldsPreview toggle
- [ ] Preview modes:
  - [ ] Labels
  - [ ] Default values
  - [ ] Named dataset options (David Lee, etc.)
- [ ] Merge field renderer highlights fields when preview enabled
- [ ] Preview state persisted per editor instance (optional)

#### 8) Insert Menu Features

**Insert Image**

- [ ] insert.image module
- [ ] Sources:
  - [ ] from computer
  - [ ] via file manager (consumer-provided picker)
  - [ ] via URL
- [ ] Upload hook: uploadHandlers.image(file) -> { url, alt?, width?, height? }
- [ ] Image node supports:
  - [ ] alt text
  - [ ] alignment (optional)
  - [ ] max width constraints (placement safety)
- [ ] Sanitization: restrict image protocols + optionally proxy

**Insert File**

- [ ] insert.file module
- [ ] File attachment node:
  - [ ] name, url, size, mime
- [ ] Upload hook: uploadHandlers.file(file)

**Insert Table**

- [ ] insert.table module
- [ ] Grid selector up to 6×10 (configurable)
- [ ] Table editing commands:
  - [ ] add/remove row/column
  - [ ] merge/split cells (optional)
  - [ ] header row toggle
  - [ ] cell alignment
- [ ] Placement safety: tables responsive, no overflow

**Insert Link**

- [ ] insert.link module (Ctrl+K)
- [ ] Link dialog:
  - [ ] url + optional label
  - [ ] open in new tab toggle
- [ ] Sanitization: allowed protocols, strip javascript:

**Footnote**

- [ ] insert.footnote module
- [ ] Footnote node + footnote list renderer
- [ ] Renumbering logic on edits
- [ ] Export behavior for HTML/markdown

**Bookmark**

- [ ] insert.bookmark module
- [ ] Bookmark node + anchor id management
- [ ] Jump-to bookmark UI (optional)

**Merge field**

- [ ] insert.mergeField module
- [ ] Field browser UI:
  - [ ] groups (Author information → Title/Name/Surname)
- [ ] Field node serialization stable across modes
- [ ] Preview integration (View menu)

**Emoji**

- [ ] insert.emoji module
- [ ] Emoji picker (optional) + allow plain unicode entry

**Media (video/audio)**

- [ ] insert.media module
- [ ] URL embedding rules (strict allowlist) OR file upload hook
- [ ] Render as safe “media card” (no raw iframes unless allowlisted)

**Template**

- [ ] insert.template module
- [ ] Template picker:
  - [ ] Signature (multi-line)
  - [ ] Projections table
  - [ ] Balance Sheet
  - [ ] Company Letterhead
- [ ] Consumer-defined templates supported

**Special characters**

- [ ] insert.specialCharacters module
- [ ] Character picker UI + recently used

**Block quote**

- [ ] insert.blockQuote module
- [ ] Toggle quote block command

**Code block (language picker)**

- [ ] insert.codeBlock module
- [ ] Language list (configurable):
  - [ ] plaintext
  - [ ] C
  - [ ] C#
  - [ ] C++
  - [ ] CSS
  - [ ] Diff
  - [ ] Go
  - [ ] HTML
  - [ ] Java
  - [ ] JavaScript
  - [ ] PHP
  - [ ] Python
  - [ ] Ruby
  - [ ] TypeScript
  - [ ] XML
- [ ] Inline code supported via format.inlineCode
- [ ] Optional syntax highlighting renderer (lazy loaded)

**Horizontal line**

- [ ] insert.horizontalRule module

**Page break**

- [ ] insert.pageBreak module
- [ ] Export rules: HTML print + PDF export respects breaks

**Table of contents**

- [ ] insert.tableOfContents module
- [ ] Auto-generates from headings (H1–H6)
- [ ] Updates on heading changes
- [ ] Export rules (HTML anchors)

#### 9) Format Menu Features

**Text formatting**

- [ ] Bold (Ctrl+B)
- [ ] Italic (Ctrl+I)
- [ ] Underline (Ctrl+U)
- [ ] Strikethrough (Ctrl+Shift+X)
- [ ] Superscript
- [ ] Subscript
- [ ] Code (inline)

**Language**

- [ ] format.language module
- [ ] Apply/remove language attribute on selection/block:
  - [ ] remove language
  - [ ] Arabic / French / Spanish (configurable list)
- [ ] Affects spellcheck + screen reader lang attributes

**Font**

- [ ] Font size (size list)
- [ ] Font family (font list)
- [ ] Font color (color picker)
- [ ] Font background color (color picker)
- [ ] Highlight:
  - [ ] Yellow/Green/Pink/Blue marker
  - [ ] Red/Green pen
  - [ ] Remove highlight
- [ ] Sanitization: restrict styles to controlled set (no arbitrary CSS)

**Heading**

- [ ] Paragraph + Heading 1–6
- [ ] Heading keyboard shortcuts (optional)
- [ ] Heading schema ensures consistent output

**Lists**

- [ ] Bulleted list:
  - [ ] disc/circle/square
- [ ] Numbered list:
  - [ ] decimal
  - [ ] decimal-leading-zero
  - [ ] lower/upper roman
  - [ ] lower/upper latin
- [ ] Multi-level list
- [ ] To-do list (checkbox list)

**Alignment + spacing**

- [ ] Text alignment: left/center/right/justify
- [ ] Line height (size list)
- [ ] Increase indent
- [ ] Decrease indent

**Case change**

- [ ] Uppercase
- [ ] Lowercase
- [ ] Title Case

**Remove formatting**

- [ ] Strip marks/styles back to plain paragraph/text (preserve links optional)

#### 10) Sanitization + Schema (Per Feature + Per Preset)
##### 10.1 Schema definition

- [ ] Allowed tags map (driven by enabled features)
- [ ] Allowed attributes per tag
- [ ] Allowed protocols for URLs
- [ ] Strip/escape disallowed tags and attrs
- [ ] Enforce safe link policy:
  - [ ] rel: nofollow ugc noopener noreferrer (configurable)
  - [ ] target policy (configurable)

##### 10.2 Paste pipeline

- [ ] Clean pasted HTML:
  - [ ] remove inline styles (or map to allowed styles)
  - [ ] remove scripts/unsafe nodes
  - [ ] normalize whitespace + paragraphs
- [ ] Handle pasting from Docs/Notion/Word:
  - [ ] keep basic formatting if enabled
  - [ ] degrade gracefully if disabled (ex: comment preset)
- [ ] Provide sanitizeHTML(html, { schemaPreset }) helper
- [ ] Provide sanitizeMarkdown(md) (optional)

#### 11) Output Modes + Conversions

- [ ] Pretty HTML view
- [ ] Raw HTML view
- [ ] Markdown view
- [ ] Plain text view
- [ ] Smooth switching without losing content
- [ ] Conversion helpers:
  - [ ] HTML → Markdown
  - [ ] Markdown → HTML
  - [ ] HTML → Text
  - [ ] Doc → HTML/MD/Text
- [ ] Ensure feature-disabled content is downgraded safely (ex: images removed in comment preset)

#### 12) Accessibility + Help

**Accessibility tools (Help menu)**

- [ ] help.accessibilityTools panel:
  - [ ] keyboard shortcuts reference (based on enabled features)
  - [ ] contrast / font size guidance (optional)
  - [ ] screen reader hints
- [ ] ARIA:
  - [ ] editor region labeled
  - [ ] toolbar buttons labeled
  - [ ] menus follow proper menu semantics
- [ ] Reduced motion
- [ ] Supports prefers-reduced-motion
- [ ] Supports prefers-contrast (optional)

#### 13) Performance + Reliability

- [ ] Lazy-load heavy features:
  - [ ] media embeds
  - [ ] syntax highlighting
  - [ ] import/export adapters
- [ ] Prevent re-render storms on selection changes
- [ ] Ensure editor remains responsive in dialogs/drawers
- [ ] Avoid memory leaks:
  - [ ] remove listeners on unmount
  - [ ] observers cleaned up
- [ ] Robust error boundaries around plugin initialization

#### 14) Tooling (Optional but recommended)

- [ ] Tooling components (reusable UI)
  - [ ] `EditorPresetSwitcher` (optional) — compact preset selector used in admin screens
  - [ ] `FeatureTogglesPanel` (optional) — if you want admins to configure allowed features per content type
  - [ ] `OutputModeSwitcher` — UI control for switching view mode (pretty/raw/md/text) when you expose that in-product
  - [ ] `SanitizationInspector` — shows sanitized vs raw (useful in admin moderation/debug)
  - [ ] `PasteDiagnosticsPanel` (optional) — only if you expect admins to troubleshoot paste behavior
  - [ ] `ImportDialog` + `ExportDialog` (UI) wired to consumer hooks (not stubs)
  - [ ] `MergeFieldPicker` + `MergeFieldPreview` (if merge fields are a real feature)
  - [ ] `TemplatePicker` (if templates are a real feature)
- [ ] Tooling hooks/helpers
  - [ ] `useImportExport()` — wraps consumer hooks + state + errors
  - [ ] `useMergeFields()` — schema + resolver integration
  - [ ] `useEditorPresets()` — merges preset defaults + overrides
- [ ] Tooling exports (optional)
  - [ ] Export tooling explicitly from `modules/<name>/tooling/index.ts`

#### 15) Demo Page (Optional)

- [ ] Demo page layout + panels
  - [ ] preset switcher (comment/document/full)
  - [ ] feature toggles panel (turn on/off modules live)
  - [ ] output mode switcher (pretty/raw/md/text)
  - [ ] paste test area (Docs/Notion/Word samples)
  - [ ] sanitization “before/after” viewer (using sample content)
  - [ ] import/export **stub buttons** (exercise hooks without real backend)
  - [ ] merge field preview demos (labels/default/datasets)
  - [ ] screenshot-friendly layouts (clean states, empty states, filled states)
- [ ] Demo-only assets
  - [ ] sample documents
  - [ ] sample merge-field datasets
  - [ ] sample templates
  - [ ] canned “bad HTML” inputs for sanitization tests
- [ ] Demo-only stores/adapters (if needed)
  - [ ] localStorage/in-memory doc store
  - [ ] fake upload handler

#### 16) Test Plan (Must-have for “feature toggles”)

**Unit tests:**

- [ ] canExec gating per feature
- [ ] schema generation per feature set
- [ ] serialize/deserialize round-trips

**Integration tests:**

- [ ] toggling features hides UI and blocks commands
- [ ] mode switching preserves content
- [ ] paste sanitization works

**E2E tests:**

- [ ] links sanitized
- [ ] tables insert/edit
- [ ] code block languages
- [ ] comment preset: limited formatting only

**Accessibility tests:**

- [ ] keyboard-only navigation
- [ ] screen reader labels present

### Blog

**Goal:** A placement‑ready blog module with preview cards, filterable lists, and full post views, decoupled from any admin/editor tooling.

#### Blog Post Preview Card
- [ ] Placement-ready (Card/Sidebar/Dialog safe)
- [ ] Displays:
  - [ ] Post title
  - [ ] Post badges (categories/tags)
  - [ ] Single representative image (first embedded image or `coverImage` field)
  - [ ] Variable number of preview text lines  
        - [ ] Truncation with `...` when exceeding limit
  - [ ] Metadata:
    - [ ] Author
    - [ ] Creation Date
    - [ ] Creation Time
    - [ ] Reading Time
    - [ ] Views
    - [ ] Comments Count
    - [ ] Likes
- [ ] Accepts props for:
  - [ ] `maxLines`
  - [ ] `showStats` (views/comments/likes)
  - [ ] `showImage`
- [ ] Responsive layout + parent-driven sizing
- [ ] Accessible (semantic headings, alt text, keyboard focusable)

---

#### Blog Post Preview List
- [ ] Displays a list/grid of preview cards
- [ ] Filterable by:
  - [ ] Month
  - [ ] Category/tag
  - [ ] Search text (optional)
- [ ] Supports:
  - [ ] Pagination OR infinite scroll (decide strategy)
  - [ ] Sort order (newest first by default)
- [ ] Placement-ready (Card/Sidebar/Dialog safe)
- [ ] Accepts props for:
  - [ ] `posts`
  - [ ] `filterOptions`
  - [ ] `layout` (grid/list)

---

#### Single Blog Post View
- [ ] Displays:
  - [ ] Title
  - [ ] Badges
  - [ ] Cover image (if any)
  - [ ] Full content (MDX/HTML/Markdown — define format)
  - [ ] Stats (views/comments/likes)
- [ ] Placement-ready reading container (Card/Drawer/Dialog safe)
- [ ] Handles:
  - [ ] Embedded images
  - [ ] Code blocks (optional)
  - [ ] Rich text formatting
- [ ] Cleanup for any observers or media elements

---

#### Navigation (Prev/Next)
- [ ] Previous post button
- [ ] Next post button
- [ ] Buttons disabled/hidden when at boundaries
- [ ] Accepts props for:
  - [ ] `previousPost`
  - [ ] `nextPost`

---

#### Preview Containers (Prev/Next)
- [ ] Container for **next post previews**
  - [ ] Accepts `count` prop
  - [ ] Displays preview cards
- [ ] Container for **previous post previews**
  - [ ] Accepts `count` prop
  - [ ] Displays preview cards

---

#### Data + Content Format
- [ ] Define blog post schema:
  - [ ] `id`
  - [ ] `title`
  - [ ] `slug`
  - [ ] `badges`
  - [ ] `content` (MDX/HTML/Markdown — choose one)
  - [ ] `images`
  - [ ] `createdAt`
  - [ ] `views`
  - [ ] `comments`
  - [ ] `likes`
- [ ] Decide on content format (MDX recommended for React modules)
- [ ] Provide sample data for demos (demo only)

---

#### Placement-Ready Contract (Blog-Specific)
- [ ] No fixed viewport sizing
- [ ] Works inside scroll containers
- [ ] Resize-aware for images
- [ ] Accessible headings, landmarks, and keyboard navigation
- [ ] Reduced-motion support for any animations

---

#### Demo (Optional)
- [ ] Blog “demo” page showing:
  - [ ] Preview list
  - [ ] Filters
  - [ ] Single post view
  - [ ] Prev/Next navigation
- [ ] Sample posts with images + badges
- [ ] Screenshot-friendly layouts

---

#### Optional Enhancements
- [ ] Reading progress bar
- [ ] Estimated reading time
- [ ] Share buttons (copy link, social)
- [ ] Lazy-loading images
- [ ] Skeleton states for loading
- [ ] Comment widget slot
- [ ] SEO metadata helper

### Content Hub

- [ ] Make TODO

### Reader

**Goal:** A placement‑ready reading experience for longform content, articles, or book‑style layouts, with support for navigation, previews, and rich formatting.

#### Reader Container
- [ ] Placement-ready (Card/Drawer/Dialog safe)
- [ ] Supports:
  - [ ] Longform article reading
  - [ ] EPUB-like paginated reading (optional mode)
  - [ ] Illustrated/visual-heavy content
- [ ] Accepts props for:
  - [ ] `content` (MDX/HTML/Markdown — define format)
  - [ ] `title`
  - [ ] `badges` or categories
  - [ ] `coverImage` (optional)
- [ ] Handles:
  - [ ] Embedded images
  - [ ] Code blocks (optional)
  - [ ] Rich text formatting
- [ ] Responsive + parent-driven sizing
- [ ] Reduced-motion support for transitions or pagination
- [ ] Accessible headings, landmarks, and keyboard navigation

---

#### Reader Preview Card
- [ ] Displays:
  - [ ] Title
  - [ ] Badges/categories
  - [ ] Cover image (if provided)
  - [ ] Variable number of preview text lines with `...` truncation
- [ ] Metadata (optional):
  - [ ] Reading time
  - [ ] Views
  - [ ] Likes
- [ ] Placement-ready (Card/Sidebar/Dialog safe)
- [ ] Accepts props for:
  - [ ] `maxLines`
  - [ ] `showStats`
  - [ ] `showImage`

---

#### Reader Preview List
- [ ] Displays a list/grid of preview cards
- [ ] Filterable by:
  - [ ] Month
  - [ ] Category/tag
  - [ ] Search text (optional)
- [ ] Supports:
  - [ ] Pagination OR infinite scroll (decide strategy)
  - [ ] Sort order (newest first by default)
- [ ] Accepts props for:
  - [ ] `items`
  - [ ] `filterOptions`
  - [ ] `layout` (grid/list)

---

#### Navigation (Prev/Next)
- [ ] Previous item button
- [ ] Next item button
- [ ] Buttons disabled/hidden at boundaries
- [ ] Accepts props for:
  - [ ] `previousItem`
  - [ ] `nextItem`

---

#### Preview Containers (Prev/Next)
- [ ] Container for **next item previews**
  - [ ] Accepts `count` prop
  - [ ] Displays preview cards
- [ ] Container for **previous item previews**
  - [ ] Accepts `count` prop
  - [ ] Displays preview cards

---

#### Data + Content Format
- [ ] Decide on content format (MDX/HTML/Markdown — choose one)
- [ ] Define item schema (if used in lists/navigation):
  - [ ] `id`
  - [ ] `title`
  - [ ] `badges`
  - [ ] `content`
  - [ ] `coverImage`
  - [ ] `createdAt` (optional)
  - [ ] `views` / `likes` (optional)

---

#### Placement-Ready Contract (Reader-Specific)
- [ ] No fixed viewport sizing
- [ ] Works inside scroll containers
- [ ] Images are responsive and do not overflow
- [ ] Optional paginated mode is container-driven (no hard-coded viewport assumptions)
- [ ] Accessible landmarks + headings + keyboard navigation
- [ ] Reduced-motion support for pagination/animations

---

#### Demo (Optional)
- [ ] Reader “demo” page showing:
  - [ ] Preview list (grid/list)
  - [ ] Single reader view
  - [ ] Prev/Next navigation
  - [ ] Long content stress test + illustrated content stress test
- [ ] Sample items for testing
- [ ] Screenshot-friendly layouts

---

#### Optional Enhancements
- [ ] Reading progress bar
- [ ] Font size / line height controls
- [ ] Theme toggle (light/dark/sepia)
- [ ] “Continue reading” (persist last position)
- [ ] Table of contents (from headings)
- [ ] Bookmarks / highlights

### Audio Visualizer

**Goal:** A placement‑ready audio visualization module that supports multiple input modes, responsive rendering, cleanup on unmount, and optional reduced‑motion behavior.

#### Input Modes
- [ ] Support multiple audio input types:
  - [ ] HTMLAudioElement (e.g., `<audio>` tag)
  - [ ] File upload (user-provided audio file)
  - [ ] Microphone input (with permission request)
- [ ] Accepts props for:
  - [ ] `source` (element, file, or stream)
  - [ ] `mode` (e.g., "bars", "waveform", "circles", etc.)
  - [ ] `smoothing`, `fftSize`, and other analyzer settings
- [ ] Graceful fallback when audio is unavailable or permissions denied

---

#### Visualization Layer
- [ ] Placement-ready (Card/Sidebar/Dialog safe)
- [ ] Canvas-based rendering (or SVG mode if desired)
- [ ] Responsive + parent-driven sizing
  - [ ] ResizeObserver support
  - [ ] DPR handling for retina displays
- [ ] Configurable visualization styles:
  - [ ] Bar graph
  - [ ] Waveform
  - [ ] Circular/radial modes (optional)
- [ ] Accepts props for:
  - [ ] `colors`
  - [ ] `lineWidth`
  - [ ] `barSpacing`
  - [ ] `animationSpeed`
  - [ ] `theme` (light/dark)

---

#### Performance + Cleanup
- [ ] Efficient animation loop (requestAnimationFrame)
- [ ] Cleanup on unmount:
  - [ ] Cancel RAF loops
  - [ ] Disconnect AudioContext
  - [ ] Remove event listeners
  - [ ] Stop microphone streams if active
- [ ] No runaway loops or memory leaks
- [ ] Optional FPS cap for performance or reduced-motion mode

---

#### UI Controls (Optional)
- [ ] Play/pause button (if using internal audio element)
- [ ] Volume slider
- [ ] Mode switcher (bars/waveform/etc.)
- [ ] Color/theme selector
- [ ] Only included in tooling/demo — not required for core module

---

#### Preview Card (Optional)
- [ ] Small preview of visualization style
- [ ] Static or lightly animated
- [ ] Used for lists of visualizer presets
- [ ] Placement-ready (Card/Sidebar/Dialog safe)

---

#### Data + Configuration Format
- [ ] Define configuration schema:
  - [ ] `mode`
  - [ ] `fftSize`
  - [ ] `smoothingTimeConstant`
  - [ ] `colors`
  - [ ] `lineWidth`
  - [ ] `barSpacing`
  - [ ] `theme`
- [ ] Provide sample configs for demos (demo only)

---

#### Placement-Ready Contract (Visualizer-Specific)
- [ ] No fixed viewport sizing
- [ ] Works inside scroll containers
- [ ] Resize-aware canvas
- [ ] Handles DPR scaling
- [ ] Accessible controls (if included)
- [ ] Reduced-motion support (lower FPS or static mode)

---

#### Demo (Optional)
- [ ] Visualizer “demo” page showing:
  - [ ] Input mode selection (file, mic, audio element)
  - [ ] Visualization mode switcher
  - [ ] Config sliders (fftSize, smoothing, etc.)
  - [ ] Theme toggles
- [ ] Sample audio files for testing
- [ ] Screenshot-friendly layouts

---

#### Optional Enhancements
- [ ] Audio beat detection (peaks)
- [ ] Frequency band labeling
- [ ] 3D visualization modes (WebGL)
- [ ] Recording/export of visualization frames
- [ ] Sync with external animations or UI elements

### Cursor Trail

- [ ] Make TODO

### CursorEyeFollow

- [ ] Make TODO

### Scratch Off / Tear

- [ ] Make TODO

### Coin Flip

- [ ] Make TODO
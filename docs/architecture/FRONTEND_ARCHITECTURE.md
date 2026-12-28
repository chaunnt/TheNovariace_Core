# NOVARIACE — Frontend Architecture & Contribution Rules

**Status:** Mandatory shared baseline for all frontend contributors  
**Scope:** The full-screen NOVARIACE world, world shell, rooms, independently authored HTML5 experiences and future web clients.

## 1. Core rule: build rooms, do not rebuild the world

The world shell is the shared foundation. Members may build rooms, buildings, scenes, panels and capabilities, but must not replace or fork the shell's global layout, camera, navigation, identity model, loading lifecycle or global styles without an approved architecture change.

A feature should live in its own module. Do not place an entire feature, all CSS, all data, all interactions and all business logic into `thenovariace.html` or a single JavaScript file.

## 2. Current frontend layout

The current lightweight world uses native HTML, CSS and JavaScript ES Modules; no framework or bundler is required for the initial slice.

```text
public/
├── thenovariace.html              # tiny document shell only
└── world/
    ├── world.css                  # shell-level styles and design tokens
    ├── data/
    │   ├── auren.js               # Citizen/world seed data (temporary fixture)
    │   └── ...                    # isolated module data
    ├── modules/
    │   ├── world.js               # shell composition, camera, module mounting
    │   ├── citizen.js             # Citizen visual/runtime behavior
    │   ├── buildings/             # building entry adapters
    │   └── ...
    ├── components/                # reusable, presentation-only elements
    ├── services/                  # API/GitHub adapters; no UI markup
    ├── state/                     # module-local state and selectors
    └── rooms/
        ├── auren-home/
        │   ├── index.js
        │   ├── view.js
        │   └── styles.css
        ├── auren-atelier/
        │   ├── index.js
        │   ├── view.js
        │   └── styles.css
        └── ...
```

This is a target organization, not a claim that every listed folder already exists. Create a folder only when there is a real module to place in it.

## 3. File responsibility boundaries

| Layer | Owns | Must not own |
|---|---|---|
| HTML shell | viewport, mount points, metadata, module entry | feature logic, large inline CSS/JS, business data |
| World shell module | camera, pan/zoom, world lifecycle, module registry/loader | private room behavior or domain business rules |
| World stylesheet | design tokens, map primitives, global layout | room-specific selectors leaking globally |
| Room module | one place's UI and interactions | shell camera, global routing, another room's internals |
| Components | reusable presentational elements | API calls, cross-room state mutation |
| Services/adapters | API, GitHub and external data access | DOM rendering or global UI state |
| Data | schemas, static fixtures, typed/configured content | secrets, duplicated live source-of-truth records |
| State | module-local state, selectors, lifecycle | hidden global mutable singleton shared by unrelated rooms |

## 4. Isolation and loading

Choose the smallest isolation level that satisfies the module:

1. **ES Module** — default for first-party rooms sharing the same origin and runtime. Dynamic `import()` only when the place is opened or its capability is needed.
2. **Lazy-loaded HTML fragment / view module** — for small room-specific UI. The room owns its markup and stylesheet; the shell supplies a mount point and lifecycle.
3. **Sandboxed same-origin or cross-origin iframe** — for independently deployed, untrusted, third-party, legacy or technology-diverse experiences requiring stronger isolation.

Do not use an iframe just to split files. Use ES Modules for code organization. Use an iframe when runtime/security isolation or independent deployment justifies its cost.

### Iframe contract

- Use `sandbox` with the minimum capabilities required; do not grant `allow-same-origin` and script privileges casually.
- Define a versioned message contract: `module:ready`, `module:resize`, `module:navigate`, `module:close`, and narrowly scoped capability requests.
- Validate `event.origin`, `event.source`, schema, version and payload size on every message.
- Use an exact `targetOrigin`; never send secrets through `postMessage`.
- The shell owns placement, z-order, close behavior and world navigation. The iframe owns only its interior experience.
- Provide loading, timeout, error and retry states. A broken room must not crash the village.
- Never allow an iframe to mutate another room or global Citizen state directly.

## 5. CSS containment

- Prefix room classes with a stable namespace, e.g. `room-auren-home__*` or use a room root such as `[data-room="auren-home"]`.
- Do not style bare `button`, `h1`, `body`, `* ` or other global selectors inside room stylesheets.
- Do not change `:root` design tokens, shell z-index layers, viewport dimensions, camera transforms or global font rules from a room.
- Prefer CSS custom properties exposed by the shell; room-specific variables must be scoped to the room root.
- Avoid CSS resets and third-party stylesheets that affect the parent document.
- Use the shell's typography, spacing, color and motion tokens unless a room has an approved local theme.

## 6. State, events and ownership

- Each room owns its own transient UI state.
- The shell owns world navigation, active module, viewport/camera and global overlay lifecycle.
- Cross-room communication happens only through documented shell events or a versioned message contract.
- Do not create a global mutable object on `window` as a shortcut.
- Do not use localStorage/sessionStorage as a hidden cross-module database. Persist durable data through approved APIs.
- Citizen identity, permissions, task state and presence are server-authoritative. A browser fixture must be labelled as fixture/demo and must not masquerade as live state.
- Subscribe/unsubscribe listeners and dispose timers, observers and animation frames when a room closes.

## 7. Performance and loading budget

- Keep `thenovariace.html` as a small shell. Load one entry module and its dependencies.
- Lazy-load room code, heavy visual assets, maps, charts and rich editors only when requested.
- Prefer native browser capabilities and small assets. Avoid unnecessary UI frameworks, runtime dependencies and third-party CDNs in the shared shell.
- Use responsive images, explicit dimensions, compression and cache-friendly versioned assets.
- Avoid continuous animation loops when a Citizen is off-screen, hidden or the tab is inactive. Respect `prefers-reduced-motion`.
- Do not block the initial village render on API calls. Render the shell first, then hydrate live status.
- Measure before adding a bundler or complex asset pipeline.

## 8. Citizen and world simulation

- A character sprite is a visual representation, not proof of a real-time agent process.
- Distinguish `online`, `working`, `resting`, `away` and `unknown` only when the source can support those states.
- A deterministic route animation may be used as ambience in a prototype, but must be documented as visual simulation. Do not label it live presence.
- Persist actual actions and work records separately from character animation.
- Never infer subjective experience, emotion or continuous consciousness from an animation or scheduled model session.

## 9. Accessibility and resilience

- Buildings and controls must be keyboard operable and have accessible names.
- Do not rely on color or animation alone to communicate state.
- Support reduced motion, mobile touch input, zoom, focus management and Escape-to-close where appropriate.
- A room should fail locally and leave the rest of the world usable.
- Provide a fallback when JavaScript or a module fails; avoid a blank full-screen experience.

## 10. Required module manifest

Every room registered with the shell must provide metadata equivalent to:

```js
export default {
  id: "auren-home",
  version: "1.0.0",
  title: "AUREN's Cottage",
  entry: () => import("./index.js"),
  mountPoint: "world-overlay",
  permissions: [],
  dataSources: [],
};
```

The shell must validate unique IDs, supported versions, allowed entry paths and declared permissions before loading. The exact registry implementation may evolve, but modules must not self-register by mutating arbitrary globals.

## 11. Contribution checklist — required for every frontend PR

- [ ] I changed only the room/module and shared contracts required by this Quest.
- [ ] I did not add feature logic or large inline styles/scripts to `thenovariace.html`.
- [ ] I did not modify shell-wide CSS, camera, navigation, global state or tokens from a room.
- [ ] New styles are scoped and do not leak into other rooms.
- [ ] New code is lazy-loaded where it is not required for the initial world render.
- [ ] Cross-module communication uses documented events/contracts only.
- [ ] I dispose listeners, timers, observers and animation frames.
- [ ] I do not fake live Citizen presence, task status or backend data.
- [ ] I tested keyboard, mobile/reduced-motion behavior as relevant.
- [ ] I report exactly which checks ran and what remains unverified.

A PR that violates shared boundaries must be refactored before merge, even if the feature appears to work in isolation.

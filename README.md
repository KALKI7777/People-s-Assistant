# People's Assistant

A mobile-first, voice-first prototype that helps people in India understand six
government documents and the steps to apply for them, in Telugu, Hindi, Tamil,
Kannada, Malayalam or English.

The interface is built for first-time smartphone users: one large microphone,
short sentences, big tap targets, icons next to every label, and a spoken
version of everything on screen. The app runs in the browser and stores its
state on the device. The only network request is the optional one-time download
of the on-device model; prompts never leave the device.

> **This is a prototype, not a government service.** It cannot submit an
> application, and it never claims that one was submitted to a government
> office. See [Demo boundaries](#demo-boundaries).

---

## Quick start

Requirements: Node.js 18 or newer.

```powershell
cd "R:\People's Assistant"
npm install
npm run dev
```

Open <http://localhost:5173>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run `tsc --noEmit` |

The build is a static site: deploy `dist/` to any static host. The hash router
(`#/guide/aadhaar`, `#/chat`, …) needs no server rewrite rules.

---

## What the prototype does

### Six documents

| Document | State-specific? | Fee / time shown? |
| --- | --- | --- |
| Aadhaar update | No | Yes (from UIDAI) |
| Income certificate | Yes | No — marked "not verified" |
| Caste certificate | Yes | No — marked "not verified" |
| Ration card | Yes | No — marked "not verified" |
| Residence certificate | Yes | No — marked "not verified" |
| Birth certificate | No | Fee only; time not verified |

Each guide contains:

- a plain-language explanation of what the document is and what it is used for;
- a "quick check" with simple yes/no questions and a note when something should
  be arranged first;
- the documents usually needed, as a tappable checklist;
- the application steps, numbered and tappable;
- fee and processing time **only where they could be verified**;
- the office or department, plus official portal links;
- how to track the application;
- a "listen" button that reads the whole guide aloud.

Progress is saved per document. Completed and pending items are shown as a
percentage and a `done / total` count, and the checklist survives a reload.

### Voice

- **Speech to text** uses the browser's Web Speech API with BCP-47 language
  tags (`te-IN`, `hi-IN`, `ta-IN`, `kn-IN`, `ml-IN`, `en-IN`).
- **Speech output** uses `speechSynthesis`, preferring a device voice for the
  selected language. Speaking speed is adjustable (slow / normal / fast).
- Every assistant message has its own speaker button, and the chat composer has
  **Repeat** and **Say it simpler** controls.
- If speech recognition is unavailable, the app says so and the user can type
  instead. Voice output works independently of voice input.

Voice support depends on the browser and the voices installed on the device.
Chrome on Android has the best coverage; desktop Chrome and Edge also work.
iOS Safari support for speech recognition varies.

### The assistant

The chat is a small, deterministic state machine — no cloud model and no API
key. It answers document questions without any network call:

1. The user names a document (by voice, typing, or a chip).
2. If the document is issued by a state, the assistant asks for the state.
3. It asks whether the user already has an Aadhaar number.
4. It replies with a short summary and topic chips: how to apply, documents
   needed, fee and time, where to apply, how to track.

The keyword parser understands the six languages, including common variants of
document names, state names, yes/no words, greetings and requests like "repeat"
or "explain simply".

### On-device model (optional)

"Ask model" in the chat sends a free-form question to a small language model
that runs inside the browser:

- **Model:** [Udgam-384M-Chat](https://huggingface.co/udgamlabs/Udgam-384M-Chat-GGUF),
  Q4_K_M, about 238 MB, Apache-2.0.
- **Runtime:** [wllama](https://github.com/ngxson/wllama) v4 (llama.cpp compiled
  to WebAssembly). The wasm binary ships with the app; the model file downloads
  once from Hugging Face and is cached by the browser.
- **After the first download** the model works offline. Prompts and answers never
  leave the device.
- **English only.** The model is a helper for follow-up questions; the
  six-language deterministic assistant is still the primary path.
- **Small model, imperfect answers.** It can be wrong. It is told to say when it
  is unsure and to point to the official portal.

The model is not downloaded unless the user presses "Download model" in Settings
or taps "Ask model" in the chat. The first load also takes a few seconds while
the wasm runtime and the 238 MB file are read into memory.

### Applications and demo submission

Starting a demo application creates a local record whose status follows the
checklist:

`Draft — not submitted` → `Preparing` → `Demo: ready` → `Demo: shown as submitted`

The final step is deliberately labelled **demo**. It only changes a local label
after a confirmation sheet that says, in the user's language, that nothing is
sent to the government.

---

## Demo boundaries

These rules are part of the product, not just documentation:

- **No application is ever submitted.** There is no backend and no network
  request that could submit one. Statuses that mention submission always say
  "demo" and the confirmation sheet explains that only a local label changes.
- **No invented official requirements.** Fee and timeline fields are only
  populated for Aadhaar (UIDAI) and the birth-certificate fee. Everything else
  shows "Not verified in this demo. Please check the official portal."
- **Official links are shown only when they responded** during the build
  (checked 2026-11-29). Requirements, fees and timelines change; users are told
  to confirm on the official portal before applying.
- **Translations are drafts.** The six-language content was authored for this
  demo and still needs review by native speakers. The onboarding and settings
  screens say this explicitly.
- **Data stays on the device.** Applications, checklists, preferences and chat
  prompts live in `localStorage`/memory; prompts never leave the browser. The
  only outbound request is the optional one-time model download from Hugging
  Face.

### Portals checked for this build

- uidai.gov.in
- myaadhaar.uidai.gov.in
- crsorgi.gov.in
- india.gov.in
- nfsa.gov.in
- ap.meeseva.gov.in
- tnesevai.tn.gov.in
- sevasindhu.karnataka.gov.in
- edistrict.kerala.gov.in
- telangana.gov.in

A portal being reachable is not a guarantee that a service is available or that
the steps are current.

---

## Languages

Telugu (`te`), Hindi (`hi`), Tamil (`ta`), Kannada (`kn`), Malayalam (`ml`) and
English (`en`). The chosen language applies to the interface, the document
content, the assistant's replies and the speech voices.

Language selection is the first screen, with a "listen" button on every option
so a user can hear it before choosing. It can be changed later in Settings.

---

## Project structure

```text
src/
  App.tsx                 shell, route switching, nav visibility
  main.tsx                providers + styles
  styles.css              design system and all screen styles
  types.ts                shared types
  components/
    BottomNav.tsx         Home / Assistant / My applications
    ChatBubble.tsx        messages, chips, per-message speaker
    Checklist.tsx         checklist and progress bar
    DocCard.tsx           document tile
    Header.tsx            back header
    Icons.tsx             inline SVG icon set
    MicButton.tsx         microphone with listening rings
    Sheet.tsx             bottom sheet and confirmation sheet
  i18n/
    languages.ts          language metadata and speech tags
    ui.ts                 interface strings in six languages
    chat.ts               assistant templates in six languages
    documents.ts          document registry, icons, tones, portals
    states.ts             states and verified state portals
    content/              one file per document, six languages each
  lib/
    speech.ts             Web Speech API wrapper
    useVoice.ts           recognition + synthesis hooks
    nlu.ts                multilingual keyword parser
    dialog.ts             conversation state machine
    chatStore.tsx         chat state, auto-speak, repeat/simpler, model requests
    llm.ts                wllama wasm setup, model download, chat completion
    useLlm.ts             React hook for model download state
    store.tsx             profile, checklist and app persistence
    router.ts             tiny hash router
    status.ts             status labels, tones and dates
  screens/
    Onboarding.tsx        language choice
    Home.tsx              mic, documents, recent application
    Chat.tsx              voice/typed assistant
    Guide.tsx             document detail and checklists
    Applications.tsx      tracker and demo timeline
    Settings.tsx          language, voice, speed, privacy, clear data
public/
  icon.svg                app icon
  manifest.webmanifest    PWA metadata
```

### Stored keys

| Key | Contents |
| --- | --- |
| `pa.profile.v1` | language, state, voice on/off, speech rate, onboarding flag |
| `pa.checklist.v1` | completed checklist ids per document |
| `pa.apps.v1` | demo applications, statuses and timestamps |

"Clear my data" in Settings removes applications and checklists and returns to
onboarding. The state preference is kept.

---

## Design notes

- **Mobile first.** The app is a 480 px-wide phone frame on desktop and fills
  the viewport on phones. Layouts were checked at 320, 360 and 390 px.
- **Blue and white.** Primary blue `#0B57D0`, bright blue `#1A73E8`, background
  `#F5F8FC`, ink `#101828`.
- **Large targets.** Primary buttons are 50 px tall, the home microphone is
  112 px, and whole checklist rows are tappable.
- **Text and voice together.** Every important block can be read aloud; the
  assistant repeats and simplifies on request.
- **Accessibility.** Semantic headings and lists, labelled icon buttons,
  visible focus rings, `aria-pressed` on toggles, `aria-live` status text, and
  reduced-motion support.
- **No UI framework.** Hand-written CSS keeps the bundle small and the visual
  language consistent.

---

## Known limitations

- Translations and voice output have not been reviewed by native speakers.
- State-specific fees, documents and timelines are intentionally left blank
  until they can be verified; the app points to the official portal instead.
- The built-in assistant is keyword-based. Unusual phrasing falls back to a
  document picker. The optional model can answer free-form questions, but it is
  small, English-only and can be wrong.
- Speech recognition needs a supported browser, microphone permission and an
  internet connection on most implementations.
- The PWA is installable but has no service worker yet, so it does not work
  fully offline.
- There is no backend, account system, SMS/IVR channel or real application
  integration.

## Next steps

1. Native-speaker review of all six languages, including spoken scripts.
2. Verify state-wise requirements and fees with each department, with a date
   and source attached to every fact.
3. Add a service worker for offline use in low-connectivity areas.
4. Test with first-time smartphone users and iterate on the voice flow.
5. Integrate with official portals or assisted-service channels only where a
   lawful, confirmed submission path exists.

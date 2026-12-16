# Kinetic

A simple, personalized workout web app.

Born out of frustration with the choice paralysis of today's fitness apps — where signal-to-noise ratio is overwhelming and only getting worse. This app offers a minimalist yet aesthetically pleasing and intuitive experience, with no ads, no clutter, just your workout.

## Pages

| Page | File | What it does |
|------|------|--------------|
| Home | `index.html` | Links to the three sections below. |
| Library | `builder.html` | Search the exercise list, filter by muscle group, and build your own session. |
| Routines | `routines.html` | Daily routines and stretches. |
| Weekly program | `premade.html` | The weekly program, one tab for each day. It opens on today. Tick exercises off. Tap Edit to add, remove or reorder them. |
| Archive | `plans.html` | Past plans and finished rehab, read-only. Open it from the link at the bottom of Routines. |

The Library page has a muscle map. Drag the body sideways, or use the arrows, to turn it between front, right side, back and left side. Tap an area to zoom in, then tap a muscle. In **Strengthen** mode the page lists moves that make that muscle stronger and shows which muscles often take over its job. In **Stiff or sore** mode a tap picks the muscle and the deep muscles under it, and the page lists moves that ease them. The **Deep layer** switch shows the muscles under the surface. You can also find a muscle by name.

Each exercise can show a short form cue and links to a YouTube search for its form. A stopwatch chip at the bottom keeps running while you move between pages. Tap it to start, pause or reset.

## Run it

There is no build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then go to `http://localhost:8000`.

## Your data

Everything is saved in the browser's `localStorage`: the sessions you build, what you ticked off today, your changes to the program, the stopwatch and the theme. Nothing is sent to a server, except the contact form, which posts to Web3Forms. Clearing the site data resets the app.

## Themes

Three themes: Gentler (the default), Kinetic and Things. Pick one on the Home page. The sun and moon button in the header switches between light and dark. The logo goes Home.

## Files

| File | Contents |
|------|----------|
| `exercises.js` | The exercise list for the library. `works` and `eases` tag each exercise with muscle ids. |
| `muscles.js` | The 45 muscles of the map: names, what each does, signs it is weak, which muscles take over. |
| `musclemap.js`, `musclemap.css` | The muscle map: the body art, turning, zoom and taps. |
| `cues.js` | Form cues by exercise name. |
| `exercise-images.js` | Start and end pictures by exercise name: free-exercise-db photos, loaded from GitHub, or line figures. |
| `exercise-figures.js` | Draws the line figures from joint angles. |
| `script.js` | The weekly program and its page. |
| `builder.js` | The Library page. |
| `routines.js`, `stability.js` | The Routines page. |
| `plans.js` | Past plans. |
| `extras.js` | Cues, the exercise card, the stopwatch, the toast and the confirm sheet, shared by the pages. |
| `theme.js`, `style.css`, `theme-*.css` | Themes and styles. |

# 🎬 SetLife — AI Film Director's Personal Agent

**Script in. Film out.** SetLife is a personal agent living on a Fly Sprite,
built for AI filmmaker **Tk**. Paste a script or scene idea and SetLife:

- Breaks it into **shots** — camera, lens, movement, lighting, mood, duration
- Writes **ready-to-paste video-generation prompts** per shot (Seedance-style:
  photorealistic, 16:9, dialogue lip-sync, no subtitles/text/logos)
- Injects **continuity locks** (face, wardrobe, props) from the character bible
  into every prompt so characters don't drift between shots
- Plans a **production schedule** (generation days), **budget in USD + NGN**,
  and a **call sheet** with cast, locations and checklist
- Tracks shot status: **todo → generated → approved**, with progress
- Exports the full **prompt pack** (.md/.txt) and can save it to a GitHub repo
  through the **Sprites GitHub connector** (the key never touches the Sprite)

## Real product feel
- Mandatory sign-up / log in: **phone number or email + password**
- **Continue with Gmail** and **Continue with Apple** — both ask for your
  name + email details first, never sign you straight in
- **Dark / light mode** toggle, persisted
- Dashboard, productions list, full workspace (Shots, Bible, Schedule,
  Budget, Call Sheet, Export)
- Seeded sample production: *Eight Minutes — Sample Breakdown*

Honest note: sign-in is demo auth for the hackathon (accounts in browser
localStorage, passwords hashed, never sent). Production would use real
OAuth for Gmail/Apple and a server account store. Budget figures are
labelled estimates.

## Run it
```bash
node server.js        # PORT env, default 8080, zero dependencies
node test.mjs         # 31 tests
```

## On a Fly Sprite
```bash
fly sprites create -o <org> setlife --skip-console
# push this folder into the sprite, then:
fly sprites services register -o <org> -s setlife http --port 8080 -e PORT=8080 --cmd 'cd ~/setlife && node server.js'
fly sprites config update -o <org> setlife --url-auth public
```
Attach a GitHub connector whose name-prefix matches the sprite, and set
`SPRITE_GITHUB_GATEWAY` to its gateway URL so "Save prompt pack to GitHub"
writes `setlife/<title>-prompt-pack.md` into your repo.

## API
- `GET /healthz`
- `GET /api/sample` — sample breakdown
- `POST /api/breakdown` `{title, logline, script, characters?}`
- `POST /api/export` `{project}` → Markdown prompt pack
- `POST /api/github/save` `{repo, project}` → via Sprites connector

MIT licensed.

# Moon Mail · Лунная почта

Plan a flight for a kitten courier. Each arrow moves the ship one square. Get a letter to the planet with the red mailbox, pick up stardust and see how few moves you can use. Twelve routes introduce sequencing, spatial reasoning and debugging. All flights can be replayed in any order. The interface supports English, Russian and Simplified Chinese.

[Play in Ekza Kids](https://space.ekza.io/space/1#kids/app/moon-mail) · [Games](https://space.ekza.io/space/1#game/moon-mail) · [Space Game SDK](https://github.com/ekza-space/space-game-sdk)

### Controls

- Tap an arrow, tap a neighboring square or use the arrow keys to append a command. The glowing line previews the route. Red marks an invalid instruction.
- Undo with the curved arrow or Backspace. Clear with the bin or Delete. The light bulb suggests a move from the current position.
- Select Launch to run the program. With focus outside buttons, Enter and Space also launch. The animation pauses when the tab is hidden and respects reduced motion.
- Earn one star for delivery, a second for collecting every star on the map, and a third for doing both in the fewest moves. The mailbox ends the route. Select Flights to see your personal best on every map.

### Local play and checks

Use Node.js 24 and npm. The SDK and Vite are pinned development tools. The game has no external runtime requests.

```sh
npm ci
npm test
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory build
```

Open [the local game](http://127.0.0.1:8080/?lang=en). Substitute `ru` or `zh` for another language. The standalone SDK preview stores a private local checkpoint in the browser. Inside Space, the SDK receives the current language and save from the host.

### Integration

This repository is the whole game. It uses only the public [frame bridge](https://github.com/ekza-space/space-game-sdk#readme) and a reviewed [catalog declaration](app.json). The game has no Space client imports, account identifiers, custom API, database table or dedicated 3D door. The host supplies the exit control.

- A version 1 checkpoint contains the current flight, up to 12 commands, 12 best star ratings and the delivery flag. Editing a route saves it immediately. Starting another flight replaces the current draft and preserves all ratings.
- The summary counts distinct completed flights, independently of star totals. A successful delivery sends one practice event with one correct answer and a fresh attempt ID. Reopening the result does not emit another event. A deliberate replay is a new attempt.
- Guest saves stay local. For a signed-in profile, Space handles sync, explicit guest import, retries and conflict resolution. The app receives no credentials.

### Release and catalog review

Run `npm run pack:game` to bundle the HTML and create an immutable release. Commit the source, license notices and the new directory in `published/releases`. Keep earlier releases available. Use a public, full Git commit SHA in the manifest URL.

From a clean checkout of [space-games](https://github.com/ekza-space/space-games), with the two projects side by side, set SHA and RELEASE to the published source commit and release directory name.

```sh
MANIFEST="https://raw.githubusercontent.com/ekza-space/moon-mail/$SHA/published/releases/$RELEASE/manifest.json"
node submit.mjs --manifest "$MANIFEST" --app ../moon-mail/app.json --update
git diff -- catalog.json
```

Omit `--update` for a new ID. Submit only the listing for review. A maintainer checks the exact artifact and requested permissions from a trusted checkout following the [review guide](https://github.com/ekza-space/space-games#readme). A reviewed listing appears in My lessons and Games when their catalogs refresh.

### License

Game code and original vector art are distributed under [MIT](LICENSE). Nunito is distributed under the [SIL Open Font License](assets/OFL.txt). The standalone build includes the game, font and SDK notices.

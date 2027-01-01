# Tiny Car

A little car that drives along the bottom of your screen. Typing and clicking give it gas,
driving earns new parts, and friends can join your road.

**Get it:** download `Tiny-Car-Setup.exe` from the latest release and run it. Windows warns about it
once because it isn't signed: choose More info, then Run anyway. After that it updates itself.

## Playing

- **Type or click anywhere:** gas
- **Hover the car:** speed and miles. **Click it:** honk. **Drag it:** pick up, drop or throw
- **Epic and legendary parts:** each has its own move when you honk. Wear several and they take turns.
  Legendary moves fill the whole screen, and the car stops for them; pick it up to cut one short
- **The menu:** press Ctrl+Alt+C from any app, click the car icon by the clock, or right-click the car. Games, friends,
  pranks, outfits and every setting are in there. You can change the shortcut under Settings. On Windows 11 the icon may be
  behind the little arrow by the clock; drag it out to keep it in view
- **Crates:** the first lands after 1 mile, then one every 8. Drive into it or click it.
  Click a new part while it's being shown off to put it on
- **Achievements:** 41 of them, each worth a crate. The harder ones guarantee a rare or better
- **Pick it up:** drag the car anywhere on the monitor, throw it, or catch it on the way down. As it falls,
  the hat floats up and then drops back onto the driver's head. Friends see all of it: a tall see-through window
  opens on their screen while the car is up high, unless they're in quiet mode
- **Size:** a slider in the menu, under Settings, from half to double. The car is sharpest on the marks
- **Volume:** a slider in the menu, under Settings. Your horn plays when you let go, so you can hear the level
- **Tap counter:** in the menu, under Settings
- **See through:** pick "See through for 10 s" in the menu when the car is in your way. Clicks go straight through it too
- **Outfits:** save up to 12 whole looks by name and switch from the garage or the menu
- **Drivers:** a frog and twelve other animals, free to pick in the garage under Driver
- **Every car has a history:** its own miles, race wins, best Frog Hop, stolen hats and road trips, and 8 badges to earn.
  Friends see its miles and badges when they point at it
- **Trying things on:** in the garage, one click tries a part on the big car. Double-click it, or press **Put it on**, to wear it.
  Search by name, or show only what's yours, missing or new
- **Your own shop:** click the red sign in the garage and type a name, up to 18 letters
- **Behind the counter:** whoever drives your car. They watch the mouse, tell you about the part you picked, and nod off if you leave
- **Garage:** 967 parts to find, 30 combos, 18 sets, and 3 spares trade for a part you don't have, up to rare

| Rarity | Per crate | Parts |
| --- | --- | --- |
| Common | 54.7% | 367 |
| Uncommon | 29.8% | 305 |
| Rare | 11.9% | 174 |
| Epic | 3% | 64 |
| Legendary | 0.6% | 52 |
| Souvenir | visits only | 5 |

### Sounds

Almost everything is worked out as it plays, so it takes up very little space: `renderer/studio.js` has the instruments,
`band.js` what they can do, and `horns.js`, `shows.js` (the epic and legendary moves) and `fx.js` (everything small) the
sounds themselves. The early 3D cars and a few horns are plain beeps on purpose.

The real recordings are in `renderer/recordings.js`. All but one are CC0 or public domain. Thanks to Technopeasant, rubberduck,
zeroisnotnull, AntumDeluge, jasinski, Rango Mango, isaiah658, syncopika, qubodup, eXpl0it3r and EZduzziteh on OpenGameArt,
to DrMaysta, JarredGibb, signorvaso, Anthousai, higginsdj, tehteho, Kingcornz, bacruz666, sloppyjoe24, joepayne, martian,
canucklovingbrit, Breviceps, hmsschoolwork2 and freemaster2 on Freesound, to Info-farmer on Wikimedia Commons, to
sparklecatta-lang for the beatbox, to the U.S. Army Band and the U.S. Air Force Band for the carol and the soprano, and
to Kenney (kenney.nl). The yodel is by Samuel_Copier_Country on Pixabay, used under the Pixabay Content License.

The lettering in the garage, menu and chat is Jersey 10 by the Soft Type Project Authors, under the SIL Open Font License
(`assets/fonts/LICENSE.txt`). The shop sign is Bungee. The other signs are painted from Lobster, Titan One, Knewave, Bungee, Yellowtail, Permanent Marker,
Oleo Script, Shrikhand and Chewy, which are free fonts too.

### Seasons

Twenty of the parts are winter holiday parts. They only drop from December 1 to January 6, and what you
find stays yours. While a season is on, the first drive of each day also brings a present with a seasonal
part you don't have yet. Dates are in `SEASONS` in `shared/items.js`; to add a season, add its dates there and
its parts to `shared/more.js` with the season's id.

### Sets and backgrounds

A hundred and forty-four of the bodies come from eighteen other art styles: claymation, manga, comic book, marble, glossy
2000s, stained glass, origami, felt and yarn, 1930s cartoon, chalkboard, foil balloons,
woodblock prints, early 3D, medieval manuscripts, neon signs, toy bricks, an old computer terminal and ice
sculptures. Each style also has its own wheels, topper, exhaust, horn and trail. Find those five and any one
body of the style, and the set is complete.

A finished set unlocks backgrounds: the scenery of every body you own in that style. Pick one in the
garage under Background. It works behind any car, and friends see it too. "Show backgrounds" in the menu
hides them all. To keep them from getting buried, 42% of commons and uncommons and
half of rares are set parts, and nine out of ten trades go toward the set you're closest to finishing.

After 60 crates in a row without an epic or better, the next one has one; the table counts those in. Trades
stop at rare, so epics and legendaries only come from crates and achievement prizes. `RARITY` and `LUCKY_AFTER` in
`shared/items.js` set all of this, and the chart in the garage follows them.

A held key counts as one press: it gives gas for 3 seconds, then the car eases back to a cruise until it's let go. `presses.js` tells
holding from typing by the rhythm.

It dozes off after 3 minutes without input, and hides while a fullscreen app is running on the same monitor.

## Friends

Open the menu's Friends tab and start a convoy, then send friends the 6-character code. Up to 8 cars.

After that you won't need codes. While you're in a convoy together, press **Add friend** and have them accept.
From then on the Friends tab shows who's online, and **Join** takes you to them. If they're
driving alone, a convoy starts by itself. "Let friends see and join me" turns all of that off.

- **Quiet mode:** no pranks, race invites, chat, emotes or friends' moves on your screen
- **Emotes and chat:** middle-click your car, or open them from the menu. Six emotes come with it and 24 more turn up
  in crates. Lines are up to 40 letters, go only to your convoy, and aren't saved anywhere
- **Click a friend's car:** bump it. **Right-click it, or open the menu's Friends tab:** visit, and all the pranks
- **Pranks:** a banana peel spins them out. A pie covers their car in cream until they pick it up and shake it off. The tow
  hook drags them behind you for 8 seconds, then slingshots them ahead, unless they pick the car up to break free.
  The shrink ray makes them tiny for a minute, squeaky horn included. The mud bomb covers their whole monitor until they
  wipe it off with the mouse. Clicks go through it, and it slides off by itself after 25 seconds. You get one a day
- **Hat thief:** wear up to 3 stolen hats on top of your own. The owner gets theirs back by bumping you, and a banana
  peel makes you drop them all. Otherwise they go home after 10 minutes. It's only for show: nothing leaves anyone's garage
- **Mail:** click a friend in the menu's Friends tab to leave a note or a prank. To send a spare part, pick it in the garage
  and press **Give a spare**. If they're offline it waits on your computer until you're both on, and you can take it back until then.
  It floats down to them in an envelope
- **Visit:** your car spends 3 minutes on their screen and brings home a souvenir, once a day
  per friend
- **Road trip:** starts by itself once you're in a convoy. Everyone's miles count toward it, even when they drive
  alone, and there's no deadline. Four stops, then you're there, and everyone who drove at least a mile gets a rare
  or better. The first is 100 miles, the fifth and later ones 1,000
- **Race:** click the panel to shift while the bar is in the green. Last place wears the cone for
  10 minutes. Racing alone puts you up against Toad
- **Best scores:** friends' Frog Hop and race bests sit next to yours in the garage. When someone passes one of yours, your
  car tells you, and a click plays that game right away. Racing alone also puts you up against a friend's best run
- **Frog Hop:** the drivers get out and stand in the road. Click to hop over the traffic, hold to hop higher,
  click in the air to drop. Once you're out, you drive your own car at whoever's left: click high to fly it,
  low to drive it. Last one in wins and wears the crown, and everyone clicks to go again. It works alone too,
  against your own best

## What it sees and sends

It asks Windows when the last input happened and where the mouse is. It has no keyboard hook, so
it never learns which key was pressed. The one exception is the menu shortcut: Windows tells the app when that exact
combination goes down, and nothing else. Turn the shortcut off in Settings and even that stops.

It goes online for three things:

- **Updates.** The installed app asks GitHub for a new version when it starts and every 3 hours. Turn
  this off with "Update automatically" in the menu.
- **Convoys.** PeerJS's free public server introduces the computers, Google's STUN server helps them
  find a path, and then they talk directly, or through a PeerJS relay when a network blocks that.
  Friends receive your car's position, parts and name, your best scores and your road trip miles, and could look up your IP address, so share
  codes only with people you know. The convoy is rejoined next time you open the app unless you
  leave it.
- **The friends list.** Once you've added someone, the app also stays connected to the same introduction server
  so friends can find you, and tells friends who are online your name, best scores, whether you're in a convoy, and its code. Mail goes the same way, straight
  from your computer to theirs.
  Each pair of friends has its own address and password, swapped when you added each other. With nobody added, or
  with "Let friends see and join me" off, none of this runs.

## Removing it

Choose "Uninstall Tiny Car" at the bottom of the menu's Settings, or use Windows Settings, Apps. Both remove the
app, its shortcuts, "Start with Windows" and the update files. You choose whether your parts and miles
go too. The only thing left is the Tiny-Car-Setup file you downloaded.

## Your save

Everything is saved in `%APPDATA%\Tiny Car\settings.json`. The `backups` folder beside it has a copy from each of the last 7 days you played, used by itself if the save is ever damaged. To use your own PeerJS server, quit the
app and set `"signalServer": { "host": "...", "port": 443, "path": "/", "secure": true }` there, on
every friend's computer.

## Code

| File | What it does |
| --- | --- |
| `shared/items.js` | Every part, its rarity, and the combos |
| `shared/trips.js` | Group road trips: the places, and how everyone's miles are added up without a server |
| `shared/history.js` | What each car has done, and its badges |
| `garage/swap.js` | Trading spares, one trade or three at once: the swap machines, and the card that shows what came out, up close and on your car |
| `loot.js` | Drops, trades, gifts, souvenirs |
| `main.js` | Windows, tray icon, saving |
| `panel.js`, `panel/` | The menu window, and the shortcut that opens it |
| `updates.js` | Finds, downloads and installs new versions |
| `uninstall.js`, `build/installer.nsh` | Removes the app and everything it left on the computer |
| `build/trim.js` | Leaves unused parts of Electron out of the installer |
| `smoke.js`, `tests/windows.ps1` | The check every version passes on Windows before it ships |
| `input.js` | "Was there any input?" and the fullscreen check |
| `presses.js` | Tells separate presses from a held key |
| `renderer/sprites.js` | Pixel art |
| `renderer/parts.js` | The first everyday parts: their pictures and the small things they do |
| `renderer/more.js`, `renderer/more-*.js` | The other 547, one file per kind of part, and the tools they're drawn with |
| `shared/emotes.js`, `renderer/emotes.js`, `talk/` | Emotes, and the little window for picking one or typing |
| `shared/goals.js` | The achievements |
| `renderer/big.js`, `big2.js`, `big3.js` | The second wave of legendaries and epics, with their shows |
| `renderer/sky.js` | The see-through window as tall as the monitor that opens while the car is held or falling |
| `renderer/hop.js`, `shared/hoprules.js` | Frog Hop, and its course and jumping |
| `renderer/pals.js` | The friends list: who's online, and joining them |
| `renderer/mud.js` | The mud bomb: mud over the whole monitor, and wiping it off |
| `renderer/pranks.js` | The pie, the tow hook and the shrink ray |
| `renderer/post.js` | Mail from friends, floating down in an envelope |
| `renderer/thief.js` | Hat thief: who has whose hat, and hats in flight |
| `renderer/fit.js` | Works out where each roof item goes on each car: hats on heads, roof racks for big things |
| `renderer/match.js` | Makes pixel parts out of clay, stone, glass, ink or comic print when the car is made of that |
| `renderer/repaint.js` | Second drafts of nine of the first cars |
| `renderer/drivers.js` | The other drivers: pixel faces, and shapes each art style draws its own way |
| `shared/more.js` | Names, rarities and notes for those |
| `renderer/styles.js`, `renderer/stylemoves.js` | The first five smooth art styles, their first ten bodies and their moves |
| `renderer/moreskins.js`, `renderer/skins3.js`, `renderer/skins4.js` | The other thirty bodies, with their scenery |
| `renderer/moremoves.js`, `renderer/moves3.js` | Their moves |
| `renderer/glass.js`, `renderer/glassscenes.js`, `renderer/glassmoves.js` | The stained glass style: how panes and lead are drawn, its eight bodies, their scenery and moves |
| `renderer/paper.js`, `renderer/paperscenes.js`, `renderer/papermoves.js` | The same for origami: printed paper, folds, eight bodies, scenery and moves |
| `renderer/felt.js`, `renderer/feltscenes.js`, `renderer/feltmoves.js` | The same for felt and yarn: stitching, knitting, eight bodies, scenery and moves |
| `renderer/toon.js`, `renderer/toonscenes.js`, `renderer/toonmoves.js` | The same for 1930s cartoons: ink, rubber limbs, film scratches, eight bodies, scenery and moves |
| `renderer/chalk.js`, `renderer/chalkscenes.js`, `renderer/chalkmoves.js` | The same for chalk: slate, chalk dust, a shaky hand, eight bodies, scenery and moves |
| `renderer/foil.js`, `renderer/foilscenes.js`, `renderer/foilmoves.js` | The same for foil balloons: how light bends on foil, eight bodies, scenery and moves |
| `renderer/print.js`, `renderer/printscenes.js`, `renderer/printmoves.js` | The same for woodblock prints: wood grain, paper, carved lines, eight bodies, scenery and moves |
| `renderer/retro.js`, `renderer/retroscenes.js`, `renderer/retromoves.js` | The same for early 3D, starting with a small software 3D renderer: `render` draws one model, `place` a whole landscape |
| `renderer/workshop.js`, `renderer/showtime.js` | What the newest five styles share: scrap sheets and edges, and helpers for scenery and moves |
| `renderer/scribe.js`, `renderer/scribescenes.js`, `renderer/scribemoves.js` | Medieval manuscript: ink, gold leaf and parchment cut-outs, eight bodies, scenery and moves |
| `renderer/sign.js`, `renderer/signscenes.js`, `renderer/signmoves.js` | The same for neon signs: tubes, boards and a single-stroke alphabet |
| `renderer/studs.js`, `renderer/studsscenes.js`, `renderer/studsmoves.js` | The same for toy bricks: rows of letters become pieces, with the joints staggered |
| `renderer/ascii.js`, `renderer/asciiscenes.js`, `renderer/asciimoves.js` | The same for the old terminal: everything is typed |
| `renderer/frozen.js`, `renderer/frozenscenes.js`, `renderer/frozenmoves.js` | The same for ice: how it bends light, chisel marks and melting |
| `renderer/newkits.js`, `renderer/newshows.js` | The matching parts of those five, and how their moves sound |
| `renderer/kits.js` | Each style's wheels, topper, exhaust, horn and trail |
| `renderer/scenes.js` | Scenery for five of the first ten bodies |
| `renderer/world.js` | Cars: driving, how each part behaves, drawing |
| `renderer/moves.js` | Signature moves for epics |
| `renderer/legends.js` | Full-screen moves and always-on effects for legendaries |
| `renderer/crates.js` | How crates arrive, open and show off what's inside |
| `renderer/game.js` | The strip: friends, visits, pranks |
| `renderer/net.js` | Convoy connections |
| `renderer/race.js` | Drag races |
| `garage/`, `panel/`, `talk/` | The garage, the menu and the chat window |
| `shared/pixel.css` | The look all three share: lettering, frames, buttons |
| `build/shop.js` | The garage's back wall, shelves, counter, signs and clutter (`drawRoom` in `garage/garage.js` adds the side walls, ceiling and floor). The sign lettering is in `build/lettering`, and only its pixels ship |
| `build/pictures.js`, `build/icons.js` | Draws the pictures the garage shows and saves them in `assets/pics` |

To add a part, add a line in `shared/more.js` and its art in the matching `renderer/more-*.js`.
An epic also needs a move in `renderer/moves.js`, and a legendary one in `renderer/legends.js`.

After changing how anything looks, run `npm run pictures`, so the garage shows it too. The tests notice if you forget.

`npm install`, then `npm start` to run and `npm test` to test. `npm run build` makes the installer,
but only on Windows.

## Shipping an update

Raise `version` in `package.json` and push to `main`. GitHub builds the installer, installs it on a
Windows machine, checks that it runs, and publishes it. Installed copies pick it up by themselves:
they download it in the background and install it once the computer has been idle for 3 minutes.

Pushing without raising the version builds and checks, but publishes nothing.

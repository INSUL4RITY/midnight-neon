# Midnight Neon

A near-black look for Claude Code chats in the Claude desktop app, with a dark
neon gradient that changes colour each day.

- The page, cards, panels and menus are almost black, tinted with the day's colour.
- Behind the chat is a dark gradient: black at the top, the day's colour rising
  from the bottom corner.
- A soft neon glow follows the pointer and leaves a short wake, and a click
  sends out one ring in the day's second colour. The mouse arrow itself is not
  changed. Where the glow can't play (the mobile app, Reduce Motion), the
  gradient shows still.
- Quiet synth cues, once you press the speaker in the chat's title bar: a blip
  when a message goes out, three rising notes when Claude finishes, a two-note
  call when Claude is waiting on you, and a low note when a turn fails.
- The colour of the day is named under the message box, such as
  "Midnight Neon · Plasma".
- Your own messages sit in a dark gradient bubble with a thin neon border and a
  soft glow. Links, buttons and headings take the neon accent.
- Messages and headings are set in a monospace font.
- 24 colours, all dark. Eight stay in one colour family: Violet, Crimson,
  Cobalt, Teal, Magenta, Emerald, Indigo and Ember. Sixteen blend two: Synthwave,
  Aurora, Sunset, Toxic, Plasma, Lagoon, Blood Moon, Voltage, Nebula, Rose Gold,
  Arcade, Deep Sea, Orchid, Glacier, Wildfire and Mint Noir.
- The colour changes at midnight, in a chat that is open too. The days run
  through all 24 in a shuffled order, and no colour shows two days running.

The look draws in the desktop and mobile apps. The terminal and editors draw no
look. Permission prompts, code blocks and the message box keep the app's own look.

## Install

In the Claude desktop app: click **+** next to the message box, then **Plugins**,
then **Add marketplace** with `INSUL4RITY/midnight-neon`, then **Add plugin**.

At the prompt of a terminal session:

```
/plugin install midnight-neon --marketplace INSUL4RITY/midnight-neon
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install midnight-neon --marketplace INSUL4RITY/midnight-neon
```

## The `/neon` command

- `/neon` steps to the next colour.
- `/neon teal` (or any colour's name) jumps to that colour.
- `/neon daily` goes back to today's colour.

A colour picked with `/neon` holds in that chat until `/neon daily`.

## Changing it

The colours and the font are in `hooks/register.tsx`:

- `PALETTES` lists the colours: a name, a hue in degrees, and the hue the
  gradient drifts toward.
- `FONT` is the message font: `sans`, `serif`, `mono`, `code` or `cursive`.
- `SOUND` holds the cues: each is a few notes, a wave and how loud it is.

The glow is in `hooks/glow.ts`: `WAKE` is how wide the wake is, `SPEED` how fast
a click's ring grows, and the numbers near the end set how bright it is.

`hooks/make-colors.js` builds the full colour set from those few colours. It is
copied from Claude Code's plugin-authoring skill and is left as it is.

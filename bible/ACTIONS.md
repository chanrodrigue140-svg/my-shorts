# READY-MADE ACTIONS
Use the move kit first; it carries the timing.

## How to act in the phone engine
Each actor's `track.beats` holds the actions below (`{ f, a, ex, look, say, mood, tempo, freeze }`, at least 18 f apart); the puppet owns the timing (wind-up → action → settle). A walk = beat `walk` while the film moves `pos` with `keys3(f, [[f0, from], [f1, to]])` at ~1.15 m/s and turns `rotY` first. Holding a prop = `reachR`/`reachL` on the prop's point (figure units). Talking = `say` (end frame) + `mood`, with the voice passed in.

## Every named action (`a=` in a track beat, `engine/src/style/puppet.ts`)
`beckon` · `bike-mime` · `buckle` · `carry` · `chop` · `clutch` · `cook` · `cough` · `count` · `cradle` · `crank` · `crouch` · `deliver` · `double-take` · `drink` · `duck-walk` · `eat` · `embarrassed` · `eureka` · `examine` · `facepalm` · `fist-shake` · `fourth-wall` · `give` · `grab` · `hold-up` · `horrified` · `hyped` · `idle` · `jump` · `knock` · `laugh` · `lick-stamp` · `look-up` · `mano` · `mash` · `measure` · `nail-up` · `offer` · `paint` · `paint-high` · `palm-out` · `panic-run` · `pat` · `pay` · `peek` · `phone-happy` · `phone-panic` · `point` · `point-camera` · `point-up` · `poke` · `pound` · `pour` · `pour-glass` · `present` · `proud` · `put-down` · `raise-hand` · `reach-flail` · `read` · `receive` · `reins` · `run` · `salute` · `saw` · `scan` · `scold` · `scoop` · `scroll` · `seat-eat` · `seat-give` · `seat-offer` · `seat-peek` · `seat-smug` · `shake` · `shaky-reach` · `shiver` · `shocked-jump` · `show-ten` · `shrug` · `sigh` · `sign` · `sit` · `slash` · `smug` · `sniff` · `snip` · `step-up` · `stir` · `storm` · `struck` · `strut` · `sweep` · `thinking` · `tug` · `unroll` · `walk` · `wave` · `weigh`

A new action = one `case` in puppet.ts, checked in a still, then added to this list.

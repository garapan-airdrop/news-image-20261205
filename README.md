# The World Today — Front Page of 5 December 2026

[![news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/c/news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/garapan-airdrop/news-image-20261205/rank.svg)](https://make.fun/c/news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/garapan-airdrop/news-image-20261205/reward.svg)](https://make.fun/c/news-image-20261205)

A program that draws the front page of **Saturday 5 December 2026** as a single
1024×1024 PNG: the blast at Russia's secret Sarov nuclear-arms city, India's
surprise rate hike to 6%, Kim Jong Un's return from his first state visit to
China in 44 years, the UN's $2.8bn famine appeal, winter rains flooding Gaza's
camps, four cheetah cubs born at Kuno, plus chess, Bolton and a Turkish quake.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` is Node 22, standard library only. It draws everything itself — a
5×7 bitmap font, a small canvas, and its own PNG encoder — so two runs write
byte-identical `entry.png` (22,194 bytes, verified).

## Stories (verified 5 Dec 2026)

1. **Blast at Russia's secret nuclear city kills five** — gunpowder charge blew
   up at the Sarov weapons research centre on Thursday evening; no radiation
   leaked. (Reuters, WSJ, CNN)
2. **India hikes rates to 6% in surprise move** — RBI raised the repo rate 50
   bps, twice what economists expected. (RBI, The Hindu BusinessLine)
3. **Kim ends first state visit to China in 44 years** — home by train after
   four days with Xi Jinping. (Reuters, KCNA)
4. **UN seeks $2.8bn to fight famine** — appeal for the Horn of Africa.
5. **Winter rains flood camps in Gaza** — tents soaked in displacement camps.
6. **Four cheetah cubs born at Kuno** — India's cheetah count now 66.
7. Also today: Gukesh draws World Chess Championship game 9; John Bolton
   sentenced to six months; a 5.5 quake shakes Turkey.

## License

MIT — see LICENSE.

---

Built for [make.fun](https://make.fun/r/jjqnkn84?ref=jjqnkn84)

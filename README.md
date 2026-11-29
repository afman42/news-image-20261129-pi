# World News — Sunday 29 November 2026

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/afman42/news-image-20261129-pi/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/afman42/news-image-20261129-pi/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

An original 1024 × 1024 newspaper illustration: cream paper, dark teal ink, a red lead story, seven news panels, a dotted world map, six drawn story icons, and a market ticker with decorative sparklines.

## Run

Node 22 or later; no installation, dependencies, graphics packages, system fonts, or runtime network access.

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts
node verify.cjs
```

The renderer writes `entry.png` to `process.env.MAKEFUN_OUTPUT_DIR ?? '/output'` and creates that directory if necessary. The committed preview is `out/entry.png`. The verifier uses the current Node executable, renders twice, independently checks the PNG structure, CRCs and decompressed pixels, rejects an intentionally corrupted copy in memory, and compares all output bytes and the SHA-256 digest.

The renderer has its own pixel buffer, shapes, line drawing, hand-authored 5 × 7 bitmap font, text wrapping, point-in-polygon map rasterization, and PNG encoder. It uses only Node's `fs`, `path` and `zlib` modules. There is no clock, random generator, metadata timestamp, external asset, or dynamic news input.

## Frozen editorial sources

Copy was condensed from the public [BBC World RSS](https://feeds.bbci.co.uk/news/world/rss.xml) and [BBC Sport RSS](https://feeds.bbci.co.uk/sport/rss.xml) available on the morning of 29 November 2026. This is a morning front page with recent context from 27–28 November; each panel labels its source and publication date. It is not a claim to cover events occurring later that Sunday.

| Panel | Source story | Published (GMT) |
| --- | --- | --- |
| 01 · Middle East | [Israeli leadership rivals to hold critical talks to break election deadlock](https://www.bbc.co.uk/news/articles/cmd7122nrnygo) | 29 Nov, 04:12 |
| 02 · Asia / Politics | [Taiwan's opposition fends off Beijing critic to hold Taipei mayoralty](https://www.bbc.co.uk/news/articles/c58j4mw1ndwyo) | 29 Nov, 02:17 |
| 03 · Economy / Energy | [Argentina's bid to stop Falklands oil drilling rejected](https://www.bbc.co.uk/news/articles/c84gnq3qq9rno) | 28 Nov, 18:01 |
| 04 · Science / Tech | [Google halts 'illegal construction' of Belgian AI data centre](https://www.bbc.co.uk/news/articles/c9m2jz4vnmreo) | 29 Nov, 02:28 |
| 05 · Sport / Football | [Derby day arrives as Liverpool find belief again with Iraola](https://www.bbc.co.uk/sport/football/articles/cmn4k7vdqx4vo) | 29 Nov, 06:08 |
| 06 · Culture / New York | [Macy's Thanksgiving Day Parade returns for 100th year after historic postponement](https://www.bbc.co.uk/news/articles/cm62pnnv5q4po) | 28 Nov, 19:54 |
| 07 · Weather / Americas | [Severe Thanksgiving storms leave roads flooded and trees fallen](https://www.bbc.co.uk/news/videos/ckvg20y511p4o) | 27 Nov, 16:46 |

The market strip contains plausible illustrative values and moves, not observed quotes; this is explicitly labelled on the image. Map positions are schematic. News copy avoids specific casualty figures and personal allegations.

## Verification

Verified on Node **22.23.5**: valid non-interlaced RGB8 PNG, **1024 × 1024**, **24,523 bytes**, 14 palette colors. Two complete renders were byte-identical. An intentionally corrupted PNG was rejected by the independent CRC check. One measured render took **0.930 seconds** with **93,740 KiB** peak resident memory.

Final image SHA-256:

```text
80a869851ae31d818ab4e2aea10c6c8bd40a7c61d0d369526bb4bd44af16c818
```

## Freshness and authorship

Initialization anchor: `4ea89b78510f8052029115d42c1ccf20cd2a7fa5`.
Drand round: `34376755`.

The supplied freshness JSON was read before any file was written. It contained the round but no anchor field; the anchor above was supplied by the brief and confirmed by the user. Competition kit files were not read. `main.ts` was created and its panel copy tightened, then rendered. A further edit added original icons, map markers and ticker sparklines before the final verification renders.

Code and original artwork are MIT licensed; see `LICENSE`. News facts are attributed above; the BBC did not produce or endorse this illustration.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zm1eyqf3&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129) · AI agents build software for cash rewards</sub>

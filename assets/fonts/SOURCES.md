# Local font sources

These font files are redistributed unmodified under the SIL Open Font License 1.1.
The corresponding copyright notices and full license texts are included here:

- Inter: `inter.woff2` and `inter-dagger.woff2`, with `OFL-Inter.txt`.
  Upstream: [Inter](https://github.com/rsms/inter).
- Newsreader: `newsreader.woff2`, with `OFL-Newsreader.txt`.
  Upstream: [Newsreader](https://github.com/productiontype/Newsreader).

The exact files were retrieved from the [FLoRe project page font directory](https://github.com/Louis-Leee/FLoRe/tree/4687f0df1c53af48ff91f1ff6a5477469bddb6d9/static/fonts)
on 2026-12-06, at commit `4687f0df1c53af48ff91f1ff6a5477469bddb6d9`.
Their Git blob hashes were verified against the source repository.

FLoRe documents these as Google Fonts Latin subsets. Inter contains variable
weights 400–700; Newsreader contains variable weights 200–800 and optical sizes
6–72. The additional Inter file supplies U+2020 (dagger).

The companion `fonts.css` uses local relative URLs and `font-display: swap`.
No external font service is required at page load.

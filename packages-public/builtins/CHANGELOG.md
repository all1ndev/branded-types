# Changelog

## [0.11.0](https://github.com/all1ndev/branded-types/compare/builtins@0.10.3...builtins@0.11.0) (2026-12-29)


### ⚠ BREAKING CHANGES

* **lib:** brand WebGPU's and WebGL's 32-bit values as Uint32 ([#141](https://github.com/all1ndev/branded-types/issues/141))
* **builtins:** rename LanguageTag to UnicodeCanonicalizedLocaleIdentifier ([#136](https://github.com/all1ndev/branded-types/issues/136))

### Features

* brand the candidates a docs-checked review found ([#134](https://github.com/all1ndev/branded-types/issues/134)) ([d8bf23c](https://github.com/all1ndev/branded-types/commit/d8bf23c49114e0455023f7e5b0a600298ea8cbb2))
* **builtins:** rename LanguageTag to UnicodeCanonicalizedLocaleIdentifier ([#136](https://github.com/all1ndev/branded-types/issues/136)) ([8358591](https://github.com/all1ndev/branded-types/commit/835859116159047e79a521a97d165ea68e84d627))
* **lib:** brand Intl.DateTimeFormatOptions#timeZone and quic.SNIEntry#port ([#130](https://github.com/all1ndev/branded-types/issues/130)) ([48e4112](https://github.com/all1ndev/branded-types/commit/48e41127a1206a38d2c89a3d052815220c862d33))
* **lib:** brand WebGPU's and WebGL's 32-bit values as Uint32 ([#141](https://github.com/all1ndev/branded-types/issues/141)) ([8fdb78a](https://github.com/all1ndev/branded-types/commit/8fdb78a717fd47c0b298acca2ec80f082fe27caf))


### Documentation

* **builtins:** say why brands keep their names over upstream's near ones ([#135](https://github.com/all1ndev/branded-types/issues/135)) ([5caea9c](https://github.com/all1ndev/branded-types/commit/5caea9ceb98d6800e6b3afa67dde5f56114ad135))

## [0.10.3](https://github.com/all1ndev/branded-types/compare/builtins@0.10.2...builtins@0.10.3) (2026-12-28)

### Features

- **builtins:** add MimeRange ([#125](https://github.com/all1ndev/branded-types/issues/125)) ([61b0bef](https://github.com/all1ndev/branded-types/commit/61b0bef4910480485694c7a6a7ccaab933e9aba3))

## [0.10.2](https://github.com/all1ndev/branded-types/compare/builtins@0.10.1...builtins@0.10.2) (2026-12-28)

### Features

- **builtins:** add DotlessExtension ([#123](https://github.com/all1ndev/branded-types/issues/123)) ([437eb85](https://github.com/all1ndev/branded-types/commit/437eb85a4536a9bad051ca004d548588dedc0955))

## [0.10.1](https://github.com/all1ndev/branded-types/compare/builtins@0.10.0...builtins@0.10.1) (2026-12-28)

### Features

- **builtins:** add MimeType, MimeEssence and DottedExtension ([#121](https://github.com/all1ndev/branded-types/issues/121)) ([f075f53](https://github.com/all1ndev/branded-types/commit/f075f53d20a0a9b0a8ec4237be23a38c308cc82d))
- **builtins:** export Brand, for brands of your own made with guards' guard() ([#118](https://github.com/all1ndev/branded-types/issues/118)) ([6f9f3f0](https://github.com/all1ndev/branded-types/commit/6f9f3f0f41c4a08c94bdf3c7d53e390ba8099022))

### Bug Fixes

- key brands by a string, so the copies depend on builtins instead of peering on it ([#116](https://github.com/all1ndev/branded-types/issues/116)) ([3dc93de](https://github.com/all1ndev/branded-types/commit/3dc93de5887a4aa5c31c4748348b06096cd8381e))
- name the supported TypeScript in engines.typescript, not a typescript peer ([#114](https://github.com/all1ndev/branded-types/issues/114)) ([0a2d49c](https://github.com/all1ndev/branded-types/commit/0a2d49c1b603539ac77a4530a27beb2238acc238))

## [0.10.0](https://github.com/all1ndev/branded-types/compare/builtins@0.9.11...builtins@0.10.0) (2026-12-25)

### ⚠ BREAKING CHANGES

- **node:** take Bytes for Buffer.from's offset and length into an ArrayBuffer ([#109](https://github.com/all1ndev/branded-types/issues/109))
- **lib:** give unknown from every event handler's result ([#108](https://github.com/all1ndev/branded-types/issues/108))
- **lib:** give unknown for every read any upstream declares ([#107](https://github.com/all1ndev/branded-types/issues/107))
- **lib:** give unknown where upstream gives any, as ts-reset does ([#105](https://github.com/all1ndev/branded-types/issues/105))

### Features

- **lib:** give unknown for every read any upstream declares ([#107](https://github.com/all1ndev/branded-types/issues/107)) ([e6674db](https://github.com/all1ndev/branded-types/commit/e6674dbcd617b08b942a94cc5d22bdfd3de489ff))
- **lib:** give unknown from every event handler's result ([#108](https://github.com/all1ndev/branded-types/issues/108)) ([844d795](https://github.com/all1ndev/branded-types/commit/844d795f74a939c754d5e1b771450e131f45cdad))
- **lib:** give unknown where upstream gives any, as ts-reset does ([#105](https://github.com/all1ndev/branded-types/issues/105)) ([a54448c](https://github.com/all1ndev/branded-types/commit/a54448c478d6ca9a13d9f7989bd05154a738a30d))
- **node:** take Bytes for Buffer.from's offset and length into an ArrayBuffer ([#109](https://github.com/all1ndev/branded-types/issues/109)) ([5803997](https://github.com/all1ndev/branded-types/commit/5803997eb056afd05743bc729998fb15f11d8f63))

### Documentation

- an adoption guide, and correct the strictness and CommonJS claims ([#111](https://github.com/all1ndev/branded-types/issues/111)) ([7bf92be](https://github.com/all1ndev/branded-types/commit/7bf92be5427c2261d194a79ab54c390673446c1a))

## [0.9.11](https://github.com/all1ndev/branded-types/compare/builtins@0.9.10...builtins@0.9.11) (2026-12-24)

### Features

- **builtins:** add PointerId and GeolocationWatchId ([#99](https://github.com/all1ndev/branded-types/issues/99)) ([c1abc7e](https://github.com/all1ndev/branded-types/commit/c1abc7efac646387c6b394119dabf55cff10fa51))
- **node:** pass async hooks and onread callbacks branded values ([#100](https://github.com/all1ndev/branded-types/issues/100)) ([c73b8eb](https://github.com/all1ndev/branded-types/commit/c73b8eb40913bcc5d7e5e146bd728660c46da375))

### Documentation

- **builtins:** show how to pass branded values to the strict copies ([#98](https://github.com/all1ndev/branded-types/issues/98)) ([cee66ef](https://github.com/all1ndev/branded-types/commit/cee66ef951d8dcabb67bd7315b60392c6b6d74b8))

## [0.9.10](https://github.com/all1ndev/branded-types/compare/builtins@0.9.9...builtins@0.9.10) (2026-12-24)

### Features

- **lib:** require Bytes for allocation sizes, DataView offsets and ArrayBuffer lengths ([#94](https://github.com/all1ndev/branded-types/issues/94)) ([a69c529](https://github.com/all1ndev/branded-types/commit/a69c529f4411d27afa2f6d042d56c07bcf65cf63))
- **lib:** require time brands for the last time parameters, and brand every supportedLocalesOf ([#95](https://github.com/all1ndev/branded-types/issues/95)) ([0de0324](https://github.com/all1ndev/branded-types/commit/0de0324893ed9b0e38b16acb82faad3d1c4a1bff))

## [0.9.9](https://github.com/all1ndev/branded-types/compare/builtins@0.9.8...builtins@0.9.9) (2026-12-24)

### Features

- **lib:** require Seconds, Microseconds and Milliseconds where the DOM takes them ([#90](https://github.com/all1ndev/branded-types/issues/90)) ([ee61ea6](https://github.com/all1ndev/branded-types/commit/ee61ea642c8e83347bc99e39b17bb90997c7fabc))
- **node:** require a FileDescriptor, Uid and Gid where Node takes one ([#86](https://github.com/all1ndev/branded-types/issues/86)) ([2f0a868](https://github.com/all1ndev/branded-types/commit/2f0a868271724371a5356005808e321cf6ca43ca))
- **node:** require a Port and Milliseconds where Node takes one ([#88](https://github.com/all1ndev/branded-types/issues/88)) ([606ba3a](https://github.com/all1ndev/branded-types/commit/606ba3a1f41736eb4dc3e9a62c9d97db68a121fe))
- **node:** require Bytes for the buffer, chunk, window and header sizes Node and the DOM take ([#91](https://github.com/all1ndev/branded-types/issues/91)) ([51337ac](https://github.com/all1ndev/branded-types/commit/51337ac8738361d87287f163a32d5d88b826a413))
- **node:** require timer, thread and stream ids, and branded performance options ([#89](https://github.com/all1ndev/branded-types/issues/89)) ([d76d439](https://github.com/all1ndev/branded-types/commit/d76d439bd4b3075a78b5d61cdee662d7ac3ef517))

## [0.9.8](https://github.com/all1ndev/branded-types/compare/builtins@0.9.7...builtins@0.9.8) (2026-12-24)

### Features

- **node:** brand fetch and connection timing info ([#84](https://github.com/all1ndev/branded-types/issues/84)) ([db5d8a5](https://github.com/all1ndev/branded-types/commit/db5d8a5f3e6263d7d60eaf0f63d65c5c1e6e5412))
- **node:** brand the inspector protocol's line and column numbers ([#83](https://github.com/all1ndev/branded-types/issues/83)) ([1a5b926](https://github.com/all1ndev/branded-types/commit/1a5b926e56e0956eaf7f5d091cfe8ec117eb0a97))
- **node:** brand the server timeouts, debugPort, execPath, poolSize, resolve hook URLs and more ([#81](https://github.com/all1ndev/branded-types/issues/81)) ([d04faab](https://github.com/all1ndev/branded-types/commit/d04faaba77acf8d8fe9d1e42b82bd68400159d1b))

## [0.9.7](https://github.com/all1ndev/branded-types/compare/builtins@0.9.6...builtins@0.9.7) (2026-12-24)

### Documentation

- **builtins:** start the changelog, pointing to the earlier releases ([#77](https://github.com/all1ndev/branded-types/issues/77)) ([cc4f3a4](https://github.com/all1ndev/branded-types/commit/cc4f3a46d53e36ad36018edb682ed1c93db7e5b3))

## 0.9.6 and earlier

See [the GitHub releases](https://github.com/all1ndev/branded-types/releases?q=builtins%40&expanded=true).

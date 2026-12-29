# Changelog

## [7.1.32](https://github.com/all1ndev/branded-types/compare/lib@7.1.31...lib@7.1.32) (2026-12-29)


### ⚠ BREAKING CHANGES

* **lib:** brand WebGPU's and WebGL's 32-bit values as Uint32 ([#141](https://github.com/all1ndev/branded-types/issues/141))
* **builtins:** rename LanguageTag to UnicodeCanonicalizedLocaleIdentifier ([#136](https://github.com/all1ndev/branded-types/issues/136))

### Features

* brand the candidates a docs-checked review found ([#134](https://github.com/all1ndev/branded-types/issues/134)) ([d8bf23c](https://github.com/all1ndev/branded-types/commit/d8bf23c49114e0455023f7e5b0a600298ea8cbb2))
* **builtins:** rename LanguageTag to UnicodeCanonicalizedLocaleIdentifier ([#136](https://github.com/all1ndev/branded-types/issues/136)) ([8358591](https://github.com/all1ndev/branded-types/commit/835859116159047e79a521a97d165ea68e84d627))
* **lib:** brand Intl.DateTimeFormatOptions#timeZone and quic.SNIEntry#port ([#130](https://github.com/all1ndev/branded-types/issues/130)) ([48e4112](https://github.com/all1ndev/branded-types/commit/48e41127a1206a38d2c89a3d052815220c862d33))
* **lib:** brand WebGPU's and WebGL's 32-bit values as Uint32 ([#141](https://github.com/all1ndev/branded-types/issues/141)) ([8fdb78a](https://github.com/all1ndev/branded-types/commit/8fdb78a717fd47c0b298acca2ec80f082fe27caf))

## [7.1.31](https://github.com/all1ndev/branded-types/compare/lib@7.1.30...lib@7.1.31) (2026-12-28)


### Features

* **builtins:** add MimeType, MimeEssence and DottedExtension ([#121](https://github.com/all1ndev/branded-types/issues/121)) ([f075f53](https://github.com/all1ndev/branded-types/commit/f075f53d20a0a9b0a8ec4237be23a38c308cc82d))


### Bug Fixes

* key brands by a string, so the copies depend on builtins instead of peering on it ([#116](https://github.com/all1ndev/branded-types/issues/116)) ([3dc93de](https://github.com/all1ndev/branded-types/commit/3dc93de5887a4aa5c31c4748348b06096cd8381e))
* name the supported TypeScript in engines.typescript, not a typescript peer ([#114](https://github.com/all1ndev/branded-types/issues/114)) ([0a2d49c](https://github.com/all1ndev/branded-types/commit/0a2d49c1b603539ac77a4530a27beb2238acc238))

## [7.1.30](https://github.com/all1ndev/branded-types/compare/lib@7.1.29...lib@7.1.30) (2026-12-25)


### ⚠ BREAKING CHANGES

* **lib:** give unknown from every event handler's result ([#108](https://github.com/all1ndev/branded-types/issues/108))
* **lib:** give unknown for every read any upstream declares ([#107](https://github.com/all1ndev/branded-types/issues/107))
* **lib:** give unknown where upstream gives any, as ts-reset does ([#105](https://github.com/all1ndev/branded-types/issues/105))

### Features

* **lib:** give unknown for every read any upstream declares ([#107](https://github.com/all1ndev/branded-types/issues/107)) ([e6674db](https://github.com/all1ndev/branded-types/commit/e6674dbcd617b08b942a94cc5d22bdfd3de489ff))
* **lib:** give unknown from every event handler's result ([#108](https://github.com/all1ndev/branded-types/issues/108)) ([844d795](https://github.com/all1ndev/branded-types/commit/844d795f74a939c754d5e1b771450e131f45cdad))
* **lib:** give unknown where upstream gives any, as ts-reset does ([#105](https://github.com/all1ndev/branded-types/issues/105)) ([a54448c](https://github.com/all1ndev/branded-types/commit/a54448c478d6ca9a13d9f7989bd05154a738a30d))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.11 to ^0.10.0

## [7.1.29](https://github.com/all1ndev/branded-types/compare/lib@7.1.28...lib@7.1.29) (2026-12-24)


### Features

* **builtins:** add PointerId and GeolocationWatchId ([#99](https://github.com/all1ndev/branded-types/issues/99)) ([c1abc7e](https://github.com/all1ndev/branded-types/commit/c1abc7efac646387c6b394119dabf55cff10fa51))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.10 to ^0.9.11

## [7.1.28](https://github.com/all1ndev/branded-types/compare/lib@7.1.27...lib@7.1.28) (2026-12-24)


### Features

* **lib:** require Bytes for allocation sizes, DataView offsets and ArrayBuffer lengths ([#94](https://github.com/all1ndev/branded-types/issues/94)) ([a69c529](https://github.com/all1ndev/branded-types/commit/a69c529f4411d27afa2f6d042d56c07bcf65cf63))
* **lib:** require time brands for the last time parameters, and brand every supportedLocalesOf ([#95](https://github.com/all1ndev/branded-types/issues/95)) ([0de0324](https://github.com/all1ndev/branded-types/commit/0de0324893ed9b0e38b16acb82faad3d1c4a1bff))
* **node:** require Milliseconds for the global timer delays and AbortSignal.timeout ([#93](https://github.com/all1ndev/branded-types/issues/93)) ([cf756c4](https://github.com/all1ndev/branded-types/commit/cf756c4693011083d65dd105e8345f9f1d294adb))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.9 to ^0.9.10

## [7.1.27](https://github.com/all1ndev/branded-types/compare/lib@7.1.26...lib@7.1.27) (2026-12-24)


### Features

* **lib:** require Seconds, Microseconds and Milliseconds where the DOM takes them ([#90](https://github.com/all1ndev/branded-types/issues/90)) ([ee61ea6](https://github.com/all1ndev/branded-types/commit/ee61ea642c8e83347bc99e39b17bb90997c7fabc))
* **node:** require Bytes for the buffer, chunk, window and header sizes Node and the DOM take ([#91](https://github.com/all1ndev/branded-types/issues/91)) ([51337ac](https://github.com/all1ndev/branded-types/commit/51337ac8738361d87287f163a32d5d88b826a413))
* **node:** require timer, thread and stream ids, and branded performance options ([#89](https://github.com/all1ndev/branded-types/issues/89)) ([d76d439](https://github.com/all1ndev/branded-types/commit/d76d439bd4b3075a78b5d61cdee662d7ac3ef517))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.8 to ^0.9.9

## [7.1.26](https://github.com/all1ndev/branded-types/compare/lib@7.1.25...lib@7.1.26) (2026-12-24)


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.7 to ^0.9.8

## [7.1.25](https://github.com/all1ndev/branded-types/compare/lib@7.1.24...lib@7.1.25) (2026-12-24)


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.6 to ^0.9.7

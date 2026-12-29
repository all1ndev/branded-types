# Changelog

## [26.6.40](https://github.com/all1ndev/branded-types/compare/node@26.6.39...node@26.6.40) (2026-12-29)


### ⚠ BREAKING CHANGES

* **builtins:** rename LanguageTag to UnicodeCanonicalizedLocaleIdentifier ([#136](https://github.com/all1ndev/branded-types/issues/136))

### Features

* brand the candidates a docs-checked review found ([#134](https://github.com/all1ndev/branded-types/issues/134)) ([d8bf23c](https://github.com/all1ndev/branded-types/commit/d8bf23c49114e0455023f7e5b0a600298ea8cbb2))
* **builtins:** rename LanguageTag to UnicodeCanonicalizedLocaleIdentifier ([#136](https://github.com/all1ndev/branded-types/issues/136)) ([8358591](https://github.com/all1ndev/branded-types/commit/835859116159047e79a521a97d165ea68e84d627))
* **lib:** brand Intl.DateTimeFormatOptions#timeZone and quic.SNIEntry#port ([#130](https://github.com/all1ndev/branded-types/issues/130)) ([48e4112](https://github.com/all1ndev/branded-types/commit/48e41127a1206a38d2c89a3d052815220c862d33))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @branded-types/builtins bumped to 0.11.0

## [26.6.39](https://github.com/all1ndev/branded-types/compare/node@26.6.38...node@26.6.39) (2026-12-28)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @branded-types/builtins bumped to 0.10.3

## [26.6.38](https://github.com/all1ndev/branded-types/compare/node@26.6.37...node@26.6.38) (2026-12-28)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @branded-types/builtins bumped to 0.10.2

## [26.6.37](https://github.com/all1ndev/branded-types/compare/node@26.6.36...node@26.6.37) (2026-12-28)


### Features

* **builtins:** add MimeType, MimeEssence and DottedExtension ([#121](https://github.com/all1ndev/branded-types/issues/121)) ([f075f53](https://github.com/all1ndev/branded-types/commit/f075f53d20a0a9b0a8ec4237be23a38c308cc82d))


### Bug Fixes

* key brands by a string, so the copies depend on builtins instead of peering on it ([#116](https://github.com/all1ndev/branded-types/issues/116)) ([3dc93de](https://github.com/all1ndev/branded-types/commit/3dc93de5887a4aa5c31c4748348b06096cd8381e))
* name the supported TypeScript in engines.typescript, not a typescript peer ([#114](https://github.com/all1ndev/branded-types/issues/114)) ([0a2d49c](https://github.com/all1ndev/branded-types/commit/0a2d49c1b603539ac77a4530a27beb2238acc238))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @branded-types/builtins bumped to 0.10.1

## [26.6.36](https://github.com/all1ndev/branded-types/compare/node@26.6.35...node@26.6.36) (2026-12-25)


### ⚠ BREAKING CHANGES

* **node:** take Bytes for Buffer.from's offset and length into an ArrayBuffer ([#109](https://github.com/all1ndev/branded-types/issues/109))
* **lib:** give unknown from every event handler's result ([#108](https://github.com/all1ndev/branded-types/issues/108))
* **lib:** give unknown for every read any upstream declares ([#107](https://github.com/all1ndev/branded-types/issues/107))
* **lib:** give unknown where upstream gives any, as ts-reset does ([#105](https://github.com/all1ndev/branded-types/issues/105))

### Features

* **lib:** give unknown for every read any upstream declares ([#107](https://github.com/all1ndev/branded-types/issues/107)) ([e6674db](https://github.com/all1ndev/branded-types/commit/e6674dbcd617b08b942a94cc5d22bdfd3de489ff))
* **lib:** give unknown from every event handler's result ([#108](https://github.com/all1ndev/branded-types/issues/108)) ([844d795](https://github.com/all1ndev/branded-types/commit/844d795f74a939c754d5e1b771450e131f45cdad))
* **lib:** give unknown where upstream gives any, as ts-reset does ([#105](https://github.com/all1ndev/branded-types/issues/105)) ([a54448c](https://github.com/all1ndev/branded-types/commit/a54448c478d6ca9a13d9f7989bd05154a738a30d))
* **node:** take Bytes for Buffer.from's offset and length into an ArrayBuffer ([#109](https://github.com/all1ndev/branded-types/issues/109)) ([5803997](https://github.com/all1ndev/branded-types/commit/5803997eb056afd05743bc729998fb15f11d8f63))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.11 to ^0.10.0

## [26.6.35](https://github.com/all1ndev/branded-types/compare/node@26.6.34...node@26.6.35) (2026-12-24)


### Features

* **node:** pass async hooks and onread callbacks branded values ([#100](https://github.com/all1ndev/branded-types/issues/100)) ([c73b8eb](https://github.com/all1ndev/branded-types/commit/c73b8eb40913bcc5d7e5e146bd728660c46da375))
* **node:** require a FileDescriptor for the tty streams and Milliseconds for http.Server#setTimeout ([#101](https://github.com/all1ndev/branded-types/issues/101)) ([efa1b46](https://github.com/all1ndev/branded-types/commit/efa1b469607f17729c8998cb088071ca22bcabdf))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.10 to ^0.9.11

## [26.6.34](https://github.com/all1ndev/branded-types/compare/node@26.6.33...node@26.6.34) (2026-12-24)


### Features

* **lib:** require Bytes for allocation sizes, DataView offsets and ArrayBuffer lengths ([#94](https://github.com/all1ndev/branded-types/issues/94)) ([a69c529](https://github.com/all1ndev/branded-types/commit/a69c529f4411d27afa2f6d042d56c07bcf65cf63))
* **node:** require Milliseconds for the global timer delays and AbortSignal.timeout ([#93](https://github.com/all1ndev/branded-types/issues/93)) ([cf756c4](https://github.com/all1ndev/branded-types/commit/cf756c4693011083d65dd105e8345f9f1d294adb))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.9 to ^0.9.10

## [26.6.33](https://github.com/all1ndev/branded-types/compare/node@26.6.32...node@26.6.33) (2026-12-24)


### Features

* **node:** require a FileDescriptor, Uid and Gid where Node takes one ([#86](https://github.com/all1ndev/branded-types/issues/86)) ([2f0a868](https://github.com/all1ndev/branded-types/commit/2f0a868271724371a5356005808e321cf6ca43ca))
* **node:** require a Port and Milliseconds where Node takes one ([#88](https://github.com/all1ndev/branded-types/issues/88)) ([606ba3a](https://github.com/all1ndev/branded-types/commit/606ba3a1f41736eb4dc3e9a62c9d97db68a121fe))
* **node:** require Bytes for the buffer, chunk, window and header sizes Node and the DOM take ([#91](https://github.com/all1ndev/branded-types/issues/91)) ([51337ac](https://github.com/all1ndev/branded-types/commit/51337ac8738361d87287f163a32d5d88b826a413))
* **node:** require timer, thread and stream ids, and branded performance options ([#89](https://github.com/all1ndev/branded-types/issues/89)) ([d76d439](https://github.com/all1ndev/branded-types/commit/d76d439bd4b3075a78b5d61cdee662d7ac3ef517))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.8 to ^0.9.9

## [26.6.32](https://github.com/all1ndev/branded-types/compare/node@26.6.31...node@26.6.32) (2026-12-24)


### Features

* **node:** brand fetch and connection timing info ([#84](https://github.com/all1ndev/branded-types/issues/84)) ([db5d8a5](https://github.com/all1ndev/branded-types/commit/db5d8a5f3e6263d7d60eaf0f63d65c5c1e6e5412))
* **node:** brand the inspector protocol's line and column numbers ([#83](https://github.com/all1ndev/branded-types/issues/83)) ([1a5b926](https://github.com/all1ndev/branded-types/commit/1a5b926e56e0956eaf7f5d091cfe8ec117eb0a97))
* **node:** brand the server timeouts, debugPort, execPath, poolSize, resolve hook URLs and more ([#81](https://github.com/all1ndev/branded-types/issues/81)) ([d04faab](https://github.com/all1ndev/branded-types/commit/d04faaba77acf8d8fe9d1e42b82bd68400159d1b))


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.7 to ^0.9.8

## [26.6.31](https://github.com/all1ndev/branded-types/compare/node@26.6.30...node@26.6.31) (2026-12-24)


### Dependencies

* The following workspace dependencies were updated
  * peerDependencies
    * @branded-types/builtins bumped from ^0.9.6 to ^0.9.7

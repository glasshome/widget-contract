# Changelog

## [0.10.0](https://github.com/glasshome/widget-contract/compare/v0.9.0...v0.10.0) (2026-12-01)


### Features

* bundledCatalogModule and writeCatalogModules give widgets, ui and the SDK one catalog build door ([936c30e](https://github.com/glasshome/widget-contract/commit/936c30eb845732f86e2b150f56a916d5dff65c23))
* catalog rules, shipped locales and state texts for localization 1.6 ([8a38ee7](https://github.com/glasshome/widget-contract/commit/8a38ee7d090b5f4de0a5c410d2af673d609328ba))
* catalog-keys holds the manifest key walk with no parser behind it ([e4e2161](https://github.com/glasshome/widget-contract/commit/e4e21616329cde1d07e12a54c333db7affee8ad4))
* compileCatalogDir compiles a locale directory in memory ([11056d5](https://github.com/glasshome/widget-contract/commit/11056d5135ad235dd3ea9c902ffc960ac75a096a))
* export RATIO_FREE_CHARS, the source length the translation ratio check exempts ([1bf5ced](https://github.com/glasshome/widget-contract/commit/1bf5ced326efd7295a0aa3df39beb9ffa0393fcf))
* pin the preset key shape test count ([fc064a7](https://github.com/glasshome/widget-contract/commit/fc064a73e3be127705c6babbe2a93dfce284e17a))
* reserved key collisions are refused and long descriptions stay English ([bc8be10](https://github.com/glasshome/widget-contract/commit/bc8be106955c7eb6e85f4cedbb34f9008bfbb1a6))
* reserved manifest keys, sidecar locales, HA state text lookup, a versioned bundled catalog, and a name check ([f6f09a2](https://github.com/glasshome/widget-contract/commit/f6f09a207ea82eb6d7de98c844a3d74b4d56555d))
* sidecar file grammar and publish fields ([ec5d105](https://github.com/glasshome/widget-contract/commit/ec5d10599547a4741678c90c890ceb526518c118))
* SIDECAR_LIMITS names how many machine catalogs a version carries beside the author's files ([b8fed7c](https://github.com/glasshome/widget-contract/commit/b8fed7c52de9853cd33f9678e7519b16357c6120))
* state texts carry domain attribute words and an entity domain level ([be6fc92](https://github.com/glasshome/widget-contract/commit/be6fc9284a10f72cd4ca32007c8cf5f063a9ec3c))
* widget-contract owns the shipped locale list; isSidecarLocale reads it ([a4dee84](https://github.com/glasshome/widget-contract/commit/a4dee845ebbdeda5f9d1f6bc0bc9f666ba624bf3))
* **widget-contract:** one check for a locale's reserved manifest values ([30e4c5a](https://github.com/glasshome/widget-contract/commit/30e4c5a8e19cb86770e17f6fd38d9dde57b474d0))


### Bug Fixes

* **catalog-reserved:** a translation of a key the manifest left out is refused as left-out, since its English stays English ([8dc1e8c](https://github.com/glasshome/widget-contract/commit/8dc1e8c3a3e6cf11f8907c1d20314f8c8e388962))
* **i18n:** a kept term of several words may join them with hyphens inside a compound, as German writes Home-Assistant-Dashboard ([5ad2513](https://github.com/glasshome/widget-contract/commit/5ad25136e83b39b6c3098170943f59ec33d9af5f))
* publish file lists take their cap from SIDECAR_LIMITS and export the SidecarFile type ([6b2242d](https://github.com/glasshome/widget-contract/commit/6b2242d44b5c3ae6d2351b586d1ef29b41818d52))
* widget names refuse control, format and invisible characters ([69b178c](https://github.com/glasshome/widget-contract/commit/69b178c9d6076498e0b54eda2de1c01f53a3e3b7))
* **widget-contract:** catalog-build reaches node:fs only when a directory function runs ([728e624](https://github.com/glasshome/widget-contract/commit/728e624542de3e15245e905a1fc8a0554e476a29))
* **widget-contract:** format catalog-reserved ([961f40a](https://github.com/glasshome/widget-contract/commit/961f40aa7c431b03db70946a393739ca70090b40))
* **widget-contract:** manifest text the catalog grammar cannot carry stays English instead of refusing the manifest ([76e1041](https://github.com/glasshome/widget-contract/commit/76e10411676bf3c2e4f01743aa9c86efacca6b1c))

## [0.9.0](https://github.com/glasshome/widget-contract/compare/v0.8.0...v0.9.0) (2026-11-23)


### Features

* catalog grammar, sanitizer and translation validator ([403f6e1](https://github.com/glasshome/widget-contract/commit/403f6e186d822434f2cf0e92fcc20e780bb23274))
* **i18n:** catalog builder for any bundler ([59e8f7e](https://github.com/glasshome/widget-contract/commit/59e8f7ed3cacc7c32a316ce241483dc17bde65a4))
* **i18n:** catalog grammar, validator and a parser-free formatter ([30e9f3c](https://github.com/glasshome/widget-contract/commit/30e9f3c94065fc3ca281bc49399a1d02218fa71d))
* **i18n:** compiled messages and a parser-free formatter ([1d6be87](https://github.com/glasshome/widget-contract/commit/1d6be877d58d0a52055932568272f2b7f7827a53))
* **i18n:** reject translations that splice a plural or select block into a word ([5991a5b](https://github.com/glasshome/widget-contract/commit/5991a5b766bfb6608921dae4fa6347e3d809a11d))
* validator keeps glossary terms and every source plural category the locale has ([434009b](https://github.com/glasshome/widget-contract/commit/434009b14770291050a06de4a5927bde8c9ae0ff))


### Bug Fixes

* **capabilities:** a service-narrowed grant reads (only a and b), with no dash ([08c5c19](https://github.com/glasshome/widget-contract/commit/08c5c1971b8f552d3bcfbce30ffdae9968af83b5))
* **capabilities:** an entity- and service-narrowed grant reads one parenthesis, (light.kitchen, only turn on) ([0c29129](https://github.com/glasshome/widget-contract/commit/0c29129df082f2df55a47df74fc5ad104eb4454e))
* type the plural category set as strings ([8dabcac](https://github.com/glasshome/widget-contract/commit/8dabcacc0ef4e6e04acc9d1ae5f093eaaac79721))
* validator checks each plural, folds width variants, refuses markup, pins argument kinds and locale ([af54720](https://github.com/glasshome/widget-contract/commit/af547209abfe52d5ab721b0c46c02941562a45fd))

## [0.8.0](https://github.com/glasshome/widget-contract/compare/v0.7.0...v0.8.0) (2026-11-17)


### Features

* **sdk-floor:** deriveFloor refuses an export history that skips a release ([8c09a76](https://github.com/glasshome/widget-contract/commit/8c09a7613c6dd6be0430c785d6be4837a0c03d8b))
* **sdk-floor:** deriveFloor reports a history that skips a release as incomplete ([1c1f101](https://github.com/glasshome/widget-contract/commit/1c1f101dd67f2dbec746c1adbc235b50319483de))
* **sdk-floor:** deriveFloor requires the releases it must cover or "trusted" ([3acb773](https://github.com/glasshome/widget-contract/commit/3acb773e633683a423d3c9e7ac6ea9137c97096a))

## [0.7.0](https://github.com/glasshome/widget-contract/compare/v0.6.1...v0.7.0) (2026-11-05)


### Features

* **state:** widget state limits and memory store, one owner for every cap ([89303a1](https://github.com/glasshome/widget-contract/commit/89303a12f199130989b2182060c64aa315ea36ae))
* **state:** widget state limits and memory store, one owner for every cap ([5002ecb](https://github.com/glasshome/widget-contract/commit/5002ecbedc540fd2ef90018953cd9f0daee4808a))

## [0.6.1](https://github.com/glasshome/widget-contract/compare/v0.6.0...v0.6.1) (2026-11-03)


### Bug Fixes

* **capabilities:** binary sensors get their own consent sentence, distinct from sensors ([5121b71](https://github.com/glasshome/widget-contract/commit/5121b71a51ab7ed7d8638b34b5c2227d14f14a45))

## [0.6.0](https://github.com/glasshome/widget-contract/compare/v0.5.1...v0.6.0) (2026-10-22)


### Features

* **contract:** export isPlainSegment, the storage key segment rule ([a8ad4ca](https://github.com/glasshome/widget-contract/commit/a8ad4cacc8490e61605a3ad911d58f43c72b41cd))
* **contract:** export isPlainSegment, the storage key segment rule ([bc9ffe7](https://github.com/glasshome/widget-contract/commit/bc9ffe770209629336ae98e6abd29f6204192112))

## [0.5.1](https://github.com/glasshome/widget-contract/compare/v0.5.0...v0.5.1) (2026-10-22)


### Miscellaneous Chores

* release 0.5.1 ([65f7282](https://github.com/glasshome/widget-contract/commit/65f7282552e3fd5061b6ce4c311fc2b00ae82bed))

## [0.5.0](https://github.com/glasshome/widget-contract/compare/v0.4.1...v0.5.0) (2026-10-20)


### Features

* **contract:** derive the sdk floor from a built bundle ([863266f](https://github.com/glasshome/widget-contract/commit/863266fbf2455ce556f394082ea71e5284a45763))
* **contract:** which Dash a widget needs, by channel ([75e694b](https://github.com/glasshome/widget-contract/commit/75e694bdc5f1580b699a4098b6238d6ad9459e9c))
* derive the sdk floor from a built bundle; which Dash a widget needs ([a7f1662](https://github.com/glasshome/widget-contract/commit/a7f16622bde3a98f8d32d85ede3ca195ba3c907f))


### Bug Fixes

* **contract:** a widget only older releases run is no unreleased widget ([47c50c1](https://github.com/glasshome/widget-contract/commit/47c50c18933497a2ccd5a8610c4eb601f10710c9))
* **contract:** sdk floor reads re-exports and default imports, ignores strings and comments, stays in the build's recorded major ([db6c233](https://github.com/glasshome/widget-contract/commit/db6c2334ab69c3dcf70fcb829ddd9cbe9d767815))
* **contract:** sdk floor scans with es-module-lexer instead of a hand lexer ([4823e4b](https://github.com/glasshome/widget-contract/commit/4823e4b7a0206c1ab7af4e800f5bd7209fe98c55))

## [0.4.1](https://github.com/glasshome/widget-contract/compare/v0.4.0...v0.4.1) (2026-10-14)


### Miscellaneous Chores

* release 0.4.1 ([fe2e617](https://github.com/glasshome/widget-contract/commit/fe2e617315308cb0b8b8957ac6846be5631ec04e))

## [0.4.0](https://github.com/glasshome/widget-contract/compare/v0.3.0...v0.4.0) (2026-10-11)


### Features

* **clock:** one time contract with a manual clock for tests ([5ce7f60](https://github.com/glasshome/widget-contract/commit/5ce7f60b88d2693bc274b0350504fff965b965c3))


### Bug Fixes

* **clock:** CI and bare bun test stay off the vitest suite, await rejects, cover self-clearing interval ([c90daeb](https://github.com/glasshome/widget-contract/commit/c90daebdd6fa2973835962ad8ef9643664ce51ca))

## [0.3.0](https://github.com/glasshome/widget-contract/compare/v0.2.1...v0.3.0) (2026-09-27)


### Features

* **capabilities:** matchesRead tells whether grants cover reading an entity; sun reads get a consent label ([d9dba78](https://github.com/glasshome/widget-contract/commit/d9dba7865e44a90fe88cfa5bfd3059e8cd055882))


### Bug Fixes

* **publish:** widget names and versions are safe path segments ([e5338d2](https://github.com/glasshome/widget-contract/commit/e5338d288d9d519f3f4f6dfd473d6210a16222eb))
* **publish:** widget names and versions are safe path segments ([504f0a0](https://github.com/glasshome/widget-contract/commit/504f0a03a842444b64493f5c45744d54fcc75756))

## [0.2.1](https://github.com/glasshome/widget-contract/compare/v0.2.0...v0.2.1) (2026-09-03)


### Bug Fixes

* **capabilities:** integration services reach the entities they act on ([23f43e2](https://github.com/glasshome/widget-contract/commit/23f43e23293aeb8fd91155e3b6b506559b49cd21))

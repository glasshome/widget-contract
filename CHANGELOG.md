# Changelog

## [1.3.0](https://github.com/glasshome/widget-contract/compare/v1.2.0...v1.3.0) (2026-12-30)


### Features

* **manifest:** a publish request may carry its release notes ([e6fb1d2](https://github.com/glasshome/widget-contract/commit/e6fb1d21db0020204d95253346d5349206d2206a))

## [1.2.0](https://github.com/glasshome/widget-contract/compare/v1.1.0...v1.2.0) (2026-12-25)


### Features

* **kinds:** a player links with others through the members word ([c1e6515](https://github.com/glasshome/widget-contract/commit/c1e65151ef4a9adb2f78d22b5ad33a494b4ad151))
* **kinds:** a player links with others through the members word ([e24c7e1](https://github.com/glasshome/widget-contract/commit/e24c7e1afce4f3b90611ce09285d2c7e83d1a4f7))

## [1.1.0](https://github.com/glasshome/widget-contract/compare/v1.0.0...v1.1.0) (2026-12-19)


### Features

* **demo-home:** the states each demo device can rest in ([72385c1](https://github.com/glasshome/widget-contract/commit/72385c1cda9ffb91b9b68ca9c7362bf81aecc076))
* examples carry the time and device states their preview shows ([8f0c157](https://github.com/glasshome/widget-contract/commit/8f0c1574d06b115214b111d0f771b61a1183a6dc))
* **manifest:** examples carry the time and device states their preview shows ([9e6f581](https://github.com/glasshome/widget-contract/commit/9e6f581b88a8e10c140a391b86b01242785b1ae7))


### Bug Fixes

* **demo-home:** drop the five appliances whose state the energy simulation decides ([b90dc91](https://github.com/glasshome/widget-contract/commit/b90dc918163a2a4eecfe91b8daa34274e6bcc498))
* **manifest:** the read form drops an example setup it cannot read instead of refusing the manifest ([67dcc15](https://github.com/glasshome/widget-contract/commit/67dcc158a2935d45eef8b5cfc41d0ab426ed2978))

## [1.0.0](https://github.com/glasshome/widget-contract/compare/v1.0.0-rc.1...v1.0.0) (2026-12-10)


### Miscellaneous Chores

* release 1.0.0 ([97ffead](https://github.com/glasshome/widget-contract/commit/97ffeadd6f1b254a0896e8883515b13a503a61b9))

## [1.0.0-rc.1](https://github.com/glasshome/widget-contract/compare/v0.10.0...v1.0.0-rc.1) (2026-12-10)


### ⚠ BREAKING CHANGES

* capability wording leaves the contract
* publish body carries one files list and a bump
* the published manifest is closed, capped and carries bounded extensions
* WidgetStateVerdict is an open { kind } union
* every refusal is an open { kind } union in snake case
* entries carry only their public names
* served modules per SDK major live in ./widget-surface
* one SDK compat verdict, mount or block with a reason

### Features

* callService failure kinds as an open union ([701e995](https://github.com/glasshome/widget-contract/commit/701e9956e71290ef1adb021097ade36bf8a9a264))
* capability wording leaves the contract ([dfc5f2a](https://github.com/glasshome/widget-contract/commit/dfc5f2afe927a1457e3c5b4baaf1bd35ec62b5d0))
* check issues are catalog keys ([f06eb2e](https://github.com/glasshome/widget-contract/commit/f06eb2e2368e6a9e71e609317021b83877ca0b4a))
* compareSettings judges a settings change; two publish codes ([e1f7e5c](https://github.com/glasshome/widget-contract/commit/e1f7e5ceff7e8c7309c5c69ccc1540bbb5b96b23))
* **demo-home:** add button.test_doorbell_chime ([15dc4f1](https://github.com/glasshome/widget-contract/commit/15dc4f1aa74e3e5615ba22a17ebc80e06dc56b33))
* entries carry only their public names ([2dddbf0](https://github.com/glasshome/widget-contract/commit/2dddbf0b7d27a85e5e62e06803bd3605446858a2))
* every refusal is an open { kind } union in snake case ([64b20e8](https://github.com/glasshome/widget-contract/commit/64b20e8c9bac1f33a34cc3536587b8b9e42f69d4))
* export the Hub error codes as an open union ([4caf00b](https://github.com/glasshome/widget-contract/commit/4caf00b2d78f399f4cbec921c4df15885dc75a63))
* GlassHome kinds, states, device classes and command words ([165b389](https://github.com/glasshome/widget-contract/commit/165b38945ae18096e03537e8b12031d2b0e12e60))
* **manifest:** the publish form refuses minSize past maxSize and a defaultSize outside them ([4921a8d](https://github.com/glasshome/widget-contract/commit/4921a8d58b2d799de2107ed1037064b55c34bd19))
* one SDK compat verdict, mount or block with a reason ([0a9faf3](https://github.com/glasshome/widget-contract/commit/0a9faf32c3548168c0ba484592eedd100a4aaf5e))
* one table names what each door refusal code means ([9a19da4](https://github.com/glasshome/widget-contract/commit/9a19da47ff8c02ac64b9388c218f306081f896c1))
* publish body carries one files list and a bump ([16af402](https://github.com/glasshome/widget-contract/commit/16af402c36df3965e22a086e004ca3674f91a914))
* SDK 2 serves widget-sdk/hass ([3c75cd1](https://github.com/glasshome/widget-contract/commit/3c75cd14947f0c4b8e5eb99db24cecc35e5d14c5))
* served modules per SDK major live in ./widget-surface ([d171225](https://github.com/glasshome/widget-contract/commit/d1712256a993f08928c6ea4b6ff86dbbdaf3173b))
* the CSS a widget may read is one frozen list ([f7c5662](https://github.com/glasshome/widget-contract/commit/f7c5662787d9fe5ab37d9e79bee76ec6ad8fc819))
* the demo home ids widget examples may name ([ea3ab0b](https://github.com/glasshome/widget-contract/commit/ea3ab0b6bc41948de25fda3649a1a95f36d51fd6))
* the published manifest is closed, capped and carries bounded extensions ([f683c8a](https://github.com/glasshome/widget-contract/commit/f683c8a299ab46ecc76de6911362f21778618bbb))
* the readable CSS list carries --radius-sm ([d763baf](https://github.com/glasshome/widget-contract/commit/d763baff3e3b99a1986622a4df10eac63233df3a))
* WidgetStateVerdict is an open { kind } union ([e9bf185](https://github.com/glasshome/widget-contract/commit/e9bf185a58c74bac06445dcd1509fbbe29b25eb1))
* withhold the Solid names no widget uses at the cut ([a9dc9a8](https://github.com/glasshome/widget-contract/commit/a9dc9a887d4d732dc72c9e57110c1c52d687a2f3))


### Bug Fixes

* a check issue text is cosmetic when settings are compared ([c820b6e](https://github.com/glasshome/widget-contract/commit/c820b6e4272b40742ad71ba1f3111cb7850d8fd3))
* a host's unsupported answer reaches the guest as unsupported ([2c6fcda](https://github.com/glasshome/widget-contract/commit/2c6fcda0e903cf5c8427b67809dceafc339a96aa))
* **api-baseline:** follow owned re-exports, split a const's own type, resolve a module reached twice ([248c8f1](https://github.com/glasshome/widget-contract/commit/248c8f16ec9e4d3dac2a2d358debcd5986814518))
* compareSettings recurses into nested properties, items and variants ([4eb5978](https://github.com/glasshome/widget-contract/commit/4eb5978a6541b185d210d4a34b8177727043b8b6))
* one list of the failure kinds a host's answer carries through ([96fdc55](https://github.com/glasshome/widget-contract/commit/96fdc555fb980415fcc32899ea7db2b9afb34dd1))
* **sdk-version:** a prerelease SDK claims its release's ranges everywhere ([1117278](https://github.com/glasshome/widget-contract/commit/1117278a6e3c4c3d826ac606073f1573870cfce8))
* settings-compare push returns void ([77ec15c](https://github.com/glasshome/widget-contract/commit/77ec15c69fb77773bacf818b8430b2d9375d94f8))
* the Hub error codes include the auth and moderation answers a publishing client meets ([88a66e8](https://github.com/glasshome/widget-contract/commit/88a66e889ab618a843b01d7a67b37906411c8a9e))
* the read form accepts an example without size or config; the caps double the largest published ([ce28870](https://github.com/glasshome/widget-contract/commit/ce288701818e3300436348585b7f028d71ad10b8))
* the readable CSS list carries the host tokens stock widgets read today ([f7bc4c8](https://github.com/glasshome/widget-contract/commit/f7bc4c8683534f8902fe79f873b6fbf9db16d038))
* water_heater states are free text, vacuum has no power word, an alias reaches only by exact id ([898c356](https://github.com/glasshome/widget-contract/commit/898c356d7ea591a59ba9e6f7e130a7518b985492))


### Miscellaneous Chores

* release 1.0.0-rc.1 ([685d9e6](https://github.com/glasshome/widget-contract/commit/685d9e623d5d600d70c1a600f7fe567d5175cfe0))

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

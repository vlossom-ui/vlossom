# Changelog

## [2.5.0](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.4.1...vlossom-v2.5.0) (2026-12-31)


### Features

* **input:** rewrite input value pipeline and VsForm connection ([#1009](https://github.com/vlossom-ui/vlossom/issues/1009)) ([532f00b](https://github.com/vlossom-ui/vlossom/commit/532f00b66697e0ec9bef0622729cc4f4c810a8f2))
* **vlossom:** allow external components in global colorScheme and styleSet types ([#1002](https://github.com/vlossom-ui/vlossom/issues/1002)) ([fe8d645](https://github.com/vlossom-ui/vlossom/commit/fe8d6459c813ab525b19bff215cf3185986bdbb7))
* **VsSelect:** add noChip prop and expose disabled and readonly in the selection slot ([#1000](https://github.com/vlossom-ui/vlossom/issues/1000)) ([9d6c0da](https://github.com/vlossom-ui/vlossom/commit/9d6c0dab7a1fc6273e459c20c3655de892bad688))

## [2.4.1](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.4.0...vlossom-v2.4.1) (2026-12-23)


### Bug Fixes

* **VsSelect:** show select-all without search ([#994](https://github.com/vlossom-ui/vlossom/issues/994)) ([ac50da0](https://github.com/vlossom-ui/vlossom/commit/ac50da05a2ef6ab321d83f362e23fb1a7dc2a44e))

## [2.4.0](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.3.1...vlossom-v2.4.0) (2026-12-18)


### Features

* **vlossom-mcp:** migrate to MCP SDK v2 and cut response tokens ([#934](https://github.com/vlossom-ui/vlossom/issues/934)) ([320455e](https://github.com/vlossom-ui/vlossom/commit/320455e1d0f80e7d70f2952abae9e7542b139847))
* **VsCheckboxSet, VsRadioSet:** add optionDisabled and rename optionsDisabled ([#971](https://github.com/vlossom-ui/vlossom/issues/971)) ([55431d4](https://github.com/vlossom-ui/vlossom/commit/55431d43d81e8cefcd3a716a3ef8607f49c239d8))
* **VsDrawer:** add resizable prop with drag-to-resize edge ([#804](https://github.com/vlossom-ui/vlossom/issues/804)) ([edb08ef](https://github.com/vlossom-ui/vlossom/commit/edb08ef5ab3e908408321eb022dd11f633b64e91))
* **VsModal:** add draggable option and $content style-set ([#803](https://github.com/vlossom-ui/vlossom/issues/803)) ([2684dd4](https://github.com/vlossom-ui/vlossom/commit/2684dd4257523eac13d40e4dc010d17f0952d159))
* **VsSelectButton:** add vs-select-button component ([#935](https://github.com/vlossom-ui/vlossom/issues/935)) ([388dc1b](https://github.com/vlossom-ui/vlossom/commit/388dc1b7de34e0184af9abcde6e958e63c8e10a2))
* **VsSelect:** show option slot content in the trigger and add selected-option and selection slots ([#958](https://github.com/vlossom-ui/vlossom/issues/958)) ([5e20f94](https://github.com/vlossom-ui/vlossom/commit/5e20f94b4700556a30c0fbc3959f8ca8e19210b5))
* **VsSelect:** support search.extraKeys to search additional option fields ([#959](https://github.com/vlossom-ui/vlossom/issues/959)) ([0d8e50d](https://github.com/vlossom-ui/vlossom/commit/0d8e50dba52f7d3bdacd9b887c68cbee573415b2))


### Bug Fixes

* ** VsCheckboxSet, VsRadioSet:** Use stable, unique option keys for rendering ([#945](https://github.com/vlossom-ui/vlossom/issues/945)) ([f0b9bb7](https://github.com/vlossom-ui/vlossom/commit/f0b9bb785059f641e874255c0a3bf2101f18752a))
* **a11y:** expose component semantics and states to assistive technology ([#922](https://github.com/vlossom-ui/vlossom/issues/922)) ([f2df764](https://github.com/vlossom-ui/vlossom/commit/f2df764342a891e9885ead5692931b984044da5b))
* **a11y:** patch vs-progress/vs-skeleton/vs-message ARIA gaps ([#950](https://github.com/vlossom-ui/vlossom/issues/950)) ([f0f4e98](https://github.com/vlossom-ui/vlossom/commit/f0f4e98b297b232b0813270941521787396f52ec))
* **alert-plugin, confirm-plugin, prompt-plugin:** give dialogs roomier width, buttons and spacing ([e07068f](https://github.com/vlossom-ui/vlossom/commit/e07068ff90628d3cb05e16497776234074e221f7))
* bind dialog buttons to their own modal and resolve when not opened ([#890](https://github.com/vlossom-ui/vlossom/issues/890)) ([375403e](https://github.com/vlossom-ui/vlossom/commit/375403e8804cc4a8e56b2e4816ed48043eef3163))
* **build:** emit UMD bundle as .cjs so require works under "type": "module" ([#961](https://github.com/vlossom-ui/vlossom/issues/961)) ([d2714de](https://github.com/vlossom-ui/vlossom/commit/d2714debb5d8ff6cd027a571a69eda1a6bcac701))
* **compareUtil:** make compareValues a consistent total order across types ([#912](https://github.com/vlossom-ui/vlossom/issues/912)) ([82c658f](https://github.com/vlossom-ui/vlossom/commit/82c658f9173955a08c57da7cadf6a6eb58edcf8e))
* **components:** let styleSet fontSize reach child text and icons ([#967](https://github.com/vlossom-ui/vlossom/issues/967)) ([5f5fdf4](https://github.com/vlossom-ui/vlossom/commit/5f5fdf4c706e2ed3100a5cb66547b671c020bc3b))
* **focus:** skip disabled targets when focus() is called ([#972](https://github.com/vlossom-ui/vlossom/issues/972)) ([2256c78](https://github.com/vlossom-ui/vlossom/commit/2256c78f8cd5fbbcd924c2cce3c80346cef8d675))
* **framework:** guard browser globals and blocked storage in Vlossom ([#888](https://github.com/vlossom-ui/vlossom/issues/888)) ([171acb2](https://github.com/vlossom-ui/vlossom/commit/171acb288c2a6525c6a42ae3a9c36e1c5f7cf923))
* **framework:** respect theme option, persist theme setter and follow OS theme ([#906](https://github.com/vlossom-ui/vlossom/issues/906)) ([d4a71d0](https://github.com/vlossom-ui/vlossom/commit/d4a71d00a019c3fcc36f71324e7fc45cd4d10705))
* **framework:** type createVlossom as a Vue Plugin and tolerate missing components ([#907](https://github.com/vlossom-ui/vlossom/issues/907)) ([51aabda](https://github.com/vlossom-ui/vlossom/commit/51aabda7c67e326b7005ab73a2d9780faecd7b40))
* **framework:** unmount the overlay app together with the app that installed it ([#908](https://github.com/vlossom-ui/vlossom/issues/908)) ([8630c26](https://github.com/vlossom-ui/vlossom/commit/8630c26f6c0f830cf380e7741450f41c518bbeda))
* honor the noLabel prop on switch, radio and checkbox set ([#924](https://github.com/vlossom-ui/vlossom/issues/924)) ([487852b](https://github.com/vlossom-ui/vlossom/commit/487852bbcf3bcb229377fbe077131311138fcf44))
* **layout:** reset layout store entries when header, footer or drawer unmounts ([#913](https://github.com/vlossom-ui/vlossom/issues/913)) ([36492a2](https://github.com/vlossom-ui/vlossom/commit/36492a2a5fe3c2a3f7251f62f7f27b0005d8e3d1))
* **messages:** allow overriding any message with a string or a function ([#909](https://github.com/vlossom-ui/vlossom/issues/909)) ([67e27ce](https://github.com/vlossom-ui/vlossom/commit/67e27cee34d9264cc3777abcbda426234c7e1ce3))
* **messages:** use sentence case and singular forms in default messages ([#932](https://github.com/vlossom-ui/vlossom/issues/932)) ([d04aa1b](https://github.com/vlossom-ui/vlossom/commit/d04aa1b341e855779760cea0b2010b7f2b9a83d9))
* **overlay:** clear toast and floating timers on unmount and validate toast container first ([#918](https://github.com/vlossom-ui/vlossom/issues/918)) ([880663b](https://github.com/vlossom-ui/vlossom/commit/880663bc6a8e7f3160d34e4b77bdd9d25de22006))
* **overlay:** pass unhandled keys down to the next overlay ([#893](https://github.com/vlossom-ui/vlossom/issues/893)) ([4f7f50d](https://github.com/vlossom-ui/vlossom/commit/4f7f50d58a650a52a987d170987594754399e16a))
* Prevent flex shrink from overriding VsResponsive width prop ([#940](https://github.com/vlossom-ui/vlossom/issues/940)) ([5e9e901](https://github.com/vlossom-ui/vlossom/commit/5e9e901b0b2c296c944b1d2e01a1d34013e989f3))
* remove storybook helpers and test types from public build ([#887](https://github.com/vlossom-ui/vlossom/issues/887)) ([413d6cb](https://github.com/vlossom-ui/vlossom/commit/413d6cb483ca33b9e611821d8851b16dd82ba6a2))
* **scroll-lock:** add the measured scrollbar size to the existing padding ([#914](https://github.com/vlossom-ui/vlossom/issues/914)) ([dbde428](https://github.com/vlossom-ui/vlossom/commit/dbde4284b200b01f9fa5540cb979c0628e79dffd))
* **ScrollLockStore:** restore locked element styles on clear ([#962](https://github.com/vlossom-ui/vlossom/issues/962)) ([1606f6a](https://github.com/vlossom-ui/vlossom/commit/1606f6ab832ce946caadb8bcc9eaadb87ef628f3))
* **stores:** avoid document access at import time ([#885](https://github.com/vlossom-ui/vlossom/issues/885)) ([b0c6340](https://github.com/vlossom-ui/vlossom/commit/b0c634012b9b5321faa16221ea80c300cf7d03e4))
* **styles:** lift the dark mode base background off pure black ([#948](https://github.com/vlossom-ui/vlossom/issues/948)) ([e176405](https://github.com/vlossom-ui/vlossom/commit/e176405230cd6e330f4d6dc13f9ddf7ef3f6cce6))
* **styles:** remove runtime CDN font import from vlossom.css ([#964](https://github.com/vlossom-ui/vlossom/issues/964)) ([d7458de](https://github.com/vlossom-ui/vlossom/commit/d7458de5cdedc1ff18e787ad35e90cc92c4cdfcf))
* **types:** key global color schemes and style sets by component ([#910](https://github.com/vlossom-ui/vlossom/issues/910)) ([a2948be](https://github.com/vlossom-ui/vlossom/commit/a2948be9db14446558bc32df4868cbdcccea7365))
* **types:** type modal emit results and overlay callback returns as implemented ([#921](https://github.com/vlossom-ui/vlossom/issues/921)) ([214eafe](https://github.com/vlossom-ui/vlossom/commit/214eafe8d26f2e2a6f4af5da81324c4563f107d8))
* use Vue useId for rendered element ids ([#889](https://github.com/vlossom-ui/vlossom/issues/889)) ([8813a07](https://github.com/vlossom-ui/vlossom/commit/8813a07c7814818d7319367fa0d114a48cee73d7))
* **useInput, VsRadio:** emit the initial valid state once and drop the duplicate change event ([#925](https://github.com/vlossom-ui/vlossom/issues/925)) ([cd894ea](https://github.com/vlossom-ui/vlossom/commit/cd894ea4b33c3ec549ad70a3d9c66f098db2ed4e))
* **useInputRules:** treat throwing or rejected rules as validation errors ([#900](https://github.com/vlossom-ui/vlossom/issues/900)) ([2708490](https://github.com/vlossom-ui/vlossom/commit/2708490f1ee411a62a8479215003c89129ebc7ac))
* **useOptionLabelValue:** accept falsy labels such as 0 and empty string ([#903](https://github.com/vlossom-ui/vlossom/issues/903)) ([0727f6f](https://github.com/vlossom-ui/vlossom/commit/0727f6fe94074c7998ca95a88f6bab3c6ea5a4f3))
* **useOptionList:** keep primitive option ids distinct across types ([#904](https://github.com/vlossom-ui/vlossom/issues/904)) ([ed3c018](https://github.com/vlossom-ui/vlossom/commit/ed3c018d1800c599ac0a2f7ddc980d4b5c78d776))
* **useOverlayCallback:** remove overlay by the id it was pushed with ([#969](https://github.com/vlossom-ui/vlossom/issues/969)) ([a0e2ec5](https://github.com/vlossom-ui/vlossom/commit/a0e2ec513c37058ad38a05a0b0b0a809fddb7ef4))
* **useStringModifier:** chain combined modifiers instead of overwriting ([#905](https://github.com/vlossom-ui/vlossom/issues/905)) ([9558240](https://github.com/vlossom-ui/vlossom/commit/9558240646c3f116753b01688a87bc384480d7e1))
* **useValueMatcher:** stop mutating the parent array for checked multiple inputs ([#901](https://github.com/vlossom-ui/vlossom/issues/901)) ([34362fb](https://github.com/vlossom-ui/vlossom/commit/34362fb8bcf0259499c5393602c46be6e7bf1f83))
* **VsDivider:** keep vertical divider visible inside flex containers ([#949](https://github.com/vlossom-ui/vlossom/issues/949)) ([a94ef61](https://github.com/vlossom-ui/vlossom/commit/a94ef61b5e0bff24230e0013111c76b82e45471c))
* **VsFileDrop:** emit boolean on update:changed ([#898](https://github.com/vlossom-ui/vlossom/issues/898)) ([76e3e44](https://github.com/vlossom-ui/vlossom/commit/76e3e44d8cc6715d36b364d16e88809f68743ae1))
* **VsFocusTrap:** keep focus inside the trap and restore it to the opener ([#891](https://github.com/vlossom-ui/vlossom/issues/891)) ([fcee44a](https://github.com/vlossom-ui/vlossom/commit/fcee44a3161c6408c88cde4bdadb2ada8b6b3b22))
* **VsForm:** keep inner inputs of composite components out of form registration ([#895](https://github.com/vlossom-ui/vlossom/issues/895)) ([dcbc529](https://github.com/vlossom-ui/vlossom/commit/dcbc52932530e902f7d49df0de45471043484cd6))
* **VsForm:** type VsFormRef valid and changed as booleans ([#923](https://github.com/vlossom-ui/vlossom/issues/923)) ([0bd1515](https://github.com/vlossom-ui/vlossom/commit/0bd15157289295de80616574ce11e1dc905456b7))
* **VsImage:** Show no-image UI immediately when src is empty string and apply native img tag's lazy loading ([#953](https://github.com/vlossom-ui/vlossom/issues/953)) ([1ec44b5](https://github.com/vlossom-ui/vlossom/commit/1ec44b5bfe538e746e2784ae974021d4a1580203))
* **VsInnerScroll:** adjust padding size ([b5c2e9c](https://github.com/vlossom-ui/vlossom/commit/b5c2e9c51d558e14ad6d040127825c04a4f45842))
* **VsInput, VsTextarea:** skip min/max checks for empty values and honor min=0 for number ([#902](https://github.com/vlossom-ui/vlossom/issues/902)) ([5de1eaa](https://github.com/vlossom-ui/vlossom/commit/5de1eaa3e0dcafdd3d9b4ba3a003445ced427c0f))
* **VsMessage:** apply styleSet fontSize to icon and text, remove $size ([#966](https://github.com/vlossom-ui/vlossom/issues/966)) ([ef456d7](https://github.com/vlossom-ui/vlossom/commit/ef456d7b759f917f5d4ebf07b1569088e8e59d34))
* **VsMessage:** use state color tokens for stated messages ([#963](https://github.com/vlossom-ui/vlossom/issues/963)) ([133eee3](https://github.com/vlossom-ui/vlossom/commit/133eee380c89ce26c59c99b0728eaf5bde208391))
* **VsModal, VsInnerScroll:** let inner scroll work in auto-height modal and cap modal height at 90% ([#965](https://github.com/vlossom-ui/vlossom/issues/965)) ([23fd228](https://github.com/vlossom-ui/vlossom/commit/23fd2288c7d7f301fca25e9630dc05edd1840159))
* **VsModal:** apply prop changes to the opened modal ([#915](https://github.com/vlossom-ui/vlossom/issues/915)) ([d2f9f23](https://github.com/vlossom-ui/vlossom/commit/d2f9f23986a09387765ee4030dde5319255f7929))
* **VsModal:** implement hideScroll ([#920](https://github.com/vlossom-ui/vlossom/issues/920)) ([48542e5](https://github.com/vlossom-ui/vlossom/commit/48542e5d298a99ba662e7dc8656e8cb10bfb0b41))
* **VsRadio, VsSwitch:** keep native checked state when beforeChange rejects ([#896](https://github.com/vlossom-ui/vlossom/issues/896)) ([b19e341](https://github.com/vlossom-ui/vlossom/commit/b19e34196d413c0269a6b8e0f82a7d602f3198cf))
* **VsRadio:** check required by value instead of querying the document ([#897](https://github.com/vlossom-ui/vlossom/issues/897)) ([c878800](https://github.com/vlossom-ui/vlossom/commit/c8788002be354ccb9766bde80bfc9d6c55a06be1))
* **VsSelect:** Apply padding to option wrapper instead of inner element ([#947](https://github.com/vlossom-ui/vlossom/issues/947)) ([12ff83a](https://github.com/vlossom-ui/vlossom/commit/12ff83a341b881ed3462d2738306845a94754e62))
* **VsSelect:** block chip removal while disabled or readonly ([#899](https://github.com/vlossom-ui/vlossom/issues/899)) ([d9ca8a3](https://github.com/vlossom-ui/vlossom/commit/d9ca8a33b0d25922892f6adcec03493d5299bacb))
* **VsTable:** add toolbar margin-bottom ([7a62fda](https://github.com/vlossom-ui/vlossom/commit/7a62fdae957bd4230b001000e0cd1fc7139b0272))
* **VsTabs, VsSteps:** let unhandled keys like Escape propagate ([#892](https://github.com/vlossom-ui/vlossom/issues/892)) ([6f1893d](https://github.com/vlossom-ui/vlossom/commit/6f1893d52f3f73402bbcdd611519fb916b180b77))
* **VsTooltip, VsFloating:** follow target changes and late-rendered targets ([#916](https://github.com/vlossom-ui/vlossom/issues/916)) ([33fbbf9](https://github.com/vlossom-ui/vlossom/commit/33fbbf90222b73843c2ff891d13adaef39301656))

## [2.3.1](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.3.0...vlossom-v2.3.1) (2026-11-25)


### Bug Fixes

* prevent input components from inheriting parent text color ([#811](https://github.com/vlossom-ui/vlossom/issues/811)) ([2faeef4](https://github.com/vlossom-ui/vlossom/commit/2faeef40b43f5397cf6a4a4335a9d6fb0f691386))
* **VsInput:** keep clear button visible for non-numeric text in number type ([#809](https://github.com/vlossom-ui/vlossom/issues/809)) ([43e5692](https://github.com/vlossom-ui/vlossom/commit/43e569279c3d35f0d40c247c5470381afb0239e5))
* **VsTable:** fix handle cell spacing, fixed-width table, pagination and search layout when narrow ([#810](https://github.com/vlossom-ui/vlossom/issues/810)) ([3430c26](https://github.com/vlossom-ui/vlossom/commit/3430c2685f979ca348c49da14441aa80094050ea))

## [2.3.0](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.2.5...vlossom-v2.3.0) (2026-11-23)


### Features

* **VsBreadcrumb:** add VsBreadcrumb component ([#721](https://github.com/vlossom-ui/vlossom/issues/721)) ([bd765fa](https://github.com/vlossom-ui/vlossom/commit/bd765fa46a63449e8450e17f3038194735083c35))
* **VsDrawer, VsContainer, VsLayout:** add responsive option to pushContainer ([#797](https://github.com/vlossom-ui/vlossom/issues/797)) ([058da00](https://github.com/vlossom-ui/vlossom/commit/058da00f4956710d5ecbad9adb3ccc2f50b0a062))


### Bug Fixes

* **alert-plugin, confirm-plugin, prompt-plugin:** let Enter press the focused element ([#766](https://github.com/vlossom-ui/vlossom/issues/766)) ([#776](https://github.com/vlossom-ui/vlossom/issues/776)) ([db370cc](https://github.com/vlossom-ui/vlossom/commit/db370cced19f477ea89da352e320c461c12fc4e7))
* **breakpoint:** retune container breakpoints and unify responsive thresholds ([#795](https://github.com/vlossom-ui/vlossom/issues/795)) ([e85cdbe](https://github.com/vlossom-ui/vlossom/commit/e85cdbe49258e0d7e0ac94c75943b6c292ee0bae))
* **style:** remove font-bold class usage ([#783](https://github.com/vlossom-ui/vlossom/issues/783)) ([fb80069](https://github.com/vlossom-ui/vlossom/commit/fb8006983c0fb08758d43ef60c0866f38779d6f1))
* **useInputRules, VsForm:** ignore stale async rule results and await them on validate ([#764](https://github.com/vlossom-ui/vlossom/issues/764)) ([#775](https://github.com/vlossom-ui/vlossom/issues/775)) ([033e86e](https://github.com/vlossom-ui/vlossom/commit/033e86ea1a0055e2409a55d167500163143b6f25))
* **VsAccordion, VsChip, styles:** follow vs-dark theme and unify dark selectors ([#794](https://github.com/vlossom-ui/vlossom/issues/794)) ([#796](https://github.com/vlossom-ui/vlossom/issues/796)) ([577336f](https://github.com/vlossom-ui/vlossom/commit/577336f83aac03065911549a2f09af814ab1d4d2))
* **VsButton, VsAvatar:** prevent shrinking inside flex containers ([#780](https://github.com/vlossom-ui/vlossom/issues/780)) ([#785](https://github.com/vlossom-ui/vlossom/issues/785)) ([0b54de1](https://github.com/vlossom-ui/vlossom/commit/0b54de1ff38586a98b4c9f816a42c1c5c53509a0))
* **VsModalNode, alert-plugin, confirm-plugin, prompt-plugin:** fit modal height to content by default ([#778](https://github.com/vlossom-ui/vlossom/issues/778)) ([#786](https://github.com/vlossom-ui/vlossom/issues/786)) ([a1507d6](https://github.com/vlossom-ui/vlossom/commit/a1507d6758cff52d0e74a881a336099d2b4ceea6))
* **VsPagination, VsTabs, VsSteps:** move index to nearest selectable item instead of -1 ([#798](https://github.com/vlossom-ui/vlossom/issues/798)) ([118b322](https://github.com/vlossom-ui/vlossom/commit/118b322efa54877ff7508c6c30ad2d70bdee45bb))
* **VsSelect:** change default options height (20rem -&gt; 30rem) ([514ea63](https://github.com/vlossom-ui/vlossom/commit/514ea6358af478cc41c17b00b8d9fb8414d0f7a1))
* **VsSelect:** keep trigger height when chips are selected ([#792](https://github.com/vlossom-ui/vlossom/issues/792)) ([03c5cbe](https://github.com/vlossom-ui/vlossom/commit/03c5cbede3dcfcae0b1e5ab6069d77366fd42462))
* **VsSelect:** remove click-outside listener on unmount ([#770](https://github.com/vlossom-ui/vlossom/issues/770)) ([e8b4437](https://github.com/vlossom-ui/vlossom/commit/e8b443733912bf45b62ac62ac4b80dd7f13cbbf3))
* **VsTable:** fix slot bugs and rename responsive classes ([#791](https://github.com/vlossom-ui/vlossom/issues/791)) ([dd6fac3](https://github.com/vlossom-ui/vlossom/commit/dd6fac3ab8008f04f91fcc36cc007d47b222a084))
* **VsTable:** respect conditional slots and keep empty slot content ([#790](https://github.com/vlossom-ui/vlossom/issues/790)) ([6c4f868](https://github.com/vlossom-ui/vlossom/commit/6c4f86828e5352a3d55b78ba2d97156d77063735))
* **VsThemeButton:** re-define button props ([#683](https://github.com/vlossom-ui/vlossom/issues/683)) ([06d9d55](https://github.com/vlossom-ui/vlossom/commit/06d9d5596d3c4645fd7c30368c13f27439678694))

## [2.2.5](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.2.4...vlossom-v2.2.5) (2026-11-04)


### Bug Fixes

* **VsForm:** prevent default submit & add nativeSubmit prop ([#760](https://github.com/vlossom-ui/vlossom/issues/760)) ([b5f5420](https://github.com/vlossom-ui/vlossom/commit/b5f5420235da1866c1d58672bf156730a2e73458))
* **VsSelect, VsSearchInput:** improve Enter key and focus handling ([#761](https://github.com/vlossom-ui/vlossom/issues/761)) ([8c584ae](https://github.com/vlossom-ui/vlossom/commit/8c584ae5db3983579211ddd7877ccd316679970d))

## [2.2.4](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.2.3...vlossom-v2.2.4) (2026-11-04)


### Bug Fixes

* **color-scheme:** resolve global 'none' to default theme ([#754](https://github.com/vlossom-ui/vlossom/issues/754)) ([78e1253](https://github.com/vlossom-ui/vlossom/commit/78e125337c07bbe2ff4ae077f5d25cc35c30d746))
* **VsGrid:** remove default height 100% ([#751](https://github.com/vlossom-ui/vlossom/issues/751)) ([4ed22d8](https://github.com/vlossom-ui/vlossom/commit/4ed22d8856dda22c76ca937bd1b74bac5cf66e56))
* **VsInnerScroll:** add default padding and color scheme ([#756](https://github.com/vlossom-ui/vlossom/issues/756)) ([6e3d08e](https://github.com/vlossom-ui/vlossom/commit/6e3d08ed3bff9c7a89a71fbb434138273a1b7c58))
* **VsSteps:** change step line contrast & scale outline ([#755](https://github.com/vlossom-ui/vlossom/issues/755)) ([761cd0a](https://github.com/vlossom-ui/vlossom/commit/761cd0a0735e6e08654eddeefb8791c7ad6d1775))
* **VsTable:** sync selectedItems with items and prevent recursive v-model updates ([#750](https://github.com/vlossom-ui/vlossom/issues/750)) ([c8d1690](https://github.com/vlossom-ui/vlossom/commit/c8d169049d27bbfc05eaa167b86060d717015fda))

## [2.2.3](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.2.2...vlossom-v2.2.3) (2026-10-23)


### Bug Fixes

* **vs-table:** preserve sorting with custom headers ([#723](https://github.com/vlossom-ui/vlossom/issues/723)) ([fc3a0f9](https://github.com/vlossom-ui/vlossom/commit/fc3a0f91b84e025df137e7ad3a2e47c6cadf14a1))
* **vs-tabs:** improve tab layout and prevent transient scrollbars ([#730](https://github.com/vlossom-ui/vlossom/issues/730)) ([1f5f68c](https://github.com/vlossom-ui/vlossom/commit/1f5f68c49d2db6037624f3793e90fc078b23a4fd))
* **VsAccordion:** add padding right on title slot ([#727](https://github.com/vlossom-ui/vlossom/issues/727)) ([a1cf18c](https://github.com/vlossom-ui/vlossom/commit/a1cf18c094d0fe6aadeec13c518738a20d63c71c))
* **VsSteps:** remove layered disabled style ([#728](https://github.com/vlossom-ui/vlossom/issues/728)) ([631da8c](https://github.com/vlossom-ui/vlossom/commit/631da8ca03b7244d4d46aaf0434a07c6da7bf0ef))

## [2.2.2](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.2.1...vlossom-v2.2.2) (2026-10-20)


### Bug Fixes

* **VsAccordion:** prevent toggle on keydown from inner elements ([#716](https://github.com/vlossom-ui/vlossom/issues/716)) ([4540e4a](https://github.com/vlossom-ui/vlossom/commit/4540e4acf7761d9bbefb979000df2d8e49c6f8e6))
* **VsTable:** page size select min-width ([#715](https://github.com/vlossom-ui/vlossom/issues/715)) ([ec1eaa1](https://github.com/vlossom-ui/vlossom/commit/ec1eaa11dd6d5d40191b1fd7c8697ebf9afa9460))

## [2.2.1](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.2.0...vlossom-v2.2.1) (2026-10-19)


### Bug Fixes

* **VsSteps:** change disabled step style & add animation on active step ([#701](https://github.com/vlossom-ui/vlossom/issues/701)) ([4a0fe02](https://github.com/vlossom-ui/vlossom/commit/4a0fe02d9c0be9fed21ee749425b05aa0462b18f))
* **VsTabs:** improve tabs animation ([#702](https://github.com/vlossom-ui/vlossom/issues/702)) ([5d3ed7e](https://github.com/vlossom-ui/vlossom/commit/5d3ed7e59cfbcba866288c0fa4e2c8113698adc8))

## [2.2.0](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.1.1...vlossom-v2.2.0) (2026-10-16)


### Features

* add loading prop to VsSelect, VsRadioSet and VsCheckboxSet ([#691](https://github.com/vlossom-ui/vlossom/issues/691)) ([8267247](https://github.com/vlossom-ui/vlossom/commit/826724732331db474bf5f5545ca099d0bca4a0b0))
* **color-scheme:** rename CSS custom properties for clarity ([#686](https://github.com/vlossom-ui/vlossom/issues/686)) ([da7a905](https://github.com/vlossom-ui/vlossom/commit/da7a9054e0125e469a9ca3a745c369c5b7b6d2c3))
* **input:** add emptyValue to input components and keep values until async options load ([#689](https://github.com/vlossom-ui/vlossom/issues/689)) ([e4edd46](https://github.com/vlossom-ui/vlossom/commit/e4edd4626d54129b36b758b6b6840b89a4271fbb))
* **VsDrawer:** push-container pushes only on md breakpoint above ([#666](https://github.com/vlossom-ui/vlossom/issues/666)) ([1bac8f2](https://github.com/vlossom-ui/vlossom/commit/1bac8f2e473d9d59fcb4e308b44ead607642210e))
* **VsGroupedList:** add virtual scroll and key-based focus for VsSelect ([#668](https://github.com/vlossom-ui/vlossom/issues/668)) ([c59fbf4](https://github.com/vlossom-ui/vlossom/commit/c59fbf488177e322157d1eef07acf326b41adf4f))
* **VsRender:** add string sanitizer ([#665](https://github.com/vlossom-ui/vlossom/issues/665)) ([caab1f7](https://github.com/vlossom-ui/vlossom/commit/caab1f7d453a69bb3a5d09334c7934fd29bf7a52))
* **VsTabs:** renewal vs-tabs design ([#694](https://github.com/vlossom-ui/vlossom/issues/694)) ([241a20f](https://github.com/vlossom-ui/vlossom/commit/241a20f3045d44eb0c3b99611e6d26107410151b))


### Bug Fixes

* **colors:** fix vs-image fallback color & update palette ([#684](https://github.com/vlossom-ui/vlossom/issues/684)) ([f44f599](https://github.com/vlossom-ui/vlossom/commit/f44f599c8db361a2624b1dc1ef976d9577176cdd))
* lint ([62e0b45](https://github.com/vlossom-ui/vlossom/commit/62e0b4514c150d99a1a513a39d4a2f868b8ee78f))
* **scroll-shadow:** change scroll-shadow color ([#667](https://github.com/vlossom-ui/vlossom/issues/667)) ([49bde19](https://github.com/vlossom-ui/vlossom/commit/49bde19778085b5f91676f9dad0a8a53e4d54a02))
* **VlossomOptions:** make reactive radiusRatio option ([#681](https://github.com/vlossom-ui/vlossom/issues/681)) ([8f83970](https://github.com/vlossom-ui/vlossom/commit/8f83970e635f3f1cac7a9c23058e81e626a5b1e9))
* **VsModal:** overlay control on modal unmount ([#672](https://github.com/vlossom-ui/vlossom/issues/672)) ([6bde38c](https://github.com/vlossom-ui/vlossom/commit/6bde38c8ecfab7896f3d959db5241dc7ece37c3a))
* **VsTable:** apply style-set font, alignment and background to cells ([#685](https://github.com/vlossom-ui/vlossom/issues/685)) ([58b34e0](https://github.com/vlossom-ui/vlossom/commit/58b34e0db9074d27463c18206e3e371601c61287))
* **VsTable:** compare item raw key on selectable table ([c8a5276](https://github.com/vlossom-ui/vlossom/commit/c8a52768322c964dc94293234f065b034d509479))
* **VsTable:** scope select-all to rendered rows ([#697](https://github.com/vlossom-ui/vlossom/issues/697)) ([3d01021](https://github.com/vlossom-ui/vlossom/commit/3d0102126d467d866485a94e6ece131c2ee8beb4))
* **VsTable:** table expand slot overflow ([f8af00a](https://github.com/vlossom-ui/vlossom/commit/f8af00a305ae331ba3cb2311683bdb386a172d0d))
* **VsThemeButton:** re-define button props ([#683](https://github.com/vlossom-ui/vlossom/issues/683)) ([8a7be44](https://github.com/vlossom-ui/vlossom/commit/8a7be442a508505989707eeb03f969f6d83a11c1))

## [2.1.1](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.1.0...vlossom-v2.1.1) (2026-09-30)


### Bug Fixes

* **VsTable:** fix debounced search ([#648](https://github.com/vlossom-ui/vlossom/issues/648)) ([1506503](https://github.com/vlossom-ui/vlossom/commit/15065030c2c166dea2aed72e524081fb9318cd60))

## [2.1.0](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.2...vlossom-v2.1.0) (2026-09-28)


### Features

* add messages option for message control ([#628](https://github.com/vlossom-ui/vlossom/issues/628)) ([94f252d](https://github.com/vlossom-ui/vlossom/commit/94f252d80cae1f24f5b1b4448a138422075e313f))
* **input:** add focus-placeholder prop to input components ([#590](https://github.com/vlossom-ui/vlossom/issues/590)) ([fb91f83](https://github.com/vlossom-ui/vlossom/commit/fb91f8332834e41f5df81e4e9cc634cb3b329dfb))
* **VsFileDrop:** validate min/max instead of rejecting files ([#635](https://github.com/vlossom-ui/vlossom/issues/635)) ([3e8798f](https://github.com/vlossom-ui/vlossom/commit/3e8798f9f6c37c863a975372c0e2f90ff8e50d5e))
* **VsFileInput:** create vs-file-input component ([#631](https://github.com/vlossom-ui/vlossom/issues/631)) ([36d788f](https://github.com/vlossom-ui/vlossom/commit/36d788f37a9a21a81889ab25fbf70869e0e7cde1))
* **VsShake:** create vs-shake directive ([#625](https://github.com/vlossom-ui/vlossom/issues/625)) ([cda72dc](https://github.com/vlossom-ui/vlossom/commit/cda72dc9c579655b49a42a49f6d5b57414e8b618))
* **VsTable:** rewrite vs-table component ([#644](https://github.com/vlossom-ui/vlossom/issues/644)) ([cb80b23](https://github.com/vlossom-ui/vlossom/commit/cb80b238db9f1d17e0f1b7456dfe7b650d030ecd))
* **VsTextarea:** add textarea header, footer slot ([#622](https://github.com/vlossom-ui/vlossom/issues/622)) ([494118a](https://github.com/vlossom-ui/vlossom/commit/494118ac5b2b2524e057ef5077181ae21f10679f))
* **VsVisibleRender:** remove visible-render from package ([#613](https://github.com/vlossom-ui/vlossom/issues/613)) ([7da43c9](https://github.com/vlossom-ui/vlossom/commit/7da43c99eaf7415659eb358f69b326a4a0d21e55))


### Bug Fixes

* **input-composable:** prevent echo emit (model-value prop update) ([#641](https://github.com/vlossom-ui/vlossom/issues/641)) ([65a35cf](https://github.com/vlossom-ui/vlossom/commit/65a35cf7d6d69569213eaf3a2165758287716a5a))
* **rules:** conditionally build defaultRules ([#633](https://github.com/vlossom-ui/vlossom/issues/633)) ([b99e61c](https://github.com/vlossom-ui/vlossom/commit/b99e61cdf7b32e45c64262204904d5a3a9fd52b5))
* **VsDrawer:** fixed -&gt; position=fixed prop change ([#642](https://github.com/vlossom-ui/vlossom/issues/642)) ([658da21](https://github.com/vlossom-ui/vlossom/commit/658da21e318f762f8986c16f3d8fc61fe8e4eacd))
* **VsSearchInput:** fix debounced search value ([#643](https://github.com/vlossom-ui/vlossom/issues/643)) ([a891a65](https://github.com/vlossom-ui/vlossom/commit/a891a654d6749690ccee5af782f023fdb81b2b12))
* **VsTable:** change table padding ([#632](https://github.com/vlossom-ui/vlossom/issues/632)) ([fc754a3](https://github.com/vlossom-ui/vlossom/commit/fc754a3e407511db768bfdb36c56bcfbdfb3d2f5))

## [2.0.2](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.1...vlossom-v2.0.2) (2026-09-01)


### Bug Fixes

* **VsTable:** fix toSearchText for class instance ([#615](https://github.com/vlossom-ui/vlossom/issues/615)) ([8fc7cd4](https://github.com/vlossom-ui/vlossom/commit/8fc7cd4b707ed68eb61a7165dbe75dbe7292aacd))

## [2.0.1](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0...vlossom-v2.0.1) (2026-08-26)


### Bug Fixes

* **colors:** update style & colors for v2.0.1 ([#607](https://github.com/vlossom-ui/vlossom/issues/607)) ([27f1a25](https://github.com/vlossom-ui/vlossom/commit/27f1a25012640e376b2f43db1651e28b2cf45887))
* **scroll-lock:** incorrect cond for detecting scrollbar ([#588](https://github.com/vlossom-ui/vlossom/issues/588)) ([5e51601](https://github.com/vlossom-ui/vlossom/commit/5e51601911465fea4d9d0e9eeefdab76c9efdf61))
* **tailwind:** add missing tailwindcss ([bc6a0a4](https://github.com/vlossom-ui/vlossom/commit/bc6a0a4f0f89a402e3b2c957afd44e98876487bc))
* **VsCheckbox:** match the checkbox interface and implementation ([#574](https://github.com/vlossom-ui/vlossom/issues/574)) ([c96bc34](https://github.com/vlossom-ui/vlossom/commit/c96bc341d3bb401baf6b26ccd47b39866e1a5f50))
* **VsImage:** fix image IntersectionObserver entries check ([#576](https://github.com/vlossom-ui/vlossom/issues/576)) ([9c2863d](https://github.com/vlossom-ui/vlossom/commit/9c2863dbd4a70fff757144d2bc584cc72f5a1da8))
* **VsLabelValue:** fix vs-label-value padding ([#575](https://github.com/vlossom-ui/vlossom/issues/575)) ([fb2ffe1](https://github.com/vlossom-ui/vlossom/commit/fb2ffe1903d519cb30e2b9f11876034712e7cea4))
* **VsSelect,VsRadioSet,VsCheckboxSet:** warn and reset invalid modelValue ([#593](https://github.com/vlossom-ui/vlossom/issues/593)) ([f670218](https://github.com/vlossom-ui/vlossom/commit/f67021811a99638bc2511a47838a53795e20e82a))
* **VsSelect:** add no options slot ([#602](https://github.com/vlossom-ui/vlossom/issues/602)) ([5347c80](https://github.com/vlossom-ui/vlossom/commit/5347c803bf1e0fdad51369a67146f72a75abf660))
* **VsSelect:** add offset option at scrollToItem ([#591](https://github.com/vlossom-ui/vlossom/issues/591)) ([4859c9f](https://github.com/vlossom-ui/vlossom/commit/4859c9f2f23f13fe961c433b4ff0d1a494562263))
* **VsSelect:** fill missing interfaces (open, close options) ([#573](https://github.com/vlossom-ui/vlossom/issues/573)) ([bcb6552](https://github.com/vlossom-ui/vlossom/commit/bcb65525dc6e4e37291d47a570e28f556ec66ad8))
* **VsSelect:** wrap overflowing option content ([#592](https://github.com/vlossom-ui/vlossom/issues/592)) ([135d2ec](https://github.com/vlossom-ui/vlossom/commit/135d2ecc2787ef20c02bd1f3b1b410cee107759e))
* **VsTable:** bind row key to item identity instead of row index ([#578](https://github.com/vlossom-ui/vlossom/issues/578)) ([e9f605c](https://github.com/vlossom-ui/vlossom/commit/e9f605cf2b2dc60905218fd44b019333397ff98e))
* **VsTable:** fix table hover border inset ([#569](https://github.com/vlossom-ui/vlossom/issues/569)) ([9b89527](https://github.com/vlossom-ui/vlossom/commit/9b895275d013f12bc36118e43e5af97c1e3d4578))
* **VsTable:** search rendered cell values and add search.extraKeys ([#599](https://github.com/vlossom-ui/vlossom/issues/599)) ([dd59e2d](https://github.com/vlossom-ui/vlossom/commit/dd59e2daadf99a1773ae1c8076e36b873ca8a216))
* **XIcon:** adjust xIcon size by prop size ([#571](https://github.com/vlossom-ui/vlossom/issues/571)) ([b6b71cb](https://github.com/vlossom-ui/vlossom/commit/b6b71cb06c56a872530120b8ab27bc8503d7e4b3))

## [2.0.0](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-beta.5...vlossom-v2.0.0) (2026-06-24)


### Features

* **colors:** add color tokens (soft, base, strong) & update state color ([#550](https://github.com/vlossom-ui/vlossom/issues/550)) ([2102383](https://github.com/vlossom-ui/vlossom/commit/21023833d0e70ee93a65c39bfda77db30338c436))
* **input:** add reset() and redefine changed as initial-value diff ([#555](https://github.com/vlossom-ui/vlossom/issues/555)) ([761ca5c](https://github.com/vlossom-ui/vlossom/commit/761ca5ce1cf37526199147aa7a5960dcb5e27758))
* **modal:** change modal-plugin close, clear, closeWithId interface ([#553](https://github.com/vlossom-ui/vlossom/issues/553)) ([04bd233](https://github.com/vlossom-ui/vlossom/commit/04bd233612fc90a7156e942f62331780510be9c4))
* **number-util:** add clamp utility for numeric value limits ([#530](https://github.com/vlossom-ui/vlossom/issues/530)) ([3e97581](https://github.com/vlossom-ui/vlossom/commit/3e97581f61b4ee806033e7d2bdd597b259ba9ad8))
* **VsDatePicker:** add placeholder + key binding ([#529](https://github.com/vlossom-ui/vlossom/issues/529)) ([6c4b7f9](https://github.com/vlossom-ui/vlossom/commit/6c4b7f9bcb880efec7269ec0d30760ec4bea52f4))
* **VsFileDrop:** add 'clear' event to emit previously selected files… ([#547](https://github.com/vlossom-ui/vlossom/issues/547)) ([73350fb](https://github.com/vlossom-ui/vlossom/commit/73350fb2940313084a40d95b69d6ebb83d121ef1))
* **VsImage:** add fallback slot ([#508](https://github.com/vlossom-ui/vlossom/issues/508)) ([994cdbe](https://github.com/vlossom-ui/vlossom/commit/994cdbe82243c7bef9365df983bee523ad6fb25c))
* **VsTable:** add expand, collapse methods ([#534](https://github.com/vlossom-ui/vlossom/issues/534)) ([74801ff](https://github.com/vlossom-ui/vlossom/commit/74801ff1b203fc9cbe03ed10e41bc254a86eab59))
* **VsTable:** change row hover style ([#542](https://github.com/vlossom-ui/vlossom/issues/542)) ([519a3a0](https://github.com/vlossom-ui/vlossom/commit/519a3a05d93a7f8c56b741b4063cc41a20213406))


### Bug Fixes

* **click:** remove invalid preventDefault from click event ([#523](https://github.com/vlossom-ui/vlossom/issues/523)) ([933b092](https://github.com/vlossom-ui/vlossom/commit/933b0921c381144dce9e58376afe506a2138007a))
* **escClose:** change escClose default value & fix plugin escClose event binding ([#544](https://github.com/vlossom-ui/vlossom/issues/544)) ([b875555](https://github.com/vlossom-ui/vlossom/commit/b8755559c74873f6634351e69315f7a8ab68ad84))
* **VsBlock,VsExpandable:** remove content bg color ([#524](https://github.com/vlossom-ui/vlossom/issues/524)) ([01be18d](https://github.com/vlossom-ui/vlossom/commit/01be18dfe2aca19ddb45e15e05e561c9361278a5))
* **VsInput:** fix input prepend, append font color ([#526](https://github.com/vlossom-ui/vlossom/issues/526)) ([c71ba37](https://github.com/vlossom-ui/vlossom/commit/c71ba37037a48526c84c2e46efc85fe980443a4b))
* **VsLabelValue:** add vertical padding + refactoring css ([#527](https://github.com/vlossom-ui/vlossom/issues/527)) ([42f4742](https://github.com/vlossom-ui/vlossom/commit/42f4742ed1b7750a759c64dd2a3f11a99636872c))
* **VsSelect:** fix vs-select issues ([#525](https://github.com/vlossom-ui/vlossom/issues/525)) ([be51eea](https://github.com/vlossom-ui/vlossom/commit/be51eea528772136c9344f07be25badabee7eab6))
* **VsSelect:** stop event bubbling at options slots ([#546](https://github.com/vlossom-ui/vlossom/issues/546)) ([078ec4f](https://github.com/vlossom-ui/vlossom/commit/078ec4f9ce355da48c9d2f59bbcdbbca6f443416))
* **VsTable:** fix column styles & fix vs-visible-render usage ([#558](https://github.com/vlossom-ui/vlossom/issues/558)) ([d0ed07f](https://github.com/vlossom-ui/vlossom/commit/d0ed07f8835744100df6a83c12869068685e1d88))
* **VsTable:** fix table pagination, reactivity issues ([#537](https://github.com/vlossom-ui/vlossom/issues/537)) ([20486a6](https://github.com/vlossom-ui/vlossom/commit/20486a66f53e82fd60f5c1bea036edacf260a5b8))
* **VsTabs:** prevent indicator sub-pixel overflow ([#541](https://github.com/vlossom-ui/vlossom/issues/541)) ([fd954b2](https://github.com/vlossom-ui/vlossom/commit/fd954b2908e3061d78646604c482c86d9a29f1c9))

## [2.0.0-beta.5](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-beta.4...vlossom-v2.0.0-beta.5) (2026-05-28)


### Features

* **Icons:** apply Lucide Icons ([#475](https://github.com/vlossom-ui/vlossom/issues/475)) ([36348e5](https://github.com/vlossom-ui/vlossom/commit/36348e597aa51d25c6fa8abf620d4de42bfd0576))
* **list-index-selector:** change index select spec ([#462](https://github.com/vlossom-ui/vlossom/issues/462)) ([226ec5b](https://github.com/vlossom-ui/vlossom/commit/226ec5bec455fdcaf3a92d9fafb73e06078fae3a))
* **modal-plugin:** support componentProps for rendered components ([#478](https://github.com/vlossom-ui/vlossom/issues/478)) ([017e89c](https://github.com/vlossom-ui/vlossom/commit/017e89c7bfe4093381699465dc77bb2aa47937f6))
* **size:** add size prop on components ([#497](https://github.com/vlossom-ui/vlossom/issues/497)) ([7d8e8c8](https://github.com/vlossom-ui/vlossom/commit/7d8e8c896c6a37e3d00380e09f2a537b5811173f))
* **VsDatePicker:** create vs-date-picker component ([#465](https://github.com/vlossom-ui/vlossom/issues/465)) ([2d34b5a](https://github.com/vlossom-ui/vlossom/commit/2d34b5a3128708b1176c6f639ca4aedfe1eeb3ad))
* **VsImage, package:** add default fallback UI and update version in package.json ([#491](https://github.com/vlossom-ui/vlossom/issues/491)) ([94566da](https://github.com/vlossom-ui/vlossom/commit/94566da540ca8a1c2f5c76a98b516f9e6df86730))
* **VsSteps:** update vs-steps focused style ([91b4ef2](https://github.com/vlossom-ui/vlossom/commit/91b4ef291e4aa94d420554690bfae773588cc460))
* **VsTable:** add pagination style-set ([#485](https://github.com/vlossom-ui/vlossom/issues/485)) ([6c4882d](https://github.com/vlossom-ui/vlossom/commit/6c4882d5fed14c44b38a9e7d84f3910479f3f478))
* **VsTabs, VsSteps:** add visible keyboard focus indicators ([#464](https://github.com/vlossom-ui/vlossom/issues/464)) ([d517847](https://github.com/vlossom-ui/vlossom/commit/d51784755c7df2dc4cac13ac3e81214fe05fbe3f))
* **VsTooltip:** support slot-based tooltip trigger ([#463](https://github.com/vlossom-ui/vlossom/issues/463)) ([4c180cd](https://github.com/vlossom-ui/vlossom/commit/4c180cd87d6a01ca01f1c56774f91edc3437553e))


### Bug Fixes

* add min-width on buttons of plugins (confirm, alert, prompt) ([#498](https://github.com/vlossom-ui/vlossom/issues/498)) ([b6a7e01](https://github.com/vlossom-ui/vlossom/commit/b6a7e01b5047f90576481255b7fca3f3a0bd7d1f))
* **OverlayApp:** fix overlay app context injection ([#477](https://github.com/vlossom-ui/vlossom/issues/477)) ([f20b090](https://github.com/vlossom-ui/vlossom/commit/f20b0900d09d39f9f9f7ff703825a19c3c1c7be7))
* **VsFileDrop:** add file equal check ([#492](https://github.com/vlossom-ui/vlossom/issues/492)) ([7a1820a](https://github.com/vlossom-ui/vlossom/commit/7a1820a01bb5015296d79f0926813bcf18f27c4e))
* **VsModal:** fix modal component reactivity ([#486](https://github.com/vlossom-ui/vlossom/issues/486)) ([db283d4](https://github.com/vlossom-ui/vlossom/commit/db283d425a30f665a1dab0f3b5fd896bb5dca822))
* **VsSelect:** remove default options height ([#488](https://github.com/vlossom-ui/vlossom/issues/488)) ([21edeea](https://github.com/vlossom-ui/vlossom/commit/21edeea68a22ece49d0a18d5734a953da21d97ef))
* **VsTable:** preserve custom pageSizeOptions with infinity value ([#499](https://github.com/vlossom-ui/vlossom/issues/499)) ([007f25e](https://github.com/vlossom-ui/vlossom/commit/007f25edc06fe5bf8056a3105bbb53e6d5c4d5f5))
* **VsTable:** remove asterisk style in vs-table ([#476](https://github.com/vlossom-ui/vlossom/issues/476)) ([268d612](https://github.com/vlossom-ui/vlossom/commit/268d6126b62db9ef03fd9500f9e41c28f173bb83))
* **VsTabs:** sync indicator after tabs update ([#495](https://github.com/vlossom-ui/vlossom/issues/495)) ([9d4f36d](https://github.com/vlossom-ui/vlossom/commit/9d4f36da76e026f211a38b5c3f5bdfba0e59866a))

## [2.0.0-beta.4](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-beta.3...vlossom-v2.0.0-beta.4) (2026-05-14)


### Features

* **style-set:** restructure component style-sets to new convention ([#446](https://github.com/vlossom-ui/vlossom/issues/446)) ([#455](https://github.com/vlossom-ui/vlossom/issues/455)) ([11a47f2](https://github.com/vlossom-ui/vlossom/commit/11a47f2eaf34d2b4e629ea83ad41c8007a7db17a))
* **vite.config:** add Prettier formatting for .d.ts files ([#451](https://github.com/vlossom-ui/vlossom/issues/451)) ([fa7a879](https://github.com/vlossom-ui/vlossom/commit/fa7a8799ce6d4579c788f482935c81c865b70fc0))
* **VsLayout:** add layout prop on vs-layout children ([#434](https://github.com/vlossom-ui/vlossom/issues/434)) ([0c469e2](https://github.com/vlossom-ui/vlossom/commit/0c469e2f021f460b956831eb74c51028fe7a1fe7))
* **VsModal:** add beforeClose hook to abort modal close ([#435](https://github.com/vlossom-ui/vlossom/issues/435)) ([6b85415](https://github.com/vlossom-ui/vlossom/commit/6b85415ce1e5392426e764eb808e688ada475e7d))
* **VsSwitch:** update switch button layout and visibility ([#454](https://github.com/vlossom-ui/vlossom/issues/454)) ([2a45e7d](https://github.com/vlossom-ui/vlossom/commit/2a45e7d4a7d23cc438bf4d02c723aef62189be8f))
* **VsTable:** add click-row event and transform typing ([#447](https://github.com/vlossom-ui/vlossom/issues/447)) ([ffc4afc](https://github.com/vlossom-ui/vlossom/commit/ffc4afc14c053605fdb410bc90f8ef9cba498cf1))
* **VsTable:** modify 'slots' and color-scheme propagation ([#428](https://github.com/vlossom-ui/vlossom/issues/428)) ([d7c1e4c](https://github.com/vlossom-ui/vlossom/commit/d7c1e4c3bd63e3a60b7faaf1670a980be70b999f))


### Bug Fixes

* replace deprecated small prop with size on VsButton/VsChip usages ([#438](https://github.com/vlossom-ui/vlossom/issues/438)) ([d011174](https://github.com/vlossom-ui/vlossom/commit/d01117427e2043c7fdaf5679f9d1596019e67293))
* **vs-input:** improve autofill and clear button focus styles ([#457](https://github.com/vlossom-ui/vlossom/issues/457)) ([8eaaef2](https://github.com/vlossom-ui/vlossom/commit/8eaaef226fa1fd67b4853a15493be95144e0b4a3))
* **VsSelect:** fix vs-select clear button v-if condition ([#436](https://github.com/vlossom-ui/vlossom/issues/436)) ([4078af3](https://github.com/vlossom-ui/vlossom/commit/4078af304149f3b12dba98c66df43aa087d1b519))
* **VsSelect:** forward color-scheme to chips in multiple mode ([#433](https://github.com/vlossom-ui/vlossom/issues/433)) ([5bdabda](https://github.com/vlossom-ui/vlossom/commit/5bdabda87f41fa993c446ec2eaadd1f967937c77))
* **VsTable:** hide pagination block entirely when there are no items ([#439](https://github.com/vlossom-ui/vlossom/issues/439)) ([69ffe2d](https://github.com/vlossom-ui/vlossom/commit/69ffe2d7a77de8778d34a7865b5d796839f6e56d))
* **VsTable:** shrink expand button when dense ([3207bfc](https://github.com/vlossom-ui/vlossom/commit/3207bfc21e9fa78d5fd9973cfa437e443390ccbc))
* **VsTable:** support literal column key values in slot names ([#432](https://github.com/vlossom-ui/vlossom/issues/432)) ([7c5f022](https://github.com/vlossom-ui/vlossom/commit/7c5f02201d16a29d07cfb31ae7a8ca1168cd986a))

## [2.0.0-beta.3](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-beta.2...vlossom-v2.0.0-beta.3) (2026-04-28)

### Features

* **package:** update packages & settings ([f84e8bc](https://github.com/vlossom-ui/vlossom/commit/f84e8bcc97bf54ebdaee53d6412d005c01fff8df))

### Bug Fixes

* **storybook:** fix storybook build ([a30bc2c](https://github.com/vlossom-ui/vlossom/commit/a30bc2cb78e9a7c91568d0a3e06815c13854e12b))
* **test:** fix test setting ([00a6fbe](https://github.com/vlossom-ui/vlossom/commit/00a6fbe541e57b7285c525d3a9b06f5054e2b0c5))
* **vite:** downgrade vite 8 -&gt; vite 7 (for dts) ([97feb69](https://github.com/vlossom-ui/vlossom/commit/97feb69d40799194a60a280a7722ac376b9f3bf9))
* **VsAvatar:** fix build warning(::deep) ([7de55b7](https://github.com/vlossom-ui/vlossom/commit/7de55b739f65211cedeae11c642f1e9f06feeb66))
* **VsTable:** move type guard functions from types.ts ([34b3caf](https://github.com/vlossom-ui/vlossom/commit/34b3caf37db02f32aa71e75e7f4f9f7fd6ebd743))

## [2.0.0-beta.2](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-beta.1...vlossom-v2.0.0-beta.2) (2026-04-27)

### Features

* **VsSelect:** change initial focus with search option ([#407](https://github.com/vlossom-ui/vlossom/issues/407)) ([3e9472f](https://github.com/vlossom-ui/vlossom/commit/3e9472fa1412144d380e31db7adc375a81670028))
* **VsTable, util:** add 'crush' util and refine table search ([#383](https://github.com/vlossom-ui/vlossom/issues/383)) ([4ebf8fd](https://github.com/vlossom-ui/vlossom/commit/4ebf8fd798cd64c0314738faae13a4bd5ade4a28))
* **VsTable:** add table toolbar slot & clean up vs-table styles with class names ([#412](https://github.com/vlossom-ui/vlossom/issues/412)) ([5c0e662](https://github.com/vlossom-ui/vlossom/commit/5c0e662158635859be7419ee1deb061b0a9ff119))

### Bug Fixes

* **colors:** refine colors & component styles ([#419](https://github.com/vlossom-ui/vlossom/issues/419)) ([6c323fa](https://github.com/vlossom-ui/vlossom/commit/6c323fa21f083f38f764379b396fab59b686c5c7))
* **style:** update components style for beta.2 ([#384](https://github.com/vlossom-ui/vlossom/issues/384)) ([51cceab](https://github.com/vlossom-ui/vlossom/commit/51cceab0c93cd270a23ff3e97bf26a6bbd9e4485))
* **VsButton:** fix vs-loading color on primary ([#408](https://github.com/vlossom-ui/vlossom/issues/408)) ([9801262](https://github.com/vlossom-ui/vlossom/commit/9801262dc4d8d9c6b502e7cf25fd118353f79d47))
* **VsForm:** fix form method return type ([#418](https://github.com/vlossom-ui/vlossom/issues/418)) ([1621700](https://github.com/vlossom-ui/vlossom/commit/1621700fe46a326f564a3840e999cba99094478e))
* **VsLabelValue:** remove flex basis ([#409](https://github.com/vlossom-ui/vlossom/issues/409)) ([8457858](https://github.com/vlossom-ui/vlossom/commit/8457858e3d118c286f3e8c294922b93e0b69b102))
* **VsTable:** fix wrong type and prevent stale UI state rendering ([#414](https://github.com/vlossom-ui/vlossom/issues/414)) ([702665d](https://github.com/vlossom-ui/vlossom/commit/702665df83feb70c4ade4c1ba3ea86b0eeaeb358))
* **VsTabs:** fix VsTabs divider style bug ([#417](https://github.com/vlossom-ui/vlossom/issues/417)) ([6b77621](https://github.com/vlossom-ui/vlossom/commit/6b776219ab019fd1c7b0eb557c9d3763d05ad0e6))
* **VsVisibleRender:** remove incorrectly exposed return value ([#387](https://github.com/vlossom-ui/vlossom/issues/387)) ([f17df2b](https://github.com/vlossom-ui/vlossom/commit/f17df2bf297db3215bfe2f6f97daf6074ccd6a2f))

## [2.0.0-beta.1](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-alpha...vlossom-v2.0.0-beta.1) (2026-03-23)

### Features

* **directives:** add `scroll-shadow` directive ([#369](https://github.com/vlossom-ui/vlossom/issues/369)) ([34df9a0](https://github.com/vlossom-ui/vlossom/commit/34df9a0d1e870cfc0888710656cfe2be9bba9771))

### Bug Fixes

* **component:** HTML string parsing error and update docs for specifications ([#372](https://github.com/vlossom-ui/vlossom/issues/372)) ([0cd0fe2](https://github.com/vlossom-ui/vlossom/commit/0cd0fe2eac033d642b3fdd6f9499a94a402de79a))
* **components:** resolve issues in VsTable and VsCheckbox ([#371](https://github.com/vlossom-ui/vlossom/issues/371)) ([d5c373f](https://github.com/vlossom-ui/vlossom/commit/d5c373f1a78c91b1066a970b1da12bb3c821d0b7))
* **scroll-shadow:** remove verify warning ([4becf7d](https://github.com/vlossom-ui/vlossom/commit/4becf7dda717267a9909506708661836ec0f634e))
* **test:** remove wrong test ([4adb946](https://github.com/vlossom-ui/vlossom/commit/4adb946c0299263253838360d0d28ec1f7d62b0e))
* **VsDrawer:** add missing layout-responsive action ([#377](https://github.com/vlossom-ui/vlossom/issues/377)) ([b6b4c7a](https://github.com/vlossom-ui/vlossom/commit/b6b4c7a433316d88f3ab0ce150380d917ebaca5e))
* **VsRender:** trim htmlString ([#375](https://github.com/vlossom-ui/vlossom/issues/375)) ([97c54e6](https://github.com/vlossom-ui/vlossom/commit/97c54e6e9ac56f173d65f1ddcac2b187ccc9d3b1))
* **VsTable/types:** introduce IsAny type utility for improved type checks ([5ee452e](https://github.com/vlossom-ui/vlossom/commit/5ee452ed99c4c0fac376ab7bbba93d7562512c1f))
* **VsTable:** change `item` prop type declaration for user experience ([5ee452e](https://github.com/vlossom-ui/vlossom/commit/5ee452ed99c4c0fac376ab7bbba93d7562512c1f))
* **VsTable:** change state background color ([#374](https://github.com/vlossom-ui/vlossom/issues/374)) ([4cda1e1](https://github.com/vlossom-ui/vlossom/commit/4cda1e17df5ac03a387476e02abf747aa78ed08b))
* **VsTable:** enhance slot bindings in table components for improved data access ([8ae50b3](https://github.com/vlossom-ui/vlossom/commit/8ae50b3827d5717d942d3ad10522d1c2e6b1d25a))
* **VsTable:** update color scheme injection to use ComputedRef for component state reactivty ([cd66498](https://github.com/vlossom-ui/vlossom/commit/cd66498e47aa81a9ae3ddb3d6b798ec01546d2ed))
* **VsTable:** width, minWdith, maxWidth in ColumnDef are not applied ([de74762](https://github.com/vlossom-ui/vlossom/commit/de74762f79a7a1d928db1479c6005a905990f741))

## [2.0.0-alpha](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-alpha...vlossom-v2.0.0-alpha) (2026-03-11)

### Bug Fixes

* refresh PR merge state ([858f6e4](https://github.com/vlossom-ui/vlossom/commit/858f6e44bd41366499dd8493a17ee6438616f86e))
* refresh PR merge state relase please ([7a4e113](https://github.com/vlossom-ui/vlossom/commit/7a4e113d1632a0e108fe15827376e571dcb17880))

## [2.0.0-alpha](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-alpha...vlossom-v2.0.0-alpha) (2026-03-11)

### Bug Fixes

* refresh PR merge state ([858f6e4](https://github.com/vlossom-ui/vlossom/commit/858f6e44bd41366499dd8493a17ee6438616f86e))

## [2.0.0-alpha](https://github.com/vlossom-ui/vlossom/compare/vlossom-v2.0.0-alpha...vlossom-v2.0.0-alpha) (2026-03-11)

### Features

* **AlertPlugin:** create alert plugin for vlossom framework ([#200](https://github.com/vlossom-ui/vlossom/issues/200)) ([86166c0](https://github.com/vlossom-ui/vlossom/commit/86166c09c6cfa004fe0d914669ac26be6e853975))
* **ARIA:** remove aria-labels ([#154](https://github.com/vlossom-ui/vlossom/issues/154)) ([29f9c16](https://github.com/vlossom-ui/vlossom/commit/29f9c168f2119c3977a34bd752d7adda53cfaf9c))
* **color-scheme:** create color-scheme composable ([#63](https://github.com/vlossom-ui/vlossom/issues/63)) ([534c4bd](https://github.com/vlossom-ui/vlossom/commit/534c4bd262f6863b7365feeb06cb15364f524919))
* **colors:** add colors (from tailwind) & color-scheme ([#66](https://github.com/vlossom-ui/vlossom/issues/66)) ([8e80dfd](https://github.com/vlossom-ui/vlossom/commit/8e80dfdcc7ab50ae8fa4983440a03f164928877b))
* **ConfirmPlugin:** create vs-confirm component & confirm-plugin ([#176](https://github.com/vlossom-ui/vlossom/issues/176)) ([68961fb](https://github.com/vlossom-ui/vlossom/commit/68961fb8ec52f0c45aa936894e1e5c80501cd78f))
* **focusable:** create focusable-composable ([#280](https://github.com/vlossom-ui/vlossom/issues/280)) ([0d25ed6](https://github.com/vlossom-ui/vlossom/commit/0d25ed6dd88f0925491ea4ae98d3e602447bc733))
* **init:** Initialize vlossom project ([#1](https://github.com/vlossom-ui/vlossom/issues/1)) ([2cacd4d](https://github.com/vlossom-ui/vlossom/commit/2cacd4d2d4d15cce37544ae67927495949091530))
* **input-composable:** add input-composable (rules, messages, form) ([#131](https://github.com/vlossom-ui/vlossom/issues/131)) ([d8b5fa3](https://github.com/vlossom-ui/vlossom/commit/d8b5fa3da42fb3ac61c818d1d0f0502bef941b47))
* **OptionsStore:** add validation to clamp radiusRatio value between 0 and 1 ([#226](https://github.com/vlossom-ui/vlossom/issues/226)) ([3e46507](https://github.com/vlossom-ui/vlossom/commit/3e46507d9df78906c53045527fee25ca8cd2dcb3))
* **playground:** renewal Playground ([#265](https://github.com/vlossom-ui/vlossom/issues/265)) ([793d192](https://github.com/vlossom-ui/vlossom/commit/793d1926a255796358998b5bae9a6a58ce3b1603))
* **PromptPlugin:** create prompt plugin for vlossom framework ([#199](https://github.com/vlossom-ui/vlossom/issues/199)) ([19a10a5](https://github.com/vlossom-ui/vlossom/commit/19a10a54267db9049d5b3b14a4315d8e18eef6fa))
* **scroll-lock:** expose scroll-lock composable & remove scroll-lock props ([#242](https://github.com/vlossom-ui/vlossom/issues/242)) ([ea2c032](https://github.com/vlossom-ui/vlossom/commit/ea2c0321311217dde1d8d47ac721a15aabb99815))
* **style-set:** add style-set composable ([#72](https://github.com/vlossom-ui/vlossom/issues/72)) ([54a283d](https://github.com/vlossom-ui/vlossom/commit/54a283d3edd79370bd7b3d61bf8ccbc01c759336))
* **style-set:** create common style-set type ([#115](https://github.com/vlossom-ui/vlossom/issues/115)) ([290a50f](https://github.com/vlossom-ui/vlossom/commit/290a50fd94e47950c995c5908407223a9e47ef53))
* **style-set:** re-arrange style-sets ([#152](https://github.com/vlossom-ui/vlossom/issues/152)) ([e116b9c](https://github.com/vlossom-ui/vlossom/commit/e116b9c19ccd0fa29d25cc86b2802cda42210837))
* **style-set:** upgrade style-set interface ([#303](https://github.com/vlossom-ui/vlossom/issues/303)) ([4dca150](https://github.com/vlossom-ui/vlossom/commit/4dca150a8b4ce84c8577dfcf104b26fb4bdcda98))
* **theme:** add toggle theme function (vs-dark class) ([#69](https://github.com/vlossom-ui/vlossom/issues/69)) ([7243358](https://github.com/vlossom-ui/vlossom/commit/724335817ff89cb1943ef5a4f35d34eb332ca9a4))
* **vs-tabs:** add line styleSet variable ([#337](https://github.com/vlossom-ui/vlossom/issues/337)) ([80f92b1](https://github.com/vlossom-ui/vlossom/commit/80f92b19f560306ea3551bf45edd310840a0bad0))
* **VsAccordion:** create vs-accordion, vs-expandable component ([#119](https://github.com/vlossom-ui/vlossom/issues/119)) ([6331a5e](https://github.com/vlossom-ui/vlossom/commit/6331a5eef3a202422cd7482fded5ac4e7ccedb54))
* **VsAvatar:** create vs-avatar component ([#97](https://github.com/vlossom-ui/vlossom/issues/97)) ([e985a22](https://github.com/vlossom-ui/vlossom/commit/e985a22a1ecd1788c2035143c49db55d3295ed4d))
* **VsBar:** create vs-bar, vs-header, vs-footer components ([#114](https://github.com/vlossom-ui/vlossom/issues/114)) ([fa8cb4d](https://github.com/vlossom-ui/vlossom/commit/fa8cb4ddcbdc0be4a8daba8a01ddca957542c4bd))
* **VsBlock:** add size props (width style-set, height props) ([#249](https://github.com/vlossom-ui/vlossom/issues/249)) ([5ae41fb](https://github.com/vlossom-ui/vlossom/commit/5ae41fbd0dbbde1a4c6af61c5d23ce4cce8afd62))
* **VsBlock:** create vs-block component ([#128](https://github.com/vlossom-ui/vlossom/issues/128)) ([13b9b70](https://github.com/vlossom-ui/vlossom/commit/13b9b7049843f7a802d6d1d1385be2d062b7f62b))
* **VsButton, VsChip, VsMessage:** add size prop to VsButton, VsChip, and VsMessage components ([#275](https://github.com/vlossom-ui/vlossom/issues/275)) ([d6230dd](https://github.com/vlossom-ui/vlossom/commit/d6230dd79fc345bc57075e3a1e07f1e63245f1aa))
* **VsButton:** create vs-button component ([#110](https://github.com/vlossom-ui/vlossom/issues/110)) ([666c0e6](https://github.com/vlossom-ui/vlossom/commit/666c0e6a4f1710e4b5985bbe515697c54461d735))
* **VsCheckbox:** create vs-checkbox component ([#142](https://github.com/vlossom-ui/vlossom/issues/142)) ([a523bf2](https://github.com/vlossom-ui/vlossom/commit/a523bf204da00adf3b645aa00eba01b0203ff093))
* **VsCheckboxSet:** create vs-checkbox-set component ([#156](https://github.com/vlossom-ui/vlossom/issues/156)) ([a1eb9a6](https://github.com/vlossom-ui/vlossom/commit/a1eb9a6cfb1d5ea780ec7802fc2650e34b6cb8b3))
* **VsChip:** create vs-chip component ([#139](https://github.com/vlossom-ui/vlossom/issues/139)) ([0c7f530](https://github.com/vlossom-ui/vlossom/commit/0c7f53040c05fc063381e4e913aac4571b5cb127))
* **VsContainer:** create vs-container component ([#111](https://github.com/vlossom-ui/vlossom/issues/111)) ([accd867](https://github.com/vlossom-ui/vlossom/commit/accd867c493d7b41f5e0fd5abe0a889ac1cc5265))
* **VsDimmed:** create vs-dimmed component ([#161](https://github.com/vlossom-ui/vlossom/issues/161)) ([f1e641e](https://github.com/vlossom-ui/vlossom/commit/f1e641e9a27249f744ff54a2835e25eb8a907790))
* **VsDivider:** create vs-divider component ([#109](https://github.com/vlossom-ui/vlossom/issues/109)) ([d0f7e0f](https://github.com/vlossom-ui/vlossom/commit/d0f7e0f1b160e44e0d5b35dcfc55a653bf93ef00))
* **VsDrawer:** create vs-drawer component ([#124](https://github.com/vlossom-ui/vlossom/issues/124)) ([5a1aad6](https://github.com/vlossom-ui/vlossom/commit/5a1aad6a648c3ced4efa5f3fd45cd6c8eb27c97e))
* **VsFileDrop:** create vs-file-drop component ([#169](https://github.com/vlossom-ui/vlossom/issues/169)) ([b81bf6e](https://github.com/vlossom-ui/vlossom/commit/b81bf6e53db0e39e4f49a93ed9376d83d8816d04))
* **VsFloating:** create vs-floating component ([#254](https://github.com/vlossom-ui/vlossom/issues/254)) ([ed2d5f4](https://github.com/vlossom-ui/vlossom/commit/ed2d5f4d5f19fb0566e7e45a1c6f3255f0b24b8e))
* **VsFocusTrap:** create vs-focus-trap component ([#103](https://github.com/vlossom-ui/vlossom/issues/103)) ([a09d0f4](https://github.com/vlossom-ui/vlossom/commit/a09d0f40e3ed9a103403d338135ddbfd797667ff))
* **VsForm:** create vs-form component ([#113](https://github.com/vlossom-ui/vlossom/issues/113)) ([b16f168](https://github.com/vlossom-ui/vlossom/commit/b16f1681832be7883f8573ac75bccfea7b0b282d))
* **VsGrid:** create vs-grid component ([#96](https://github.com/vlossom-ui/vlossom/issues/96)) ([1682aaf](https://github.com/vlossom-ui/vlossom/commit/1682aaf284651ca76fd59d7f8b53640605aad279))
* **VsGroupedList:** change vs-options to vs-grouped-list ([#273](https://github.com/vlossom-ui/vlossom/issues/273)) ([54fd116](https://github.com/vlossom-ui/vlossom/commit/54fd116739111795119058c2558302ef418dfc0c))
* **VsImage:** create vs-image component ([#108](https://github.com/vlossom-ui/vlossom/issues/108)) ([78dcfcb](https://github.com/vlossom-ui/vlossom/commit/78dcfcb741d98d395010b00d37093d74b9c601c5))
* **VsIndexView:** create vs-index-view component ([#118](https://github.com/vlossom-ui/vlossom/issues/118)) ([585ddf5](https://github.com/vlossom-ui/vlossom/commit/585ddf521c550f6378c4dd2aabd43d460596f01e))
* **VsInfiniteScroll:** add scrollTo method & remove initialIndex prop ([#198](https://github.com/vlossom-ui/vlossom/issues/198)) ([23feee4](https://github.com/vlossom-ui/vlossom/commit/23feee4457c3cc0285b539dd22c272ca949a7907))
* **VsInfiniteScroll:** create vs-infinite-scroll component ([#190](https://github.com/vlossom-ui/vlossom/issues/190)) ([6f7758f](https://github.com/vlossom-ui/vlossom/commit/6f7758f45b20929f9456d7270f368956a2a509a1))
* **VsInnerScroll:** create vs-inner-scroll component ([#112](https://github.com/vlossom-ui/vlossom/issues/112)) ([d734515](https://github.com/vlossom-ui/vlossom/commit/d734515bfded15298c4ef18ae3a293afd4c03ca0))
* **VsInput:** add wrapper style set to VsInputStyleSet interface ([#158](https://github.com/vlossom-ui/vlossom/issues/158)) ([8a22ae5](https://github.com/vlossom-ui/vlossom/commit/8a22ae50e10c860a9616d4b352bd8c96479fadff))
* **VsInput:** create vs-input component ([#155](https://github.com/vlossom-ui/vlossom/issues/155)) ([d9ca25e](https://github.com/vlossom-ui/vlossom/commit/d9ca25e33c1f0d3abb1573afd42f213300a7259f))
* **VsInputWrapper:** change label render condition ([#145](https://github.com/vlossom-ui/vlossom/issues/145)) ([1456cfe](https://github.com/vlossom-ui/vlossom/commit/1456cfe21dda1587852617494da5382b02a97ab0))
* **VsInputWrapper:** create vs-input-wrapper component ([#133](https://github.com/vlossom-ui/vlossom/issues/133)) ([2094642](https://github.com/vlossom-ui/vlossom/commit/2094642c3a173f9884390503c727bc6cadda94c2))
* **VsLabelValue:** add vertical, responsive props ([#339](https://github.com/vlossom-ui/vlossom/issues/339)) ([1471fd8](https://github.com/vlossom-ui/vlossom/commit/1471fd806d3eb012ab88c91f1fa087d8d7ab59d1))
* **VsLabelValue:** create vs-label-value component ([#127](https://github.com/vlossom-ui/vlossom/issues/127)) ([edb2f7d](https://github.com/vlossom-ui/vlossom/commit/edb2f7d0cf0e53c0a67ba0d165776e0c7a46a870))
* **VsLayout:** create vs-layout component ([#101](https://github.com/vlossom-ui/vlossom/issues/101)) ([67b1ef2](https://github.com/vlossom-ui/vlossom/commit/67b1ef231b26d6be7ca04e3be28f30bbfcdf327c))
* **VsLoading:** create vs-loading component ([#100](https://github.com/vlossom-ui/vlossom/issues/100)) ([68ffc7b](https://github.com/vlossom-ui/vlossom/commit/68ffc7bc9962508bae07b73e70475cdd15d0a641))
* **VsMesssage:** create vs-message component ([#132](https://github.com/vlossom-ui/vlossom/issues/132)) ([e535061](https://github.com/vlossom-ui/vlossom/commit/e535061595e253f7faedff5367ca2de712419e57))
* **VsModal:** create vs-modal, vs-modal-view, vs-modal-node component & modal plugin ([#171](https://github.com/vlossom-ui/vlossom/issues/171)) ([faa92d1](https://github.com/vlossom-ui/vlossom/commit/faa92d1fa1ec933a9b4625549f9ffb05d5447ed0))
* **VsOptions:** create vs-options component ([#257](https://github.com/vlossom-ui/vlossom/issues/257)) ([9ccebb3](https://github.com/vlossom-ui/vlossom/commit/9ccebb3a4a5421ef51cf472b52edd8b9d7a184c5))
* **VsPage:** create vs-page component ([#125](https://github.com/vlossom-ui/vlossom/issues/125)) ([709254b](https://github.com/vlossom-ui/vlossom/commit/709254b54bb92d8feb77a3f4eac84659c441f88c))
* **VsPagination:** create vs-pagination component ([#136](https://github.com/vlossom-ui/vlossom/issues/136)) ([e657771](https://github.com/vlossom-ui/vlossom/commit/e657771c54e101d4012839d27a3f1311e7ba9204))
* **VsProgress:** create vs-progress component ([#129](https://github.com/vlossom-ui/vlossom/issues/129)) ([3bd1f30](https://github.com/vlossom-ui/vlossom/commit/3bd1f303e120762fd45b3a2b9177be9f338f713f))
* **VsRadio:** create vs-radio component ([#167](https://github.com/vlossom-ui/vlossom/issues/167)) ([98853ca](https://github.com/vlossom-ui/vlossom/commit/98853cab4784bab39e59946d3e1137b8caa29d22))
* **VsRadioSet:** create vs-radio-set component ([#168](https://github.com/vlossom-ui/vlossom/issues/168)) ([9361f9f](https://github.com/vlossom-ui/vlossom/commit/9361f9fc0f85915313229fc08a436a74237eacc0))
* **VsRender:** create vs-render component ([#76](https://github.com/vlossom-ui/vlossom/issues/76)) ([f8a9e95](https://github.com/vlossom-ui/vlossom/commit/f8a9e95c8c920142a62047c80d5d91532008b36a))
* **VsResponsive:** create vs-responsive component ([#99](https://github.com/vlossom-ui/vlossom/issues/99)) ([f3f33cf](https://github.com/vlossom-ui/vlossom/commit/f3f33cff6a04125dce47e804fdc11c301b6b549a))
* **VsSearchInput:** add v-model props (modelValue, caseSensitive, regex) ([#197](https://github.com/vlossom-ui/vlossom/issues/197)) ([e6bbb1d](https://github.com/vlossom-ui/vlossom/commit/e6bbb1dbea117858eb277acc28c0ca71a2f35b1f))
* **VsSearchInput:** vs-search-input component ([#189](https://github.com/vlossom-ui/vlossom/issues/189)) ([4ffd718](https://github.com/vlossom-ui/vlossom/commit/4ffd7180169270349956ff2a165ff5702fca3881))
* **VsSelect:** create vs-select component ([#294](https://github.com/vlossom-ui/vlossom/issues/294)) ([b781c57](https://github.com/vlossom-ui/vlossom/commit/b781c57d619158e07f2f1dc8dd4274bdd05fcd77))
* **VsSkeleton:** create vs-skeleton component ([#107](https://github.com/vlossom-ui/vlossom/issues/107)) ([bf7b981](https://github.com/vlossom-ui/vlossom/commit/bf7b981f712e381c7487feb88198d625acfe05f9))
* **VsSteps:** create vs-steps component ([#212](https://github.com/vlossom-ui/vlossom/issues/212)) ([b61af19](https://github.com/vlossom-ui/vlossom/commit/b61af1936fbf6023e7a05ed183f2dfd828934e2d))
* **VsSwitch:** create vs-switch component ([#153](https://github.com/vlossom-ui/vlossom/issues/153)) ([aca843d](https://github.com/vlossom-ui/vlossom/commit/aca843d4c6d912d8ace49476e200f1702a32681e))
* **VsTable:** create vs-table component ([#343](https://github.com/vlossom-ui/vlossom/issues/343)) ([e682f3c](https://github.com/vlossom-ui/vlossom/commit/e682f3ca50d664fa1a855b3324ec7e875b351218))
* **VsTabs:** create vs-tabs component ([#201](https://github.com/vlossom-ui/vlossom/issues/201)) ([d191a96](https://github.com/vlossom-ui/vlossom/commit/d191a96a8a9005b0913dabe94a898611f091362e))
* **VsTextarea:** create vs-textarea component ([#164](https://github.com/vlossom-ui/vlossom/issues/164)) ([107a986](https://github.com/vlossom-ui/vlossom/commit/107a986bcc1f307e09f18d3214929bbb70660cdc))
* **VsTextWrap:** create vs-text-wrap component ([#194](https://github.com/vlossom-ui/vlossom/issues/194)) ([6ed726e](https://github.com/vlossom-ui/vlossom/commit/6ed726e643ec58f507db7fbabb28778b35b1392b))
* **VsThemeButton:** create vs-theme-button component ([#126](https://github.com/vlossom-ui/vlossom/issues/126)) ([52ad509](https://github.com/vlossom-ui/vlossom/commit/52ad5097d637e1cc9c86050979b49f4a70e108fe))
* **VsToast:** create vs-toast component & plugin ([#160](https://github.com/vlossom-ui/vlossom/issues/160)) ([f266e14](https://github.com/vlossom-ui/vlossom/commit/f266e14cd927979402945d7ea751669b332834d6))
* **VsToggle:** create vs-toggle component ([#121](https://github.com/vlossom-ui/vlossom/issues/121)) ([65cedff](https://github.com/vlossom-ui/vlossom/commit/65cedff625a0558c392a5e75b0ce23a97d630333))
* **VsTooltip:** change vs-tooltip interface ([#234](https://github.com/vlossom-ui/vlossom/issues/234)) ([4e55e34](https://github.com/vlossom-ui/vlossom/commit/4e55e3450e1a5837f2013fc91550f5ccb1be1595))
* **VsTooltip:** create vs-tooltip component ([#144](https://github.com/vlossom-ui/vlossom/issues/144)) ([91cebf3](https://github.com/vlossom-ui/vlossom/commit/91cebf36e707e59f0edeb7fe783d498b6cc0fcb5))

### Bug Fixes

* **color-scheme:** add missing default color scheme fallback ([#233](https://github.com/vlossom-ui/vlossom/issues/233)) ([eab93e4](https://github.com/vlossom-ui/vlossom/commit/eab93e49a0520ed59e11ae0796c9b428001eb4bb))
* **colors:** re-define color palette & color scheme refactoring ([#351](https://github.com/vlossom-ui/vlossom/issues/351)) ([19a721a](https://github.com/vlossom-ui/vlossom/commit/19a721a8fd0ddf71eeaed8bb57ec8a2bf7f35953))
* **css:** fix css cascading bug ([#106](https://github.com/vlossom-ui/vlossom/issues/106)) ([bd19d74](https://github.com/vlossom-ui/vlossom/commit/bd19d744e97cb90d72994bd3beb1d92ccfb2dd98))
* make vlossom tree shakable ([#117](https://github.com/vlossom-ui/vlossom/issues/117)) ([f336b16](https://github.com/vlossom-ui/vlossom/commit/f336b168f37858696ad98fdfa36089d34685c3b1))
* **overlay:** change overlay-composable interface ([#205](https://github.com/vlossom-ui/vlossom/issues/205)) ([51ec903](https://github.com/vlossom-ui/vlossom/commit/51ec9033b319d5879d59f9b7856be6db9edd52bb))
* prevent css variables cascading ([#102](https://github.com/vlossom-ui/vlossom/issues/102)) ([406d3d5](https://github.com/vlossom-ui/vlossom/commit/406d3d5dda072e33cf464c50b2732c47ffae631e))
* **storybook:** update Storybook configuration to fix storybook build error ([#286](https://github.com/vlossom-ui/vlossom/issues/286)) ([baa5d2f](https://github.com/vlossom-ui/vlossom/commit/baa5d2f7f72119ec31d98e707221dc62daec5f7b))
* **types:** remove component-types ([#123](https://github.com/vlossom-ui/vlossom/issues/123)) ([13d9cac](https://github.com/vlossom-ui/vlossom/commit/13d9cac9899bd36521f47948611ea66ef5e45820))
* **vs-pagination:** fix VsPagination button focus outline clipping and icon color inheritance ([#269](https://github.com/vlossom-ui/vlossom/issues/269)) ([82f2755](https://github.com/vlossom-ui/vlossom/commit/82f2755e6893d8ad276f62c178430c847d3a2a47))
* **VsButton:** remove unintended margin on VsButton loading state ([#267](https://github.com/vlossom-ui/vlossom/issues/267)) ([15a74e1](https://github.com/vlossom-ui/vlossom/commit/15a74e1b4ded370eb59922102783134496ea4bfb))
* **VsDrawer:** adjust z-index for improved overlay behavior ([#248](https://github.com/vlossom-ui/vlossom/issues/248)) ([23a9ad7](https://github.com/vlossom-ui/vlossom/commit/23a9ad710ff71cf562b92534ce1635f011927f7e))
* **VsDrawer:** fix right/bottom enter animation and border direction ([#272](https://github.com/vlossom-ui/vlossom/issues/272)) ([584391f](https://github.com/vlossom-ui/vlossom/commit/584391f89dc814c0a311efe46aee0a9cee7c6a4e))
* **VsFileDrop, VsTextWrap:** apply objectUtil.shake() to additionalStyleSet in VsFileDrop and VsTextWrap ([#279](https://github.com/vlossom-ui/vlossom/issues/279)) ([eefd135](https://github.com/vlossom-ui/vlossom/commit/eefd13560de1c1de4573bb4e177a81360d2309b5))
* **VsFocusTrap, playground:** fix dynamic focus cycle and remove deprecated `small` prop ([#293](https://github.com/vlossom-ui/vlossom/issues/293)) ([cab3d39](https://github.com/vlossom-ui/vlossom/commit/cab3d39a4d60838ab7708f865b245ed273b379cb))
* **VsFocusTrap:** fix vs-focus-trap activeElement focus bug ([#240](https://github.com/vlossom-ui/vlossom/issues/240)) ([ed71cae](https://github.com/vlossom-ui/vlossom/commit/ed71cae271d88403448a881af6dbeecb2d0a85f0))
* **VsInfiniteScroll:** change getScrollRoot function ([#202](https://github.com/vlossom-ui/vlossom/issues/202)) ([d7b9c83](https://github.com/vlossom-ui/vlossom/commit/d7b9c83f287642495aacc1d47372e0902b0068bd))
* **VsInput, VsFileDrop, VsTextarea:** add event emitters and tests ([#186](https://github.com/vlossom-ui/vlossom/issues/186)) ([6378a31](https://github.com/vlossom-ui/vlossom/commit/6378a31b27f8a4a1f815244cc44294677ede3b2a))
* **VsLabelValue, VsSwitch:** 누락된 글로벌 컴포넌트 타입 선언을 추가 ([#159](https://github.com/vlossom-ui/vlossom/issues/159)) ([6bc2718](https://github.com/vlossom-ui/vlossom/commit/6bc2718d2e586eee082023126c8d5dc46644dd92))
* **VsMessage:** prevent icon from shrinking by adding 'flex-shrink' s… ([#179](https://github.com/vlossom-ui/vlossom/issues/179)) ([dc0a448](https://github.com/vlossom-ui/vlossom/commit/dc0a4481a67afad504aecb38907499aadf5ce40c))
* **VsModalNode, VsSwitch:** change width to "auto" for Safari ([#334](https://github.com/vlossom-ui/vlossom/issues/334)) ([61066e4](https://github.com/vlossom-ui/vlossom/commit/61066e496b0291751c41568cdacdb06d10e6200d))
* **VsTabs:** add resize observer for responsive tab height adjustment ([#232](https://github.com/vlossom-ui/vlossom/issues/232)) ([afda3c0](https://github.com/vlossom-ui/vlossom/commit/afda3c00d51235b66f8ebbff73eb9ecc3ede6b34))
* **VsTabs:** Replace CSSProperties with Record type in VsTabs to resolve build error ([#230](https://github.com/vlossom-ui/vlossom/issues/230)) ([c1b9c02](https://github.com/vlossom-ui/vlossom/commit/c1b9c02d50e378ccb4def0dfc70fdd4bddc3a21a))
* **VsTextWrap:** move width style from contents to wrapper element ([#268](https://github.com/vlossom-ui/vlossom/issues/268)) ([dbd7512](https://github.com/vlossom-ui/vlossom/commit/dbd75125590a3ce7cfb080c8616cf3395d687bdd))

### Reverts

* **deps:** rollback PR [#276](https://github.com/vlossom-ui/vlossom/issues/276) dependencies except Storybook ([#306](https://github.com/vlossom-ui/vlossom/issues/306)) ([70e175e](https://github.com/vlossom-ui/vlossom/commit/70e175e4e84261b63d53f75a0d2126bf0d62040a))

## Changelog

All notable changes to this project will be documented in this file.

This changelog is automatically generated by [release-please](https://github.com/googleapis/release-please).

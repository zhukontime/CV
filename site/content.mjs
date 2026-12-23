// Content of zhukov.page (shipped from the levels prototype; the real rebuild will replace this).

/** @typedef {{ s: string, x: string }} Stretch `s` is the visible text, `x` what it expands to */
/** @typedef {{ n: string }} NoteRef sidenote ref, a key of `notes` */
/** @typedef {{ a: string, href: string }} Link */
/** @typedef {{ tbd: string }} Gap unresolved; fails the build */
/** @typedef {string | Stretch | NoteRef | Link | Gap} Inline strings may hold `<b>`/`<i>` */

/**
 * @typedef {object} Layer
 * @property {string} src where the wording came from: pdf, story:<slug>, site, or draft
 * @property {Inline[]} body
 */

/**
 * @typedef {object} Contact
 * @property {'email'} [kind]
 * @property {string} text
 * @property {string} href
 * @property {string} [print] text shown in print
 * @property {boolean} [noPrint]
 */

/**
 * @typedef {object} Role
 * @property {string} org
 * @property {string} title
 * @property {string} dates
 * @property {boolean} [full]
 * @property {Layer} short
 * @property {{ h?: string, bullets: Inline[][] }[]} [groups]
 */

/** @type {Record<string, Layer>} */
export const notes = {
	utc: {
		src: 'draft',
		body: [
			'UTC+4 is 3 hours ahead of Berlin and 9 ahead of New York in winter.'
		]
	},
	apps: {
		src: 'background.md',
		body: [
			'The 3 apps: an electronic lab notebook, a multiview app for very large datasets, and a dose-response plotting app.'
		]
	},
	eb: {
		src: 'story:error-boundaries',
		body: [
			"The editor library can't hand its errors to React, so its boundary stays coarse. The rule: if the user can no longer trust the document, say so and offer a reload. If they can, closing and reopening is the retry."
		]
	},
	brief: {
		src: 'story:deprecation-mechanism',
		body: [
			'The brief was a goal, not a spec: speed up adoption of new components without stalling the apps that use them.'
		]
	},
	redux: {
		src: 'story:redux-to-mobx',
		body: [
			'Why not just add it to Redux? The store was already being replaced, so new code there would have been debt with a known expiry date.'
		]
	},
	vr: {
		src: 'story:visual-regression',
		body: [
			'Nobody writes their own image differ. The work was the integration, baseline management, and keeping it from flaking.'
		]
	},
	hired: {
		src: 'pdf',
		body: ['One of the four was hired full-time afterwards.']
	},
	nursing: {
		src: 'draft',
		body: ['Yes, nursing. The career change is a story for another page.']
	}
};

/** @type {{ name: string, role: string, availability: Layer, contacts: Contact[] }} */
export const header = {
	name: 'Dmitriy Zhukov',
	role: 'Frontend Engineer',
	availability: {
		src: 'pdf + jobtracker',
		body: [
			'<b>Available now</b> for frontend roles in React and TypeScript, especially design systems and frontend infrastructure. ',
			'Remote, as an independent contractor; open to relocation. ',
			'Yerevan, UTC+4.',
			{ n: 'utc' }
		]
	},
	contacts: [
		{ kind: 'email', text: 'hi@zhukov.page', href: 'mailto:hi@zhukov.page' },
		{
			text: 'LinkedIn',
			href: 'https://www.linkedin.com/in/dzhukov404/',
			print: 'linkedin.com/in/dzhukov404'
		},
		{
			text: 'GitHub',
			href: 'https://github.com/zhukontime',
			print: 'github.com/zhukontime'
		},
		{
			text: 'Telegram',
			href: 'https://t.me/zhukontime',
			print: 't.me/zhukontime'
		},
		{ text: 'PDF', href: '/dzhukov.pdf', noPrint: true }
	]
};

/** @type {Layer} */
export const summary = {
	src: 'pdf, first person',
	body: [
		"I've worked in React and TypeScript for 4+ years, split between product features and the developer-facing infrastructure underneath them. ",
		'Most recently I maintained an in-house design system used by up to 24 developers and led the migrations across the apps built on it. ',
		'The domain was scientific software: dense data, D3 plots, document editors, and the performance work that keeps them usable.'
	]
};

/** @type {Role[]} */
export const roles = [
	{
		org: 'Independent',
		title: 'Open source and personal projects',
		dates: '10.2026 – now',
		short: {
			src: 'jobtracker stories/agent-workflow + Boop 2026-12-18',
			body: [
				'I added support for a new headphone model to eara (Linux): my device report and code, shipped by the maintainer, tested on hardware. ',
				'I\'m adding a "follow system" theme option to Learning Harness (Electron/Next.js). ',
				"I'm building a TypeScript deckbuilder spec-first, in test-led vertical slices with planning and review gates for the coding agents, and I maintain create-cloudflare-grammy-bot on npm."
			]
		}
	},
	{
		org: 'Quantori',
		title: 'Software Engineer',
		dates: '05.2023 – 09.2026',
		full: true,
		short: {
			src: 'draft from stories',
			body: [
				"I maintained the company's React design system: 73 components used by 3 production apps.",
				{ n: 'apps' },
				' I led the migrations around it ',
				{
					s: 'without pausing feature work',
					x: ': breaking changes shipped behind a deprecation mechanism whose warnings never block, and each app moved over after one announcement and a few small PRs of mine'
				},
				'. On the lab notebook I cut editor interactions from 800 to 300 ms in the worst case and designed how it fails.',
				{ n: 'eb' }
			]
		},
		groups: [
			{
				h: 'Design systems',
				bullets: [
					[
						'Built and maintained an in-house React/TypeScript library of <b>73 components</b> consumed by <b>3 production apps</b>; core maintainer, reviewing every change (~100 releases across 8 major versions, published to a private npm registry).'
					],
					[
						'Designed a component <b>deprecation mechanism</b>',
						{ n: 'brief' },
						' that made breaking changes safe to ship: warnings stay visible but never block work. Apps migrated after a single announcement and a few small PRs of mine, scoped to minimize merge conflicts.'
					],
					[
						'Audited components against design mockups and, with the design team, reworked core component APIs (Button, Dialog, Tooltip, Select), standardized theming, and improved accessibility (keyboard navigation, ARIA, screen-reader support).'
					],
					[
						'Acted as the bridge between the library and consuming apps for 2+ years: version upgrades, replacing deprecated components, cross-repo bug triage, release announcements.'
					]
				]
			},
			{
				h: 'Modernization & migration',
				bullets: [
					[
						'Declined to extend a Redux store already slated for replacement;',
						{ n: 'redux' },
						' introduced its MobX successor alongside it for the new feature, joined by ',
						{
							s: 'a connector designed to be removed',
							x: '. It passes handlers between the stores, never state, so when the rest of the page migrates, deleting it is the whole cleanup'
						},
						'.'
					],
					[
						'Led the migration from SASS to CSS-in-JS across ~25 incremental PRs, replacing legacy styling and ad-hoc components with the shared library and its theming.'
					],
					[
						'Drove React 19 adoption and JS-to-TypeScript / class-to-hooks modernization across 3 repositories.'
					]
				]
			},
			{
				h: 'Testing & infrastructure',
				bullets: [
					[
						'Built a <b>visual-regression testing framework</b> from scratch (Storybook + Puppeteer + jest-image-snapshot)',
						{ n: 'vr' },
						', running on every PR to catch UI regressions.'
					],
					[
						'Set up integration-test workflows (per-package triggers, PR failure reporting) and fixed the publish/release pipelines.'
					],
					[
						'Exposed and documented all library types for consumer apps, and led type-aware ESLint upgrades that catch errors at build time.'
					]
				]
			},
			{
				h: 'Product features',
				bullets: [
					[
						'Shipped rich-text document editing with custom chemistry components for an electronic lab notebook, and eliminated its state-driven re-render storms: ~200 ms faster interactions on average, <b>800 → 300 ms</b> in the worst cases.'
					],
					[
						"Designed the notebook's error-boundary model, scoping failures to the affected component rather than blanking the whole entry."
					],
					[
						'Built interactive D3 dose-response plots for scientists to explore, annotate, and export data; search and filtering with saved, shareable views; and hardened save reliability and access control for sensitive research data.'
					]
				]
			}
		]
	},
	{
		org: 'Chatium',
		title: 'Frontend Engineer (Intern)',
		dates: '01.2023 – 02.2023',
		short: {
			src: 'pdf',
			body: [
				'I built frontend and backend for a rich-text editor in a proprietary React/TypeScript SSR framework for a no-code app builder, with no documentation or onboarding.'
			]
		}
	},
	{
		org: 'Freelance',
		title: 'Frontend Developer',
		dates: '09.2022 – 04.2023',
		short: {
			src: 'pdf',
			body: [
				'A tile-streaming viewer for very high-resolution scientific imagery, and a client landing page.'
			]
		},
		groups: [
			{
				bullets: [
					[
						'Built a Leaflet.js viewer for extreme-high-resolution scientific imagery (vanilla JS), streaming image tiles from cloud storage; the project reached the semifinals of a scientific contest at St. Petersburg State University.'
					],
					[
						'Delivered a client landing page end-to-end (HTML/CSS/JS, Bootstrap, Google reCAPTCHA, PHP mailer).'
					]
				]
			}
		]
	}
];

/** @type {[label: string, items: string][]} */
export const skills = [
	['Languages', 'TypeScript, JavaScript (ES6+), HTML / CSS'],
	[
		'Frontend',
		'React (16–19), design systems & component libraries, CSS-in-JS (styled-components), MobX, Redux, D3.js, accessibility'
	],
	[
		'Testing',
		'Jest, React Testing Library, visual regression (Storybook + Puppeteer)'
	],
	[
		'Tooling',
		'GitHub Actions, pnpm workspaces / monorepos, Webpack, Rspack, Docker, Node.js'
	],
	[
		'Side projects',
		'Astro, Preact, nanostores, Tailwind CSS, Prisma, Zod, Firebase, Cloudflare Workers'
	],
	[
		'AI-assisted',
		'Claude Code (daily driver), spec-driven agent workflows, AI-assisted code review'
	],
	['Spoken', 'English (C2), Russian (native)']
];

/** @type {Inline[][]} */
export const projects = [
	[
		'A Cyberpunk 2020 companion site for my tabletop group, with a live character sheet as an embedded Preact app. ',
		{ a: 'Site', href: 'https://zhukontime.github.io/super-octo-chainsaw/' }
	],
	[
		'A MechWarrior 5 mechlab built from scraped game data, to theorycraft builds without booting the game. ',
		{ a: 'Site', href: 'https://zhukontime.github.io/MW5-mechlab/' }
	]
];

/** @type {Inline[][]} */
export const mentoring = [
	[
		"I led a team of 4 interns for 2 months in the company's training initiative, building a Node.js/TypeScript/React LIMS from scratch: development cycle, architecture direction, code review.",
		{ n: 'hired' }
	],
	['I also taught kids Scratch.']
];

/** @type {Inline[]} */
export const hobbies = [
	'Running a tabletop RPG campaign, MechWarrior, and building small sites for both.'
];

/** @type {Inline[]} */
export const education = [
	'Associate in Nursing, Moscow Medical College, 2016.',
	{ n: 'nursing' }
];

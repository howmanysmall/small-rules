import nodePath from "node:path";
import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/strict-component-boundaries";

const FIXTURES = nodePath.join(import.meta.dirname, "..", "..", "..", "tests", "fixtures", "strict-boundaries");
const BASIC_APP = nodePath.join(FIXTURES, "basic-app", "app");

const errors = [
	{
		message:
			"Do not reach into an individual component's folder for nested modules. Import from the closest shared components folder instead.",
	},
];

describe("strict-component-boundaries", () => {
	js.run("strict-component-boundaries", rule, {
		invalid: [
			{
				filename: "tests/fixtures/strict-boundaries/basic-app/app/components/Foo/index.ts",
				code: "import someThing from '../Bar/any-path';",
				errors: [
					{
						message:
							"Do not reach into an individual component's folder for nested modules. Import from the closest shared components folder instead.",
					},
				],
				documentation: { id: "fail", title: "Nested component import" },
			},
			{
				filename: nodePath.join(BASIC_APP, "index.ts"),
				code: "import someThing from './components/Bar/any-path';",
				errors,
			},
			{
				filename: nodePath.join(BASIC_APP, "components", "Foo", "index.ts"),
				code: "import someThing from '../Bar/tests/fixtures/SomeMockQuery/query.json';",
				errors,
			},
			{
				filename: nodePath.join(BASIC_APP, "index.ts"),
				code: "import someThing from './components/Foo/foo';",
				options: [{ allow: [String.raw`components/\w+$`] }],
				errors,
			},
			{
				filename: nodePath.join(BASIC_APP, "index.ts"),
				code: "import someThing from './components/Foo/foo';",
				options: [{ maxDepth: 2 }],
				errors,
			},
			{
				filename: nodePath.join(BASIC_APP, "index.ts"),
				code: "import someThing from './components/status-bar/labeled-value';",
				errors,
			},
		],
		valid: [
			{
				filename: "tests/fixtures/strict-boundaries/basic-app/app/index.ts",
				code: "import {someThing} from './components';",
				documentation: { id: "pass", title: "Shared components import" },
			},
			{
				filename: nodePath.join(BASIC_APP, "index.ts"),
				code: "import {StatusBar} from './components/status-bar';",
			},
			{
				filename: nodePath.join(BASIC_APP, "components", "Foo", "index.ts"),
				code: "import {someThing} from '../Bar';",
			},
			{
				filename: nodePath.join(BASIC_APP, "sections", "MySection", "MySection.ts"),
				code: "import {getDisplayName} from '@shopify/react-utilities/components';",
			},
			{
				filename: nodePath.join(BASIC_APP, "index.ts"),
				code: "import someUtility from './utilities/someUtility';",
			},
			{
				filename: nodePath.join(BASIC_APP, "components", "Bar", "index.ts"),
				code: "import someThing from './tests/fixtures/SomeMockQuery/query.json';",
			},
			{
				filename: nodePath.join(BASIC_APP, "index.ts"),
				code: "import someThing from './components/Foo';",
				options: [{ allow: [String.raw`components/\w+$`] }],
			},
			{
				filename: nodePath.join(BASIC_APP, "index.ts"),
				code: "import someThing from './components/Foo';",
				options: [{ maxDepth: 2 }],
			},
			{
				filename: nodePath.join(FIXTURES, "shared", "data-service", "data-processor.ts"),
				code: "import StoryModeConfig from './Configs/gameplay/story-mode';",
			},
		],
	});
});

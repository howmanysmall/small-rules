import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import noChainStateUpdates from "$oxc-rules/react/no-chain-state-updates";
import noDerivedState from "$oxc-rules/react/no-derived-state";
import noExternalStoreSubscription from "$oxc-rules/react/no-external-store-subscription";
import noPassDataToParent from "$oxc-rules/react/no-pass-data-to-parent";

describe("react-effect utilities branch coverage", () => {
	describe("passing a data leaf whose alias initializer is not a call expression", () => {
		tsx.run("no-pass-data-to-parent", noPassDataToParent, {
			invalid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

const Child = ({ onChanged }) => {
  const ref = instance;

  useEffect(() => {
    const local = ref;
    onChanged(local);
  }, [onChanged, ref]);
}
`,
					errors: [
						{
							data: { name: '"Child"', data: '"instance"' },
							messageId: "avoidPassingDataToParentInComponent",
						},
					],
				},
			],
			valid: [],
		});
	});

	describe("reading a rest-element setter as a state name", () => {
		tsx.run("no-chain-state-updates", noChainStateUpdates, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

function Game() {
  const [round, ...rest] = useState(1);

  useEffect(() => {
    rest(2);
  }, [round]);
}
`,
				},
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

function Game() {
  const [round, ...rest] = useState(1);

  useEffect(() => {
    const wrapper = rest;
    wrapper(2);
  }, [round]);
}
`,
				},
			],
		});
	});

	describe("walking cleanup return arguments for a rest-element setter", () => {
		tsx.run("no-external-store-subscription", noExternalStoreSubscription, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

function Subscribe() {
  const [state, ...rest] = useState(0);

  useEffect(() => {
    setState(1);
    return () => clearInterval(rest);
  }, [state]);
}
`,
				},
			],
		});
	});

	describe("unwrapping an HOC whose first argument is a function expression", () => {
		tsx.run("no-pass-data-to-parent", noPassDataToParent, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";
import { withRouter } from 'react-router-dom';

const MyComponent = withRouter(function Component({ history }) {
  const [option, setOption] = useState();

  useEffect(() => {
    history.push(option);
  }, [option]);
});
`,
				},
			],
		});
	});

	describe("treating template, array, and object literals as constant leaves", () => {
		tsx.run("no-pass-data-to-parent", noPassDataToParent, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

const Child = ({ onChanged }) => {
  const template = \`hello\`;
  const list = [1, 2];
  const config = { retries: 3 };

  useEffect(() => {
    onChanged(template, list, config);
  }, [onChanged]);
}
`,
				},
			],
		});
	});

	describe("passing a custom hook parameter to a prop callback", () => {
		tsx.run("no-pass-data-to-parent", noPassDataToParent, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

const useReporter = (onReport, value) => {
  useEffect(() => {
    onReport(value);
  }, [onReport, value]);
};
`,
				},
			],
		});
	});

	describe("referencing a component as a value instead of calling it", () => {
		tsx.run("no-pass-data-to-parent", noPassDataToParent, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

const MyComponent = ({ onChanged }) => {
  const [text, setText] = useState();

  useEffect(() => {
    onChanged(text);
  }, [onChanged, text]);

  return null;
};

const copy = MyComponent;
`,
				},
			],
		});
	});

	describe("ascending past an upstream variable declared without an initializer", () => {
		tsx.run("no-derived-state", noDerivedState, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

function Form() {
  let firstName;
  const [fullName, setFullName] = useState('');
  const prefix = firstName;

  useEffect(() => {
    setFullName(prefix);
  }, [prefix]);
}
`,
				},
			],
		});
	});

	describe("recognizing every spelling of the useState hook", () => {
		tsx.run("no-pass-data-to-parent", noPassDataToParent, {
			invalid: [],
			valid: [
				{
					code: `
import React, { useEffect } from "@rbxts/react";

const Child = ({ onChanged }) => {
  const [text] = React.useState("");

  useEffect(() => {
    onChanged(text);
  }, [onChanged, text]);

  return null;
};
`,
				},
				{
					code: `
import * as ReactNamespace from "@rbxts/react";

const Child = ({ onChanged }) => {
  const [text] = ReactNamespace.useState("");

  ReactNamespace.useEffect(() => {
    onChanged(text);
  }, [onChanged, text]);

  return null;
};
`,
				},
				{
					code: `
import { useEffect, useState as useLocal } from "@rbxts/react";

const Child = ({ onChanged }) => {
  const [text] = useLocal("");

  useEffect(() => {
    onChanged(text);
  }, [onChanged, text]);

  return null;
};
`,
				},
			],
		});
	});

	describe("treating a named function expression as a plain function", () => {
		tsx.run("no-derived-state", noDerivedState, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect, useState } from "@rbxts/react";

const helper = function useThing({ value }) {
  const [doubled, setDoubled] = useState(0);

  useEffect(() => {
    setDoubled(value * 2);
  }, [value]);

  return doubled;
};
`,
				},
			],
		});
	});
});

import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/require/require-named-effect-functions";

describe("require-named-effect-functions", () => {
	tsx.run("require-named-effect-functions", rule, {
		invalid: [
			{
				code: `
useEffect(() => {
    print("effect");
}, []);
`,
				errors: [{ messageId: "arrowFunction" }],
				documentation: { id: "fail", title: "Anonymous effect callback" },
			},
			{
				code: `
useEffect(function() {
    console.log("effect");
}, []);
`,
				errors: [{ messageId: "anonymousFunction" }],
			},
			{
				code: `
useEffect(() => {
    console.log(count);
}, [count]);
`,
				errors: [{ messageId: "arrowFunction" }],
			},
			{
				code: `
useLayoutEffect(() => {
    console.log("layout effect");
}, []);
`,
				errors: [{ messageId: "arrowFunction" }],
			},
			{
				code: `
useInsertionEffect(() => {
    console.log("insertion effect");
}, []);
`,
				errors: [{ messageId: "arrowFunction" }],
			},
			{
				code: `
useEffect(function handleEffect() {
    console.log("effect");
}, []);
`,
				errors: [{ messageId: "functionExpression" }],
			},
			{
				code: `
React.useEffect(() => {
    console.log("effect");
}, []);
`,
				errors: [{ messageId: "arrowFunction" }],
			},
			{
				code: `
React.useLayoutEffect(function() {
    console.log("layout effect");
}, []);
`,
				errors: [{ messageId: "anonymousFunction" }],
			},
			{
				code: `
useEffect(function() {
    return () => {
        console.log("cleanup");
    };
}, []);
`,
				errors: [{ messageId: "anonymousFunction" }],
			},
			{
				code: `
const anonymousFunc = function() {
    console.log("effect");
};
useEffect(anonymousFunc, []);
`,
				errors: [{ messageId: "anonymousFunction" }],
			},
			{
				code: `
const handleEffect = () => {
    console.log("effect");
};
useEffect(handleEffect, []);
`,
				errors: [{ messageId: "identifierReferencesArrow" }],
			},
			{
				code: `
const effect = () => {
    console.log("effect");
};
useEffect(effect, []);
`,
				errors: [{ messageId: "identifierReferencesArrow" }],
			},
			{
				code: `
const effect = function handleEffect() {
    console.log("effect");
};
useEffect(effect, []);
`,
				errors: [{ messageId: "functionExpression" }],
			},
			{
				code: `
useEffect(async () => {
    await fetchData();
}, []);
`,
				errors: [{ messageId: "asyncArrowFunction" }],
			},
			{
				code: `
useEffect(async function handleEffect() {
    await fetchData();
}, []);
`,
				errors: [{ messageId: "asyncFunctionExpression" }],
			},
			{
				code: `
useEffect(async function() {
    await fetchData();
}, []);
`,
				errors: [{ messageId: "asyncAnonymousFunction" }],
			},
			{
				code: `
async function handleEffect() {
    await fetchData();
}
useEffect(handleEffect, []);
`,
				errors: [{ messageId: "identifierReferencesAsyncFunction" }],
			},
			{
				code: `
const effect = async () => {
    await fetchData();
};
useEffect(effect, []);
`,
				errors: [{ messageId: "identifierReferencesAsyncArrow" }],
			},
			{
				code: `
const incorrectUsage = useCallback(() => {
    print("Some property changed!");
}, []);
useEffect(incorrectUsage, [someProperty]);
`,
				errors: [{ messageId: "identifierReferencesCallback" }],
			},
			{
				code: `
const asyncCallback = useCallback(async () => {
    await fetchData();
}, []);
useEffect(asyncCallback, [dep]);
`,
				errors: [{ messageId: "identifierReferencesCallback" }],
			},
			{
				code: `
const memoizedCallback = useMemo(() => () => {
    console.log("memoized");
}, []);
useEffect(memoizedCallback, []);
`,
				errors: [{ messageId: "identifierReferencesCallback" }],
			},
			{
				code: `
const callback = React.useCallback(() => {
    console.log("callback");
}, []);
useEffect(callback, []);
`,
				errors: [{ messageId: "identifierReferencesCallback" }],
			},
		],
		valid: [
			{
				code: `
function handleEffect() {
    print("effect");
}
useEffect(handleEffect, []);
`,
				documentation: { id: "pass", title: "Named effect callback" },
			},
			{
				code: `
function myEffect() {
    console.log("effect");
    return () => console.log("cleanup");
}
useEffect(myEffect, []);
`,
			},
			{
				code: `
function layoutHandler() {
    console.log("layout");
}
useLayoutEffect(layoutHandler, []);
`,
			},
			{
				code: `
function insertionHandler() {
    console.log("insertion");
}
useInsertionEffect(insertionHandler, []);
`,
			},
			{
				code: `
function handleEffect() {
    console.log("effect");
}
React.useEffect(handleEffect, []);
`,
			},
			{
				code: `
function handleEffect() {
    console.log("effect");
}
useEffect(handleEffect);
`,
			},
			{
				code: `
useCallback(() => {
    console.log("callback");
}, []);
`,
			},
			{
				code: `
myFunction(() => {
    console.log("not a hook");
});
`,
			},
			{
				code: `
useEffect(function handleEffect() {
    console.log("effect");
}, []);
`,
				options: [
					{
						environment: "standard",
						hooks: [
							{ name: "useEffect", allowAsync: false },
							{ name: "useLayoutEffect", allowAsync: false },
							{ name: "useInsertionEffect", allowAsync: false },
						],
					},
				],
			},
			{
				code: `
const effect = function handleEffect() {
    console.log("effect");
};
useEffect(effect, []);
`,
				options: [
					{
						environment: "standard",
						hooks: [
							{ name: "useEffect", allowAsync: false },
							{ name: "useLayoutEffect", allowAsync: false },
							{ name: "useInsertionEffect", allowAsync: false },
						],
					},
				],
			},
			{
				code: `
import { handleEffect } from './effects';
useEffect(handleEffect, []);
`,
			},
			{
				code: `
useEffect(handleEffect, []);
`,
			},
			{
				code: `
let handleEffect;
useEffect(handleEffect, []);
`,
			},
			{
				code: `
const handleEffect = createEffect();
useEffect(handleEffect, []);
`,
			},
			{
				code: "useEffect();",
			},
			{
				code: "useEffect(123, []);",
			},
			{
				code: `
const effect = async () => {
    await fetchData();
};
useEffect(effect, []);
`,
				options: [
					{
						hooks: [
							{ name: "useEffect", allowAsync: true },
							{ name: "useLayoutEffect", allowAsync: false },
							{ name: "useInsertionEffect", allowAsync: false },
						],
					},
				],
			},
			{
				code: `
async function handleEffect() {
    await fetchData();
}
useEffect(handleEffect, []);
`,
				options: [
					{
						hooks: [
							{ name: "useEffect", allowAsync: true },
							{ name: "useLayoutEffect", allowAsync: false },
							{ name: "useInsertionEffect", allowAsync: false },
						],
					},
				],
			},
			{
				code: `
const hooks = { useEffect };
hooks['useEffect'](() => {
    console.log("effect");
}, []);
`,
			},
			{
				code: `
function makeComponent() {
    function handleEffect() {
        console.log("effect");
    }
    return useEffect(handleEffect, []);
}
`,
			},
		],
	});

	describe("configuration options", () => {
		tsx.run("require-named-effect-functions-standard-mode", rule, {
			invalid: [
				{
					code: `
useEffect(() => {
    console.log("effect");
}, []);
`,
					options: [{ environment: "standard" }],
					errors: [{ messageId: "arrowFunction" }],
				},
				{
					code: `
useEffect(function() {
    console.log("effect");
}, []);
`,
					options: [{ environment: "standard" }],
					errors: [{ messageId: "anonymousFunction" }],
				},
			],
			valid: [
				{
					code: `
useEffect(function handleEffect() {
    console.log("effect");
}, []);
`,
					options: [{ environment: "standard" }],
				},
				{
					code: `
function effect() {
    console.log("effect");
}
useEffect(effect, []);
`,
					options: [{ environment: "standard" }],
				},
			],
		});

		tsx.run("require-named-effect-functions-sloptor-mode", rule, {
			invalid: [
				{
					code: `
useEffect(() => {
    console.log("effect");
}, []);
`,
					options: [{ environment: "roblox-ts", sloptor: true }],
					errors: [{ messageId: "arrowFunction" }],
				},
				{
					code: `
useEffect(function() {
    console.log("effect");
}, []);
`,
					options: [{ environment: "roblox-ts", sloptor: true }],
					errors: [{ messageId: "anonymousFunction" }],
				},
				{
					code: `
useEffect(function handleEffect() {
    console.log("effect");
}, []);
`,
					options: [{ environment: "roblox-ts" }],
					errors: [{ messageId: "functionExpression" }],
				},
			],
			valid: [
				{
					code: `
useEffect(function handleEffect() {
    console.log("effect");
}, []);
`,
					options: [{ environment: "roblox-ts", sloptor: true }],
				},
				{
					code: `
const effect = function handleEffect() {
    console.log("effect");
};
useEffect(effect, []);
`,
					options: [{ environment: "roblox-ts", sloptor: true }],
				},
				{
					code: `
function effect() {
    console.log("effect");
}
useEffect(effect, []);
`,
					options: [{ environment: "roblox-ts", sloptor: true }],
				},
			],
		});

		tsx.run("require-named-effect-functions-inline-function-declarations", rule, {
			invalid: [
				{
					code: `
function doSomething(): void {}
useEffect(doSomething, []);
`,
					output: `
useEffect(function doSomething(): void {}, []);
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
function doSomething(amount: number): void {}
useEffect(doSomething, []);
`,
					output: `
useEffect(function doSomething(amount: number): void {}, []);
`,
					options: [{ environment: "roblox-ts", inlineFunctionDeclarations: true, sloptor: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
function doSomething(): void {}
useEffect(doSomething, []);
useEffect(doSomething, [a]);
`,
					output: `
function doSomething(): void {}
useEffect(function doSomething(): void {}, []);
useEffect(function doSomething(): void {}, [a]);
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [
						{ messageId: "identifierReferencesFunctionDeclaration" },
						{ messageId: "identifierReferencesFunctionDeclaration" },
					],
				},
				{
					code: `
export function doSomething(): void {}
useEffect(doSomething, []);
`,
					output: `
export function doSomething(): void {}
useEffect(function doSomething(): void {}, []);
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
// Some business logic
function doSomething(): void {}
useEffect(doSomething, []);
`,
					output: `
// Some business logic
function doSomething(): void {}
useEffect(function doSomething(): void {}, []);
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
function makeComponent() {
    function handleEffect() {
        console.log("effect");
    }
    return useEffect(handleEffect, []);
}
`,
					output: `
function makeComponent() {
    return useEffect(function handleEffect() {
        console.log("effect");
    }, []);
}
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
function logValue() {
    const label = "x";
    console.log(label);
}
export function App() {
    useEffect(logValue, []);
    return null;
}
`,
					output: `
export function App() {
    useEffect(function logValue() {
    const label = "x";
    console.log(label);
}, []);
    return null;
}
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
async function handleEffect() {
    await fetchData();
}
useEffect(handleEffect, []);
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesAsyncFunction" }],
				},
				{
					code: `
const value = 1;
function logValue() {
    console.log(value);
}

export function App() {
    const value = 2;
    useEffect(logValue, []);
    return value;
}
`,
					output: null,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
const value = 1;
function logValue() {
    return () => console.log(value);
}

export function App() {
    const value = 2;
    useEffect(logValue, []);
    return value;
}
`,
					output: null,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
const value = 1;
function logValue() {
    console.log(value);
}

export function App(value) {
    useEffect(logValue, []);
    return value;
}
`,
					output: null,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
const value = 1;
function logValue() {
    console.log(value);
}

export function App() {
    useEffect(logValue, []);
    return value;
}
`,
					output: `
const value = 1;
export function App() {
    useEffect(function logValue() {
    console.log(value);
}, []);
    return value;
}
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
				{
					code: `
function tick() {
    tick();
}
useEffect(tick, []);
`,
					output: `
function tick() {
    tick();
}
useEffect(function tick() {
    tick();
}, []);
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
					errors: [{ messageId: "identifierReferencesFunctionDeclaration" }],
				},
			],
			valid: [
				{
					code: `
function effect() {
    console.log("effect");
}
useEffect(effect, []);
`,
					options: [{ environment: "standard" }],
				},
				{
					code: `
function effect() {
    console.log("effect");
}
useEffect(effect, []);
`,
					options: [{ environment: "roblox-ts", sloptor: true }],
				},
				{
					code: `
function effect() {
    console.log("effect");
}
useEffect(effect, []);
`,
					options: [{ inlineFunctionDeclarations: true }],
				},
				{
					code: `
declare function doSomething(): void;
useEffect(doSomething, []);
`,
					options: [{ environment: "standard", inlineFunctionDeclarations: true }],
				},
			],
		});

		tsx.run("require-named-effect-functions-custom-hooks", rule, {
			invalid: [
				{
					code: `
useCustomHook(() => {
    console.log("custom");
}, []);
`,
					options: [{ hooks: [{ name: "useCustomHook", allowAsync: false }] }],
					errors: [{ messageId: "arrowFunction" }],
				},
			],
			valid: [
				{
					code: `
function handleEffect() {
    console.log("effect");
}
useEffect(handleEffect, []);
`,
					options: [{ hooks: [] }],
				},
				{
					code: `
function handleCustom() {
    console.log("custom");
}
useCustomHook(handleCustom, []);
`,
					options: [{ hooks: [{ name: "useCustomHook", allowAsync: false }] }],
				},
				{
					code: `
useEffect(() => {
    console.log("effect");
}, []);
`,
					options: [{ hooks: [{ name: "useCustomHook", allowAsync: false }] }],
				},
			],
		});
	});

	describe("t4 behavior lock: import aliasing and getHookName interaction", () => {
		tsx.run("require-named-effect-functions - renamed hook import not detected", rule, {
			invalid: [],
			valid: [
				{
					code: `
import { useEffect as myEffect } from "@rbxts/react";

myEffect(() => {
    console.log("effect");
}, []);
`,
				},
			],
		});

		tsx.run("require-named-effect-functions - namespace import", rule, {
			invalid: [
				{
					code: `
import * as React from "@rbxts/react";

React.useEffect(() => {
    console.log("effect");
}, []);
`,
					errors: [{ messageId: "arrowFunction" }],
				},
			],
			valid: [
				{
					code: `
import * as React from "@rbxts/react";

function handleEffect() {
    console.log("effect");
}
React.useEffect(handleEffect, []);
`,
				},
			],
		});
	});
});

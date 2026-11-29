import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/require/require-react-component-keys";

describe("require-react-component-keys with custom configurations", () => {
	tsx.run("require-react-component-keys - custom iterationMethods", rule, {
		invalid: [
			{
				code: `
function CustomIteration(items) {
    return items.customMap((item) => <div>{item}</div>);
}
`,
				options: [{ iterationMethods: ["customMap"] }],
				errors: 1,
			},
		],
		valid: [
			{
				code: `
function CustomIteration(items) {
    return items.customMap((item) => <div key={item.id}>{item}</div>);
}
`,
				options: [{ iterationMethods: ["customMap"] }],
			},
			{
				code: `
function CustomEach(items) {
    // 'each' is not in iterationMethods, so not flagged as iteration
    items.each((item) => console.log(item));
    return <div>No keys needed here since it's top-level</div>;
}
`,
				options: [{ iterationMethods: ["map", "filter"] }],
			},
			{
				code: `
function DefaultIteration(items) {
    return items.map((item) => <div key={item.id}>{item}</div>);
}
`,
				options: [{ iterationMethods: ["map"] }],
			},
		],
	});

	tsx.run("require-react-component-keys - custom memoizationHooks", rule, {
		invalid: [
			{
				code: `
function CustomNamedHooks() {
    const renderLayout = useCallback(() => {
        return <div />;
    }, []);
    return <div>{renderLayout()}</div>;
}
`,
				options: [{ memoizationHooks: ["useCallback"] }],
				errors: 1,
			},
			{
				code: `
function CustomMemoizedBad() {
    const renderLayout = useCustomMemo(() => {
        return <div />;
    }, []);
    return <div>{renderLayout()}</div>;
}
`,
				options: [{ memoizationHooks: ["useCustomMemo"] }],
				errors: 1,
			},
		],
		valid: [
			{
				code: `
function WithoutKeys() {
    // 'useCallback' is not in memoizationHooks, so not flagged as memoization
    useCallback(() => {
        return console.log('callback');
    }, []);
    return <div>No keys needed here since it's top-level</div>;
}
`,
				options: [{ memoizationHooks: [] }],
			},
			{
				code: `
function CustomMemoized() {
    const renderLayout = useCustomMemo(() => {
        return <div key="memoized" />;
    }, []);
    return <div>{renderLayout()}</div>;
}
`,
				options: [{ memoizationHooks: ["useCustomMemo"] }],
			},
		],
	});
});

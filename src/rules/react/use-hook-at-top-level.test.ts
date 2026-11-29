import { describe } from "vitest";
import { jsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/use-hook-at-top-level";

describe("use-hook-at-top-level", () => {
	jsx.run("use-hook-at-top-level", rule, {
		invalid: [
			{
				code: `
function Component() {
    if (condition) {
        useEffect(() => {});
    }
}
`,
				errors: [{ messageId: "conditionalHook" }],
				documentation: { id: "fail", title: "Conditional hook call" },
			},

			{
				code: `
function Component() {
    const x = condition ? useCallback(() => {}) : null;
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component() {
    condition && useEffect(() => {});
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component() {
    condition || useMemo(() => {});
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component({ flag }) {
    useEffect(() => {
        const id = setTimeout(() => {}, 0);
        return () => clearTimeout(id);
    }, []);
    if (flag) {
        useState(0);
    }
    return null;
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},
			{
				code: `
function Component({ flag, items }) {
    const handler = () => {
        items.forEach(() => {});
    };
    if (flag) {
        useState(0);
    }
    return handler;
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component() {
    useEffect(() => {
        setTimeout(() => {
            useState(0);
        }, 0);
    }, []);
}
`,
				errors: [{ messageId: "nestedFunction" }],
			},

			{
				code: `
function Component({ flag, other }) {
    if (flag) {
        const value = other ? 1 : 2;
        useState(value);
    }
    return null;
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component({ rows }) {
    for (const row of rows) {
        for (const cell of row) {
            cell.touch();
        }
        useState(row);
    }
}
`,
				errors: [{ messageId: "loopHook" }],
			},

			{
				code: `
function Component() {
    try {
        try {
            first();
        } catch {}
        useState(0);
    } catch {}
}
`,
				errors: [{ messageId: "tryBlockHook" }],
			},

			{
				code: `
function Component() {
    try {
        something();
    } finally {
        {{{{{{{{{{{{{{{{{{{{ useEffect(() => {}); }}}}}}}}}}}}}}}}}}}}
    }
}
`,
				errors: [{ messageId: "tryBlockHook" }],
			},

			{
				code: `
const MemoArrow = memo(({ flag }) => {
    if (flag) {
        useState(0);
    }
    return null;
});
`,
				errors: [{ messageId: "conditionalHook" }],
			},
			{
				code: `
const WithRef = React.forwardRef((props, ref) => {
    if (props.flag) {
        useEffect(() => {}, [ref]);
    }
    return null;
});
`,
				errors: [{ messageId: "conditionalHook" }],
			},
			{
				code: `
export default memo(function ({ flag }) {
    for (const item of flag) {
        useState(item);
    }
    return null;
});
`,
				errors: [{ messageId: "loopHook" }],
			},

			{
				code: `
function useCountdown(remaining) {
    function format(value) {
        return value;
    }
    if (remaining > 0) {
        return useCountdown(remaining - 1);
    }
    return format(remaining);
}
`,
				errors: [{ messageId: "recursiveHookCall" }],
			},

			{
				code: `
function Component() {
    switch (value) {
        case 1:
            useMemo(() => {});
            break;
    }
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component() {
    if (condition) return null;
    useEffect(() => {});
}
`,
				errors: [{ messageId: "afterEarlyReturn" }],
			},

			{
				code: `
function Component() {
    if (a) return null;
    if (b) return null;
    useEffect(() => {});
}
`,
				errors: [{ messageId: "afterEarlyReturn" }],
			},

			{
				code: `
function Component() {
    for (let i = 0; i < 10; i++) {
        useState(i);
    }
}
`,
				errors: [{ messageId: "loopHook" }],
			},

			{
				code: `
function Component() {
    while (condition) {
        useEffect(() => {});
    }
}
`,
				errors: [{ messageId: "loopHook" }],
			},

			{
				code: `
function Component() {
    do {
        useMemo(() => {});
    } while (condition);
}
`,
				errors: [{ messageId: "loopHook" }],
			},

			{
				code: `
function Component() {
    for (const item of items) {
        useCallback(() => {});
    }
}
`,
				errors: [{ messageId: "loopHook" }],
			},

			{
				code: `
function Component() {
    for (const key in object) {
        useState(0);
    }
}
`,
				errors: [{ messageId: "loopHook" }],
			},

			{
				code: `
function Component() {
    const helper = () => {
        useState(0);
    };
}
`,
				errors: [{ messageId: "nestedFunction" }],
			},

			{
				code: `
function Component() {
    const helper = function() {
        useEffect(() => {});
    };
}
`,
				errors: [{ messageId: "nestedFunction" }],
			},

			{
				code: `
function Component() {
    function helper() {
        useMemo(() => {});
    }
}
`,
				errors: [{ messageId: "nestedFunction" }],
			},

			{
				code: `
function Component() {
    try {
        useEffect(() => {});
    } catch (error) {}
}
`,
				errors: [{ messageId: "tryBlockHook" }],
			},

			{
				code: `
function Component() {
    try {
        something();
    } catch (error) {
        useState(0);
    }
}
`,
				errors: [{ messageId: "tryBlockHook" }],
			},

			{
				code: `
function useRecursive() {
    const callback = useCallback(() => {
        useRecursive();
    }, []);
}
`,
				errors: [{ messageId: "recursiveHookCall" }],
			},

			{
				code: `
const useCustom = () => {
    if (condition) {
        useState(0);
    }
};
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component() {
    if (condition) {
        useBinding(0);
    }
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component() {
    for (let i = 0; i < 10; i++) {
        useBinding(i);
    }
}
`,
				errors: [{ messageId: "loopHook" }],
			},

			{
				code: `
function Component() {
    if (a) {
        if (b) {
            useEffect(() => {});
        }
    }
}
`,
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component() {
    if (loading) return <div>Loading</div>;
    useMemo(() => {});
}
`,
				errors: [{ messageId: "afterEarlyReturn" }],
			},

			{
				code: `
function Component() {
    if (condition) {
        useState(0);
        useEffect(() => {});
    }
}
`,
				options: [{ onlyHooks: ["useState"] }],
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
import { useState } from 'react';
function Component() {
    if (condition) {
        useState(0);
    }
}
`,
				options: [{ importSources: { "my-ecs": false, react: true } }],
				errors: [{ messageId: "conditionalHook" }],
			},
			{
				code: `
import React from "react";

function Component() {
    if (condition) {
        Namespace.React.useEffect(() => {});
    }
}
`,
				options: [{ importSources: { React: true } }],
				errors: [{ messageId: "conditionalHook" }],
			},

			{
				code: `
function Component() {
    try {
        go();
    } finally {
        try {
            useEffect(() => {});
        } catch {}
    }
    return null;
}
`,
				errors: [{ messageId: "tryBlockHook" }],
			},
		],
		valid: [
			`
function outer(flag) {
    if (flag) {
        function Inner() {
            useState(0);
            return null;
        }
    }
}
`,

			`
if (condition) {
    useFoo();
}
`,

			{
				code: `
function Component() {
	    useEffect(() => {});
}
`,
				documentation: { id: "pass", title: "Top-level hook call" },
			},

			`
function Component() {
    useState(0);
    useEffect(() => {});
    useMemo(() => {});
}
`,

			`
function Component() {
    useEffect(() => {
        if (condition) {
            doSomething();
        }
    });
}
`,

			`
function useCustom() {
    const [state, setState] = useState(0);
    useEffect(() => {});
    return state;
}
`,

			`
const Component = () => {
    useEffect(() => {});
};
`,

			`
const Component = function() {
    useState(0);
};
`,

			`
function Component() {
    const theme = useContext(ThemeContext) ?? "light";
    return theme;
}
`,
			`
function Component() {
    const label = useMemo(() => true, []) ? "a" : "b";
    return label;
}
`,
			`
function Component() {
    if (useFlag()) {
        doThing();
    }
    switch (useMode()) {
        case "first":
            doThing();
    }
}
`,

			`
function Component({ items }) {
    let total = 0;
    for (const item of items) {
        total += item;
    }
    try {
        total += 1;
    } catch {
        total = 0;
    }
    const [state] = useState(total);
    return state;
}
`,

			`
function Component({ items }) {
    const handler = () => {
        items.forEach(() => {
            return 1;
        });
    };
    useState(0);
    return handler;
}
`,

			`
const MemoArrow = memo(() => {
    useState(0);
    return null;
});
`,

			`
function Component() {
    try {
        something();
    } finally {
        useEffect(() => {});
    }
}
`,

			`
function Component() {
    if (condition) {
        doSomething();
    }
}
`,

			`
function Component() {
    useEffect(() => {});
    if (condition) return null;
}
`,

			`
function Component() {
    return useMemo(() => ({ value: 1 }), []);
}
`,

			`
function usePixel() {
    const binding = useBinding(0);
    return useMemo(
        () => ({
            scale: (value) => binding.map(b => value * b),
        }),
        [],
    );
}
`,

			`
function helper() {
    if (condition) {
        useEffect(() => {});
    }
}
`,

			`
function Component() {
    const [binding, setBinding] = useBinding(0);
}
`,

			`
function useCustomBinding() {
    const [binding, setBinding] = useBinding(0);
    return binding;
}
`,

			`
function Component() {
    React.useEffect(() => {});
}
`,

			`
function useMultiple() {
    useEffect(() => {});
    useCallback(() => {});
    useMemo(() => {});
}
`,

			`
function Component() {
    useState(0);
    useEffect(() => {});
    useContext(Context);
    useReducer(reducer, initial);
    useCallback(() => {});
    useMemo(() => {});
    useRef(null);
    useImperativeHandle(ref, () => ({}));
    useLayoutEffect(() => {});
    useDebugValue("label");
}
`,

			`
function Component(props) {
    useEffect(() => {
        console.log(props);
    });
}
`,

			`
const Component = () => {
    const value = useMemo(() => expensive());
    return value;
};
`,

			`
    const obj = {
        Component() {
            useState(0);
        }
    };
    `,
			`
    class Foo {
        Component() {
            useState(0);
        }
    }
    `,
			`
    class Foo {
        useCustom() {
            useState(0);
        }
    }
    `,
			`
    const hooks = {
        useCustom() {
            useState(0);
        }
    };
    `,

			`
    function Component() {
        useState(0);
    useEffect(() => {});
        useBinding(0);
    }
    `,

			{
				code: `
    function Component() {
        useState(0);
    }
    `,
				options: [{ importSources: { react: true } }],
			},
			{
				code: `
import React from "react";

function Component() {
    if (condition) {
        React.useEffect(() => {});
    }
}
`,
				options: [{ importSources: { React: false } }],
			},
			{
				code: `
import { memo, useState } from "react";

function Component() {
    useState(0);
}
`,
				options: [{ importSources: { react: true } }],
			},

			{
				code: `
    function Component() {
        if (condition) {
        useEntity(0);
        useComponent(0);
    }
    useState(0);
}
`,
				options: [{ ignoreHooks: ["useEntity", "useComponent"] }],
			},

			{
				code: `
function Component() {
    useEntity(0);
    if (condition) {
        useComponent(0);
    }
    useCustomHook(0);
}
`,
				options: [{ onlyHooks: ["useState", "useEffect"] }],
			},

			{
				code: `
import { useState } from 'react';
import { useState as useEcsState } from 'my-ecs';
function Component() {
    useState(0);
    if (condition) {
        useEcsState(0);
    }
}
`,
				options: [{ importSources: { "my-ecs": false, react: true } }],
			},

			{
				code: `
function Component() {
    if (condition) {
        ECS.useState(0);
    }
    React.useState(0);
}
`,
				options: [{ importSources: { ECS: false, React: true } }],
			},
		],
	});
});

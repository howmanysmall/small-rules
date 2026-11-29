import { describe } from "vitest";
import { jsx, ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/use-exhaustive-dependencies";

describe("use-exhaustive-dependencies", () => {
	jsx.run("use-exhaustive-dependencies", rule, {
		invalid: [
			{
				code: `
function Component({ a, b }) {
    useEffect(() => {
        print(a, b);
    }, [
        a, // re-run when a changes
    ]);
}
`,
				output: null,
				errors: [{ messageId: "missingDependency", suggestions: [] }],
			},
			{
				code: `
function Component({ a, b, c }) {
    useEffect(() => {
        print(a, b, c);
    }, [a /* first */]);
}
`,
				output: null,
				errors: [{ messageId: "missingDependencies", suggestions: [] }],
			},
			{
				code: `
function Component({ a, b }) {
    useEffect(() => {
        print(a);
    }, [
        a, // re-run when a changes
        b, // and when b changes
    ]);
}
`,
				output: null,
				errors: [{ messageId: "unnecessaryDependency", suggestions: [] }],
			},
			{
				code: `
function Component({ a, b }) {
    useEffect(() => {
        print(a);
    }, [a, b] /* outside */);
}
`,
				output: `
function Component({ a, b }) {
    useEffect(() => {
        print(a);
    }, [a] /* outside */);
}
`,
				errors: [
					{
						messageId: "unnecessaryDependency",
						suggestions: [
							{
								desc: "Remove 'b' from dependencies array",
								output: `
function Component({ a, b }) {
    useEffect(() => {
        print(a);
    }, [a] /* outside */);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ a, b }) {
    useEffect(() => {
        print(a, b);
    }, [
        a,
    ]);
}
`,
				output: `
function Component({ a, b }) {
    useEffect(() => {
        print(a, b);
    }, [a, b]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'b' to dependencies array",
								output: `
function Component({ a, b }) {
    useEffect(() => {
        print(a, b);
    }, [a, b]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        print(count);
    }, []);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        print(count);
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        print(count);
    }, [count]);
}
`,
							},
						],
					},
				],
				documentation: { id: "fail", title: "Missing effect dependency" },
			},

			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    const [name, setName] = useState("");
    useEffect(() => {
        console.log(count, name);
    }, []);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    const [name, setName] = useState("");
    useEffect(() => {
        console.log(count, name);
    }, [count, name]);
}
`,
				errors: [
					{
						messageId: "missingDependencies",
						suggestions: [
							{
								desc: "Add missing dependencies to array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    const [name, setName] = useState("");
    useEffect(() => {
        console.log(count, name);
    }, [count, name]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    });
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependenciesArray",
						suggestions: [
							{
								desc: "Add dependencies array: [count]",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, [count]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {}, [count]);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {}, []);
}
`,
				errors: [
					{
						messageId: "unnecessaryDependency",
						suggestions: [
							{
								desc: "Remove 'count' from dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {}, []);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ keep, value }: { keep: number; value: number }) {
    useEffect(() => {
        console.log(keep);
    }, [keep, (value as number)!]);
}
`,
				output: `
function Component({ keep, value }: { keep: number; value: number }) {
    useEffect(() => {
        console.log(keep);
    }, [keep]);
}
`,
				errors: [
					{
						messageId: "unnecessaryDependency",
						suggestions: [
							{
								desc: "Remove 'value' from dependencies array",
								output: `
function Component({ keep, value }: { keep: number; value: number }) {
    useEffect(() => {
        console.log(keep);
    }, [keep]);
}
`,
							},
						],
					},
				],
				language: "ts",
			},

			{
				code: `
function Component() {
    const handler = () => {};
    useEffect(() => {
        handler();
    }, [handler]);
}
`,
				errors: [{ messageId: "unstableDependency" }],
			},

			{
				code: `
function Component() {
    const config = {};
    useEffect(() => {
        console.log(config);
    }, [config]);
}
`,
				errors: [{ messageId: "unstableDependency" }],
			},

			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    const callback = useCallback(() => {
        console.log(count);
    }, []);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    const callback = useCallback(() => {
        console.log(count);
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    const callback = useCallback(() => {
        console.log(count);
    }, [count]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    const value = useMemo(() => {
        return count * 2;
    }, []);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    const value = useMemo(() => {
        return count * 2;
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    const value = useMemo(() => {
        return count * 2;
    }, [count]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    useLayoutEffect(() => {
        console.log(count);
    }, []);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    useLayoutEffect(() => {
        console.log(count);
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useLayoutEffect(() => {
        console.log(count);
    }, [count]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const obj = { prop: 1 };
    useEffect(() => {
        console.log(obj.prop);
    }, []);
}
`,
				output: `
function Component() {
    const obj = { prop: 1 };
    useEffect(() => {
        console.log(obj.prop);
    }, [obj.prop]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'obj.prop' to dependencies array",
								output: `
function Component() {
    const obj = { prop: 1 };
    useEffect(() => {
        console.log(obj.prop);
    }, [obj.prop]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const obj = { nested: { value: 1 } };
    useEffect(() => {
        console.log(obj.nested);
    }, [obj.nested.value]);
}
`,
				output: `
function Component() {
    const obj = { nested: { value: 1 } };
    useEffect(() => {
        console.log(obj.nested);
    }, []);
}
`,
				errors: [
					{
						messageId: "unnecessaryDependency",
						suggestions: [
							{
								desc: "Remove 'obj.nested.value' from dependencies array",
								output: `
function Component() {
    const obj = { nested: { value: 1 } };
    useEffect(() => {
        console.log(obj.nested);
    }, []);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component(ref) {
    const [value, setValue] = useState(0);
    useImperativeHandle(ref, () => ({
        getValue: () => value
    }), []);
}
`,
				output: `
function Component(ref) {
    const [value, setValue] = useState(0);
    useImperativeHandle(ref, () => ({
        getValue: () => value
    }), [value]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'value' to dependencies array",
								output: `
function Component(ref) {
    const [value, setValue] = useState(0);
    useImperativeHandle(ref, () => ({
        getValue: () => value
    }), [value]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    const [binding, setBinding] = useBinding(() => count);
    useEffect(() => {
        console.log(count);
    }, []);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    const [binding, setBinding] = useBinding(() => count);
    useEffect(() => {
        console.log(count);
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    const [binding, setBinding] = useBinding(() => count);
    useEffect(() => {
        console.log(count);
    }, [count]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, []);
    useCallback(() => {
        console.log(count);
    }, []);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, [count]);
    useCallback(() => {
        console.log(count);
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, [count]);
    useCallback(() => {
        console.log(count);
    }, []);
}
`,
							},
						],
					},
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, []);
    useCallback(() => {
        console.log(count);
    }, [count]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component(props) {
    useEffect(() => {
        console.log(props.value);
    }, []);
}
`,
				output: `
function Component(props) {
    useEffect(() => {
        console.log(props.value);
    }, [props.value]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'props.value' to dependencies array",
								output: `
function Component(props) {
    useEffect(() => {
        console.log(props.value);
    }, [props.value]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const obj = { prop: 1 };
    useMemo(() => obj?.prop, []);
}
`,
				output: `
function Component() {
    const obj = { prop: 1 };
    useMemo(() => obj?.prop, [obj?.prop]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'obj?.prop' to dependencies array",
								output: `
function Component() {
    const obj = { prop: 1 };
    useMemo(() => obj?.prop, [obj?.prop]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const obj = { nested: { value: 1 } };
    useMemo(() => obj?.nested?.value, []);
}
`,
				output: `
function Component() {
    const obj = { nested: { value: 1 } };
    useMemo(() => obj?.nested?.value, [obj?.nested?.value]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'obj?.nested?.value' to dependencies array",
								output: `
function Component() {
    const obj = { nested: { value: 1 } };
    useMemo(() => obj?.nested?.value, [obj?.nested?.value]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component({ foo }) {
    useMemo(() => foo!.bar, []);
}
`,
				output: `
function Component({ foo }) {
    useMemo(() => foo!.bar, [foo.bar]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'foo.bar' to dependencies array",
								output: `
function Component({ foo }) {
    useMemo(() => foo!.bar, [foo.bar]);
}
`,
							},
						],
					},
				],
				language: "ts",
			},

			{
				code: `
function Component() {
    const cellPadding = { x: 1 };
    useMemo(() => ({ cellPadding }), []);
}
`,
				output: `
function Component() {
    const cellPadding = { x: 1 };
    useMemo(() => ({ cellPadding }), [cellPadding]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'cellPadding' to dependencies array",
								output: `
function Component() {
    const cellPadding = { x: 1 };
    useMemo(() => ({ cellPadding }), [cellPadding]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const key = "prop";
    const value = 1;
    useMemo(() => ({ [key]: value }), [value]);
}
`,
				output: `
function Component() {
    const key = "prop";
    const value = 1;
    useMemo(() => ({ [key]: value }), [key, value]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'key' to dependencies array",
								output: `
function Component() {
    const key = "prop";
    const value = 1;
    useMemo(() => ({ [key]: value }), [key, value]);
}
`,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    let a = 1;
    useEffect(() => {
        console.log(a);
    }, []);
}
`,
				output: `
function Component() {
    let a = 1;
    useEffect(() => {
        console.log(a);
    }, [a]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'a' to dependencies array",
								output: `
function Component() {
    let a = 1;
    useEffect(() => {
        console.log(a);
    }, [a]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const count = props.count;
    useEffect(() => {
        console.log(count);
    }, [,]);
}
`,
				output: `
function Component() {
    const count = props.count;
    useEffect(() => {
        console.log(count);
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const count = props.count;
    useEffect(() => {
        console.log(count);
    }, [count]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        setCount(count + 1);
    }, [setCount]);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        setCount(count + 1);
    }, []);
}
`,
				options: [{ reportUnnecessaryStableDependencies: true }],
				errors: [
					{
						messageId: "unnecessaryDependency",
						suggestions: [
							{
								desc: "Remove 'setCount' from dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        setCount(count + 1);
    }, []);
}
`,
							},
						],
					},
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        setCount(count + 1);
    }, [count, setCount]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const count = props.count;
    function handler() {
        console.log(count);
    }
    useEffect(handler, []);
}
`,
				output: `
function Component() {
    const count = props.count;
    function handler() {
        console.log(count);
    }
    useEffect(handler, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const count = props.count;
    function handler() {
        console.log(count);
    }
    useEffect(handler, [count]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ count }) {
    const handler = () => {
        console.log(count);
    };
    useEffect(handler, []);
}
`,
				output: `
function Component({ count }) {
    const handler = () => {
        console.log(count);
    };
    useEffect(handler, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component({ count }) {
    const handler = () => {
        console.log(count);
    };
    useEffect(handler, [count]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const obj = { value: 1 };
    useMemo(() => obj["value"], []);
}
`,
				output: `
function Component() {
    const obj = { value: 1 };
    useMemo(() => obj["value"], [obj["value"]]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'obj[\"value\"]' to dependencies array",
								output: `
function Component() {
    const obj = { value: 1 };
    useMemo(() => obj["value"], [obj["value"]]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, [value + 1]);
}
`,
				output: `
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, []);
}
`,
				errors: [
					{
						messageId: "unnecessaryDependency",
						suggestions: [
							{
								desc: "Remove 'value + 1' from dependencies array",
								output: `
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, []);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const value = Math["random"]();
    useEffect(() => {
        console.log(value);
    }, []);
}
`,
				output: `
function Component() {
    const value = Math["random"]();
    useEffect(() => {
        console.log(value);
    }, [value]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'value' to dependencies array",
								output: `
function Component() {
    const value = Math["random"]();
    useEffect(() => {
        console.log(value);
    }, [value]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const { stable, ...rest } = useCustomState();
    useEffect(() => {
        console.log(rest);
    }, []);
}
`,
				output: `
function Component() {
    const { stable, ...rest } = useCustomState();
    useEffect(() => {
        console.log(rest);
    }, [rest]);
}
`,
				options: [{ hooks: [{ name: "useCustomState", stableResult: ["stable"] }] }],
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'rest' to dependencies array",
								output: `
function Component() {
    const { stable, ...rest } = useCustomState();
    useEffect(() => {
        console.log(rest);
    }, [rest]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const [stable, ...rest] = useCustomState();
    useEffect(() => {
        console.log(rest);
    }, []);
}
`,
				output: `
function Component() {
    const [stable, ...rest] = useCustomState();
    useEffect(() => {
        console.log(rest);
    }, [rest]);
}
`,
				options: [{ hooks: [{ name: "useCustomState", stableResult: [0] }] }],
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'rest' to dependencies array",
								output: `
function Component() {
    const [stable, ...rest] = useCustomState();
    useEffect(() => {
        console.log(rest);
    }, [rest]);
}
`,
							},
						],
					},
				],
			},
		],
		valid: [
			{
				code: `
function Component(props) {
    useEffect(() => {
        console.log(props.a.b);
        console.log(props.a);
    }, [props.a.b]);
}
`,
			},
			{
				code: `
function Component() {
    const a = 1 as any;
    const b = (2 as const) satisfies number;
    useEffect(() => {
        console.log(a, b);
    }, [a, b]);
}
`,
				language: "ts",
			},
			{
				code: `
function Component() {
    const [_, setter] = useCustomState();
    useEffect(() => {
        setter();
    }, []);
}
`,
				options: [
					{
						hooks: [{ name: "useCustomState", stableResult: 1 }],
					},
				],
			},
			{
				code: `
function Component() {
    const { stable } = useCustomObject();
    useEffect(() => {
        stable();
    }, []);
}
`,
				options: [
					{
						hooks: [{ name: "useCustomObject", stableResult: ["stable"] }],
					},
				],
			},
			{
				code: `
function Component() {
    const count = props.count;
    useIgnoredEffect(() => {
        console.log(count);
    }, []);
}
`,
				options: [
					{
						hooks: [{ name: "useIgnoredEffect" }],
					},
				],
			},
			{
				code: `
function Component() {
    const value = 1;
    useEffect(() => {
        console.log("ok");
    }, [value]);
}
`,
				options: [{ reportUnnecessaryDependencies: false, reportUnnecessaryStableDependencies: true }],
			},
			{
				code: `
function Component() {
    useCustomHook(() => {
        console.log("closure exists");
    });
}
`,
				options: [{ hooks: [{ name: "useCustomHook", closureIndex: 1, dependenciesIndex: 2 }] }],
			},
			{
				code: `
function Component() {
    useEffect(missingCallback, []);
}
`,
			},
			{
				code: `
function Component() {
    const a = 1;
    useEffect(() => {
        print(a);
    }, [a]);
}
`,
				documentation: { id: "pass", title: "Complete effect dependencies" },
			},

			`
function Component() {
    const a = 1;
    const b = 2;
    useEffect(() => {
        console.log(a, b);
    }, [a, b]);
}
`,

			`
function Component({ deps }) {
    useEffect(() => {
        console.log(deps);
    }, [...deps]);
}
`,

			`
function Component({ deps }) {
    const a = 1;
    useEffect(() => {
        console.log(a, deps);
    }, [a, ...deps]);
}
`,

			`
function Component() {
    useEffect(() => {
        console.log("hello");
    }, []);
}
`,

			`
function Component() {
    const [state, setState] = useState(0);
    useEffect(() => {
        setState(1);
    }, []);
}
`,

			`
function Component() {
    const [state, setState] = useState(0);
    useEffect(() => {
        console.log(state);
        setState(1);
    }, [state]);
}
`,

			`
function Component() {
    const [state, dispatch] = useReducer(reducer, initial);
    useEffect(() => {
        dispatch({ type: "INCREMENT" });
    }, []);
}
`,

			`
function Component() {
    const ref = useRef(null);
    useEffect(() => {
        console.log(ref.current);
    }, []);
}
`,

			`
function Component() {
    const [binding, setBinding] = useBinding(0);
    useEffect(() => {
        setBinding(1);
        console.log(binding);
    }, []);
}
`,

			`
import { helper } from "./utils";
function Component() {
    useEffect(() => {
        helper();
    }, []);
}
`,

			`
const CONSTANT = 10;
function Component() {
    useEffect(() => {
        console.log(CONSTANT);
    }, []);
}
`,

			`
function Component() {
    const obj = { prop: 1 };
    useEffect(() => {
        console.log(obj.prop);
    }, [obj]);
}
`,

			`
function Component() {
    const obj = { nested: { value: 1 } };
    useEffect(() => {
        console.log(obj.nested.value);
    }, [obj.nested.value]);
}
`,

			`
function Component() {
    const a = 1;
    const callback = useCallback(() => {
        console.log(a);
    }, [a]);
}
`,

			`
function Component() {
    const a = 1;
    const value = useMemo(() => {
        return a * 2;
    }, [a]);
}
`,

			`
function Component() {
    const a = 1;
    useLayoutEffect(() => {
        console.log(a);
    }, [a]);
}
`,

			`
function Component(ref) {
    const value = 1;
    useImperativeHandle(ref, () => ({
        getValue: () => value
    }), [value]);
}
`,

			`
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, [value]);
}
`,

			`
function Component(callback) {
    useEffect(() => {
        callback();
    }, [callback]);
}
`,

			`
function Component() {
    useEffect(() => {
        console.log("hello");
    });
}
`,

			`
function Component() {
    const a = 1;
    useEffect(() => {
        if (condition) {
            console.log(a);
        }
    }, [a]);
}
`,

			`
function Component() {
    const a = 1;
    React.useEffect(() => {
        console.log(a);
    }, [a]);
}
`,

			`
function Component() {
    const a = 1;
    useEffect(() => { console.log(a); }, [a]);
    useLayoutEffect(() => { console.log(a); }, [a]);
    useCallback(() => { console.log(a); }, [a]);
    useMemo(() => a, [a]);
}
`,

			`
function Component() {
    const [isPending, startTransition] = useTransition();
    useEffect(() => {
        startTransition(() => {
            // transition
        });
    }, []);
}
`,

			`
function Component({ status, onStatus }) {
    const onPolled = useEffectEvent((next) => {
        onStatus(next);
    });
    useEffect(() => {
        if (status !== "running") return undefined;
        const timer = setInterval(() => {
            readStatus().then((next) => {
                onPolled(next);
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [status]);
}
`,
			`
function Component({ value, onChange }) {
    const onValue = React.useEffectEvent(onChange);
    useEffect(() => {
        onValue(value);
    }, [value]);
}
`,

			`
function Component(props) {
    const [state, setState] = useState(0);
    useEffect(() => {
        setState(props.value);
    }, [props.value]);
}
`,

			`
function Component() {
    const obj = { prop: 1 };
    const key = "prop";
    useEffect(() => {
        console.log(obj[key]);
    }, [obj, key]);
}
`,

			`
function Component() {
    const [binding1] = useBinding(0);
    const [binding2] = useBinding(0);
    useEffect(() => {
        console.log(binding1, binding2);
    }, []);
}
`,

			`
function Component() {
    useEffect(() => {
        const arr = new Array();
    }, []);
}
`,

			`
function Component() {
    const setMemorySafeState = useCallback((newState) => {
        // Type annotations like SetStateAction<S> would be here in real code
        setState(newState);
    }, []);
}
`,

			`
function Component() {
    const joined = React.joinBindings({ a, b });
    useEffect(() => {
        console.log(joined);
    }, []);
}
`,

			`
function Component() {
    const binding = useBinding(0);
    const mapped = binding.map(x => x * 2);
    useEffect(() => {
        console.log(mapped);
    }, []);
}
`,

			`
function Component() {
    const scaleBinding = React.joinBindings({ a, b }).map(({ a, b }) => a + b);
    useMemo(() => {
        return scaleBinding.map(scale => scale * 2);
    }, []);
}
`,

			`
const log = { Warning: () => {}, Info: () => {} };
function Component() {
    useEffect(() => {
        log.Warning("test");
        log.Info("info");
    }, []);
}
`,

			`
function useOuter() {
    const helper = () => {};

    function useInner() {
        useEffect(() => {
            helper();
        }, []);
    }
}
`,

			`
function Component() {
    const x = 1;
    const y = "string";
    const z = null;
    useEffect(() => {
        console.log(x, y, z);
    }, []);
}
`,
			`
function Component() {
    const value = 10;
    useMemo(() => {
        if (value === undefined) return null;
        return value;
    }, [value]);
}
`,
			`
function Component() {
    useCallback(() => {
        return Promise.resolve();
    }, []);
}
`,
			`
function Component() {
    useEffect(() => {
        console.log(Math.PI);
    }, []);
}
`,
			`
function Component() {
    useMemo(() => {
        const arr = new Array();
        return arr;
    }, []);
}
`,
			`
function Component() {
    useEffect(() => {
        const map = new Map();
        const set = new Set();
        const date = new Date();
    }, []);
}
`,
			`
function Component() {
    const i = 10;
    const items = [1, 2, 3];
    useMemo(() => {
        for (let i = 0; i < items.length; i++) {
            console.log(i);
        }
    }, [items]);
}
`,
			`
function Component() {
    const local = 10;
    useMemo(() => {
        {
            let local = 0;
            console.log(local);
        }
    }, []);
}
`,

			`
function Component() {
    const obj = { prop: 1 };
    useMemo(() => obj?.prop, [obj?.prop]);
}
`,

			`
function Component() {
    const obj = { nested: { value: 1 } };
    useMemo(() => obj?.nested?.value, [obj?.nested?.value]);
}
`,

			`
function Component() {
    const obj = { nested: { value: 1 } };
    useMemo(() => obj?.nested.value, [obj?.nested.value]);
}
`,

			`
function Component() {
    const obj = { nested: { value: 1 } };
    useMemo(() => obj.nested?.value, [obj.nested?.value]);
}
`,

			`
function Component() {
    const obj = { prop: 1 };
    useMemo(() => obj?.prop, [obj]);
}
`,

			`
function Component({ obj }) {
    useMemo(() => obj?.method(), [obj]);
}
`,

			`
function Component({ items }) {
    useMemo(() => items.map(x => x * 2), [items]);
}
`,

			`
function Component({ items }) {
    useMemo(() => items.filter(x => x > 1).map(x => x * 2), [items]);
}
`,

			`
function Component({ data }) {
    useMemo(() => data.users.filter(x => x > 0).map(x => x * 2).slice(0, 2), [data.users]);
}
`,

			`
function Component({ obj }) {
    useMemo(() => obj.nested.items.map(x => x * 2), [obj.nested.items]);
}
`,

			{
				code: `
function Component({ foo }) {
    useMemo(() => foo!.bar, [foo]);
}
`,
				language: "ts",
			},

			{
				code: `
function Component({ foo }) {
    useMemo(() => foo!.bar!.baz, [foo]);
}
`,
				language: "ts",
			},

			{
				code: `
function Component({ foo }) {
    useMemo(() => foo?.bar!.baz, [foo]);
}
`,
				language: "ts",
			},

			{
				code: `
function Component({ obj }) {
    useMemo(() => obj!.items.map(x => x * 2), [obj]);
}
`,
				language: "ts",
			},

			`
function Component() {
    const cellPadding = { x: 1 };
    const resolvedCellPadding = cellPadding ?? { x: 0 };
    useMemo(() => ({ cellPadding: resolvedCellPadding }), [resolvedCellPadding]);
}
`,

			`
function Component() {
    const a = 1;
    const b = 2;
    useMemo(() => ({ a, b: b * 2 }), [a, b]);
}
`,

			`
function Component() {
    const key = "prop";
    const value = 1;
    useMemo(() => ({ [key]: value }), [key, value]);
}
`,

			`
function Component() {
    const toggle = useCallback((key) => {
        if (key === "other") {
            toggle("self");
        }
    }, []);
}
`,

			`
function Component() {
    const [count] = useState(0);
    const toggle = useCallback((key) => {
        console.log(count);
        if (key === "other") {
            toggle("self");
        }
    }, [count]);
}
`,

			`
function Component() {
    const factorial = useMemo(() => {
        const compute = (n) => n <= 1 ? 1 : n * compute(n - 1);
        return compute;
    }, []);
}
`,

			`
function Component() {
    const [state, toggle] = useCustomHook(() => {
        toggle();
    }, []);
}
`,
		],
	});

	jsx.run("use-exhaustive-dependencies", rule, {
		invalid: [
			{
				code: `
function Component() {
    const [count, setCount] = useState(0);
    useCustomHook(() => {
        console.log(count);
    }, []);
}
`,
				output: `
function Component() {
    const [count, setCount] = useState(0);
    useCustomHook(() => {
        console.log(count);
    }, [count]);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomHook",
								closureIndex: 0,
								dependenciesIndex: 1,
							},
						],
					},
				],
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component() {
    const [count, setCount] = useState(0);
    useCustomHook(() => {
        console.log(count);
    }, [count]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const { setter, value } = useCustomState();
    useEffect(() => {
        value();
    }, []);
}
`,
				output: `
function Component() {
    const { setter, value } = useCustomState();
    useEffect(() => {
        value();
    }, [value]);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: ["setter"],
							},
						],
					},
				],
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'value' to dependencies array",
								output: `
function Component() {
    const { setter, value } = useCustomState();
    useEffect(() => {
        value();
    }, [value]);
}
`,
							},
						],
					},
				],
			},
		],
		valid: [
			{
				code: `
function Component() {
    const b = 1;
    useEffect(() => {}, [b]);
}
`,
				options: [
					{
						reportUnnecessaryDependencies: false,
					},
				],
			},

			{
				code: `
function Component() {
    const a = 1;
    useEffect(() => {
        console.log(a);
    });
}
`,
				options: [
					{
						reportMissingDependenciesArray: false,
					},
				],
			},

			{
				code: `
function Component({ a }) {
    useEffect(() => {
        console.log(a);
    });
}
`,
				options: [
					{
						reportMissingDependenciesArray: false,
					},
				],
			},

			{
				code: `
function Component() {
    const a = 1;
    useCustomHook(() => {
        console.log(a);
    }, [a]);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomHook",
								closureIndex: 0,
								dependenciesIndex: 1,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const setter = useCustomState();
    useEffect(() => {
        setter(1);
    }, []);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: true,
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const [state, setter] = useCustomState();
    useEffect(() => {
        setter(1);
    }, []);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: [1],
							},
						],
					},
				],
			},

			{
				code: `
function Component() {
    const { setter } = useCustomState();
    useEffect(() => {
        setter(1);
    }, []);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: ["setter"],
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const { setter: setValue = () => {} } = useCustomState();
    useEffect(() => {
        setValue(1);
    }, []);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: ["setter"],
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const { "set-value": setValue } = useCustomState();
    useEffect(() => {
        setValue(1);
    }, []);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: ["set-value"],
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const { setter, ...rest } = useCustomState();
    useEffect(() => {
        setter(1);
    }, []);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: ["setter"],
							},
						],
					},
				],
			},

			`
function Component() {
    React.useEffect(() => {}, []);
}
`,
			`
function Component() {
    const key = "prop";
    const obj = { prop: 1 };
    useEffect(() => {
        console.log(obj[key]);
    }, [obj[key]]);
}
`,
			{
				code: `
function Component() {
    const a = 1;
    const b = 2;
    const c = true;
    const d = 4;
    useEffect(() => {
        console.log(a, b, c, d);
    }, [a && b, c ? d : a]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
			},
			{
				code: `
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, [+value, \`\${value}\`]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
			},
			{
				code: `
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, [(value as number)!]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
				language: "ts",
			},
			{
				code: `
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, [condition ? value : fallback]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
			},
			{
				code: `
function Component() {
    const obj = { prop: 1 };
    useEffect(() => {
        console.log(obj);
    }, [obj?.prop]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
			},
			{
				code: `
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, [value as number]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
				language: "ts",
			},
			{
				code: `
function Component({ value }: { value: number }) {
    useEffect(() => {
        console.log(value);
    }, [(value + 1) as number]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
				language: "ts",
			},
			{
				code: `
function Component({ value }) {
    useEffect(() => {
        console.log(value);
    }, [value + 1]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
			},
			{
				code: `
function Component() {
    const value = 1;
    const fallback = 0;
    useEffect(() => {
        console.log(value, fallback);
    }, [value ?? fallback]);
}
`,
				options: [{ reportUnnecessaryDependencies: false }],
			},
			{
				code: `
function Component() {
    const value = 1;
    useEffect(() => {
        type Value = typeof value;
        const local: Value = 1;
        console.log(local);
    }, []);
}
`,
				language: "ts",
			},
			`
function Component() {
    function helper() {}
    useEffect(() => {
        helper();
    }, []);
}
`,
			`
function Component() {
    const a = -1;
    useEffect(() => {
        console.log(a);
    }, []);
}
`,
			`
function Component() {
    const handler = useCallback(() => {}, []);
    useEffect(handler, []);
}
`,
			`
const count = 0;
const handler = () => {
    console.log(count);
};

function Component() {
    useEffect(handler, []);
}
`,
			`
function Component() {
    const handler = 1;
    useEffect(handler, []);
}
`,
			`
function Component() {
    useEffect(createHandler(), []);
}
`,
			`
function Component() {
    const count = props.count;
    useEffect(() => {
        console.log(count);
    }, getDependencies());
}
`,
			`
function Component() {
    const count = props.count;
    React["useEffect"](() => {
        console.log(count);
    }, []);
}
`,
			{
				code: `
function Component() {
    const [, , setter] = useCustomState();
    useEffect(() => {
        setter(1);
    }, []);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: [2],
							},
						],
					},
				],
			},
			{
				code: `
function Component() {
    const [setter] = useCustomState();
    useEffect(() => {
        setter(1);
    }, []);
}
`,
				options: [
					{
						hooks: [
							{
								name: "useCustomState",
								stableResult: [0],
							},
						],
					},
				],
			},
		],
	});

	describe("t4 behavior lock: option-sensitive and import-sensitive interactions", () => {
		jsx.run("use-exhaustive-dependencies - reportUnnecessaryStableDependencies", rule, {
			invalid: [
				{
					code: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, [setCount]);
}
`,
					output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, []);
}
`,
					options: [{ reportUnnecessaryStableDependencies: true }],
					errors: [
						{
							messageId: "unnecessaryDependency",
							suggestions: [
								{
									desc: "Remove 'setCount' from dependencies array",
									output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, []);
}
`,
								},
							],
						},
						{
							messageId: "missingDependency",
							suggestions: [
								{
									desc: "Add 'count' to dependencies array",
									output: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, [count, setCount]);
}
`,
								},
							],
						},
					],
				},
			],
			valid: [
				{
					code: `
function Component() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log(count);
    }, [count]);
}
`,
					options: [{ reportUnnecessaryStableDependencies: true }],
				},
			],
		});

		jsx.run("use-exhaustive-dependencies - resolveExpressionDependencies false", rule, {
			invalid: [
				{
					code: `
function Component({ count }) {
    useEffect(() => {
        console.log(count);
    }, [count + 1]);
}
`,
					output: `
function Component({ count }) {
    useEffect(() => {
        console.log(count);
    }, [count, count + 1]);
}
`,
					options: [{ reportUnnecessaryDependencies: false, resolveExpressionDependencies: false }],
					errors: [
						{
							messageId: "missingDependency",
							suggestions: [
								{
									desc: "Add 'count' to dependencies array",
									output: `
function Component({ count }) {
    useEffect(() => {
        console.log(count);
    }, [count, count + 1]);
}
`,
								},
							],
						},
					],
				},
			],
			valid: [
				{
					code: `
function Component() {
    const obj = { prop: 1 };
    const key = "prop";
    useEffect(() => {
        console.log(obj[key]);
    }, [obj]);
}
`,
					options: [{ resolveExpressionDependencies: false }],
				},
			],
		});
	});
});

describe("use-exhaustive-dependencies - coverage locks", () => {
	jsx.run("use-exhaustive-dependencies - coverage locks", rule, {
		invalid: [
			{
				code: `
function Component() {
    const [setter] = useCustomState();
    useEffect(() => {
        setter(1);
    }, []);
}
`,
				output: `
function Component() {
    const [setter] = useCustomState();
    useEffect(() => {
        setter(1);
    }, [setter]);
}
`,
				options: [{ hooks: [{ name: "useCustomState", stableResult: [1] }] }],
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'setter' to dependencies array",
								output: `
function Component() {
    const [setter] = useCustomState();
    useEffect(() => {
        setter(1);
    }, [setter]);
}
`,
							},
						],
					},
				],
			},
		],
		valid: [
			{
				code: `
const tracker = createTracker();

function Component() {
    useEffect(() => {
        tracker.flush();
    }, []);
}
`,
			},
			{
				code: `
const DEFAULT_TITLE = "Home";

function Component({ count }) {
    const deps = [count];
    useEffect(() => {
        console.log(DEFAULT_TITLE, count);
    }, deps);
}
`,
			},
		],
	});

	ts.run("use-exhaustive-dependencies - type assertion coverage locks", rule, {
		invalid: [
			{
				code: `
function Component({ count }) {
    useEffect(() => {
        console.log(<number>count);
    }, []);
}
`,
				output: `
function Component({ count }) {
    useEffect(() => {
        console.log(<number>count);
    }, [count]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'count' to dependencies array",
								output: `
function Component({ count }) {
    useEffect(() => {
        console.log(<number>count);
    }, [count]);
}
`,
							},
						],
					},
				],
			},
		],
		valid: [],
	});

	jsx.run("use-exhaustive-dependencies - review fixes", rule, {
		invalid: [
			{
				code: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.a);
        console.log(obj.b);
    }, [obj.a]);
}
`,
				output: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.a);
        console.log(obj.b);
    }, [obj.a, obj.b]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'obj.b' to dependencies array",
								output: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.a);
        console.log(obj.b);
    }, [obj.a, obj.b]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.b);
    }, [obj.a]);
}
`,
				output: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.b);
    }, []);
}
`,
				errors: [
					{
						messageId: "unnecessaryDependency",
						suggestions: [
							{
								desc: "Remove 'obj.a' from dependencies array",
								output: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.b);
    }, []);
}
`,
							},
						],
					},
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'obj.b' to dependencies array",
								output: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.b);
    }, [obj.a, obj.b]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.a);
        console.log(obj.b);
        console.log(obj.a);
    });
}
`,
				output: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.a);
        console.log(obj.b);
        console.log(obj.a);
    }, [obj.a, obj.b]);
}
`,
				errors: [
					{
						messageId: "missingDependenciesArray",
						suggestions: [
							{
								desc: "Add dependencies array: [obj.a, obj.b]",
								output: `
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.a);
        console.log(obj.b);
        console.log(obj.a);
    }, [obj.a, obj.b]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ a, b, rest }) {
    const v = useMemo(() => a * rest.length, [...rest, a, b]);
    return v;
}
`,
				output: `
function Component({ a, b, rest }) {
    const v = useMemo(() => a * rest.length, [...rest, a]);
    return v;
}
`,
				errors: [
					{
						messageId: "unnecessaryDependency",
						suggestions: [
							{
								desc: "Remove 'b' from dependencies array",
								output: `
function Component({ a, b, rest }) {
    const v = useMemo(() => a * rest.length, [...rest, a]);
    return v;
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ a, b, rest }) {
    const v = useMemo(() => a * b * rest.length, [...rest, a]);
    return v;
}
`,
				output: `
function Component({ a, b, rest }) {
    const v = useMemo(() => a * b * rest.length, [...rest, a, b]);
    return v;
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'b' to dependencies array",
								output: `
function Component({ a, b, rest }) {
    const v = useMemo(() => a * b * rest.length, [...rest, a, b]);
    return v;
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ a }) {
    useEffect(function () {
        console.log(a);
    }, []);
}
`,
				output: `
function Component({ a }) {
    useEffect(function () {
        console.log(a);
    }, [a]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'a' to dependencies array",
								output: `
function Component({ a }) {
    useEffect(function () {
        console.log(a);
    }, [a]);
}
`,
							},
						],
					},
				],
			},
			{
				code: `
function Component({ name }) {
    const label = \`Hello \${name}\`;
    useEffect(() => {
        console.log(label);
    }, []);
}
`,
				output: `
function Component({ name }) {
    const label = \`Hello \${name}\`;
    useEffect(() => {
        console.log(label);
    }, [label]);
}
`,
				errors: [
					{
						messageId: "missingDependency",
						suggestions: [
							{
								desc: "Add 'label' to dependencies array",
								output: `
function Component({ name }) {
    const label = \`Hello \${name}\`;
    useEffect(() => {
        console.log(label);
    }, [label]);
}
`,
							},
						],
					},
				],
			},
		],
		valid: [
			`
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.a);
        console.log(obj.b);
    }, [obj.a, obj.b]);
}
`,
			`
function Component({ obj }) {
    useEffect(() => {
        console.log(obj.a);
        console.log(obj.b);
        console.log(obj);
    }, [obj]);
}
`,
			`
function Component({ obj }) {
    useEffect(() => {
        console.log(obj?.a);
        console.log(obj.a.c);
    }, [obj?.a]);
}
`,
			`
function Component({ a, rest }) {
    useMemo(() => a * rest.length, [...rest, a]);
}
`,
			`
function Component({ a }) {
    useEffect(function () {
        console.log(a);
    }, [a]);
}
`,
			`
function Component() {
    const label = \`Hello\`;
    useEffect(() => {
        console.log(label);
    }, []);
}
`,
		],
	});
});

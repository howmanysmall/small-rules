import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/react-hooks-strict-return";

const errors = [{ messageId: "tooManyReturnValues" }];

describe("react-hooks-strict-return", () => {
	js.run("react-hooks-strict-return", rule, {
		invalid: [
			{
				code: "function useFoo() { return [1, 2, 3] }",
				errors: [{ messageId: "tooManyReturnValues" }],
				documentation: { id: "fail", title: "Hook returns too many values" },
			},

			{ code: "function useFoo() { const bar = [1, 2, 3]; return bar; }", errors },

			{ code: "const bar = [1, 2, 3]; function useFoo() { return bar; }", errors },

			{ code: "const useFoo = () => { const bar = [1, 2, 3]; return bar; }", errors },

			{ code: "function useFoo() { return [,,,] }", errors },

			{ code: "function useFoo() { const bar = [1, 2, 3]; return [...bar] }", errors },
			{ code: "const useFoo = () => { const bar = [1, 2, 3]; return [...bar] }", errors },

			{ code: "function useFoo() { const bar = [1, 2]; const baz = [3]; return [...bar, ...baz]; }", errors },

			{ code: "function useFoo() { return [...[1, 2, 3, 4]]; }", errors },

			{ code: "function useFoo() { useEffect(() => {}); return [1, 2, 3, 4]; }", errors },
			{ code: "function useFoo() { useSomeOtherHook(); return [1, 2, 3, 4]; }", errors },
			{ code: "function useFoo() { useSomeOtherHook(); useEffect(() => {}); return [1, 2, 3, 4]; }", errors },

			{
				code: "function useFoo() { const a = [1, 2]; const b = [...a]; const c = [...b, 3]; return c; }",
				errors,
			},

			{ code: "function useFoo(flag) { if (flag) { return [1, 2, 3]; } return [1]; }", errors },
			{ code: "function useFoo(list) { for (const item of list) { return [item, 1, 2]; } return [1]; }", errors },
			{ code: "function useFoo() { try { return [1, 2, 3]; } catch { return [1]; } }", errors },

			{ code: "const foo = function useFoo() { return [1, 2, 3]; };", errors },

			{ code: "function useItems() { items.forEach((item) => { return [item]; }); return [1, 2, 3]; }", errors },

			{ code: "function useOuter() { function useInner() { return [1, 2, 3]; } return useInner; }", errors },
			{
				code: "const useOuter = () => { const useInner = () => { return [1, 2, 3]; }; return useInner; };",
				errors,
			},
			{
				code: "function useOuter() { const make = () => { function useInner() { return [1, 2, 3]; } return useInner; }; return make; }",
				errors,
			},
			{
				code: "function useOuter() { function useInner() { return [1, 2, 3]; } return [4, 5, 6]; }",
				errors: [{ messageId: "tooManyReturnValues" }, { messageId: "tooManyReturnValues" }],
			},
		],
		valid: [
			{
				code: "function useFoo() { return [1] }",
				documentation: { id: "pass", title: "Hook returns one value" },
			},
			{ code: "function useFoo() { return [1, 2] }" },
			{ code: "function useFoo() { const bar = [1, 2]; return bar; }" },
			{ code: "function useFoo() { const bar = [1, 2]; return [...bar]; }" },
			{ code: "function useFoo(rest) { return [...rest]; }" },
			{ code: "function useFoo() { return [...getValues()]; }" },
			{ code: "function useFoo() { return ['bar', () => {}] }" },
			{ code: "function useFoo() { return [1, [1, 2, 3].map(() => 1)] }" },
			{ code: "function useFoo() { const bar = [1]; const baz = [2]; return [...bar, ...baz]; }" },

			{ code: "function useFoo() { return {one: 1, two: 2, three: 3} }" },
			{ code: "function useFoo() { const bar = {one: 1, two: 2, three: 3}; return bar }" },
			{ code: "function useFoo() { const bar = {one: 1, two: 2, three: 3}; return {...bar} }" },
			{ code: "function useFoo() { const bar = {one: 1, two: 2, three: 3}; return {...bar, four: 4} }" },

			{ code: "function foo() { return [1, 2, 3] }" },
			{ code: "function foo() { return [0, {one: 1, two: 2, three: 3}, 4, 5,] }" },

			{ code: "function useFoo() { return null }" },
			{ code: "function useFoo() { return 1 }" },
			{ code: "function useFoo() {}" },
			{ code: "function useFoo() { return 'bar'; }" },

			{ code: "function useFoo(bar) { return bar; }" },

			{ code: "function useFoo() { return undeclaredGlobal; }" },

			{ code: "function useFoo() { return 'bar'; } function baz() { return [1, 2, 3, 4] }" },

			{ code: "function useFoo() { const bar = 1; return [bar, () => {}]; }" },

			{ code: "function useHookWithNoReturn() {}" },
			{ code: "function useHookUndefinedReturn() { return; }" },

			{ code: "export default function() { return; }" },
			{ code: "const useFoo = ({ value }) => [1, 2, 3];" },

			{ code: "function useLoop() { const a = [...a]; return a; }" },
			{ code: "function useLoop() { const a = [...b]; const b = [...a]; return a; }" },

			{
				code: [
					"function useItems() {",
					"\tconst sorted = useMemo(() => { return [a, b, c, d, e]; }, []);",
					"\titems.forEach((item) => { return [item, 1, 2, 3, 4]; });",
					"\treturn sorted;",
					"}",
				].join("\n"),
			},
			{ code: "function useFoo() { return () => { return [1, 2, 3]; }; }" },
			{ code: "function useFoo() { function helper() { return [1, 2, 3]; } return helper; }" },
			{ code: "const useFoo = () => { const run = function () { return [1, 2, 3]; }; return run; };" },
			{ code: "function useFoo() { const run = () => { const bar = [1, 2, 3]; return bar; }; return run; }" },
			{ code: "function useOuter() { function inner() { return [1, 2, 3]; } return [inner, 1]; }" },
		],
	});
});

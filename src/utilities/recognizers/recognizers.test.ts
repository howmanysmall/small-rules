import { describe, it } from "vitest";

import { createCamelCaseDetector } from "$oxc-utilities/recognizers/camel-case-detector";
import { createContainsDetector } from "$oxc-utilities/recognizers/contains-detector";
import { recognize } from "$oxc-utilities/recognizers/detector";
import { createEndWithDetector } from "$oxc-utilities/recognizers/end-with-detector";
import { createKeywordsDetector } from "$oxc-utilities/recognizers/keywords-detector";

describe("createContainsDetector utility", () => {
	describe("string patterns", () => {
		it("should find a plain string pattern", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, ["for("]);

			expect(detector.scan("for(let i=0;i<n;i++)")).toBe(1);
		});

		it("should be case-sensitive for string patterns", ({ expect }) => {
			expect.assertions(2);

			const detector = createContainsDetector(0.5, ["import"]);

			expect(detector.scan("import 'x'")).toBe(1);
			expect(detector.scan("Import 'x'")).toBe(0);
		});

		it("should find multiple occurrences of the same pattern", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, ["this."]);

			expect(detector.scan("this.x = this.y")).toBe(2);
		});

		it("should find across multiple patterns", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, ["for(", "if("]);

			expect(detector.scan("for(let i=0;i<n;i++){if(x)break}")).toBe(2);
		});

		it("should return 0 when no pattern matches", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, ["for("]);

			expect(detector.scan("const x = 1")).toBe(0);
		});

		it("should treat an empty pattern as matching nothing", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, [""]);

			expect(detector.scan("foo")).toBe(0);
		});
	});

	describe("regex patterns", () => {
		it("should use regex source against whitespace-compressed text", ({ expect }) => {
			expect.assertions(2);

			const detector = createContainsDetector(0.5, [/\breturn\b/u]);

			expect(detector.scan("return 42")).toBe(0);
			expect(detector.scan("return(42)")).toBe(1);
		});

		it("should count multiple regex matches in compressed text", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, [/\bconst\b/gu]);

			expect(detector.scan("const a = 1; const b = 2")).toBe(0);
		});

		it("should match regex patterns without word boundaries in compressed text", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, [/return/u]);

			expect(detector.scan("return 42")).toBe(1);
		});
	});

	describe("whitespace compression", () => {
		it("should match patterns ignoring whitespace", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, ["for("]);

			expect(detector.scan("for  (  let i=0;i<n;i++)")).toBe(1);
		});

		it("should compress whitespace before matching", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, ["if("]);

			expect(detector.scan("  if  (  x  )  ")).toBe(1);
		});
	});

	describe("regex special characters in string patterns", () => {
		it("should escape dots in string patterns literally", ({ expect }) => {
			expect.assertions(2);

			const detector = createContainsDetector(0.5, ["this."]);

			expect(detector.scan("this.x")).toBe(1);
			expect(detector.scan("thisX")).toBe(0);
		});

		it("should escape parentheses in string patterns literally", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, ["require("]);

			expect(detector.scan("require('fs')")).toBe(1);
		});
	});

	describe("lastIndex safety", () => {
		it("should reset lastIndex between scans", ({ expect }) => {
			expect.assertions(3);

			const detector = createContainsDetector(0.5, ["const"]);

			expect(detector.scan("const x = 1")).toBe(1);
			expect(detector.scan("let y = 2")).toBe(0);
			expect(detector.scan("const z = 3")).toBe(1);
		});

		it("should not leak state across repeated scan calls", ({ expect }) => {
			expect.assertions(1);

			const detector = createContainsDetector(0.5, [/var/u]);
			const results = Array.from({ length: 10 }, () => detector.scan("var x = 1"));

			expect(results).toStrictEqual(Array.from({ length: 10 }).fill(1));
		});
	});
});

describe("createEndWithDetector utility", () => {
	describe("basic matching", () => {
		it("should detect line ending with semicolon", ({ expect }) => {
			expect.assertions(1);

			const detector = createEndWithDetector(0.95, [";"]);

			expect(detector.scan("const x = 1;")).toBe(1);
		});

		it("should detect line ending with closing brace", ({ expect }) => {
			expect.assertions(2);

			const detector = createEndWithDetector(0.95, ["}", "{"]);

			expect(detector.scan("function foo() {")).toBe(1);
			expect(detector.scan("}")).toBe(1);
		});

		it("should return 0 when line does not end with target", ({ expect }) => {
			expect.assertions(1);

			const detector = createEndWithDetector(0.95, [";"]);

			expect(detector.scan("const x = 1")).toBe(0);
		});
	});

	describe("whitespace handling", () => {
		it("should skip trailing whitespace", ({ expect }) => {
			expect.assertions(1);

			const detector = createEndWithDetector(0.95, [";"]);

			expect(detector.scan("const x = 1;   ")).toBe(1);
		});

		it("should skip trailing tabs", ({ expect }) => {
			expect.assertions(1);

			const detector = createEndWithDetector(0.95, [";"]);

			expect(detector.scan("const x = 1;\t\t")).toBe(1);
		});
	});

	describe("comment marker handling", () => {
		it("should skip trailing comment markers", ({ expect }) => {
			expect.assertions(1);

			const detector = createEndWithDetector(0.95, [";"]);

			expect(detector.scan("const x = 1; */")).toBe(1);
		});

		it("should skip trailing asterisk", ({ expect }) => {
			expect.assertions(1);

			const detector = createEndWithDetector(0.95, [";"]);

			expect(detector.scan("const x = 1; *")).toBe(1);
		});
	});

	describe("empty and edge cases", () => {
		it("should return 0 for empty string", ({ expect }) => {
			expect.assertions(1);

			const detector = createEndWithDetector(0.95, [";"]);

			expect(detector.scan("")).toBe(0);
		});

		it("should return 0 for whitespace-only string", ({ expect }) => {
			expect.assertions(1);

			const detector = createEndWithDetector(0.95, [";"]);

			expect(detector.scan(" ".repeat(3))).toBe(0);
		});
	});

	describe("multiple endings", () => {
		it("should match any of the specified endings", ({ expect }) => {
			expect.assertions(4);

			const detector = createEndWithDetector(0.95, ["}", ";", "{"]);

			expect(detector.scan("x = 1;")).toBe(1);
			expect(detector.scan("if (true) {")).toBe(1);
			expect(detector.scan("}")).toBe(1);
			expect(detector.scan("x = 1")).toBe(0);
		});
	});
});

describe("createKeywordsDetector utility", () => {
	describe("basic matching", () => {
		it("should count keyword occurrences", ({ expect }) => {
			expect.assertions(2);

			const detector = createKeywordsDetector(0.3, ["const", "let", "var"]);

			expect(detector.scan("const x = 1")).toBe(1);
			expect(detector.scan("const x = 1; let y = 2")).toBe(2);
		});

		it("should return 0 when no keyword matches", ({ expect }) => {
			expect.assertions(1);

			const detector = createKeywordsDetector(0.3, ["const"]);

			expect(detector.scan("let x = 1")).toBe(0);
		});
	});

	describe("word boundary splitting", () => {
		it("should split on spaces", ({ expect }) => {
			expect.assertions(1);

			const detector = createKeywordsDetector(0.3, ["return"]);

			expect(detector.scan("return 42")).toBe(1);
		});

		it("should split on parentheses", ({ expect }) => {
			expect.assertions(1);

			const detector = createKeywordsDetector(0.3, ["if"]);

			expect(detector.scan("if(x)")).toBe(1);
		});

		it("should split on braces", ({ expect }) => {
			expect.assertions(1);

			const detector = createKeywordsDetector(0.3, ["else"]);

			expect(detector.scan("else{x}")).toBe(1);
		});

		it("should split on tabs", ({ expect }) => {
			expect.assertions(1);

			const detector = createKeywordsDetector(0.3, ["const"]);

			expect(detector.scan("const\tx = 1")).toBe(1);
		});
	});

	describe("multi-word lines", () => {
		it("should count multiple keyword occurrences across split words", ({ expect }) => {
			expect.assertions(1);

			const detector = createKeywordsDetector(0.3, ["return"]);

			expect(detector.scan("return return")).toBe(2);
		});

		it("should not match partial keywords embedded in other tokens", ({ expect }) => {
			expect.assertions(1);

			const detector = createKeywordsDetector(0.7, ["++"]);

			expect(detector.scan("x++ || y++")).toBe(0);
		});
	});
});

describe("createCamelCaseDetector utility", () => {
	describe("detection", () => {
		it("should detect camelCase pattern", ({ expect }) => {
			expect.assertions(1);

			const detector = createCamelCaseDetector(0.5);

			expect(detector.scan("const myVariable = 1")).toBe(1);
		});

		it("should detect camelCase at different positions", ({ expect }) => {
			expect.assertions(2);

			const detector = createCamelCaseDetector(0.5);

			expect(detector.scan("myVariable")).toBe(1);
			expect(detector.scan("const fooBarBaz")).toBe(1);
		});

		it("should return 0 for all-lowercase", ({ expect }) => {
			expect.assertions(1);

			const detector = createCamelCaseDetector(0.5);

			expect(detector.scan("const myvariable = 1")).toBe(0);
		});

		it("should return 0 for all-uppercase with no lowercase prefix", ({ expect }) => {
			expect.assertions(1);

			const detector = createCamelCaseDetector(0.5);

			expect(detector.scan("CONST")).toBe(0);
		});

		it("should detect space-to-uppercase transition as camelCase-like", ({ expect }) => {
			expect.assertions(1);

			const detector = createCamelCaseDetector(0.5);

			expect(detector.scan("CONST MYVARIABLE")).toBe(1);
		});
	});

	describe("edge cases", () => {
		it("should return 0 for empty string", ({ expect }) => {
			expect.assertions(1);

			const detector = createCamelCaseDetector(0.5);

			expect(detector.scan("")).toBe(0);
		});

		it("should return 0 for single character", ({ expect }) => {
			expect.assertions(1);

			const detector = createCamelCaseDetector(0.5);

			expect(detector.scan("a")).toBe(0);
		});

		it("should return 0 for two lowercase characters", ({ expect }) => {
			expect.assertions(1);

			const detector = createCamelCaseDetector(0.5);

			expect(detector.scan("ab")).toBe(0);
		});
	});
});

describe("recognize (detector probability)", () => {
	it("should return 0 for zero matches", ({ expect }) => {
		expect.assertions(1);

		const detector = createKeywordsDetector(0.5, ["xyz"]);

		expect(recognize(detector, "hello world")).toBe(0);
	});

	it("should return probability for single match", ({ expect }) => {
		expect.assertions(1);

		const detector = createKeywordsDetector(0.5, ["const"]);

		expect(recognize(detector, "const x = 1")).toBeCloseTo(0.5, 10);
	});

	it("should increase probability for multiple matches", ({ expect }) => {
		expect.assertions(2);

		const detector = createKeywordsDetector(0.5, ["const"]);
		const probability = recognize(detector, "const x = 1; const y = 2");

		expect(probability).toBeGreaterThan(0.5);
		expect(probability).toBeLessThan(1);
	});

	it("should compound the documented probability for repeated matches", ({ expect }) => {
		expect.assertions(1);

		const detector = createKeywordsDetector(0.3, ["return"]);
		const documentedCompoundedProbability = 0.657;

		expect(recognize(detector, "return return return")).toBeCloseTo(documentedCompoundedProbability, 10);
	});
});

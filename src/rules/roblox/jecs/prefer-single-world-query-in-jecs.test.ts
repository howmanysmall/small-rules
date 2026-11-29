import { describe } from "vitest";
import { ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/jecs/prefer-single-world-query-in-jecs";

describe("prefer-single-world-query-in-jecs", () => {
	ts.run("prefer-single-world-query-in-jecs", rule, {
		invalid: [
			{
				code: `
const host = config.get("server", "host");
const port = config.get("server", "port");
`,
				output: null,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const hasRead = flags.has(user, "read");
const hasWrite = flags.has(user, "write");
if (hasRead && hasWrite) {}
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const componentA = world.get(entity, ComponentA);
const componentB = world.get(entity, ComponentB);
`,
				output: `
const [componentA, componentB] = world.get(entity, ComponentA, ComponentB);
`,
				errors: [{ messageId: "preferSingleGet" }],
				documentation: { id: "fail", title: "repeated world get calls" },
			},
			{
				code: `
const componentA = world.get(entity, ComponentA);
const componentB = world.get(entity, ComponentB);
const componentC = world.get(entity, ComponentC);
`,
				output: `
const [componentA, componentB, componentC] = world.get(entity, ComponentA, ComponentB, ComponentC);
`,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const componentA = world.get(entity, ComponentA);
const componentB = world.get(entity, ComponentB);
const componentC = world.get(entity, ComponentC);
const componentD = world.get(entity, ComponentD);
`,
				output: `
const [componentA, componentB, componentC, componentD] = world.get(entity, ComponentA, ComponentB, ComponentC, ComponentD);
`,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const componentA = world.get(entity, ComponentA);
const componentB = world.get(entity, ComponentB);
const componentC = world.get(entity, ComponentC);
const componentD = world.get(entity, ComponentD);
const componentE = world.get(entity, ComponentE);
const componentF = world.get(entity, ComponentF);
`,
				output: `
const [componentA, componentB, componentC, componentD] = world.get(entity, ComponentA, ComponentB, ComponentC, ComponentD);
const [componentE, componentF] = world.get(entity, ComponentE, ComponentF);
`,
				errors: [{ messageId: "preferSingleGet" }, { messageId: "preferSingleGet" }],
			},
			{
				code: `
const componentA = this.world.get(entity, ComponentA);
const componentB = this.world.get(entity, ComponentB);
`,
				output: `
const [componentA, componentB] = this.world.get(entity, ComponentA, ComponentB);
`,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const componentA = world.get(entityA, ComponentA);
const componentB = world.get(entityA, ComponentB);
const componentC = world.get(entityB, ComponentC);
`,
				output: `
const [componentA, componentB] = world.get(entityA, ComponentA, ComponentB);
const componentC = world.get(entityB, ComponentC);
`,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const componentA = world.get(entities[0], ComponentA);
const componentB = world.get(entities[0], ComponentB);
`,
				output: `
const [componentA, componentB] = world.get(entities[0], ComponentA, ComponentB);
`,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
if (hasA && hasB) { doSomething(); }
`,
				output: `
const hasAll = world.has(entity, ComponentA, ComponentB);
if (hasAll) { doSomething(); }
`,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
hasA = false;
if (hasA && hasB) { doSomething(); }
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
const hasC = world.has(entity, ComponentC);
if (hasA && hasB && hasC) { doSomething(); }
`,
				output: `
const hasAll = world.has(entity, ComponentA, ComponentB, ComponentC);
if (hasAll) { doSomething(); }
`,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
while (hasA && hasB) { doSomething(); }
`,
				output: `
const hasAll = world.has(entity, ComponentA, ComponentB);
while (hasAll) { doSomething(); }
`,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
const result = hasA && hasB ? "yes" : "no";
`,
				output: `
const hasAll = world.has(entity, ComponentA, ComponentB);
const result = hasAll ? "yes" : "no";
`,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
for (; hasA && hasB;) { doSomething(); }
`,
				output: `
const hasAll = world.has(entity, ComponentA, ComponentB);
for (; hasAll;) { doSomething(); }
`,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
do { doSomething(); } while (hasA && hasB);
`,
				output: `
const hasAll = world.has(entity, ComponentA, ComponentB);
do { doSomething(); } while (hasAll);
`,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
if ((hasA && hasB) === true) { doSomething(); }
`,
				output: `
const hasAll = world.has(entity, ComponentA, ComponentB);
if ((hasAll) === true) { doSomething(); }
`,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entityA, ComponentA);
const hasB = world.has(entityA, ComponentB);
const hasC = world.has(entityB, ComponentC);
if (hasA && hasB) { doSomething(); }
if (hasC) { doSomethingElse(); }
`,
				output: `
const hasAll = world.has(entityA, ComponentA, ComponentB);
const hasC = world.has(entityB, ComponentC);
if (hasAll) { doSomething(); }
if (hasC) { doSomethingElse(); }
`,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const first = world.get(entity, First);
const target = world.get(entity, Target);
const data = world.get(entity, pair(Relation, target));
const other = world.get(entity, Other);
`,
				output: null,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const first = world.get(entity, First);
const second = world.get(entity, () => first);
`,
				output: `
const [first, second] = world.get(entity, First, () => first);
`,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const first = world.get(entity, First);
const second = world.get(entity, (() => first)());
`,
				output: null,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
if (hasA && hasB) { print(hasAll); }
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
if (hasA && hasB) { doSomething(); }
if (hasA) { doSomethingElse(); }
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
const copy = hasA;
if (hasA && hasB) { doSomething(); }
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
if (hasA && hasB && ready) { doSomething(); }
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
function check() { return hasA && hasB; }
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasAll = compute();
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
if (hasA && hasB) { doSomething(hasAll); }
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, pair(Relation, hasA));
if (hasA && hasB) { doSomething(); }
`,
				output: null,
				errors: [{ messageId: "preferSingleHas" }],
			},
			{
				code: `
const position: Vector3 | undefined = world.get(entity, Position);
const velocity: Vector3 | undefined = world.get(entity, Velocity);
`,
				output: null,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const position = world.get(entity, Position);
const velocity: Vector3 | undefined = world.get(entity, Velocity);
`,
				output: null,
				errors: [{ messageId: "preferSingleGet" }],
			},
			{
				code: `
const owner: Entity = world.get(other, Owner);
const position = world.get(entity, Position);
const velocity = world.get(entity, Velocity);
`,
				output: `
const owner: Entity = world.get(other, Owner);
const [position, velocity] = world.get(entity, Position, Velocity);
`,
				errors: [{ messageId: "preferSingleGet" }],
			},
		],
		valid: [
			{
				code: "const position: Vector3 | undefined = world.get(entity, Position);",
			},
			{
				code: "const componentA = world.get(entity, ComponentA);",
				documentation: { id: "pass", title: "single world get call" },
			},
			{
				code: `
const componentA = worldA.get(entity, ComponentA);
const componentB = worldB.get(entity, ComponentB);
`,
			},
			{
				code: `
const componentA = world.get(entityA, ComponentA);
const componentB = world.get(entityB, ComponentB);
`,
			},
			{
				code: "const componentA = world.get;",
			},
			{
				code: "const componentA = world.get(entity);",
			},
			{
				code: "const componentA = world.get(entity, ComponentA, extraArg);",
			},
			{
				code: "const componentA = world.get(entity, ComponentA), componentB = world.get(entity, ComponentB);",
			},
			{
				code: `
const componentA = world.get(entity, ComponentA);
let componentB: ComponentB | undefined;
const componentC = world.get(entity, ComponentC);
`,
			},
			{
				code: "const componentA = world['get'](entity, ComponentA);",
			},
			{
				code: `
let componentA = world.get(entity, ComponentA);
let componentB = world.get(entity, ComponentB);
`,
			},
			{
				code: `
const [componentA] = world.get(entity, ComponentA);
const [componentB] = world.get(entity, ComponentB);
`,
			},
			{
				code: `
const { a } = world.get(entity, ComponentA);
const { b } = world.get(entity, ComponentB);
`,
			},
			{
				code: "const componentA = world.get(entity, ...components);",
			},
			{
				code: `
const { x } = world.get(entity, ComponentA);
const { y } = world.get(entity, ComponentB);
`,
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
if (hasA) { doA(); }
if (hasB) { doB(); }
`,
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
if (hasA || hasB) { doSomething(); }
`,
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
const hasB = world.has(entity, ComponentB);
const x = hasA;
const y = hasB;
`,
			},
			{
				code: "const hasA = world.has(entity, ComponentA);",
			},
			{
				code: `
const a = world.get(entity, ComponentA);
console.log("something");
const b = world.get(entity, ComponentB);
`,
			},
			{
				code: `
const firstPrimaryPart = world.get(entity, PrimaryPart);
systemFunc(context, 0);
expect(firstPrimaryPart).toBe(mockModel.PrimaryPart);
const secondPrimaryPart = world.get(entity, PrimaryPart);
`,
			},
			{
				code: `
const hasA = world.has(entity, ComponentA);
doSomething();
const hasB = world.has(entity, ComponentB);
`,
			},
			{
				code: `
const a = world.get(entity, ComponentA);
let x = 5;
const b = world.get(entity, ComponentB);
`,
			},
		],
	});
});

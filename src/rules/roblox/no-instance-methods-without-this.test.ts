import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/no-instance-methods-without-this";

describe("no-instance-methods-without-this", () => {
	tsx.run("no-instance-methods-without-this", rule, {
		invalid: [
			{
				code: `
class MyClass {
    private notifyChanges(value: number): void {
        print(value);
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
				documentation: { id: "fail", title: "instance method without this" },
			},
			{
				code: `
class MyClass {
    protected notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    public notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    private empty(): void {}
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    private add(a: number, b: number): number {
        return a + b;
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    ["notifyChanges"](value: number): void {
        console.log(value);
    }
}
`,
				errors: [
					{
						data: { methodName: "unknown" },
						messageId: "noInstanceMethodWithoutThis",
					},
				],
			},
			{
				code: `
class MyClass {
    private process(data: any): void {
        const result = processData(data);
        console.log(result);
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    private helper1(): void {
        console.log("1");
    }

    private helper2(): void {
        console.log("2");
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }, { messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    private notify(): void {}

    private process(): void {
        this.notify();
    }
}
`,
				errors: [{ data: { methodName: "notify" }, messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
export class Counter {
    private count = 0;

    increment() {
        this.count += 1;
    }

    describe() {
        return "counter";
    }
}
`,
				errors: [{ data: { methodName: "describe" }, messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    private run(items: Array<number>): void {
        items.forEach(function (this: unknown) {
            console.log(this);
        });
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    private run(): void {
        function inner(this: unknown) {
            console.log(this);
        }
        inner();
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    private run(): unknown {
        return class {
            value = this;
        };
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class MyClass {
    private run(): Array<number | undefined> {
        return [, 1];
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
			{
				code: `
class UniqueRandom {
    public nextNumber(): number;
    public nextNumber(minimum: number, maximum: number): number;
    public nextNumber(minimum?: number, maximum?: number): number {
        return Math.random();
    }
}
`,
				errors: [{ messageId: "noInstanceMethodWithoutThis" }],
			},
		],
		valid: [
			{
				code: `
class MyClass {
    static helper(): void {
        print("static");
    }
}
`,
				documentation: { id: "pass", title: "static method without this" },
			},
			{
				code: `
class MyClass {
    private value = 0;

    private getValue(): number {
        return this.value;
    }
}
`,
			},
			{
				code: `
class MyClass extends BaseClass {
    protected override process(): void {
        super.process();
    }
}
`,
			},
			{
				code: `
class MyClass {
    private value = 0;

    private read(fallback = this.value): number {
        return fallback;
    }
}
`,
			},
			{
				code: `
class MyClass {
    private run(): unknown {
        return class extends this.Base {};
    }
}
`,
			},
			{
				code: `
class MyClass {
    private run(): unknown {
        return class {
            [this.key] = 1;
        };
    }
}
`,
			},
			{
				code: `
class MyClass {
    private run(): unknown {
        return class {
            static [this.key]() {
                return 1;
            }
        };
    }
}
`,
			},
			{
				code: `
class MyClass {
    private run(): unknown {
        return class {
            accessor [this.key] = 1;
        };
    }
}
`,
			},
			{
				code: `
class MyClass {
    private value = 0;

    private process(items: any[]): void {
        items.forEach((item) => {
            console.log(this.value, item);
        });
    }
}
`,
			},
			{
				code: `
class MyClass {
    private value = 0;

    private async load(): Promise<void> {
        const data = await fetch("url");
        console.log(this.value);
    }
}
`,
			},
			{
				code: `
class MyClass {
    private value = 0;

    private update(): void {
        if (this.value > 0) {
            this.value++;
        }
    }
}
`,
			},
			{
				code: `
class MyClass {
    private value = 0;

    private setValue(newValue: number): void {
        this.value = newValue;
    }
}
`,
			},
			{
				code: `
class MyClass {
    private _value = 0;

    get value(): number {
        return this._value;
    }
}
`,
			},
			{
				code: `
class MyClass {
    private _value = 0;

    set value(v: number) {
        this._value = v;
    }
}
`,
			},
			{
				code: `
class MyClass {
    constructor() {
        console.log("constructed");
    }
}
`,
			},
			{
				code: `
class UniqueRandom {
    private value = 0;

    public nextNumber(): number;
    public nextNumber(minimum: number, maximum: number): number;
    public nextNumber(minimum?: number, maximum?: number): number {
        return this.value++;
    }
}
`,
			},
			{
				code: `
abstract class MyClass {
    public abstract nextNumber(): number;
}
`,
			},
			{
				code: `type OnChange = (currentValue: number, previousValue: number) => void;

function notifyChanges(value: number, previousValue: number, onChanges: ReadonlyArray<OnChange>): void {
    for (const onChange of onChanges) onChange(value, previousValue);
}

class MyClass {
    private readonly onChanges = new Array<OnChange>();
    private value = 0;

    public increment(): void {
        const previousValue = this.value;
        const value = previousValue + 1;
        this.value = value;
        notifyChanges(value, previousValue, this.onChanges);
    }
}
`,
			},
		],
	});

	describe("with configuration options", () => {
		tsx.run("no-instance-methods-without-this (checkPrivate: false)", rule, {
			invalid: [
				{
					code: `
class MyClass {
    protected notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkPrivate: false }],
					errors: [{ messageId: "noInstanceMethodWithoutThis" }],
				},
			],
			valid: [
				{
					code: `
class MyClass {
    private notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkPrivate: false }],
				},
			],
		});

		tsx.run("no-instance-methods-without-this (checkProtected: false)", rule, {
			invalid: [
				{
					code: `
class MyClass {
    private notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkProtected: false }],
					errors: [{ messageId: "noInstanceMethodWithoutThis" }],
				},
			],
			valid: [
				{
					code: `
class MyClass {
    protected notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkProtected: false }],
				},
			],
		});

		tsx.run("no-instance-methods-without-this (checkPublic: false)", rule, {
			invalid: [
				{
					code: `
class MyClass {
    private notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkPublic: false }],
					errors: [{ messageId: "noInstanceMethodWithoutThis" }],
				},
			],
			valid: [
				{
					code: `
class MyClass {
    public notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkPublic: false }],
				},
			],
		});

		tsx.run("no-instance-methods-without-this (checkPrivate: false, checkProtected: false)", rule, {
			invalid: [
				{
					code: `
class MyClass {
    public notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkPrivate: false, checkProtected: false }],
					errors: [{ messageId: "noInstanceMethodWithoutThis" }],
				},
			],
			valid: [
				{
					code: `
class MyClass {
    private notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkPrivate: false, checkProtected: false }],
				},
				{
					code: `
class MyClass {
    protected notifyChanges(value: number): void {
        console.log(value);
    }
}
`,
					options: [{ checkPrivate: false, checkProtected: false }],
				},
			],
		});
	});
});

import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/no-async-constructor";

describe("no-async-constructor", () => {
	tsx.run("no-async-constructor", rule, {
		invalid: [
			{
				code: `
class BadThen {
    data: string;

    constructor() {
        this.load().then((data) => {
            this.data = data;
        });
    }

    async load(): Promise<string> {
        // ...
    }
}
`,
				errors: [{ messageId: "promiseChainInConstructor" }],
				documentation: { id: "fail", title: "Promise chain inside constructor" },
			},

			{
				code: `
class BadCatchOnAsync {
    constructor() {
        this.load().catch(console.error);
    }
    async load() {}
}
`,
				errors: [{ messageId: "promiseChainInConstructor" }],
			},

			{
				code: `
class BadFinallyOnAsync {
    constructor() {
        this.load().finally(() => {});
    }
    async load() {}
}
`,
				errors: [{ messageId: "promiseChainInConstructor" }],
			},

			{
				code: `
class BadAsyncIIFE {
    constructor() {
        (async () => {
            this.data = await fetchData();
        })();
    }
}
`,
				errors: [{ messageId: "asyncIifeInConstructor" }, { messageId: "awaitInConstructor" }],
			},

			{
				code: `
class BadAsyncIIFEFunction {
    constructor() {
        (async function() {
            await setup();
        })();
    }
}
`,
				errors: [{ messageId: "asyncIifeInConstructor" }, { messageId: "awaitInConstructor" }],
			},

			{
				code: `
class BadUnhandled {
    constructor() {
        this.initialize();
    }
    async initialize() {}
}
`,
				errors: [{ messageId: "unhandledAsyncCall" }],
			},

			{
				code: `
class BadOrphaned {
    constructor() {
        const p = this.load();
    }
    async load() {}
}
`,
				errors: [{ messageId: "orphanedPromise" }],
			},

			{
				code: `
class BadReassigned {
    constructor() {
        let pending = this.load();
        pending = undefined;
    }
    async load() {}
}
`,
				errors: [{ messageId: "orphanedPromise" }],
			},

			{
				code: `
class BadMultiple {
    constructor() {
        this.a();
        this.b();
    }
    async a() {}
    async b() {}
}
`,
				errors: [{ messageId: "unhandledAsyncCall" }, { messageId: "unhandledAsyncCall" }],
			},

			{
				code: `
class BadPromiseResolve {
    constructor() {
        Promise.resolve().then(() => this.setup());
    }
    setup() {}
}
`,
				errors: [{ messageId: "promiseChainInConstructor" }],
			},

			{
				code: `
class BadNestedThen {
    constructor() {
        this.load().then(x => x.process()).then(y => {});
    }
    async load() {}
}
`,
				errors: [{ messageId: "promiseChainInConstructor" }, { messageId: "promiseChainInConstructor" }],
			},

			{
				code: `
class BadConditional {
    constructor() {
        if (true) {
            this.load();
        }
    }
    async load() {}
}
`,
				errors: [{ messageId: "unhandledAsyncCall" }],
			},

			{
				code: `
class BadLoop {
    items: Array<number> = [];
    constructor() {
        for (const item of this.items) {
            this.processItem(item);
        }
    }
    async processItem(item: number) {}
}
`,
				errors: [{ messageId: "unhandledAsyncCall" }],
			},

			{
				code: `
class BadMultipleOrphaned {
    constructor() {
        const p1 = this.loadA();
        const p2 = this.loadB();
    }
    async loadA() {}
    async loadB() {}
}
`,
				errors: [{ messageId: "orphanedPromise" }, { messageId: "orphanedPromise" }],
			},
		],
		valid: [
			`
class Store {
    constructor() {
        const pending = this.load();
        this.ready = pending;
    }
    async load() {}
}
`,
			{
				code: `
class GoodFactory {
    private constructor(private data: string) {}
    static async create(): Promise<GoodFactory> {
        const data = await fetchData();
        return new GoodFactory(data);
    }
}
`,
				documentation: { id: "pass", title: "Static async factory method" },
			},

			{
				code: `
class GoodStoredPromise {
    loadPromise: Promise<void>;
    constructor() {
        this.loadPromise = this.load();
    }
    async load() {}
}
`,
			},

			{
				code: `
class GoodInitMethod {
    async init(): Promise<void> {
        await this.loadData();
    }
    async loadData() {}
}
`,
			},

			{
				code: `
class GoodStoredCallback {
    onClick: () => Promise<void>;
    constructor() {
        this.onClick = async () => {
            await this.handle();
        };
    }
    async handle() {}
}
`,
			},

			{
				code: `
class GoodSyncMethod {
    constructor() {
        this.syncMethod();
    }
    syncMethod() {}
}
`,
			},

			{
				code: `
class GoodSyncConstructor {
    value: number;
    constructor() {
        this.value = 42;
    }
}
`,
			},

			{
				code: `
class GoodExternalSync {
    constructor() {
        console.log('init');
    }
}
`,
			},

			{
				code: `
class GoodEmpty {
    constructor() {}
}
`,
			},

			{
				code: `
class GoodParams {
    constructor(private value: number) {}
}
`,
			},

			{
				code: `
class GoodNoConstructor {
    async doSomething() {
        await this.load();
    }
    async load() {}
}
`,
			},

			{
				code: `
class GoodNonAsyncMethod {
    constructor() {
        this.setup();
    }
    setup() {
        console.log('setup');
    }
}
`,
			},

			{
				code: `
class GoodAsyncNotCalled {
    constructor() {
        this.syncSetup();
    }
    syncSetup() {}
    async asyncMethod() {}
}
`,
			},

			{
				code: `
class GoodMultipleStored {
    promiseA: Promise<void>;
    promiseB: Promise<void>;
    constructor() {
        this.promiseA = this.loadA();
        this.promiseB = this.loadB();
    }
    async loadA() {}
    async loadB() {}
}
`,
			},

			{
				code: `
class GoodAssignSync {
    result: number;
    constructor() {
        this.result = this.calculate();
    }
    calculate(): number {
        return 42;
    }
}
`,
			},

			{
				code: `
class GoodComputedMethod {
    constructor() {
        this['dynamicMethod']();
    }
    async dynamicMethod() {}
}
`,
			},
			{
				code: `
class GoodComputedAsyncMethod {
    constructor() {
        this.dynamicMethod();
    }
    async ["dynamicMethod"]() {}
}
`,
			},
			{
				code: `
class GoodDestructuredPromise {
    constructor() {
        const { promise } = this.load();
    }
    async load() {
        return { promise: 1 };
    }
}
`,
			},

			{
				code: `
class GoodGetterSetter {
    private _value = 0;
    constructor() {
        this.value = 10;
    }
    get value() { return this._value; }
    set value(v: number) { this._value = v; }
}
`,
			},

			{
				code: `
class GoodStaticAsync {
    constructor() {
        // This would be a static call, not this.staticMethod()
        console.log('constructed');
    }
    static async staticMethod() {}
}
`,
			},

			{
				code: `
class GoodArrowProperty {
    asyncFn = async () => {};
    constructor() {
        // this.asyncFn is a property, not a MethodDefinition with async
        console.log('constructed');
    }
}
`,
			},
		],
	});
});

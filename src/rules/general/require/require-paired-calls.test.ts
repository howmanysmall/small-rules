import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/require/require-paired-calls";

describe("require-paired-calls", () => {
	js.run("require-paired-calls", rule, {
		invalid: [
			{
				code: `
function test() {
    debug.profilebegin("task");
    doWork();
}
`,
				errors: [{ messageId: "unpairedOpener" }],
				documentation: { id: "fail", title: "Unpaired opener lacks closer" },
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        return compute();
    } finally {
        cleanup();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }, { messageId: "unpairedOpener" }],
			},
			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        return compute();
    } finally {
        defer(() => debug.profileend());
    }
}
`,
				errors: [
					{ messageId: "unpairedOpener" },
					{ messageId: "unpairedOpener" },
					{ messageId: "unpairedCloser" },
				],
			},
			{
				code: `
function test(flag) {
    debug.profilebegin("task");
    try {
        doWork();
    } finally {
        try {
            return flag;
        } finally {
            cleanup();
        }
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    doWork();
    debug.profileend();
}
`,
				errors: [{ messageId: "unpairedCloser" }],
			},

			{
				code: String.raw`
function test() {
    debug.profile\u0062egin("task");
    doWork();
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    if (error) return;
    debug.profileend();
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    if (error) throw new Error("fail");
    debug.profileend();
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        riskyOperation();
        debug.profileend();
    } catch (e) {
        handleError(e);
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    for (const item of items) {
        debug.profilebegin("loop");
        if (item.stop) break;
        debug.profileend();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    for (const item of items) {
        debug.profilebegin("loop");
        if (item.skip) continue;
        process(item);
        debug.profileend();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test(matrix) {
    outer: for (const row of matrix) {
        debug.profilebegin("row");
        for (const cell of row) {
            if (cell.skip) continue outer;
        }
        debug.profileend();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
    function test(matrix) {
        outer: for (const row of matrix) {
        debug.profilebegin("row");
        for (const cell of row) {
            if (cell.stop) break outer;
        }
        debug.profileend();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    Iris.Window("Title");
    if (condition) return;
    Iris.End();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.CollapsingHeader",
								openerAlternatives: ["Iris.Window"],
								requireSync: false,
							},
						],
					},
				],
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("a");
    debug.profilebegin("b");
    debug.profileend(); // closes b
    // a is still open at function exit
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    debug.profilebegin("task");
    debug.profileend();
    debug.profileend();
}
`,
				options: [
					{
						allowMultipleOpeners: false,
						pairs: [
							{
								closer: "debug.profileend",
								opener: "debug.profilebegin",
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [{ messageId: "multipleOpeners" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    debug.profileend();
    debug.profileend();
}
`,
				errors: [{ messageId: "unpairedCloser" }],
			},

			{
				code: `
function test() {
    Iris.End();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.CollapsingHeader",
								openerAlternatives: ["Iris.Window", "Iris.Combo"],
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [{ data: { closer: "Iris.End" }, messageId: "unpairedCloser" }],
			},

			{
				code: `
function test() {
    Iris.CollapsingHeader(["Units"]);
    debug.profileend();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.CollapsingHeader",
								platform: "roblox",
								requireSync: true,
							},
							{
								closer: "debug.profileend",
								opener: "debug.profilebegin",
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [
					{ messageId: "unpairedOpener" },
					{ data: { closer: "debug.profileend", expected: "Iris.End" }, messageId: "unexpectedCloser" },
				],
			},

			{
				code: `
function test() {
    db.transaction();
    Iris.End();
}
`,
				options: [
					{
						pairs: [
							{
								alternatives: ["db.rollback"],
								closer: "db.commit",
								opener: "db.transaction",
								requireSync: false,
							},
							{
								closer: "Iris.End",
								opener: "Iris.CollapsingHeader",
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [
					{ messageId: "unpairedOpener" },
					{
						data: { closer: "Iris.End", expected: "db.commit' or 'db.rollback" },
						messageId: "unexpectedCloser",
					},
				],
			},

			{
				code: `
async function test() {
    debug.profilebegin("task");
    await fetch("/api");
    debug.profileend();
}
`,
				errors: [{ messageId: "asyncViolation" }],
			},

			{
				code: `
function* test() {
    debug.profilebegin("task");
    yield 1;
    debug.profileend();
}
`,
				errors: [{ messageId: "asyncViolation" }],
			},

			{
				code: `
async function test() {
    debug.profilebegin("task");
    for await (const item of asyncIterable) {
        process(item);
    }
    debug.profileend();
}
`,
				errors: [{ messageId: "asyncViolation" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    task.wait(1);
    debug.profileend();
}
`,
				errors: [{ messageId: "robloxYieldViolation" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    wait(1);
    debug.profileend();
}
`,
				errors: [{ messageId: "robloxYieldViolation" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    const part = workspace.WaitForChild("Part");
    debug.profileend();
}
`,
				errors: [{ messageId: "robloxYieldViolation" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("outer");
    debug.profilebegin("inner");
    task.wait(0.1);
    debug.profileend();
    debug.profileend();
}
`,
				errors: [{ messageId: "robloxYieldViolation" }, { messageId: "unpairedCloser" }],
			},

			{
				code: `
function test() {
    if (shouldProfile) {
        debug.profilebegin("task");
    }
    doWork();
    debug.profileend();
}
`,
				errors: [{ messageId: "unpairedOpener" }, { messageId: "unpairedCloser" }],
			},

			{
				code: `
function test(val) {
    debug.profilebegin("switch");
    switch (val) {
        case 1:
            debug.profileend();
            break;
        case 2:
            return; // missing closer
    }
    debug.profileend();
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("a");
    debug.profilebegin("b");
    debug.profilebegin("c");
    debug.profileend();
    debug.profileend();
    debug.profileend();
}
`,
				options: [
					{
						maxNestingDepth: 2,
						pairs: [
							{
								closer: "debug.profileend",
								opener: "debug.profilebegin",
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [{ messageId: "maxNestingExceeded" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    if (condition1) {
        debug.profileend();
    } else if (condition2) {
        debug.profileend();
    }
    // No closer if both conditions false
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
async function* test() {
    debug.profilebegin("task");
    yield 1;
    debug.profileend();
}
`,
				errors: [{ messageId: "asyncViolation" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    for (const item of items) {
        if (item.found) return item;
    }
    debug.profileend();
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    for (const item of items) {
        if (item.bad) throw new Error("bad");
    }
    debug.profileend();
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    if (shouldOpen) {
        debug.profilebegin("task");
        doWork();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    Iris.CollapsingHeader(["Units"]);
    if (condition) {
        Iris.Combo(["Units"], { index: state });
        Iris.Window(["Popup"]);
    }
    Iris.End();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.CollapsingHeader",
								openerAlternatives: ["Iris.Window", "Iris.Combo"],
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [{ messageId: "unpairedOpener" }, { messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    if (outer) {
        Iris.Window(["Outer"]);
        if (inner) {
            Iris.Combo(["Inner"]);
        }
    }
}
`,
				options: [
					{
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.Window",
								openerAlternatives: ["Iris.Combo"],
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [{ messageId: "unpairedOpener" }, { messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    if (condition) {
        Iris.Window(["A"]);
        Iris.Combo(["B"]);
        Iris.Tree(["C"]);
        Iris.End();
    }
}
`,
				options: [
					{
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.Window",
								openerAlternatives: ["Iris.Combo", "Iris.Tree"],
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [{ messageId: "unpairedOpener" }, { messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    if (condition) {
        Iris.Window(["A"]);
    } else {
        Iris.Combo(["B"]);
    }
}
`,
				options: [
					{
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.Window",
								openerAlternatives: ["Iris.Combo"],
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
				errors: [{ messageId: "unpairedOpener" }, { messageId: "unpairedOpener" }],
			},

			{
				code: `
function test() {
    db.transaction();
    Iris.End();
    Iris.End();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "db.commit",
								opener: "db.transaction",
								requireSync: false,
							},
							{
								closer: "Iris.End",
								opener: "Iris.Window",
								requireSync: false,
							},
						],
					},
				],
				errors: [
					{ messageId: "unpairedOpener" },
					{ data: { closer: "Iris.End", expected: "db.commit" }, messageId: "unexpectedCloser" },
					{ data: { closer: "Iris.End", expected: "db.commit" }, messageId: "unexpectedCloser" },
				],
			},

			{
				code: `
function test() {
    cache.open();
    ui.close();
}
`,
				options: [
					{
						pairs: [
							{
								alternatives: ["cache.abort"],
								closer: "cache.close",
								opener: "cache.open",
								requireSync: false,
							},
							{
								alternatives: ["cache.close"],
								closer: "cache.abort",
								opener: "cache.open",
								requireSync: false,
							},
							{
								closer: "ui.close",
								opener: "ui.open",
								requireSync: false,
							},
						],
					},
				],
				errors: [
					{
						data: { closer: "cache.close' or 'cache.abort", opener: "cache.open", paths: "function exit" },
						messageId: "unpairedOpener",
					},
					{
						data: { closer: "ui.close", expected: "cache.close' or 'cache.abort" },
						messageId: "unexpectedCloser",
					},
				],
			},

			{
				code: `
function test() {
    lock.acquire();
}
`,
				options: [
					{
						pairs: [
							{
								closer: ["lock.release", "lock.free"],
								opener: "lock.acquire",
								requireSync: false,
							},
						],
					},
				],
				errors: [
					{
						data: { closer: "lock.release' or 'lock.free", opener: "lock.acquire", paths: "function exit" },
						messageId: "unpairedOpener",
					},
				],
			},

			{
				code: `
async function test() {
    lock.acquire();
    await acquirePermit();
    lock.release();
}
`,
				options: [
					{
						pairs: [
							{
								closer: ["lock.release", "lock.free"],
								opener: "lock.acquire",
								requireSync: true,
							},
						],
					},
				],
				errors: [
					{
						data: { asyncType: "await", closer: "lock.release' or 'lock.free", opener: "lock.acquire" },
						messageId: "asyncViolation",
					},
				],
			},

			{
				code: `
function test() {
    Span.start();
    task.wait();
    Span.stop();
}
`,
				options: [
					{
						pairs: [
							{
								alternatives: ["Span.abort"],
								closer: "Span.stop",
								opener: "Span.start",
								platform: "roblox",
								requireSync: true,
								yieldingFunctions: ["task.wait"],
							},
						],
					},
				],
				errors: [
					{
						data: { closer: "Span.stop' or 'Span.abort", yieldingFunction: "task.wait" },
						messageId: "robloxYieldViolation",
					},
				],
			},

			{
				code: `
function test() {
    lock.acquire();
    if (failed) return;
    lock.release();
}
`,
				options: [
					{
						pairs: [
							{
								closer: ["lock.release", "lock.free"],
								opener: "lock.acquire",
								requireSync: false,
							},
						],
					},
				],
				errors: [
					{
						data: {
							closer: "lock.release' or 'lock.free",
							opener: "lock.acquire",
							paths: "return at line 4",
						},
						messageId: "unpairedOpener",
					},
				],
			},

			{
				code: `
function test(items) {
    for (const item of items) {
        lock.acquire();
        if (item.done) break;
        lock.release();
    }
}
`,
				options: [
					{
						pairs: [
							{
								closer: ["lock.release", "lock.free"],
								opener: "lock.acquire",
								requireSync: false,
							},
						],
					},
				],
				errors: [
					{
						data: {
							closer: "lock.release' or 'lock.free",
							opener: "lock.acquire",
							paths: "break at line 5",
						},
						messageId: "unpairedOpener",
					},
				],
			},

			{
				code: `
function test() {
    db.transaction();
    lock.acquire();
    db.commit();
    lock.release();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "db.commit",
								opener: "db.transaction",
								requireSync: false,
							},
							{
								closer: "lock.release",
								opener: "lock.acquire",
								requireSync: false,
							},
						],
					},
				],
				errors: [{ messageId: "wrongOrder" }],
			},
			{
				code: `
function test() {
    a.open();
    b.open();
    a.close();
    b.close();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "a.close",
								opener: "a.open",
								requireSync: false,
							},
							{
								closer: "b.close",
								opener: "b.open",
								requireSync: false,
							},
						],
					},
				],
				errors: [{ messageId: "wrongOrder" }],
			},

			{
				code: `
function test() {
    outer.begin();
    inner.begin();
    outer.end();
    inner.end();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "outer.end",
								opener: "outer.begin",
								requireSync: false,
							},
							{
								closer: "inner.end",
								opener: "inner.begin",
								requireSync: false,
							},
						],
					},
				],
				errors: [
					{
						data: { actual: "inner.begin", closer: "outer.end", expected: "outer.begin" },
						messageId: "wrongOrder",
					},
				],
			},

			{
				code: `
function test(kind) {
    debug.profilebegin("switch");
    switch (kind) {
        case "ready":
            debug.profileend();
            break;
        default:
            doWork();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function test(kind) {
    outer.begin();
    inner.begin();
    if (kind === "inner") {
        inner.end();
    } else {
        outer.end();
    }
}
`,
				options: [
					{
						pairs: [
							{
								closer: "outer.end",
								opener: "outer.begin",
								requireSync: false,
							},
							{
								closer: "inner.end",
								opener: "inner.begin",
								requireSync: false,
							},
						],
					},
				],
				errors: [{ messageId: "unpairedOpener" }, { messageId: "unpairedOpener" }, { messageId: "wrongOrder" }],
			},
			{
				code: `
function test(kind) {
    debug.profilebegin("switch");
    switch (kind) {
        case "ready":
            debug.profileend();
            break;
        default:
            debug.profilebegin("nested");
            debug.profileend();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},
			{
				code: `
function test(enabled) {
    db.transaction();
    try {
        if (enabled) {
            db.commit();
        }
    } catch (error) {
        recover(error);
    }
}
`,
				options: [
					{
						pairs: [
							{
								closer: "db.commit",
								opener: "db.transaction",
								requireSync: false,
							},
						],
					},
				],
				errors: [{ messageId: "unpairedOpener" }],
			},
			{
				code: `
function test(items) {
    let index = 0;
    do {
        debug.profilebegin("item");
        if (items[index].done) break;
        debug.profileend();
        index++;
    } while (index < items.length);
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},

			{
				code: `
function load() {
    debug.profilebegin("load");
    const value = store.GetAsync("key");
    debug.profileend();
    return value;
}
`,
				errors: [
					{
						data: { closer: "debug.profileend", yieldingFunction: "store.GetAsync" },
						messageId: "robloxYieldViolation",
					},
				],
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    part.Fetch();
    debug.profileend();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "debug.profileend",
								opener: "debug.profilebegin",
								platform: "roblox",
								requireSync: true,
								yieldingFunctions: ["*.Fet*"],
							},
						],
					},
				],
				errors: [{ messageId: "robloxYieldViolation" }],
			},

			{
				code: `
function test(kind) {
    debug.profilebegin("task");
    switch (kind) {
        case 1:
            doWork();
        case 2:
            debug.profileend();
            break;
        default:
            debug.profileend();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},
			{
				code: `
function test(kind) {
    debug.profilebegin("task");
    switch (kind) {
        case 1:
            debug.profileend();
            break;
        default:
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},
			{
				code: `
function test(kind) {
    debug.profilebegin("task");
    switch (kind) {
        case 1:
        case 2:
            doWork();
            break;
        default:
            debug.profileend();
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},
			{
				code: `
function test(kind) {
    debug.profilebegin("task");
    switch (kind) {
        case 1:
        case 2:
            debug.profileend();
            break;
    }
}
`,
				errors: [{ messageId: "unpairedOpener" }],
			},
		],
		valid: [
			{
				code: `
function test() {
    debug.profilebegin("task");
    this.doWork();
    registry.workers.flush();
    handlers[0]();
    createTask()();
    debug.profileend();
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    doWork();
    debug.profileend();
}
	`,
				documentation: { id: "pass", title: "Paired opener and closer" },
			},
			{
				code: `
function test(makeCall) {
    makeCall()();
}
`,
			},

			{
				code: `
function test(condition) {
    debug.profilebegin("task");
    if (condition) {
        doWork();
    } else {
        doOtherWork();
    }
    debug.profileend();
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("outer");
    debug.profilebegin("inner");
    debug.profileend(); // closes inner
    debug.profileend(); // closes outer
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        riskyOperation();
    } finally {
        debug.profileend();
    }
}
`,
			},
			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        return compute();
    } finally {
        debug.profileend();
    }
}
`,
			},
			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        riskyOperation();
    } catch (problem) {
        throw wrap(problem);
    } finally {
        getReporter()();
        debug.profileend();
    }
}
`,
			},
			{
				code: `
function test(items) {
    let index = 0;
    do {
        debug.profilebegin("item");
        process(items[index]);
        debug.profileend();
        index++;
    } while (index < items.length);
}
`,
			},
			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        doWork();
    } finally {
        debug.profileend();
        return;
    }
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        riskyOperation();
        debug.profileend();
    } catch (e) {
        debug.profileend();
        throw e;
    }
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    if (condition) {
        debug.profileend();
    } else {
        debug.profileend();
    }
}
`,
			},

			{
				code: `
function test() {
    for (const item of items) {
        debug.profilebegin("item");
        process(item);
        debug.profileend();
    }
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("loop");
    for (let i = 0; i < 10; i++) {
        doWork(i);
    }
    debug.profileend();
}
`,
			},

			{
				code: `
function test(items) {
    debug.profilebegin("loop");
    for (const item of items) {
        if (!item) continue;
        if (item.done) break;
        process(item);
    }
    debug.profileend();
}
`,
			},

			{
				code: `
function test(value) {
    debug.profilebegin("task");
    while (value > 0) {
        switch (value) {
            case 1:
                break;
            default:
                value--;
        }
        value--;
    }
    debug.profileend();
}
`,
			},

			{
				code: `
function test(matrix) {
    debug.profilebegin("matrix");
    outer: for (const row of matrix) {
        for (const cell of row) {
            if (!cell) continue outer;
            processCell(cell);
        }
    }
    debug.profileend();
}
`,
			},

			{
				code: `
function test() {
    Iris.Window("Title");
    doWork();
    Iris.End();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.CollapsingHeader",
								openerAlternatives: ["Iris.Window"],
								requireSync: false,
							},
						],
					},
				],
			},

			{
				code: `
function test(state) {
    Iris.Window(["Main"]);
    Iris.CollapsingHeader(["Units"]);
    Iris.Combo(["Units"], { index: state });
    Iris.End();
    Iris.End();
    Iris.End();
}
`,
				options: [
					{
						allowMultipleOpeners: false,
						pairs: [
							{
								closer: "Iris.End",
								opener: "Iris.CollapsingHeader",
								platform: "roblox",
								requireSync: true,
								yieldingFunctions: ["task.wait", "wait"],
							},
							{
								closer: "Iris.End",
								opener: "Iris.Window",
								platform: "roblox",
								requireSync: true,
								yieldingFunctions: ["task.wait", "wait"],
							},
							{
								closer: "Iris.End",
								opener: "Iris.Combo",
								platform: "roblox",
								requireSync: true,
								yieldingFunctions: ["task.wait", "wait"],
							},
						],
					},
				],
			},

			{
				code: `
function outer() {
    debug.profilebegin("outer");
    inner();
    debug.profileend();
}

function inner() {
    debug.profilebegin("inner");
    doWork();
    debug.profileend();
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("outer");
    items.forEach(item => {
        debug.profilebegin("inner");
        process(item);
        debug.profileend();
    });
    debug.profileend();
}
`,
			},

			{
				code: `
function test(val) {
    switch (val) {
        case 1:
            debug.profilebegin("one");
            doWork();
            debug.profileend();
            break;
        case 2:
            debug.profilebegin("two");
            doWork();
            debug.profileend();
            break;
        default:
            debug.profilebegin("default");
            doWork();
            debug.profileend();
    }
}
`,
			},

			{
				code: `
function test(kind) {
    debug.profilebegin("task");
    switch (kind) {
        case 1:
        case 2:
            debug.profileend();
            break;
        default:
            debug.profileend();
    }
}
`,
			},
			{
				code: `
function test(kind) {
    debug.profilebegin("task");
    switch (kind) {
        default:
        case 1:
        case 2:
            debug.profileend();
    }
}
`,
			},

			{
				code: `
function test() {
    doWork();
    return 42;
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    getProfiler().profilebegin("nested");
    debug[getEndName()]();
    debug.profileend();
}
`,
			},

			{
				code: `
async function test() {
    db.transaction();
    await db.users.insert({ name: "Ada" });
    db.commit();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "db.commit",
								opener: "db.transaction",
								requireSync: false,
							},
						],
					},
				],
			},

			{
				code: `
async function test(items) {
    db.transaction();
    for await (const item of items) {
        await process(item);
    }
    db.commit();
}
`,
				options: [
					{
						pairs: [
							{
								closer: "db.commit",
								opener: "db.transaction",
								requireSync: false,
							},
						],
					},
				],
			},

			{
				code: `
function test() {
    db.transaction();
    try {
        db.users.insert({ name: "test" });
        db.commit();
    } catch (err) {
        db.rollback();
        throw err;
    }
}
`,
				options: [
					{
						pairs: [
							{
								alternatives: ["db.rollback"],
								closer: "db.commit",
								opener: "db.transaction",
								requireSync: false,
							},
						],
					},
				],
			},

			{
				code: `
function test() {
    lock.acquire();
    doWork();
    lock.release();
}
`,
				options: [
					{
						pairs: [
							{
								closer: ["lock.release", "lock.free"],
								opener: "lock.acquire",
								requireSync: false,
							},
						],
					},
				],
			},
			{
				code: `
function test() {
    debug.profilebegin("maybe");
    if (condition) {
        debug.profileend();
    } else {
        doWork();
    }
}
`,
				options: [
					{
						allowConditionalClosers: true,
						pairs: [
							{
								closer: "debug.profileend",
								opener: "debug.profilebegin",
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
			},

			{
				code: `
function test() {
    const begin = "profilebegin";
    const end = "profileend";
    debug[begin]("task");
    debug[end]();
}
`,
			},

			{
				code: `
function test() {
    debug["profilebegin"]("task");
    debug["profileend"]();
}
`,
			},

			{
				code: `
function test(ready) {
    debug.profilebegin("task");
    done: {
        if (ready) break done;
        doWork();
    }
    debug.profileend();
}
`,
			},

			{
				code: `
function test() {
    debug.profilebegin("task");
    try {
        debug.profileend();
    } catch (error) {
        recover(error);
    }
}
`,
				options: [
					{
						allowConditionalClosers: true,
						pairs: [
							{
								closer: "debug.profileend",
								opener: "debug.profilebegin",
								platform: "roblox",
								requireSync: true,
							},
						],
					},
				],
			},
		],
	});
});

describe("require-paired-calls - coverage locks", () => {
	js.run("require-paired-calls - nested function stack isolation", rule, {
		invalid: [],
		valid: [
			{
				code: `
function test() {
    debug.profilebegin("outer");

    function inner() {
        debug.profilebegin("inner");
        doWork();
        debug.profileend();
    }

    inner();
    debug.profileend();
}
`,
			},
		],
	});
});

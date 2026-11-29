import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/require/require-react-display-names";

describe("require-react-display-names", () => {
	tsx.run("require-react-display-names", rule, {
		invalid: [
			{
				code: `
import { memo } from "@rbxts/react";

function ComponentNoMemo() {
    return <frame />;
}

export default memo(ComponentNoMemo);
`,
				errors: [{ messageId: "directMemoExport" }],
				documentation: { id: "fail", title: "Memo export without display name" },
			},

			{
				code: `
import React from "@rbxts/react";

function ComponentNoMemo() {
    return <div />;
}

export default React.memo(ComponentNoMemo);
`,
				errors: [{ messageId: "directMemoExport" }],
			},

			{
				code: `
import { createContext } from "@rbxts/react";

export default createContext<string | undefined>(undefined);
`,
				errors: [{ messageId: "directContextExport" }],
			},

			{
				code: `
import React from "@rbxts/react";

export default React.createContext<number>(0);
`,
				errors: [{ messageId: "directContextExport" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

function ChecklistClaimButtonNoMemo() {
    return <div />;
}

const ChecklistClaimButton = memo(ChecklistClaimButtonNoMemo);
export default ChecklistClaimButton;
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

function ChecklistClaimButtonNoMemo() {
    return <div />;
}

export const ChecklistClaimButton = memo(ChecklistClaimButtonNoMemo);
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import React from "@rbxts/react";

const ErrorBoundaryContext = React.createContext<unknown>(undefined);
export default ErrorBoundaryContext;
`,
				errors: [{ messageId: "missingContextDisplayName" }],
			},

			{
				code: `
import { createContext } from "@rbxts/react";

export const ThemeContext = createContext<string>("light");
`,
				errors: [{ messageId: "missingContextDisplayName" }],
			},

			{
				code: `
import { createContext } from "@rbxts/react";

const ThemeContext = createContext<string>("light");
export { ThemeContext };
`,
				errors: [{ messageId: "missingContextDisplayName" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

function Comp() {
    return <div />;
}

const MemoComp = memo(Comp);
export { MemoComp };
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

function Comp() {
    return <div />;
}

const MemoComp = memo(Comp);
MemoComp.title = "MemoComp";
export default MemoComp;
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import React from "@rbxts/react";

const Ctx = React.createContext(0);
Ctx["displayName"] = "Ctx";
export default Ctx;
`,
				errors: [{ messageId: "missingContextDisplayName" }],
			},

			{
				code: `
import { memo } from "react";

function Button() {
    return <button />;
}

const MemoButton = memo(Button);
export default MemoButton;
`,
				options: [{ environment: "standard" }],
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import React from "react";

const AppContext = React.createContext<string>("");
export default AppContext;
`,
				options: [{ environment: "standard" }],
				errors: [{ messageId: "missingContextDisplayName" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

function Comp() {
    return <div />;
}

const MemoComp = memo(Comp);
export { MemoComp as default };
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import * as React from "@rbxts/react";

function Comp() {
    return <div />;
}

const MemoComp = React.memo(Comp);
export default MemoComp;
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import * as React from "@rbxts/react";

function Comp() {
    return <div />;
}

export default React.memo(Comp);
`,
				errors: [{ messageId: "directMemoExport" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

const Inner = memo(() => null);

export function Outer() {
    return <Inner />;
}

export { Inner };
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

const Inner = memo(() => null);

export function Outer() {
    return <Inner />;
}

export default Inner;
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

const Inner = memo(() => null);

export const Alias = Inner;
`,
				errors: [{ messageId: "missingMemoDisplayName" }],
			},

			{
				code: `
import { createContext } from "@rbxts/react";

const Ctx = createContext<number>(0);

export const Alias = Ctx;
`,
				errors: [{ messageId: "missingContextDisplayName" }],
			},

			{
				code: `
import { createContext, useContext } from "@rbxts/react";

const Ctx = createContext<number>(0);

export function useValue() {
    return useContext(Ctx);
}

export { Ctx };
`,
				errors: [{ messageId: "missingContextDisplayName" }],
			},
		],
		valid: [
			{
				code: `
import { memo } from "@rbxts/react";

function ChecklistClaimButtonNoMemo() {
    return <frame />;
}

export const ChecklistClaimButton = memo(ChecklistClaimButtonNoMemo);
ChecklistClaimButton.displayName = "ChecklistClaimButton";
export default ChecklistClaimButton;
`,
				documentation: { id: "pass", title: "Memo export with display name" },
			},

			{
				code: `
import React from "@rbxts/react";

const ErrorBoundaryContext = React.createContext<unknown>(undefined);
ErrorBoundaryContext.displayName = "ErrorBoundaryContext";
export default ErrorBoundaryContext;
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

function Inner() {
    return <div />;
}

const MemoInner = memo(Inner);

function Container() {
    return <MemoInner />;
}

export default Container;
`,
			},

			{
				code: `
import { createContext, useContext } from "@rbxts/react";

const InternalContext = createContext<number>(0);

function Component() {
    const value = useContext(InternalContext);
    return <div>{value}</div>;
}

export default Component;
`,
			},

			{
				code: `
import { memo } from "some-other-package";

function Comp() {
    return <div />;
}

const MemoComp = memo(Comp);
export default MemoComp;
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

function Comp() {
    return <div />;
}

const MemoComp = memo(Comp);
export default MemoComp;
`,
				options: [{ environment: "standard" }],
			},

			{
				code: `
import { memo } from "react";

function Comp() {
    return <div />;
}

const MemoComp = memo(Comp);
export default MemoComp;
`,
				options: [{ environment: "roblox-ts" }],
			},

			{
				code: `
import { createContext } from "@rbxts/react";

export const ThemeContext = createContext<string>("light");
ThemeContext.displayName = "ThemeContext";
`,
			},

			{
				code: `
import React from "@rbxts/react";

function MyComponent() {
    return <div />;
}

export default MyComponent;
`,
			},

			{
				code: "export default class {}",
			},

			{
				code: `
import React from "@rbxts/react";

class MyComponent extends React.Component {
    render() {
        return <div />;
    }
}

export default MyComponent;
`,
			},

			{
				code: `
import React from "@rbxts/react";

const MyComponent = () => <div />;
export default MyComponent;
`,
			},

			{
				code: `
import { memo as memoize } from "@rbxts/react";

function Comp() {
    return <div />;
}

export const MemoComp = memoize(Comp);
MemoComp.displayName = "MemoComp";
`,
			},

			{
				code: `
import { createContext as makeContext } from "@rbxts/react";

export const MyContext = makeContext<string>("");
MyContext.displayName = "MyContext";
`,
			},

			{
				code: `
import { memo } from "@rbxts/roact";

function Comp() {
    return <div />;
}

export const MemoComp = memo(Comp);
MemoComp.displayName = "MemoComp";
`,
			},

			{
				code: `
import { createContext } from "react-dom";

export const PortalContext = createContext<unknown>(undefined);
PortalContext.displayName = "PortalContext";
`,
				options: [{ environment: "standard" }],
			},

			{
				code: `
import { memo } from "@rbxts/react";

const something = "not a call";
export default something;
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

function makeStuff() {
    return { a: 1 };
}

const { a } = makeStuff();
export default a;
`,
			},

			{
				code: `
import React from "@rbxts/react";

const element = React.createElement("div");
export default element;
`,
			},

			{
				code: `
import React from "@rbxts/react";

const node = React.cloneElement(<div />);
export default node;
`,
			},

			{
				code: `
import React from "@rbxts/react";

export default React["createContext"](0);
`,
			},

			{
				code: `
import React from "@rbxts/react";

export default getReact().createContext<number>(0);
`,
			},

			{
				code: `
import React from "@rbxts/react";

const methodName = "memo";
const Comp = React[methodName](() => <div />);
export default Comp;
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

function getMemo() {
    return memo;
}

const Comp = getMemo()(() => <div />);
export default Comp;
`,
			},

			{
				code: `
import React from "@rbxts/react";

function outer() {
    const Ctx = React.createContext(0);
    Ctx.displayName = "Ctx";
    return Ctx;
}

export const MyContext = outer();
`,
			},

			{
				code: `
import React from "@rbxts/react";

const key = "createContext";
const Ctx = React[key](undefined);
export default Ctx;
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

function Comp() {
    return <div />;
}

const MemoComp = memo(Comp);
Other.displayName = "Other";
MemoComp.displayName = "MemoComp";
export default MemoComp;
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

function Comp() {
    return <div />;
}

const MemoComp = memo(Comp);
Namespace.MemoComp.displayName = "MemoComp";
MemoComp.displayName = "MemoComp";
export default MemoComp;
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

const Inner = memo(() => null);

export function Outer() {
    return <Inner />;
}
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

const Inner = memo(() => null);

export default function Outer() {
    return <Inner />;
}
`,
			},

			{
				code: `
import { memo } from "@rbxts/react";

const Inner = memo(() => null);

export const Outer = () => <Inner />;
`,
			},

			{
				code: `
import { createElement, memo } from "@rbxts/react";

const Inner = memo(() => null);

export function Outer() {
    return createElement(Inner);
}
`,
			},

			{
				code: `
import { createElement, memo } from "@rbxts/react";

const Inner = memo(() => null);

export const Outer = () => createElement(Inner);
`,
			},

			{
				code: `
import { createContext, useContext } from "@rbxts/react";

const Ctx = createContext<number>(0);

export function useValue() {
    return useContext(Ctx);
}
`,
			},

			{
				code: `
import { createContext, useContext } from "@rbxts/react";

const Ctx = createContext<number>(0);

export function useValues(items: Array<number>) {
    return items.map(() => useContext(Ctx));
}
`,
			},
		],
	});
});

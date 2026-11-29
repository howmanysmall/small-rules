import nodePath from "node:path";
import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/prefer-padding-components";

const FIXTURES = nodePath.join(import.meta.dirname, "..", "..", "..", "tests", "fixtures", "prefer-padding-components");
const WITH_COMPONENTS = nodePath.join(FIXTURES, "with-components");
const WITHOUT_COMPONENTS = nodePath.join(FIXTURES, "without-components");
const FIXTURE_ONLY_COMPONENTS = nodePath.join(FIXTURES, "fixture-only");

const JSX_IN_JAVASCRIPT_FILE =
	"Oxlint's RuleTester does not parse JSX in a `.js` file, though the `oxlint` binary does.";

describe("prefer-padding-components", () => {
	tsx.run("prefer-padding-components", rule, {
		invalid: [
			{
				filename: "tests/fixtures/prefer-padding-components/with-components/src/screens/equal.tsx",
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
				output: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <EqualPadding padding={padding} />;
}`,
				errors: [{ messageId: "preferEqualPadding" }],
				documentation: { id: "fail", title: "Equal padding component replacement" },
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "directional.tsx"),
				code: `import { DirectionalPadding as AxisPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim) {
    return <uipadding PaddingBottom={horizontal} PaddingLeft={vertical} PaddingRight={vertical} PaddingTop={horizontal} />;
}`,
				output: `import { DirectionalPadding as AxisPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim) {
    return <AxisPadding horizontal={vertical} vertical={horizontal} />;
}`,
				errors: [{ messageId: "preferDirectionalPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "normalized.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding as UDim} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
				output: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <EqualPadding padding={padding} />;
}`,
				errors: [{ messageId: "preferEqualPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "report-only.tsx"),
				code: `export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
				errors: [{ messageId: "preferEqualPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "ambiguous-equal.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";
import { EqualPadding as LegacyEqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
				errors: [{ messageId: "preferEqualPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "directional-report-only.js"),
				code: `import { DirectionalPadding } from "../ui/directional-padding";

export function Example(horizontal, vertical) {
    return <uipadding PaddingBottom={horizontal} PaddingLeft={vertical} PaddingRight={vertical} PaddingTop={horizontal} />;
}`,
				output: null,
				errors: [{ messageId: "preferDirectionalPadding" }],
				harnessOnly: JSX_IN_JAVASCRIPT_FILE,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "directional-literals.tsx"),
				code: `import { DirectionalPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim) {
    return <uipadding PaddingBottom={horizontal} PaddingLeft="wide" PaddingRight="wide" PaddingTop={horizontal} />;
}`,
				output: `import { DirectionalPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim) {
    return <DirectionalPadding horizontal="wide" vertical={horizontal} />;
}`,
				errors: [{ messageId: "preferDirectionalPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "literal-values.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example() {
    return <uipadding PaddingBottom="large" PaddingLeft="large" PaddingRight="large" PaddingTop="large" />;
}`,
				output: `import { EqualPadding } from "../ui/equal-padding";

export function Example() {
    return <EqualPadding padding="large" />;
}`,
				errors: [{ messageId: "preferEqualPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "object-values.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={{ padding }} PaddingLeft={{ padding }} PaddingRight={{ padding }} PaddingTop={{ padding }} />;
}`,
				output: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <EqualPadding padding={{ padding }} />;
}`,
				errors: [{ messageId: "preferEqualPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "directional-object-values.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={{ padding }} PaddingRight={{ padding }} PaddingTop={padding} />;
}`,
				errors: [{ messageId: "preferDirectionalPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "whitespace-child.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return (
        <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding}>
        </uipadding>
    );
}`,
				output: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return (
        <EqualPadding padding={padding} />
    );
}`,
				errors: [{ messageId: "preferEqualPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "ui", "equal-padding.tsx"),
				code: `import { DirectionalPadding } from "./directional-padding";

export default function EqualPadding({ horizontal, vertical }: { horizontal: UDim; vertical: UDim }) {
    return <uipadding PaddingBottom={vertical} PaddingLeft={horizontal} PaddingRight={horizontal} PaddingTop={vertical} />;
}`,
				output: `import { DirectionalPadding } from "./directional-padding";

export default function EqualPadding({ horizontal, vertical }: { horizontal: UDim; vertical: UDim }) {
    return <DirectionalPadding horizontal={horizontal} vertical={vertical} />;
}`,
				errors: [{ messageId: "preferDirectionalPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "ui", "directional-padding.tsx"),
				code: `import { EqualPadding } from "./equal-padding";

export function DirectionalPadding({ padding }: { padding: UDim }) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
				output: `import { EqualPadding } from "./equal-padding";

export function DirectionalPadding({ padding }: { padding: UDim }) {
    return <EqualPadding padding={padding} />;
}`,
				errors: [{ messageId: "preferEqualPadding" }],
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "card.tsx"),
				code: `import { DirectionalPadding } from "../ui/directional-padding";

export function Card() {
    return (
        <frame>
            <uipadding PaddingBottom={new UDim(0, 4)} PaddingLeft={new UDim(0, 16)} PaddingRight={new UDim(0, 16)} PaddingTop={new UDim(0, 4)} />
        </frame>
    );
}`,
				output: `import { DirectionalPadding } from "../ui/directional-padding";

export function Card() {
    return (
        <frame>
            <DirectionalPadding horizontal={new UDim(0, 16)} vertical={new UDim(0, 4)} />
        </frame>
    );
}`,
				errors: [{ messageId: "preferDirectionalPadding" }],
			},
		],
		valid: [
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "ui", "equal-padding.tsx"),
				code: `export default function EqualPadding({ padding }: { padding: UDim }) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "ui", "directional-padding.tsx"),
				code: `export function DirectionalPadding({ horizontal, vertical }: { horizontal: UDim; vertical: UDim }) {
    return <uipadding PaddingBottom={vertical} PaddingLeft={horizontal} PaddingRight={horizontal} PaddingTop={vertical} />;
}`,
			},
			{
				filename: "tests/fixtures/prefer-padding-components/without-components/src/screens/example.tsx",
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
				documentation: { id: "pass", title: "Padding without component context" },
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "missing-value.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "missing-side.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingTop={padding} />;
}`,
			},
			{
				filename: nodePath.join(WITHOUT_COMPONENTS, "src", "screens", "missing.tsx"),
				code: `export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "extra-props.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding Name="Padding" PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "mismatch.tsx"),
				code: `import { DirectionalPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim, other: UDim) {
    return <uipadding PaddingBottom={horizontal} PaddingLeft={vertical} PaddingRight={vertical} PaddingTop={other} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "array-vs-identifier.tsx"),
				code: `import { DirectionalPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim) {
    return <uipadding PaddingBottom={[horizontal]} PaddingLeft={[vertical]} PaddingRight={[vertical]} PaddingTop={horizontal} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "identifier-vs-array.tsx"),
				code: `import { DirectionalPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim) {
    return <uipadding PaddingBottom={horizontal} PaddingLeft={vertical} PaddingRight={vertical} PaddingTop={[horizontal]} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "array-length-mismatch.tsx"),
				code: `import { DirectionalPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim) {
    return <uipadding PaddingBottom={[horizontal, vertical]} PaddingLeft={[vertical]} PaddingRight={[vertical]} PaddingTop={[horizontal]} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "array-element-mismatch.tsx"),
				code: `import { DirectionalPadding } from "../ui/directional-padding";

export function Example(horizontal: UDim, vertical: UDim) {
    return <uipadding PaddingBottom={[horizontal]} PaddingLeft={[vertical]} PaddingRight={[vertical]} PaddingTop={[vertical]} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "record-length-mismatch.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={[padding]} PaddingLeft={[padding]} PaddingRight={[padding]} PaddingTop={[padding, padding]} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "jsx-expression-value.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example() {
    return <uipadding PaddingBottom="large" PaddingLeft="large" PaddingRight="large" PaddingTop={<frame />} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "symbol-value.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example() {
    return <uipadding PaddingBottom="large" PaddingLeft="large" PaddingRight="large" PaddingTop={Symbol("large")} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "direct-jsx-attribute-value.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example() {
    return <uipadding PaddingBottom="large" PaddingLeft="large" PaddingRight="large" PaddingTop=<frame /> />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "object-shape-mismatch.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example() {
    return <uipadding PaddingBottom={null} PaddingLeft={{}} PaddingRight={{}} PaddingTop={{}} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "object-key-mismatch.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={{ bottom: padding }} PaddingLeft={{ padding }} PaddingRight={{ padding }} PaddingTop={{ padding }} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "object-vs-null.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={{ padding }} PaddingLeft={null} PaddingRight={{}} PaddingTop={{ padding }} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "nested-object-key-mismatch.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={{ padding }} PaddingLeft={{ padding }} PaddingRight={{}} PaddingTop={{ padding }} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "jsx-fragment-value.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example() {
    return <uipadding PaddingBottom="large" PaddingLeft="large" PaddingRight="large" PaddingTop={<>large</>} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "empty-expression-value.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example() {
    return <uipadding PaddingBottom="large" PaddingLeft="large" PaddingRight="large" PaddingTop={undefined} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "meaningful-text-child.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding}>content</uipadding>;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "meaningful-expression-child.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding}>{content}</uipadding>;
}`,
			},
			{
				filename: nodePath.join(WITHOUT_COMPONENTS, "src", "screens", "empty-expression-child.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding}>{}</uipadding>;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "member-name.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <Padding.uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "namespaced-name.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

export function Example(padding: UDim) {
    return <roblox:uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
			},
			{
				filename: nodePath.join(WITH_COMPONENTS, "src", "screens", "spread.tsx"),
				code: `import { EqualPadding } from "../ui/equal-padding";

const attributes = { PaddingBottom: padding };

export function Example(padding: UDim) {
    return <uipadding {...attributes} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
			},
			{
				filename: nodePath.join(FIXTURE_ONLY_COMPONENTS, "src", "screens", "fixture.tsx"),
				code: `export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
			},
			`export function Example(padding: UDim) {
    return <uipadding PaddingBottom={padding} PaddingLeft={padding} PaddingRight={padding} PaddingTop={padding} />;
}`,
		],
	});
});

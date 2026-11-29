import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/react/require/require-react-component-keys";

describe("require-react-component-keys", () => {
	tsx.run("require-react-component-keys", rule, {
		invalid: [
			{
				code: `
function Bad1() {
    return (
        <>
            <frame />
            <textlabel />
        </>
    );
}
`,
				errors: 2,
				documentation: { id: "fail", title: "Fragment children without keys" },
			},
			{
				code: `
function Bad2() {
    return (
        <>
            <div />
        </>
    );
}
`,
				errors: 1,
			},
			{
				code: `
function Bad3() {
    return (
        <div>
            <span />
            <p />
        </div>
    );
}
`,
				errors: 2,
			},
			{
				code: `
function Bad4() {
    return (
        <div>
            <>
                <span />
            </>
        </div>
    );
}
`,
				errors: 2,
			},
			{
				code: `
function Bad5() {
    return <div key="bad" />;
}
`,
				errors: [{ messageId: "rootComponentWithKey" }],
			},
			{
				code: `
const Bad6 = () => <span key="bad" />;
`,
				errors: [{ messageId: "rootComponentWithKey" }],
			},
			{
				code: `
function Bad7(items) {
    return items.map((item) => <div />);
}
`,
				errors: 1,
			},
			{
				code: `
function DynamicMapped(items, getMapper) {
    return getMapper()((item) => <div />);
}
`,
				errors: 1,
			},
			{
				code: `
function ComputedMapped(items) {
    return items["map"]((item) => <div />);
}
`,
				errors: 1,
			},
			{
				code: `
function Bad7Block(items) {
    return items.map((item) => {
        const value = item.value;
        if (value <= 0) return;
        return <div>{value}</div>;
    });
}
`,
				errors: 1,
			},
			{
				code: `
function HealthBar() {
    const enemies = [];
    return (
        <screengui>
            {...enemies.map((entity) => {
                const health = { current: 10 };
                if (health.current <= 0) return;

                return (
                    <billboardgui>
                        <frame key="health" />
                    </billboardgui>
                );
            })}
        </screengui>
    );
}
`,
				errors: 1,
			},
			{
				code: `
const renderEnemy = (enemy) => <billboardgui />;

function EnemyList(enemies) {
    return enemies.map(renderEnemy);
}
`,
				errors: 1,
			},
			{
				code: `
const renderEnemy = (enemy) => <billboardgui />;

function EnemyList(enemies) {
    enemies.map(renderEnemy);
    return useMemo(renderEnemy, [enemies]);
}
`,
				errors: 1,
			},
			{
				code: `
const renderEnemy = (enemy) => (
    <>
        <billboardgui />
    </>
);

function EnemyList(enemies) {
    Array.from(enemies, renderEnemy);
    return useMemo(renderEnemy, [enemies]);
}
`,
				errors: 2,
			},
			{
				code: `
const renderEnemy = (enemy) => (
    <>
        <billboardgui key={enemy.id} />
    </>
);

function EnemyList(enemies) {
    return Array.from(enemies, renderEnemy);
}
`,
				errors: 1,
			},
			{
				code: `
function FromList(iterable) {
    return Array.from(iterable, (item) => <frame />);
}
`,
				errors: 1,
			},
			{
				code: `
function CallMapped(items) {
    return Array.prototype.map.call(items, (item) => <span />);
}
`,
				errors: 1,
			},
			{
				code: `
const renderEnemy = (enemy) => (
    <>
        <billboardgui key={enemy.id} />
    </>
);

function EnemyList(enemies) {
    return Array.prototype.map.call(enemies, renderEnemy);
}
`,
				errors: 1,
			},
			{
				code: `
function SpreadMapped(items) {
    return items.map(...((item) => <span />));
}
`,
				errors: 1,
			},
			{
				code: `
function Bad10() {
    const renderLayout = useCallback(() => {
        return <div />;
    }, []);
}
`,
				errors: 1,
			},
			{
				code: `
function Bad11() {
    const element = useMemo(() => <span />, []);
}
`,
				errors: 1,
			},
			{
				code: `
function Bad8(items) {
    return (
        <div>
            {items.map((item) => <span />)}
        </div>
    );
}
`,
				errors: 1,
			},
			{
				code: `
const elements = [<div />];
`,
				errors: 1,
			},
			{
				code: `
const elements = [<div />, <span />];
`,
				errors: 2,
			},
			{
				code: `
function Bad9() {
    return (
        <div>
            {<span />}
            <p />
        </div>
    );
}
`,
				errors: 2,
			},
			{
				code: `
const Component = React.forwardRef((props, ref) => (
    <div>
        <span />
        <p />
    </div>
));
`,
				errors: 2,
			},
			{
				code: `
const Component = React.memo(() => (
    <Wrapper>
        <Child />
    </Wrapper>
));
`,
				errors: 1,
			},
			{
				code: `
const Component = React.forwardRef((props, ref) => (
    <div key="bad" ref={ref} />
));
`,
				errors: [{ messageId: "rootComponentWithKey" }],
			},
			{
				code: `
function Page({ navigation, title, children }) {
    return (
        <frame>
            <VerticalList key="vertical-list" />
            <Label key="page-label" />
            <NavigationPanel key="navigation-panel" />
            {navigation && <Label key="back-button" />}
            {children && <frame>{children}</frame>}
        </frame>
    );
}
`,
				errors: 1,
			},
			{
				code: `
function MultipleConditionals({ showA, showB }) {
    return (
        <div>
            <Header key="header" />
            {showA && <ComponentA />}
            {showB && <ComponentB />}
        </div>
    );
}
`,
				errors: 2,
			},
			{
				code: `
function OnlyChild({ show }) {
    return (
        <div>
            {show && <span>Visible</span>}
        </div>
    );
}
`,
				errors: 1,
			},
			{
				code: `
function Fade({ aspectRatio }) {
    return (
        <frame>
            {aspectRatio !== undefined && <uiaspectratioconstraint AspectRatio={aspectRatio} />}
        </frame>
    );
}
`,
				errors: 1,
			},
			{
				code: `
function BadLogicalFragment(items) {
    return items.map((item) => item.show && (
        <>
            <span key="first" />
            <span key="second" />
        </>
    ));
}
`,
				errors: 1,
			},
			{
				code: `
function BadHolderChildren() {
    return <Frame holderChildren={<Child />} />;
}
`,
				errors: 1,
			},
			{
				code: `
function WrappedChild() {
    return (
        <div>
            {(<span />)}
        </div>
    );
}
`,
				errors: 1,
			},
			{
				code: `
function AssertedChild() {
    return (
        <div>
            {(<span /> as React.ReactNode)}
        </div>
    );
}
`,
				errors: 1,
			},
			{
				code: `
function WrappedFragmentChild() {
    return (
        <div>
            {(
                <>
                    <span key="first" />
                </>
            )}
        </div>
    );
}
`,
				errors: 1,
			},
			{
				code: `
function CallWithSpread(items, render) {
    render(...items, (item) => <span />);
}
`,
				errors: 1,
			},
		],
		valid: [
			{
				code: `
function Good1() {
    return <frame />;
}
`,
				documentation: { id: "pass", title: "Keyed fragment children" },
			},
			{
				code: `
const Good2 = () => <span />;
`,
			},
			{
				code: `
const Good2Block = () => {
    return <div />;
};
`,
			},
			{
				code: `
function Good3() {
    return (
        <>
            <div key="div1" />
            <span key="span1" />
        </>
    );
}
`,
			},
			{
				code: `
function Good4() {
    return (
        <div>
            <span key="span1" />
            <p key="p1" />
        </div>
    );
}
`,
			},
			{
				code: `
const screenGui = screenGuiProvider.Get("ACTION_BAR");
ReactTree.mount(<ActionBarApp />, screenGui, "action-bar");
`,
			},
			{
				code: `
Portal.render(<CustomComponent />);
`,
				options: [{ ignoreCallExpressions: ["Portal.render"] }],
			},
			{
				code: `
import { CreateReactStory } from "@rbxts/ui-labs";
export = CreateReactStory(
    {
        controls: { maxValue: 100, value: 50 },
        summary: "Bar component demo.",
    },
    ({ controls }) => (
        <frame BackgroundTransparency={1}>
            <Bar {...controls} key="bar" />
        </frame>
    ),
);
`,
			},
			{
				code: `
function Component() {
    return <div key="allowed" />;
}
`,
				options: [{ allowRootKeys: true }],
			},
			{
				code: `
function Good5(items) {
    return items.map((item) => <span key={item.id} />);
}
`,
			},
			{
				code: `
function Good5Block(items) {
    return items.map((item) => {
        const value = item.value;
        if (value <= 0) return;
        return <div key={item.id}>{value}</div>;
    });
}
`,
			},
			{
				code: `
function HealthBar() {
    const enemies = [];
    return (
        <screengui>
            {...enemies.map((entity) => {
                const health = { current: 10 };
                if (health.current <= 0) return;

                return (
                    <billboardgui key={entity}>
                        <frame key="health" />
                    </billboardgui>
                );
            })}
        </screengui>
    );
}
`,
			},
			{
				code: `
const renderEnemy = (enemy) => <billboardgui key={enemy} />;

function EnemyList(enemies) {
    return enemies.map(renderEnemy);
}
`,
			},
			{
				code: `
const renderers = {
    renderEnemy: (enemy) => <billboardgui />,
};
`,
			},
			{
				code: `
const renderEnemy = (enemy) => <billboardgui />;

function EnemyList(enemy) {
    return renderEnemy(enemy);
}
`,
			},
			{
				code: `
function FromList(iterable) {
    return Array.from(iterable, (item) => <frame key={item} />);
}
`,
			},
			{
				code: `
let renderEnemy;
renderEnemy = (enemy) => <billboardgui />;

function EnemyList(enemy) {
    return renderEnemy(enemy);
}
`,
			},
			{
				code: `
function CallMapped(items) {
    return Array.prototype.map.call(items, (item) => <span key={item} />);
}
`,
			},
			{
				code: `
function HealthBarWithAssertion() {
    const enemies = [];
    return (
        <screengui>
            {...enemies.map(((entity) => {
                return (
                    <billboardgui key={tostring(entity)}>
                        <frame key="health" />
                    </billboardgui>
                );
            }) as ((entity: unknown) => unknown))}
        </screengui>
    );
}
`,
			},
			{
				code: `
function Component() {
    const renderLayout = useCallback(() => {
        return <div key="layout" />;
    }, []);
}
`,
			},
			{
				code: `
function Component() {
    const element = useMemo(() => <span key="memoized" />, []);
}
`,
			},
			{
				code: `
function Component() {
    const decorations = React.useMemo(
        () => (
            <>
                <Frame key="shadow" />
                <Halftones key="halftones" />
            </>
        ),
        [],
    );
}
`,
			},
			{
				code: `
function Good6() {
    return (
        <div>
            {<span key="first" />}
            <p key="second" />
        </div>
    );
}
`,
			},
			{
				code: `
function Good7({ condition }) {
    return condition ? <div /> : <span />;
}
`,
			},
			{
				code: `
function Good8({ show }) {
    return show && <Component />;
}
`,
			},
			{
				code: `
function GoodLogicalFragment({ show }) {
    return (
        <div>
            {show && (
                <>
                    <span key="first" />
                    <span key="second" />
                </>
            )}
        </div>
    );
}
`,
			},
			{
				code: `
function Good9() {
    return <Suspense fallback={<></>}><Content key="content" /></Suspense>;
}
`,
			},
			{
				code: `
function Good10() {
    return <ErrorBoundary fallback={<div>Error</div>}><App key="app" /></ErrorBoundary>;
}
`,
			},
			{
				code: `
function GoodHolderChildren() {
    return <Frame holderChildren={<Child key="child" />} />;
}
`,
			},
			{
				code: `
function GoodNamespacedAttribute() {
    return <Frame rbxts:child={<Child />}><Content key="content" /></Frame>;
}
`,
			},
			{
				code: `
const cached = (<Child /> as React.ReactNode);
`,
			},
			{
				code: `
let cached;
cached = <Child />;
`,
			},
			{
				code: `
function GoodWrappedChild() {
    return (
        <div>
            {(<span key="child" />)}
        </div>
    );
}
`,
			},
			{
				code: `
function GoodAssertedChild() {
    return (
        <div>
            {(<span key="child" /> as React.ReactNode)}
        </div>
    );
}
`,
			},
			{
				code: `
function Good11({ placeholder }) {
    return <Suspense fallback={placeholder ?? <></>}><Content key="content" /></Suspense>;
}
`,
			},
			{
				code: `
function Good12({ a, b }) {
    return a ? <div /> : b ? <span /> : <p />;
}
`,
			},
			{
				code: `
function GoodTernaryChild({ show }) {
    return <Frame>{show ? <Primary /> : <Fallback />}</Frame>;
}
`,
			},
			{
				code: `
function GoodTernaryChildInFragment({ show }) {
    return <>{show ? <Primary /> : <Fallback />}</>;
}
`,
			},
			{
				code: `
function GoodAssertedLogicalChild({ show }) {
    return (
        <Frame>
            {(show && <Primary key="primary" />) as React.ReactNode}
        </Frame>
    );
}
`,
			},
			{
				code: `
function GoodWrappedLogicalOperand({ show }) {
    return (
        <Frame>
            {show && (<Primary key="primary" /> as React.ReactNode)}
        </Frame>
    );
}
`,
			},
			{
				code: `
function GoodLogicalFragmentInFragment({ show }) {
    return (
        <>
            {show && (
                <>
                    <span key="first" />
                </>
            )}
        </>
    );
}
`,
			},
			{
				code: `
const Component = React.forwardRef((props, ref) => {
    return <div ref={ref} />;
});
`,
			},
			{
				code: `
const Component = forwardRef((props, ref) => <span ref={ref} />);
`,
			},
			{
				code: `
const Component = React.memo(() => {
    return <div />;
});
`,
			},
			{
				code: `
const Component = memo(() => <span />);
`,
			},
			{
				code: `
const Component = React.forwardRef((props, ref) => (
    <ErrorBoundary>
        <div key="content" ref={ref} />
    </ErrorBoundary>
));
`,
			},
			{
				code: `
const Component = React.memo(() => (
    <Wrapper>
        <Child key="child" />
    </Wrapper>
));
`,
			},
			{
				code: `
function withErrorBoundary(Component) {
    return React.forwardRef((props, ref) => (
        <ErrorBoundary>
            <Component {...props} key="component" ref={ref} />
        </ErrorBoundary>
    ));
}
`,
			},
			{
				code: `
interface DialogProperties {
    readonly onClose: () => void;
    readonly title: string;
}

function SimpleDialog({ onClose, title }: DialogProperties): React.ReactNode {
    return (
        <frame
            AnchorPoint={center}
            BackgroundColor3={Color3.fromRGB(51, 51, 77)}
            BorderSizePixel={0}
            Position={centerScale}
            Size={UDim2.fromOffset(300, 150)}
        >
            <textlabel
                key="title"
                BackgroundTransparency={1}
                Size={UDim2.fromScale(1, 0.5)}
                Text={title}
                TextColor3={Color3.fromRGB(255, 255, 255)}
                TextSize={18}
            />
            <textbutton
                key="close-button"
                BackgroundColor3={Color3.fromRGB(77, 77, 77)}
                Event={{ Activated: onClose }}
                Position={new UDim2(0, 10, 1, -50)}
                Size={new UDim2(1, -20, 0, 40)}
                Text="Close"
                TextColor3={Color3.fromRGB(255, 255, 255)}
            />
        </frame>
    );
}

const manager = useWindowManager();
const dialog = manager.registerWindow("BasicDialog", SimpleDialog, {
    closeOnBackdrop: true,
    modal: true,
});
`,
			},
			{
				code: `
function ItemImage({ imageType }) {
    if (imageType === "button") {
        return <Button />;
    }
    return <ImageLabel />;
}
`,
			},
			{
				code: `
function Component({ condition }) {
    if (condition) {
        return <div />;
    } else {
        return <span />;
    }
}
`,
			},
			{
				code: `
function Component({ a, b }) {
    if (a) {
        if (b) {
            return <div />;
        }
        return <span />;
    }
    return <p />;
}
`,
			},
			{
				code: `
function Component({ type }) {
    switch (type) {
        case "a":
            return <div />;
        case "b":
            return <span />;
        default:
            return <p />;
    }
}
`,
			},
			{
				code: `
function Component() {
    try {
        return <div />;
    } catch {
        return <ErrorDisplay />;
    }
}
`,
			},
			{
				code: `
function Component({ items }) {
    for (const item of items) {
        if (item.isMatch) {
            return <MatchedItem />;
        }
    }
    return <NoMatch />;
}
`,
			},
			{
				code: `
function Component({ error, data }) {
    if (error) {
        return <ErrorDisplay />;
    }
    if (!data) {
        return <Loading />;
    }
    return <DataDisplay data={data} />;
}
`,
			},
			{
				code: `
function Frame({ hasGlow, children }) {
    return (
        <frame>
            {hasGlow ? (
                <>
                    <frame key="inner" />
                    <Glow key="glow" />
                </>
            ) : (
                <>
                    {children}
                </>
            )}
        </frame>
    );
}
`,
			},
			{
				code: `
function Component({ condition }) {
    return (
        <div>
            {condition ? <ComponentA /> : <ComponentB />}
        </div>
    );
}
`,
			},
			{
				code: `
function Frame({ hasGlow, effectiveProperties, extraChildren, visualElements, children }) {
    return (
        <frame
            {...effectiveProperties.nativeProperties}
            BackgroundColor3={effectiveProperties.nativeProperties?.BackgroundColor3}
            BackgroundTransparency={hasGlow ? 1 : effectiveProperties.nativeProperties?.BackgroundTransparency}
        >
            {extraChildren}
            {hasGlow ? (
                <>
                    <frame key="inner" />
                    <Glow key="glow" />
                </>
            ) : (
                <>
                    {visualElements}
                    {children}
                </>
            )}
        </frame>
    );
}
`,
			},
			{
				code: `
let renderEnemy = (enemy) => <billboardgui />;
renderEnemy = otherRenderer;
`,
			},
		],
	});
});

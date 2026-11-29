import { definePlugin } from "oxlint-plugin-utilities";

import noChainedTypeAssertions from "$oxc-rules/anti-slop/no-chained-type-assertions";
import noConditionalEmptyObjectSpread from "$oxc-rules/anti-slop/no-conditional-empty-object-spread";
import noKnownValueWidening from "$oxc-rules/anti-slop/no-known-value-widening";
import noModuleMocking from "$oxc-rules/anti-slop/no-module-mocking";
import noObjectParameters from "$oxc-rules/anti-slop/no-object-parameters";
import noReduceAccumulatorCopy from "$oxc-rules/anti-slop/no-reduce-accumulator-copy";
import noReflectApply from "$oxc-rules/anti-slop/no-reflect-apply";
import noReflectGet from "$oxc-rules/anti-slop/no-reflect-get";
import noRuntimeTypeof from "$oxc-rules/anti-slop/no-runtime-typeof";
import noStructuralTermInSymbolNames from "$oxc-rules/anti-slop/no-shape-in-symbol-names";
import noUnknownParameters from "$oxc-rules/anti-slop/no-unknown-parameters";
import noUnknownReturns from "$oxc-rules/anti-slop/no-unknown-returns";
import noUnknownTypeAliases from "$oxc-rules/anti-slop/no-unknown-type-aliases";
import noUnsafeDictionaryType from "$oxc-rules/anti-slop/no-unsafe-dictionary-type";
import noWidenThenAssert from "$oxc-rules/anti-slop/no-widen-then-assert";
import requireReadableSpacing from "$oxc-rules/anti-slop/require-readable-spacing";
import requireSafetyCommentForTypeAssertion from "$oxc-rules/anti-slop/require-safety-comment-for-type-assertion";
import noCliffyActionWrapper from "$oxc-rules/cliffy/no-cliffy-action-wrapper";
import noMultipleCliffyCommands from "$oxc-rules/cliffy/no-multiple-cliffy-commands";
import consistentCompoundWords from "$oxc-rules/english/consistent-compound-words";
import preferSingularEnums from "$oxc-rules/english/prefer-singular-enums";
import preventAbbreviations from "$oxc-rules/english/prevent-abbreviations";
import startsWithVerb from "$oxc-rules/english/starts-with-verb";
import curly from "$oxc-rules/general/curly";
import directiveDisableEnablePair from "$oxc-rules/general/directive/directive-disable-enable-pair";
import directiveNoAggregatingEnable from "$oxc-rules/general/directive/directive-no-aggregating-enable";
import directiveNoDuplicateDisable from "$oxc-rules/general/directive/directive-no-duplicate-disable";
import directiveNoRestrictedDisable from "$oxc-rules/general/directive/directive-no-restricted-disable";
import directiveNoUnlimitedDisable from "$oxc-rules/general/directive/directive-no-unlimited-disable";
import directiveNoUnusedEnable from "$oxc-rules/general/directive/directive-no-unused-enable";
import directiveNoUse from "$oxc-rules/general/directive/directive-no-use";
import directiveRequireDescription from "$oxc-rules/general/directive/directive-require-description";
import isolatedFunctions from "$oxc-rules/general/isolated-functions";
import noAsyncConstructor from "$oxc-rules/general/no-async-constructor";
import noCommentedCode from "$oxc-rules/general/no-commented-code";
import noConstantConditionWithBreak from "$oxc-rules/general/no-constant-condition-with-break";
import noDeadStore from "$oxc-rules/general/no-dead-store";
import noDiscardedRejection from "$oxc-rules/general/no-discarded-rejection";
import noError from "$oxc-rules/general/no-error";
import noFilterMapChain from "$oxc-rules/general/no-filter-map-chain";
import noFloatingPointEquality from "$oxc-rules/general/no-floating-point-equality";
import noIdentityMap from "$oxc-rules/general/no-identity-map";
import noIncrementDecrement from "$oxc-rules/general/no-increment-decrement";
import noLoopIterableMutation from "$oxc-rules/general/no-loop-iterable-mutation";
import noRealTemporaryDirectory from "$oxc-rules/general/no-real-temporary-directory";
import noRecursive from "$oxc-rules/general/no-recursive";
import noRestrictedPropertyAssignment from "$oxc-rules/general/no-restricted-property-assignment";
import noRuntimeInTypeFiles from "$oxc-rules/general/no-runtime-in-type-files";
import noTestTimeout from "$oxc-rules/general/no-test-timeout";
import noTrivialAssertions from "$oxc-rules/general/no-trivial-assertions";
import noUnusedImports from "$oxc-rules/general/no-unused-imports";
import noUseOfEmptyReturnValue from "$oxc-rules/general/no-use-of-empty-return-value";
import noUselessConstants from "$oxc-rules/general/no-useless-constants";
import noUselessEmptyStringComparison from "$oxc-rules/general/no-useless-empty-string-comparison";
import noVariadicSpread from "$oxc-rules/general/no-variadic-spread";
import onlyTypeImports from "$oxc-rules/general/only-type-imports";
import preferClassProperties from "$oxc-rules/general/prefer/prefer-class-properties";
import preferEarlyReturn from "$oxc-rules/general/prefer/prefer-early-return";
import preferExpectAssertions from "$oxc-rules/general/prefer/prefer-expect-assertions";
import preferModuleScopeConstants from "$oxc-rules/general/prefer/prefer-module-scope-constants";
import requirePairedCalls from "$oxc-rules/general/require/require-paired-calls";
import requireSwitchCaseBraces from "$oxc-rules/general/require/require-switch-case-braces";
import requireThrowErrorCapture from "$oxc-rules/general/require/require-throw-error-capture";
import requireUnicodeRegex from "$oxc-rules/general/require/require-unicode-regex";
import arrayTypeGeneric from "$oxc-rules/naming/array-type-generic";
import banTypes from "$oxc-rules/naming/ban-types";
import noInlineSignatureTypes from "$oxc-rules/naming/no-inline-signature-types";
import noSpecFileExtension from "$oxc-rules/naming/no-spec-file-extension";
import preferOptionalParameter from "$oxc-rules/naming/prefer-optional-parameter";
import preferPascalCaseEnums from "$oxc-rules/naming/prefer-pascal-case-enums";
import requireAsyncSuffix from "$oxc-rules/naming/require-async-suffix";
import banReactFc from "$oxc-rules/react/ban-react-fc";
import memoizedEffectDependencies from "$oxc-rules/react/memoized-effect-dependencies";
import noAdjustStateOnPropChange from "$oxc-rules/react/no-adjust-state-on-prop-change";
import noCascadingSetState from "$oxc-rules/react/no-cascading-set-state";
import noChainStateUpdates from "$oxc-rules/react/no-chain-state-updates";
import noDerivedState from "$oxc-rules/react/no-derived-state";
import noEventHandler from "$oxc-rules/react/no-event-handler";
import noExternalStoreSubscription from "$oxc-rules/react/no-external-store-subscription";
import noGiantComponent from "$oxc-rules/react/no-giant-component";
import noGodComponents from "$oxc-rules/react/no-god-components";
import noInitializeState from "$oxc-rules/react/no-initialize-state";
import noInlinePropertyOnMemoComponent from "$oxc-rules/react/no-inline-property-on-memo-component";
import noJsxSpreadChild from "$oxc-rules/react/no-jsx-spread-child";
import noNestedHookCalls from "$oxc-rules/react/no-nested-hook-calls";
import noNewInstanceInUseMemo from "$oxc-rules/react/no-new-instance-in-use-memo";
import noPassDataToParent from "$oxc-rules/react/no-pass-data-to-parent";
import noPassLiveStateToParent from "$oxc-rules/react/no-pass-live-state-to-parent";
import noRenderHelperFunctions from "$oxc-rules/react/no-render-helper-functions";
import noResetAllStateOnPropChange from "$oxc-rules/react/no-reset-all-state-on-property-change";
import noStaticReactCreateElement from "$oxc-rules/react/no-static-react-create-element";
import noUnderscoreReactProperties from "$oxc-rules/react/no-underscore-react-properties";
import noUnusedUseMemo from "$oxc-rules/react/no-unused-use-memo";
import noUseMemoSimpleExpression from "$oxc-rules/react/no-use-memo-simple-expression";
import noUselessUseEffect from "$oxc-rules/react/no-useless-use-effect";
import noUselessUseMemo from "$oxc-rules/react/no-useless-use-memo";
import noUselessUseSpring from "$oxc-rules/react/no-useless-use-spring";
import preferConstantDispatch from "$oxc-rules/react/prefer/prefer-constant-dispatch";
import preferContextStack from "$oxc-rules/react/prefer/prefer-context-stack";
import preferDirectHookImports from "$oxc-rules/react/prefer/prefer-direct-hook-imports";
import preferHoistedJsxElements from "$oxc-rules/react/prefer/prefer-hoisted-jsx-elements";
import preferHoistedJsxObjectProperties from "$oxc-rules/react/prefer/prefer-hoisted-jsx-object-properties";
import preferLocalPortalComponent from "$oxc-rules/react/prefer/prefer-local-portal-component";
import preferPaddingComponents from "$oxc-rules/react/prefer/prefer-padding-components";
import preferTernaryConditionalRendering from "$oxc-rules/react/prefer/prefer-ternary-conditional-rendering";
import preferUseReducer from "$oxc-rules/react/prefer/prefer-use-reducer";
import reactHooksStrictReturn from "$oxc-rules/react/react-hooks-strict-return";
import requireNamedEffectFunctions from "$oxc-rules/react/require/require-named-effect-functions";
import requireReactComponentKeys from "$oxc-rules/react/require/require-react-component-keys";
import requireReactDisplayNames from "$oxc-rules/react/require/require-react-display-names";
import requireTsxForHooks from "$oxc-rules/react/require/require-tsx-for-hooks";
import rerenderMemoWithDefaultValue from "$oxc-rules/react/rerender-memo-with-default-value";
import strictComponentBoundaries from "$oxc-rules/react/strict-component-boundaries";
import useExhaustiveDependencies from "$oxc-rules/react/use-exhaustive-dependencies";
import useHookAtTopLevel from "$oxc-rules/react/use-hook-at-top-level";
import banInstances from "$oxc-rules/roblox/ban-instances";
import enforceIanitorCheckType from "$oxc-rules/roblox/enforce-ianitor-check-type";
import noHasBeforeRemoveInJecs from "$oxc-rules/roblox/jecs/no-has-before-remove-in-jecs";
import preferMembershipFilterInJecs from "$oxc-rules/roblox/jecs/prefer-membership-filter-in-jecs";
import preferSingleWorldQueryInJecs from "$oxc-rules/roblox/jecs/prefer-single-world-query-in-jecs";
import noArrayConstructorElements from "$oxc-rules/roblox/no-array-constructor-elements";
import noArrayConstructorIndexAssignment from "$oxc-rules/roblox/no-array-constructor-index-assignment";
import noArraySizeAssignment from "$oxc-rules/roblox/no-array-size-assignment";
import noAsyncInSystem from "$oxc-rules/roblox/no-async-in-system";
import noColor3Constructor from "$oxc-rules/roblox/no-color3-constructor";
import noEventsInEventsCallback from "$oxc-rules/roblox/no-events-in-events-callback";
import noIanitorInFunctionBody from "$oxc-rules/roblox/no-ianitor-in-function-body";
import noIanitorSuccessAccess from "$oxc-rules/roblox/no-ianitor-success-access";
import noInstanceMethodsWithoutThis from "$oxc-rules/roblox/no-instance-methods-without-this";
import noNativePropertiesSpread from "$oxc-rules/roblox/no-native-properties-spread";
import noPrint from "$oxc-rules/roblox/no-print";
import noRedundantAspectRatioConstraint from "$oxc-rules/roblox/no-redundant-aspect-ratio-constraint";
import noTableCreateMap from "$oxc-rules/roblox/no-table-create-map";
import noTaskWait from "$oxc-rules/roblox/no-task-wait";
import noUnsupportedSyntax from "$oxc-rules/roblox/no-unsupported-syntax";
import noUselessDefault from "$oxc-rules/roblox/no-useless-default";
import noWarn from "$oxc-rules/roblox/no-warn";
import preferIdiv from "$oxc-rules/roblox/prefer/prefer-idiv";
import preferMathMinMax from "$oxc-rules/roblox/prefer/prefer-math-min-max";
import preferModdingInspect from "$oxc-rules/roblox/prefer/prefer-modding-inspect";
import preferNativeCollectionCopy from "$oxc-rules/roblox/prefer/prefer-native-collection-copy";
import preferSequenceOverloads from "$oxc-rules/roblox/prefer/prefer-sequence-overloads";
import preferUDim2Shorthand from "$oxc-rules/roblox/prefer/prefer-udim2-shorthand";
import requireModuleLevelInstantiation from "$oxc-rules/roblox/require-module-level-instantiation";

const smallRules = definePlugin({
	meta: { name: "small-rules" },
	rules: {
		"array-type-generic": arrayTypeGeneric,
		"ban-instances": banInstances,
		"ban-react-fc": banReactFc,
		"ban-types": banTypes,
		"consistent-compound-words": consistentCompoundWords,
		curly,
		"directive-disable-enable-pair": directiveDisableEnablePair,
		"directive-no-aggregating-enable": directiveNoAggregatingEnable,
		"directive-no-duplicate-disable": directiveNoDuplicateDisable,
		"directive-no-restricted-disable": directiveNoRestrictedDisable,
		"directive-no-unlimited-disable": directiveNoUnlimitedDisable,
		"directive-no-unused-enable": directiveNoUnusedEnable,
		"directive-no-use": directiveNoUse,
		"directive-require-description": directiveRequireDescription,
		"enforce-ianitor-check-type": enforceIanitorCheckType,
		"isolated-functions": isolatedFunctions,
		"memoized-effect-dependencies": memoizedEffectDependencies,
		"no-adjust-state-on-prop-change": noAdjustStateOnPropChange,
		"no-array-constructor-elements": noArrayConstructorElements,
		"no-array-constructor-index-assignment": noArrayConstructorIndexAssignment,
		"no-array-size-assignment": noArraySizeAssignment,
		"no-async-constructor": noAsyncConstructor,
		"no-async-in-system": noAsyncInSystem,
		"no-cascading-set-state": noCascadingSetState,
		"no-chain-state-updates": noChainStateUpdates,
		"no-chained-type-assertions": noChainedTypeAssertions,
		"no-cliffy-action-wrapper": noCliffyActionWrapper,
		"no-color3-constructor": noColor3Constructor,
		"no-commented-code": noCommentedCode,
		"no-conditional-empty-object-spread": noConditionalEmptyObjectSpread,
		"no-constant-condition-with-break": noConstantConditionWithBreak,
		"no-dead-store": noDeadStore,
		"no-derived-state": noDerivedState,
		"no-discarded-rejection": noDiscardedRejection,
		"no-error": noError,
		"no-event-handler": noEventHandler,
		"no-events-in-events-callback": noEventsInEventsCallback,
		"no-external-store-subscription": noExternalStoreSubscription,
		"no-filter-map-chain": noFilterMapChain,
		"no-floating-point-equality": noFloatingPointEquality,
		"no-giant-component": noGiantComponent,
		"no-god-components": noGodComponents,
		"no-has-before-remove-in-jecs": noHasBeforeRemoveInJecs,
		"no-ianitor-in-function-body": noIanitorInFunctionBody,
		"no-ianitor-success-access": noIanitorSuccessAccess,
		"no-identity-map": noIdentityMap,
		"no-increment-decrement": noIncrementDecrement,
		"no-initialize-state": noInitializeState,
		"no-inline-property-on-memo-component": noInlinePropertyOnMemoComponent,
		"no-inline-signature-types": noInlineSignatureTypes,
		"no-instance-methods-without-this": noInstanceMethodsWithoutThis,
		"no-jsx-spread-child": noJsxSpreadChild,
		"no-known-value-widening": noKnownValueWidening,
		"no-loop-iterable-mutation": noLoopIterableMutation,
		"no-module-mocking": noModuleMocking,
		"no-multiple-cliffy-commands": noMultipleCliffyCommands,
		"no-native-properties-spread": noNativePropertiesSpread,
		"no-nested-hook-calls": noNestedHookCalls,
		"no-new-instance-in-use-memo": noNewInstanceInUseMemo,
		"no-object-parameters": noObjectParameters,
		"no-pass-data-to-parent": noPassDataToParent,
		"no-pass-live-state-to-parent": noPassLiveStateToParent,
		"no-print": noPrint,
		"no-real-temporary-directory": noRealTemporaryDirectory,
		"no-recursive": noRecursive,
		"no-reduce-accumulator-copy": noReduceAccumulatorCopy,
		"no-redundant-aspect-ratio-constraint": noRedundantAspectRatioConstraint,
		"no-reflect-apply": noReflectApply,
		"no-reflect-get": noReflectGet,
		"no-render-helper-functions": noRenderHelperFunctions,
		"no-reset-all-state-on-prop-change": noResetAllStateOnPropChange,
		"no-restricted-property-assignment": noRestrictedPropertyAssignment,
		"no-runtime-in-type-files": noRuntimeInTypeFiles,
		"no-runtime-typeof": noRuntimeTypeof,
		"no-shape-in-symbol-names": noStructuralTermInSymbolNames,
		"no-spec-file-extension": noSpecFileExtension,
		"no-static-react-create-element": noStaticReactCreateElement,
		"no-table-create-map": noTableCreateMap,
		"no-task-wait": noTaskWait,
		"no-test-timeout": noTestTimeout,
		"no-trivial-assertions": noTrivialAssertions,
		"no-underscore-react-props": noUnderscoreReactProperties,
		"no-unknown-parameters": noUnknownParameters,
		"no-unknown-returns": noUnknownReturns,
		"no-unknown-type-aliases": noUnknownTypeAliases,
		"no-unsafe-dictionary-type": noUnsafeDictionaryType,
		"no-unsupported-syntax": noUnsupportedSyntax,
		"no-unused-imports": noUnusedImports,
		"no-unused-use-memo": noUnusedUseMemo,
		"no-use-memo-simple-expression": noUseMemoSimpleExpression,
		"no-use-of-empty-return-value": noUseOfEmptyReturnValue,
		"no-useless-constants": noUselessConstants,
		"no-useless-default": noUselessDefault,
		"no-useless-empty-string-comparison": noUselessEmptyStringComparison,
		"no-useless-use-effect": noUselessUseEffect,
		"no-useless-use-memo": noUselessUseMemo,
		"no-useless-use-spring": noUselessUseSpring,
		"no-variadic-spread": noVariadicSpread,
		"no-warn": noWarn,
		"no-widen-then-assert": noWidenThenAssert,
		"only-type-imports": onlyTypeImports,
		"prefer-class-properties": preferClassProperties,
		"prefer-constant-dispatch": preferConstantDispatch,
		"prefer-context-stack": preferContextStack,
		"prefer-direct-hook-imports": preferDirectHookImports,
		"prefer-early-return": preferEarlyReturn,
		"prefer-expect-assertions": preferExpectAssertions,
		"prefer-hoisted-jsx-elements": preferHoistedJsxElements,
		"prefer-hoisted-jsx-object-properties": preferHoistedJsxObjectProperties,
		"prefer-idiv": preferIdiv,
		"prefer-local-portal-component": preferLocalPortalComponent,
		"prefer-math-min-max": preferMathMinMax,
		"prefer-membership-filter-in-jecs": preferMembershipFilterInJecs,
		"prefer-modding-inspect": preferModdingInspect,
		"prefer-module-scope-constants": preferModuleScopeConstants,
		"prefer-native-collection-copy": preferNativeCollectionCopy,
		"prefer-optional-parameter": preferOptionalParameter,
		"prefer-padding-components": preferPaddingComponents,
		"prefer-pascal-case-enums": preferPascalCaseEnums,
		"prefer-sequence-overloads": preferSequenceOverloads,
		"prefer-single-world-query-in-jecs": preferSingleWorldQueryInJecs,
		"prefer-singular-enums": preferSingularEnums,
		"prefer-ternary-conditional-rendering": preferTernaryConditionalRendering,
		"prefer-udim2-shorthand": preferUDim2Shorthand,
		"prefer-use-reducer": preferUseReducer,
		"prevent-abbreviations": preventAbbreviations,
		"react-hooks-strict-return": reactHooksStrictReturn,
		"require-async-suffix": requireAsyncSuffix,
		"require-module-level-instantiation": requireModuleLevelInstantiation,
		"require-named-effect-functions": requireNamedEffectFunctions,
		"require-paired-calls": requirePairedCalls,
		"require-react-component-keys": requireReactComponentKeys,
		"require-react-display-names": requireReactDisplayNames,
		"require-readable-spacing": requireReadableSpacing,
		"require-safety-comment-for-type-assertion": requireSafetyCommentForTypeAssertion,
		"require-switch-case-braces": requireSwitchCaseBraces,
		"require-throw-error-capture": requireThrowErrorCapture,
		"require-tsx-for-hooks": requireTsxForHooks,
		"require-unicode-regex": requireUnicodeRegex,
		"rerender-memo-with-default-value": rerenderMemoWithDefaultValue,
		"starts-with-verb": startsWithVerb,
		"strict-component-boundaries": strictComponentBoundaries,
		"use-exhaustive-dependencies": useExhaustiveDependencies,
		"use-hook-at-top-level": useHookAtTopLevel,
	},
});

export { DependencyMode } from "$oxc-rules/react/no-useless-use-memo";

export default smallRules;

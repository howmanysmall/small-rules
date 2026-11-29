import { describe } from "vitest";
import { tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/ban-instances";

describe("ban-instances", () => {
	tsx.run("ban-instances", rule, {
		invalid: [
			{
				code: 'new Instance("Part");',
				options: [{ bannedInstances: ["Part"] }],
				errors: [{ messageId: "bannedInstance" }],
				documentation: { id: "fail", title: "banned instance construction" },
			},
			{
				code: 'const part = new Instance("Part");',
				options: [{ bannedInstances: ["Part", "Frame"] }],
				errors: [{ messageId: "bannedInstance" }],
			},
			{
				code: 'new Instance("Frame");',
				options: [{ bannedInstances: ["Part", "Frame"] }],
				errors: [{ messageId: "bannedInstance" }],
			},
			{
				code: "<part />;",
				options: [{ bannedInstances: ["Part"] }],
				errors: [{ messageId: "bannedInstance" }],
			},
			{
				code: "<frame><textlabel /></frame>;",
				options: [{ bannedInstances: ["Frame"] }],
				errors: [{ messageId: "bannedInstance" }],
			},
			{
				code: 'new Instance("Script");',
				options: [{ bannedInstances: { Script: "Scripts should not be created at runtime" } }],
				errors: [{ messageId: "bannedInstanceCustom" }],
			},
			{
				code: 'new Instance("Part");',
				options: [{ bannedInstances: { Part: "Use MeshPart instead" } }],
				errors: [{ messageId: "bannedInstanceCustom" }],
			},
			{
				code: "<script />;",
				options: [{ bannedInstances: { Script: "Scripts should not be created at runtime" } }],
				errors: [{ messageId: "bannedInstanceCustom" }],
			},
			{
				code: "<uitextsizeconstraint />;",
				options: [{ bannedInstances: { UITextSizeConstraint: "Use something else" } }],
				errors: [{ messageId: "bannedInstanceCustom" }],
			},
			{
				code: 'new Instance("UITextSizeConstraint");',
				options: [{ bannedInstances: { UITextSizeConstraint: "Use something else" } }],
				errors: [{ messageId: "bannedInstanceCustom" }],
			},
			{
				code: 'new Instance("part");',
				options: [{ bannedInstances: ["Part"] }],
				errors: [{ messageId: "bannedInstance" }],
			},
			{
				code: 'new Instance("Part"); new Instance("Frame");',
				options: [{ bannedInstances: ["Part", "Frame"] }],
				errors: [{ messageId: "bannedInstance" }, { messageId: "bannedInstance" }],
			},
			{
				code: "<part />;  <frame />;",
				options: [{ bannedInstances: ["Part", "Frame"] }],
				errors: [{ messageId: "bannedInstance" }, { messageId: "bannedInstance" }],
			},
			{
				code: '<part />; new Instance("Frame");',
				options: [{ bannedInstances: ["Part", "Frame"] }],
				errors: [{ messageId: "bannedInstance" }, { messageId: "bannedInstance" }],
			},
			{
				code: "<Frame><part /></Frame>;",
				options: [{ bannedInstances: ["Part"] }],
				errors: [{ messageId: "bannedInstance" }],
			},
			{
				code: "<frame><Part /></frame>;",
				options: [{ bannedInstances: ["Frame"] }],
				errors: [{ messageId: "bannedInstance" }],
			},
			{
				code: "<uisizeconstraint MaxSize={new Vector2(100, 100)} />;",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: "<uisizeconstraint maxsize={new Vector2(100, 100)} />;",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: 'const c = new Instance("UISizeConstraint"); c.MaxSize = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: 'const c = new Instance("uisizeconstraint"); c.MaxSize = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: 'const c = new Instance("UISizeConstraint"); c.maxsize = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: 'const c = new Instance("UISizeConstraint"); c["MaxSize"] = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: "<uiaspectratioconstraint AspectRatio={16} />;",
				options: [
					{ bannedProperties: { UIAspectRatioConstraint: { AspectRatio: "Use a different approach" } } },
				],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: 'const c = new Instance("UIAspectRatioConstraint"); c.AspectRatio = 16;',
				options: [
					{ bannedProperties: { UIAspectRatioConstraint: { AspectRatio: "Use a different approach" } } },
				],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: '{ const c = new Instance("UISizeConstraint"); c.MaxSize = new Vector2(100, 100); }',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: "<uisizeconstraint native:MaxSize={new Vector2(100, 100)} />;",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
				errors: [{ messageId: "bannedPropertyCustom" }],
			},
			{
				code: "<uisizeconstraint MaxSize={new Vector2(100, 100)} />;",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "" } } }],
				errors: [{ messageId: "bannedProperty" }],
			},
			{
				code: "<uisizeconstraint MaxSize={new Vector2(100, 100)} />;",
				options: [
					{
						bannedInstances: ["UISizeConstraint"],
						bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } },
					},
				],
				errors: [{ messageId: "bannedInstance" }, { messageId: "bannedPropertyCustom" }],
			},
			{
				code: "<uisizeconstraint MaxSize={new Vector2(100, 100)} />;",
				options: [
					{
						bannedInstances: { UISizeConstraint: "Use something else" },
						bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } },
					},
				],
				errors: [{ messageId: "bannedInstanceCustom" }, { messageId: "bannedPropertyCustom" }],
			},
			{
				code: 'new Instance("Part");',
				options: [{ bannedInstances: { Part: "" } }],
				errors: [{ messageId: "bannedInstance" }],
			},
			{
				code: 'const c = new Instance("UISizeConstraint"); c.MaxSize = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "" } } }],
				errors: [{ messageId: "bannedProperty" }],
			},
		],
		valid: [
			'new Instance("Part");',
			{
				code: 'new Instance("Part");',
				options: [{ bannedInstances: [] }],
			},
			{
				code: 'new Instance("Part");',
				options: [{ bannedInstances: {} }],
			},
			{
				code: 'new Instance("MeshPart");',
				options: [{ bannedInstances: ["Part"] }],
				documentation: { id: "pass", title: "unlisted instance class" },
			},
			{
				code: "<Part />;",
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: "<Frame />;",
				options: [{ bannedInstances: ["Frame"] }],
			},
			{
				code: "<Script />;",
				options: [{ bannedInstances: { Script: "Should not error" } }],
			},
			{
				code: "<meshPart />;",
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: 'new SomethingElse("Part");',
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: "new Instance(className);",
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: "new Instance(123);",
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: "new Instance();",
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: "<Foo.Part />;",
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: "<foo.part />;",
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: 'new Instance("MeshPart");',
				options: [{ bannedInstances: { Part: "Use MeshPart instead" } }],
			},
			{
				code: "<uisizeconstraint MinSize={new Vector2(10, 10)} />;",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: 'const c = new Instance("UISizeConstraint"); c.MinSize = new Vector2(10, 10);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: 'const c = new Instance("UISizeConstraint"); function later() { c.MaxSize = new Vector2(100, 100); }',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: "<frame MaxSize={new Vector2(100, 100)} />;",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: 'const c = new Instance("Frame"); c.MaxSize = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: "c.MaxSize = new Vector2(100, 100);",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: "<UISizeConstraint MaxSize={new Vector2(100, 100)} />;",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: "<uisizeconstraint MaxSize={new Vector2(100, 100)} />;",
				options: [{ bannedInstances: ["Part"] }],
			},
			{
				code: "<uisizeconstraint MaxSize={new Vector2(100, 100)} />;",
				options: [{ bannedProperties: { UISizeConstraint: {} } }],
			},
			{
				code: "<uisizeconstraint {...props} />;",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: 'let c = new Instance("UISizeConstraint"); c = new Instance("Frame");',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: 'const c = new Instance("UISizeConstraint"); c[propertyName] = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: 'const c = new Instance("UISizeConstraint"); getConstraint().MaxSize = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: "const c = getConstraint(); c.MaxSize = new Vector2(100, 100);",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: 'const { x } = new Instance("UISizeConstraint"); x.MaxSize = new Vector2(100, 100);',
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
			{
				code: "const c = new Instance(className); c.MaxSize = new Vector2(100, 100);",
				options: [{ bannedProperties: { UISizeConstraint: { MaxSize: "Use a different approach" } } }],
			},
		],
	});
});

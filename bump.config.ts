import { defineConfig } from "bumpp";
import { exec } from "tinyexec";

const configuration = defineConfig({
	commit: true,
	confirm: true,
	async execute(operation) {
		await exec("node", ["--run", "changelog:version"], { nodeOptions: { stdio: "inherit" } });
		// bumpp only commits the files it knows it updated.
		operation.update({ updatedFiles: [...operation.state.updatedFiles, "CHANGELOG.md"] });
	},
	noGitCheck: false,
	push: true,
	tag: true,
});

export default configuration;

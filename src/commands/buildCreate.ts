import * as vscode from "vscode";
import { getCurrentBranch } from "../services/git";
import { triggerBuild } from "../services/buildkite";
import { getCurrentCommit } from "../services/git";

/**
 * This function is called when the user triggers the "Buildkite Build Create" command.
 * @param context Extension context, used for SecretStorage
 */
export async function triggerBuildCommand(context: vscode.ExtensionContext) {
  try {
    // Get the current Git branch
    const branch = await getCurrentBranch();
    if (!branch) {
      vscode.window.showErrorMessage("Could not detect the current Git branch.");
      return;
    }

    // Ask the user for the commit sha (default to 'HEAD')
      const commit = await getCurrentCommit();
      if (!commit) {
      vscode.window.showErrorMessage("Could not detect the current Git commit sha.");
      return;
    }

    // Ask the user for the org slug 
      const orgSlug = await vscode.window.showInputBox({
      prompt: "Enter Buildkite org slug",
      value: "" 
    });
    if (!orgSlug) return; // user cancelled


    // Ask the user for the pipeline slug (default to 'my-pipeline')
    const pipelineSlug = await vscode.window.showInputBox({
      prompt: "Enter Buildkite pipeline slug",
      value: ""
    });
    if (!pipelineSlug) return; // user cancelled

    // Trigger the build via Buildkite API
    const build = await triggerBuild(context, orgSlug, pipelineSlug, branch, commit);

    // Show success notification with clickable link
    vscode.window.showInformationMessage(
      `Build triggered: ${build.web_url}`,
      "Open"
    ).then(selection => {
      if (selection === "Open") {
        vscode.env.openExternal(vscode.Uri.parse(build.web_url));
      }
    });

  } catch (err: any) {
    // Handle errors
    vscode.window.showErrorMessage(`Failed to trigger Buildkite build: ${err.message}`);
    console.error(err);
  }
}

const assert = require("node:assert/strict");
const vscode = require("vscode");

function sqruffDiagnostics(uri) {
  return vscode.languages.getDiagnostics(uri).filter((diagnostic) => diagnostic.source === "sqruff");
}

function waitForDiagnostics(uri, predicate) {
  if (predicate(sqruffDiagnostics(uri))) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      listener.dispose();
      reject(new Error(`Timed out waiting for diagnostics: ${JSON.stringify(sqruffDiagnostics(uri))}`));
    }, 30000);
    const listener = vscode.languages.onDidChangeDiagnostics((event) => {
      if (!event.uris.some((candidate) => candidate.toString() === uri.toString())) return;
      if (!predicate(sqruffDiagnostics(uri))) return;
      clearTimeout(timeout);
      listener.dispose();
      resolve();
    });
  });
}

exports.run = async () => {
  assert.equal(vscode.workspace.getConfiguration("sqruff").get("postgresOnly"), true);
  assert((await vscode.languages.getLanguages()).includes("postgres"), "Install the PostgreSQL language extension in the test profile");
  const extension = vscode.extensions.getExtension("Quary.sqruff");
  assert(extension, "sqruff extension is loaded");
  assert.equal(extension.packageJSON.version, "0.44.2");
  await extension.activate();

  const document = await vscode.workspace.openTextDocument({
    language: "postgres",
    content: "SELECT    $$quoted$$::text;\n",
  });
  await vscode.window.showTextDocument(document);
  await waitForDiagnostics(document.uri, (diagnostics) => diagnostics.some((d) => d.code === "LT01"));
  assert(!sqruffDiagnostics(document.uri).some((d) => d.code === "PRS"));

  const options = { tabSize: 4, insertSpaces: true };
  const format = () => vscode.commands.executeCommand("vscode.executeFormatDocumentProvider", document.uri, options);
  const rangeFormat = () => vscode.commands.executeCommand("vscode.executeFormatRangeProvider", document.uri, new vscode.Range(0, 0, 1, 0), options);
  const tokens = await vscode.commands.executeCommand("vscode.provideDocumentSemanticTokens", document.uri);
  assert(tokens?.data.length > 0, "Postgres semantic tokens are available");
  assert((await rangeFormat())?.length > 0, "Postgres range formatter is available");
  assert((await format())?.length > 0, "Postgres document formatter is available");

  await vscode.languages.setTextDocumentLanguage(document, "sql");
  await waitForDiagnostics(document.uri, (diagnostics) => diagnostics.length === 0);
  assert.equal((await format())?.length ?? 0, 0, "No sqruff formatter in SQL mode");
  assert.equal((await rangeFormat())?.length ?? 0, 0, "No sqruff range formatter in SQL mode");
  const sqlTokens = await vscode.commands.executeCommand("vscode.provideDocumentSemanticTokens", document.uri);
  assert.equal(sqlTokens?.data.length ?? 0, 0, "No sqruff semantic tokens in SQL mode");
  console.log("HOST PASS: PostgreSQL providers work; switching to SQL clears sqruff diagnostics and providers");
};

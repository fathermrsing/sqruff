const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const esbuild = require("esbuild");

const root = path.resolve(__dirname, "..");

function activate(settings) {
  let options;
  let changed;
  let restarts = 0;
  const clients = [];
  const vscode = {
    workspace: {
      getConfiguration: () => ({ get: (key, fallback) => settings[key] ?? fallback }),
      onDidChangeConfiguration: (handler) => {
        changed = handler;
        return { dispose() {} };
      },
    },
    window: { showWarningMessage: assert.fail },
  };
  class LanguageClient {
    constructor(_id, _name, _server, clientOptions) {
      options = clientOptions;
      clients.push(this);
    }
    start() { return Promise.resolve(); }
    restart() { restarts += 1; return Promise.resolve(); }
  }
  const source = esbuild.transformSync(
    fs.readFileSync(path.join(root, "src/native.ts"), "utf8"),
    { loader: "ts", format: "cjs", target: "node20" },
  ).code;
  const module = { exports: {} };
  vm.runInNewContext(source, {
    module,
    exports: module.exports,
    process,
    require: (name) => {
      if (name === "vscode") return vscode;
      if (name === "vscode-languageclient/node") return { LanguageClient };
      return require(name);
    },
  });
  module.exports.activate({ extensionPath: root, subscriptions: [] });
  return {
    options,
    clients,
    changed: (key) => changed({ affectsConfiguration: (name) => name === key }),
    restarts: () => restarts,
  };
}

test("Postgres-only mode restricts all desktop LSP providers and the dialect map", () => {
  const client = activate({
    postgresOnly: true,
    dialectMap: { sql: "postgres", tsql: "tsql", mysql: "mysql", postgres: "ansi" },
  });
  const languages = ["postgres", "postgresql", "pgsql", "plpgsql"];
  assert.deepEqual(Array.from(client.options.documentSelector, (entry) => entry.language), languages);
  assert.deepEqual(Object.entries(client.options.initializationOptions().dialectMap), languages.map((language) => [language, "postgres"]));
  client.changed("sqruff.dialectMap");
  assert.equal(client.restarts(), 0);
});

test("default desktop mode still accepts configured language mappings", () => {
  const dialectMap = { sql: "tsql", mysql: "mysql" };
  const client = activate({ dialectMap });
  assert.equal(client.options.initializationOptions().dialectMap, dialectMap);
  assert(client.options.documentSelector.some((entry) => entry.language === "sql"));
  assert(client.options.documentSelector.some((entry) => entry.language === "mysql"));
  client.changed("sqruff.dialectMap");
  assert.equal(client.restarts(), 1);
});

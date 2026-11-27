// T20.47 (27-nov-2026): lint for the edge Worker source. Only rules that find real bugs; style is not checked.
export default [{
  files: ["**/*.js"],
  languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: {
    fetch: "readonly", Request: "readonly", Response: "readonly", Headers: "readonly", URL: "readonly", URLSearchParams: "readonly",
    HTMLRewriter: "readonly", caches: "readonly", crypto: "readonly", console: "readonly", TextEncoder: "readonly", TextDecoder: "readonly",
    atob: "readonly", btoa: "readonly", setTimeout: "readonly", structuredClone: "readonly", AbortController: "readonly", AbortSignal: "readonly", window: "readonly", Intl: "readonly",
    ReadableStream: "readonly", WritableStream: "readonly", TransformStream: "readonly", FormData: "readonly", Blob: "readonly",
    CompressionStream: "readonly", DecompressionStream: "readonly", queueMicrotask: "readonly", performance: "readonly" } },
  rules: { "no-undef": "error", "no-dupe-keys": "error", "no-unreachable": "error", "no-redeclare": "error", "no-const-assign": "error",
    "no-dupe-else-if": "error", "no-self-assign": "error", "use-isnan": "error", "valid-typeof": "error", "no-unused-vars": "off" },
}];

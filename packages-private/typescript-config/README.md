# @branded-types/typescript-config

The compiler options every `tsconfig.json` in the repo extends, in [`base/tsconfig.json`](base/tsconfig.json). A private workspace package, never published.

A project lists the package in its `devDependencies` (`"@branded-types/typescript-config": "workspace:*"`) and extends it by name, never by its path in the repo:

```json
{
	"extends": "@branded-types/typescript-config/base"
}
```

The published packages, `packages-public/builtins` and `packages-public/shim`, extend it by its path instead (`../../packages-private/typescript-config/base/tsconfig.json`): npm would publish a `workspace:` dependency as it is, and the shim's `package.json` is generated, so a dependency there would change its version.

It sets the strict checks, `module: "node20"` and `noEmit`, with the es2024 lib and `@types/node`: a project sets its own `lib`, `types` and `libReplacement` on top.

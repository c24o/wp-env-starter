# Development environment

This file is for AI coding agents. It describes the development environment and tooling of
this project: how to run, check and test code, and the rules to follow. The project's own
requirements and architecture are documented elsewhere. For more detail on any topic here,
see `README.md`.

## Rules

1. **Check your work before you finish.** Run `npm run lint` and `npm test`, or at least the
   commands that cover what you changed (see [Commands](#commands)). Report failures as they
   are; don't weaken a check, skip a test or add an ignore rule to make it pass, unless asked.
   GitHub Actions runs the same checks on every push and pull request
   (`.github/workflows/ci.yml`), and a git pre-commit hook runs them before every commit
   (`.githooks/pre-commit`; both sites must be running). Never skip it with
   `git commit --no-verify` unless asked.
2. **Run tools through the npm scripts**, never directly. PHP tools run inside the wp-env
   containers, with the project's PHP version, through `npm run composer`.
3. **Never use `npx wp-env run`** for anything that writes files. With rootless Docker it runs
   as a user that can't write to the project. Use `npm run wp -- …`, `npm run composer -- …` or
   `npm run env:run -- …`, which run as the host user.
4. **Run the PHP integration tests only with `npm run test:integration`.** It runs them in the
   test site, on their own `wptests_` tables. Run any other way, the WordPress test suite can
   empty the tables of a site.
5. **Don't edit generated or personal files:** `build/`, `vendor/`, `node_modules/`,
   `.wp-env-data/`, `artifacts/`, `test-results/`, `playwright-report/`, `htaccess.local`,
   `.wp-env.override.json`. Change `package-lock.json` and `composer.lock` only through npm and
   Composer.
6. **Keep the generated setup of plugins as it is.** Plugins come from `@wordpress/create-block`
   and `wp scaffold plugin-tests`; add to them, don't restructure them.
7. **Don't run `npm run init`** unless asked: it renames the project and changes its versions
   everywhere.

## The two sites

The project runs two WordPress sites with [wp-env](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/),
in Docker:

| Site | URL | Config | Start / stop | Used for |
|---|---|---|---|---|
| Development | http://localhost:8888 | `.wp-env.json` | `npm run env:start` / `env:stop` | development, PHP tools, PHP unit tests |
| Test | http://localhost:8889 | `.wp-env.test.json` | `npm run env:test:start` / `env:test:stop` | integration and end-to-end tests |

- Log in with `admin` / `password`.
- Check whether a site runs: `npm run env:status`, or
  `npx wp-env status --config=.wp-env.test.json` for the test site.
- If a command needs a site that isn't running, it says which command starts it.
- Every plugin in `plugins/` is mounted and activated when a site starts. The theme is listed in
  `themes` and activated in `afterStart`, in both config files.
- Restart a site after editing `.wp-env.json`, `.wp-env.test.json` or `htaccess`:
  `npm run env:stop && npm run env:start`.
- Start the sites with the npm scripts, not `npx wp-env start`: they first create the writable
  `.wp-env-data/` folders that WordPress needs with rootless Docker, and build the plugins and
  themes that have no `build/` folder yet. Without `build/`, a create-block plugin makes
  WordPress print notices on every page, which also break logging in.
- WordPress can't write to `plugins/` and `themes/`: plugins can't be installed or updated from
  wp-admin. Add dependencies to the project instead.

## Commands

`package.json` describes every script in `scripts-descriptions`. When you add a script, add
its description there too.

| Command | Checks or does | Needs |
|---|---|---|
| `npm run build` | Builds every plugin and theme (`wp-scripts build`) into its `build/`. | |
| `npm start` | Watches and rebuilds every plugin and theme. | |
| `npm run lint` | All the checks below, stopping at the first failure. | development site |
| `npm run lint:js` | ESLint, JavaScript and TypeScript. | |
| `npm run lint:css` | stylelint. | |
| `npm run typecheck` | TypeScript (`tsc`). | |
| `npm run lint:php` | PHPCS: WordPress Coding Standards and PHP compatibility. | development site |
| `npm run lint:phpstan` | PHPStan, level 6. | development site |
| `npm run format` | Fixes what can be fixed automatically: Prettier and PHPCBF. | development site |
| `npm test` | All the tests below, stopping at the first failure. | both sites |
| `npm run test:unit:js` | Vitest. | |
| `npm run test:unit:php` | PHPUnit unit tests, without WordPress. | development site |
| `npm run test:integration` | PHPUnit integration tests, with WordPress. | test site |
| `npm run test:e2e` | Playwright end-to-end tests. Starts the test site if needed. | |
| `npm run wp -- <command>` | WP-CLI on the development site. | development site |
| `npm run composer -- <command>` | Composer, in the project. | development site |
| `npm run env:run -- [--config=.wp-env.test.json] <container> <command>` | Any command in a container (`cli`, `wordpress`…), as the host user. | that site |

The integration and end-to-end tests load blocks and styles from `build/`: run `npm run build`
first.

Run only part of a suite:

| Suite | Example |
|---|---|
| Vitest | `npm run test:unit:js -- plugins/<plugin>/src/<file>.test.ts` |
| PHPUnit unit, one folder | `npm run test:unit:php -- plugins/<plugin>/tests/unit` |
| PHPUnit, by name | `npm run test:unit:php -- -- --filter=<test or class>` |
| PHPUnit integration, by name | `npm run test:integration -- -- --filter=<test or class>` |
| Playwright | `npm run test:e2e -- plugins/<plugin>/tests/e2e/<file>.spec.ts` |

For PHPUnit options, use **two** `--`: the first ends npm's options, the second Composer's.
With only one, Composer silently drops the option and every test runs. Passing a PHPUnit test
file's path doesn't work with PHPUnit 9.

## Layout

```
plugins/<plugin>/           A plugin: package.json, src/ and build/ at its root (npm workspace)
themes/<theme>/             A theme, same layout
tests/e2e/                  End-to-end tests of the whole site
tests/phpunit/              Shared PHP test code: bootstraps, Base_Unit_Test_Case, test-suite settings
bin/                        Scripts behind the npm scripts
docs/                       Documentation
```

Plugins and themes are npm workspaces: install a JavaScript dependency of one with
`npm install <package> -w plugins/<plugin>` (or `--save-dev`), at the project's root.

## Versions

Read the current values from the files; `npm run init` can change them:

- Lowest PHP version: `phpVersion` in `.wp-env.json`, `testVersion` in `phpcs.xml.dist`.
- Lowest WordPress version: `minimum_wp_version` in `phpcs.xml.dist`.

Write code for those versions: PHPCS (PHPCompatibilityWP) and PHPStan report anything newer.
Functions that WordPress itself provides for older PHP versions are allowed.

## Code conventions

### PHP

- WordPress Coding Standards. Each plugin's `.phpcs.xml.dist` sets its text domain and its
  prefixes; packages without one use the root `phpcs.xml.dist`.
- Classes use a namespace and the WordPress file naming: `Plugin_Namespace\Some_Folder\Class_Name`
  lives in `includes/some-folder/class-class-name.php`, loaded by the plugin's
  `includes/autoloader.php`.
- PHPStan level 6: give every parameter, return value and property a type.
- Plugin and theme files start with `defined( 'ABSPATH' ) || exit;`.

### JavaScript and TypeScript

- WordPress's ESLint, stylelint and Prettier configurations (`@wordpress/scripts`).
- TypeScript is checked in strict mode. JavaScript files aren't type-checked unless they start
  with `// @ts-check`.
- Import WordPress packages (`@wordpress/*`) as usual: the build loads them from WordPress.
  List them in the package's own `package.json`.

## Tests

Tests live inside their plugin or theme:

| Kind | Where | Class or import | Notes |
|---|---|---|---|
| PHP unit | `tests/unit/*-test.php` | `extends \Base_Unit_Test_Case` | No WordPress: fake its functions with Brain Monkey |
| PHP integration | `tests/test-*.php` | `extends \WP_UnitTestCase` | WordPress loaded, all plugins and the theme active |
| JS/TS unit | next to the code: `*.test.js`, `*.test.ts` | `vitest` | Testing Library for React components |
| End-to-end | `tests/e2e/*.spec.ts`; whole site: root `tests/e2e/` | `@wordpress/e2e-test-utils-playwright` | Runs against the test site |

When the template's sample plugin (`plugins/my-plugin`) or theme is still in the project, its
tests are references for each kind: follow them.

- Name PHP unit test files `*-test.php`, **never `test-*.php`**: a plugin's scaffolded
  `phpunit.xml.dist` would also pick them up and run them with WordPress loaded.
- Write the base classes with a leading backslash (`extends \Base_Unit_Test_Case`), not through a
  `use` statement: WPCS only recognises test classes written that way.
- PHP unit tests get the plugin's classes from its `includes/autoloader.php`. Never load a main
  plugin file in a unit test: it calls WordPress functions as soon as it loads.
- In Brain Monkey tests: `Functions\expect()` checks a call, `Functions\when()` fakes a result,
  `Functions\stubTranslationFunctions()` and `stubEscapeFunctions()` fake the common ones.
  Hooks are really registered, so `has_action()` and `has_filter()` work. Fake every other
  WordPress function a test calls, in that test: one faked only in an earlier test fails.
- Don't add WP_Mock or another WordPress mocking library: WP_Mock requires PHPUnit 9.6 and
  would keep the project from upgrading PHPUnit. `README.md`, section "Notes on versions",
  explains the choice.
- End-to-end tests share the test site's database: delete what a test creates, e.g. with
  `requestUtils.deleteAllPosts()`. Avoid `page.waitForTimeout()`.
- Failed end-to-end tests leave screenshots and traces in `artifacts/test-results/`.

## Add a plugin or theme

- **Plugin:** run `npx @wordpress/create-block <slug>` in `plugins/` (or
  `npm run wp -- scaffold plugin <slug>` for a PHP-only plugin), then
  `npm run wp -- scaffold plugin-tests <slug> --ci=github`. Then update its `.phpcs.xml.dist` as
  described in `README.md`, section "Add a plugin": the generated values are outdated and
  its own generated code doesn't pass them.
- **Theme:** follow the sample theme's layout, then see `README.md`, section "Add a theme".

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| "The wp-env environment … isn't running" | Start the site the message names. |
| `lint:php`, `lint:phpstan` or PHPUnit can't find `vendor/` | Run `npm run composer -- install`. |
| A change to `htaccess` or `.wp-env.json` has no effect | Restart the site. |
| Permission denied when a container writes a file | A command ran through `npx wp-env run`: use the npm scripts. |
| Vitest can't load a package from `node_modules` (e.g. "needs an import attribute") | Add it to `deps.optimizer.client.include` in `vitest.config.mjs`. |
| An integration or end-to-end test can't find a block or style | Run `npm run build`. |
| PHPStan: a generated `*_block_init()` function has no return type | Already ignored in `phpstan.neon.dist`; don't add a type to the generated code. |

# WP Env Starter

A starting point for custom WordPress development: a plugin, a theme, or both, on a
[wp-env](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/)
environment, with coding standards, static analysis and tests already wired up.

| Area | Tools |
|---|---|
| Environment | wp-env: a development site (port 8888) and a separate test site (port 8889) |
| PHP standards | PHPCS with the WordPress Coding Standards and PHPCompatibilityWP |
| PHP analysis | PHPStan, level 6, with the WordPress extension |
| PHP tests | PHPUnit: unit tests with Brain Monkey, integration tests with the WordPress test suite |
| JS/TS standards | ESLint, stylelint and Prettier, with the WordPress configurations (`@wordpress/scripts`) |
| TypeScript | Strict type checking with `tsc` |
| JS/TS tests | Vitest, with Testing Library for React components |
| End-to-end tests | Playwright, with `@wordpress/e2e-test-utils-playwright` |

The project supports **PHP 8.3+** and **WordPress 7.1+** by default. `npm run init` changes both.

## Requirements

- **Node.js 26** (see `.nvmrc`; 24.15 or later works) and npm 11 or later.
- **Docker** with Docker Compose v2. Rootless Docker works too: see [Rootless Docker](#rootless-docker).
- **git**.

PHP and Composer on your computer are optional. Every PHP tool runs inside the wp-env containers.
A local PHP is only useful for live PHPCS warnings in your editor.

## Start a new project

1. Create the repository from this template (GitHub's **Use this template**), then clone it.
2. Install the JavaScript dependencies, then set up the project:

   ```sh
   npm install
   npm run init
   ```

   `init` asks for the project's name, its lowest PHP and WordPress versions, what to do
   with the sample plugin (keep or remove) and theme (rename or remove), and your IP for
   Xdebug (optional). It shows a summary before it writes anything. It only runs on a clean
   git working tree, so `git diff` shows exactly what it changed. Commit the result.

3. Start the development site and install the PHP tools:

   ```sh
   npm run env:start
   npm run composer -- update --lock   # Only if init changed the name or the PHP version.
   npm run composer -- install
   ```

   The first start also builds the plugins' and themes' assets: `build/` folders aren't in
   git, and WordPress loads blocks from them.

4. Check that everything works:

   ```sh
   npm run lint
   npm test
   ```

The site runs at <http://localhost:8888>. Log in at <http://localhost:8888/wp-admin> with
`admin` / `password`.

`npm run init` can run again later, e.g. to raise the lowest PHP version: it reads the
current values from the files. `npm run init -- --dry-run` lists what it would change
without writing anything.

## Project layout

```
plugins/                    Your plugins: one folder each, mounted in wp-content/plugins
  my-plugin/                Sample plugin (create-block + wp scaffold plugin-tests)
themes/                     Your themes: one folder each
  my-theme/                 Sample block theme
tests/
  e2e/                      End-to-end tests of the whole site (Playwright)
  phpunit/                  Shared PHP test code: bootstraps, base class, test-suite settings
bin/                        Scripts used by the npm scripts
.wp-env.json                Development site (port 8888)
.wp-env.test.json           Test site (port 8889), for the integration and end-to-end tests
htaccess                    The site's .htaccess
phpcs.xml.dist              PHPCS rules for packages without a ruleset of their own
phpstan.neon.dist           PHPStan
phpunit.xml.dist            PHPUnit unit tests
phpunit-integration.xml.dist  PHPUnit integration tests
tsconfig.json               TypeScript (plugins' and themes' code)
tsconfig.e2e.json           TypeScript (end-to-end tests)
vitest.config.mjs           Vitest (and vitest.setup.mjs)
playwright.config.ts        Playwright
eslint.config.cjs           ESLint
```

Plugins and themes are **npm workspaces**: one `npm install` at the root installs them all,
with a single `package-lock.json`. Each keeps its own `package.json`, `src/` and `build/`.

## Daily commands

`package.json` also describes each script, in its `scripts-descriptions` field. When you add
a script, describe it there too.

### Environment

| Command | What it does |
|---|---|
| `npm run env:start` | Starts the development site (8888). `env:start:xdebug` starts it with Xdebug. |
| `npm run env:stop` | Stops it. |
| `npm run env:test:start` / `env:test:stop` | Starts or stops the test site (8889). |
| `npm run env:reset` | Resets the development site's database. |
| `npm run env:cleanup` / `env:test:cleanup` | Removes a site's containers and data. |
| `npm run wp -- <command>` | WP-CLI on the development site, e.g. `npm run wp -- plugin list`. |
| `npm run composer -- <command>` | Composer in the project, e.g. `npm run composer -- require --dev foo/bar`. |
| `npm run env:run -- <container> <command>` | Any command in a container, as your user. Add `--config=.wp-env.test.json` for the test site. |

After editing `.wp-env.json`, `htaccess` or `htaccess.local`, restart the site:
`npm run env:stop && npm run env:start`.

### Build

| Command | What it does |
|---|---|
| `npm run build` | Builds every plugin and theme (`wp-scripts build`). Starting a site also builds those that have never been built. |
| `npm start` | Watches and rebuilds every plugin and theme at once. |

### Lint and format

| Command | What it does | Needs |
|---|---|---|
| `npm run lint` | All of the below, stopping at the first failure. | development site |
| `npm run lint:js` | ESLint (JavaScript and TypeScript). | |
| `npm run lint:css` | stylelint. | |
| `npm run typecheck` | TypeScript. | |
| `npm run lint:php` | PHPCS. | development site |
| `npm run lint:phpstan` | PHPStan. | development site |
| `npm run format` | Fixes what can be fixed automatically: Prettier (`format:js`) and PHPCBF (`format:php`). | development site |

### Tests

| Command | What it does | Needs |
|---|---|---|
| `npm test` | All of the below, stopping at the first failure. | both sites |
| `npm run test:unit` | Vitest and PHPUnit unit tests. | development site |
| `npm run test:unit:js` | Vitest. `test:unit:js:watch` reruns the tests when files change. | |
| `npm run test:unit:php` | PHPUnit unit tests. | development site |
| `npm run test:integration` | PHPUnit integration tests. | test site |
| `npm run test:e2e` | Playwright. Starts the test site if it isn't running. | |
| `npm run test:e2e:ui` | Playwright's interactive UI. | |

If a site isn't running, the command says which one to start. The integration and
end-to-end tests load the blocks and styles from `build/`, so run `npm run build` first.

## Add a plugin

Create plugins with the WordPress tools, in `plugins/`. Their generated setup stays as it is.

1. **Generate it.** For a plugin with blocks:

   ```sh
   cd plugins
   npx @wordpress/create-block my-feature
   cd ..
   ```

   create-block installs into the project's root `node_modules` automatically (npm
   workspaces), so the plugin gets no lockfile of its own. For a PHP-only plugin, use
   `npm run wp -- scaffold plugin my-feature` instead: it also creates the files of step 2.

   Every plugin in `plugins/` is activated when a site starts. To activate it now:
   `npm run wp -- plugin activate my-feature`.

2. **Add the PHP test and PHPCS files** (`.phpcs.xml.dist`, `phpunit.xml.dist`,
   `tests/bootstrap.php` and `tests/test-sample.php`):

   ```sh
   npm run wp -- scaffold plugin-tests my-feature --ci=github
   ```

3. **Update the generated `.phpcs.xml.dist`.** Its defaults are outdated and its own
   generated code doesn't pass it. Compare with the sample plugin's file:

   ```xml
   <exclude-pattern>/build/</exclude-pattern>                <!-- Add: generated files. -->

   <config name="testVersion" value="8.3-"/>                 <!-- Was 5.6-. -->
   <config name="minimum_wp_version" value="7.1"/>           <!-- Was minimum_supported_wp_version, 4.6. -->

   <rule ref="WordPress.NamingConventions.PrefixAllGlobals">
   	<properties>
   		<property name="prefixes" type="array">           <!-- Was value="my-feature": not a valid prefix. -->
   			<element value="my_feature"/>
   			<element value="create_block_my_feature"/>    <!-- create-block's function prefix. -->
   		</property>
   	</properties>
   	<exclude-pattern>/tests/</exclude-pattern>            <!-- Add: the test bootstraps define WordPress's own globals. -->
   </rule>
   <rule ref="WordPress.Files.FileName">                     <!-- Add: unit tests extend Base_Unit_Test_Case. -->
   	<properties>
   		<property name="custom_test_classes" type="array">
   			<element value="Base_Unit_Test_Case"/>
   		</property>
   	</properties>
   </rule>
   <rule ref="WordPress.WP.I18n">
   	<properties>
   		<property name="text_domain" type="array">        <!-- Was value="my-feature". -->
   			<element value="my-feature"/>
   		</property>
   	</properties>
   </rule>
   ```

   Then run `npm run format:php`, which fixes the generated code's remaining issues.

4. **Align the versions** in the plugin's header (`Requires at least`, `Requires PHP`) and
   `readme.txt`, or run `npm run init` again with the same answers: it updates them.

5. **Replace `tests/test-sample.php`** with real integration tests.

A plugin without its own `.phpcs.xml.dist` is checked with the root `phpcs.xml.dist`: add its
text domain and prefix there.

## Add a theme

Use the sample theme's layout: `package.json`, `src/` and `build/` at the theme's root, with
the scripts `build`, `start`, `lint:js`, `lint:css` and `format`. Then:

- add it to `themes` and to the `wp theme activate` command of `afterStart`, in both
  `.wp-env.json` and `.wp-env.test.json`;
- add its text domain and prefix to the root `phpcs.xml.dist`;
- run `npm install`, so the workspace links it.

The integration tests activate the first theme in `themes/`, alphabetically.

## Write tests

Each kind of test lives inside its plugin or theme, so new packages are picked up
automatically:

| Kind | Where | Base | Runs with |
|---|---|---|---|
| PHP unit | `tests/unit/*-test.php` | `\Base_Unit_Test_Case` | `phpunit.xml.dist` |
| PHP integration | `tests/test-*.php` | `\WP_UnitTestCase` | `phpunit-integration.xml.dist` |
| JS/TS unit | next to the code: `*.test.js`, `*.test.ts` | Vitest | `vitest.config.mjs` |
| End-to-end | `tests/e2e/*.spec.ts` (and the root `tests/e2e/`) | `@wordpress/e2e-test-utils-playwright` | `playwright.config.ts` |

The sample plugin and theme have a reference test of each kind.

### PHP unit tests

- WordPress isn't loaded. Brain Monkey fakes its functions: `Functions\expect()` to check a
  call, `Functions\when()` to fake a result, `Functions\stubTranslationFunctions()` and
  `stubEscapeFunctions()` for the common ones.
- Name the files `*-test.php`, **never `test-*.php`**: the plugin's scaffolded
  `phpunit.xml.dist` would also run them, with WordPress loaded, and break them.
- Extend the base class by its full name, `extends \Base_Unit_Test_Case`, not through a `use`
  statement: WPCS only recognises test classes written that way.
- `tests/phpunit/bootstrap-unit.php` makes the classes available: it loads each plugin's and
  theme's `includes/autoloader.php` (the sample plugin's convention), plus an optional
  `tests/unit/bootstrap.php` for anything else.
- Run one plugin's tests: `npm run test:unit:php -- plugins/my-plugin/tests/unit`.
- Run some tests only: `npm run test:unit:php -- -- --filter=test_message`. The first `--`
  ends npm's options, the second Composer's: with only one, Composer silently ignores the
  option and runs every test.

### PHP integration tests

- They run in the test site, with every plugin in `plugins/` active and the theme, loaded the
  way WordPress loads them on the site.
- They use their own database tables (`wptests_`), never the site's. The plugins' scaffolded
  `tests/bootstrap.php` and `phpunit.xml.dist` aren't used: the root configuration replaces them.
- Run some tests only: `npm run test:integration -- -- --filter=Test_Greeting` (see the note
  on the two `--` above). Passing a file's path doesn't work: PHPUnit 9 expects the class to
  be named like the file.

### End-to-end tests

- They run against the test site, which they share: clean up what a test creates, e.g. with
  `requestUtils.deleteAllPosts()`.
- Failed tests leave screenshots and traces in `artifacts/test-results/`, and an HTML report
  in `playwright-report/` (`npx playwright show-report`).

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `main` and every pull
request, in three parallel jobs:

| Job | Runs |
|---|---|
| JavaScript and TypeScript | ESLint, stylelint, TypeScript, Vitest and the build. |
| PHP | PHPCS, PHPStan and the PHPUnit unit tests, with the project's lowest PHP version (from `.wp-env.json`). |
| WordPress | The PHPUnit integration tests and the Playwright tests, in the wp-env test site. |

When end-to-end tests fail, the run keeps their report, screenshots and traces for 7 days, as
the `playwright-report` artifact.

## Checks before each commit

A git pre-commit hook (`.githooks/pre-commit`) runs `npm run lint` and `npm test` before every
commit, and blocks the commit if any check fails. `npm install` enables it: the `prepare`
script sets git's `core.hooksPath` to `.githooks`.

- Both sites must be running: `npm run env:start` and `npm run env:test:start`.
- The checks take about a minute, and run on the files as they are in the working tree, not
  only on what's staged.
- To commit without the checks: `git commit --no-verify` (or `-n`).
- If Node comes from nvm and isn't on the `PATH` (e.g. VS Code's commit button), the hook loads
  nvm and the version in `.nvmrc`.

## VS Code

Open the project through its `.code-workspace` file. VS Code then offers to install the
extensions in `.vscode/extensions.json`, which show in the editor the same errors as
`npm run lint`, with the project's own tools and configuration: EditorConfig, ESLint,
Stylelint, PHP Sniffer & Beautifier (PHPCS), PHPStan, Intelephense (PHP IntelliSense) and
PHP Debug (see [Xdebug on Linux](#xdebug-on-linux)). They run the tools from `vendor/` and
`node_modules/`, so run `npm install` and `npm run composer -- install` first.

Intelephense learns WordPress's functions, classes and hooks from the WordPress stubs that
Composer installs (`vendor/php-stubs/wordpress-stubs`), so run `npm run composer -- install`
first. The stub file is bigger than Intelephense's default 1 MB limit per file, so the
`.code-workspace` file raises the limit to 10 MB and explains why.

The workspace settings also make the editor match the npm commands:

- **Format PHP** with PHP Sniffer & Beautifier (PHPCBF, WordPress style), like
  `npm run format:php`. Intelephense's formatter, which uses another style, is off.
- **Stylelint** checks CSS and SCSS with WordPress's rules: the root `.stylelintrc.json`
  extends the configuration of `@wordpress/scripts`, which `npm run lint:css` uses too.
- **VS Code's own PHP and CSS/SCSS checks are off**: Intelephense and Stylelint replace them.

The same settings are in `.vscode/settings.json`, for when the folder is opened directly.
Keep both files in sync.

## Xdebug on Linux

Start the site with `npm run env:start:xdebug` and use the **Listen for Xdebug (wp-env)**
configuration in VS Code (`.vscode/launch.json`, port 9003).

If the debugger doesn't connect, tell Xdebug your computer's IP, without committing it:

1. `npm run init` with your IP does it for you. Or by hand: copy `htaccess` to
   `htaccess.local` and add, before `# BEGIN WordPress`:

   ```apache
   <IfModule mod_php.c>
   	php_value xdebug.client_host 192.168.1.10
   </IfModule>
   ```

2. Create `.wp-env.override.json`:

   ```json
   { "mappings": { ".htaccess": "./htaccess.local" } }
   ```

3. Restart: `npm run env:stop && npm run env:start:xdebug`.

Both files are git-ignored. When `htaccess` changes, update `htaccess.local` too.

## Rootless Docker

wp-env runs its containers as your user id, which with rootless Docker is a different user
inside the containers, so they can't write to your files. The project works around it:

- `npm run wp`, `npm run composer` and `npm run env:run` run commands as the containers'
  root, which is your user on the host. With regular Docker they call `wp-env run`.
- WordPress writes its uploads and upgrades to `.wp-env-data/` (git-ignored), created with
  open permissions by `npm run env:start`. Start the sites with the npm scripts, not
  `npx wp-env start`, so that folder exists.
- WordPress can't write to `plugins/` and `themes/`, so installing or updating plugins from
  wp-admin doesn't work. Those folders hold your code.

## Notes on versions

- **PHPUnit 9.6**, with the PHPUnit Polyfills, so tests stay compatible with newer versions.
- **Brain Monkey** fakes WordPress in the PHP unit tests, rather than WP_Mock:
  - WP_Mock 1.1 requires PHPUnit 9.6, so it would keep the project from moving to a newer
    PHPUnit. Brain Monkey doesn't depend on PHPUnit, and the polyfills' base class runs the
    tests on PHPUnit 9 to 12.
  - Brain Monkey registers hooks, so `has_action()` and `has_filter()` work in tests. WP_Mock's
    `add_action()` and `add_filter()` store nothing.
  - Brain Monkey fails a test that calls a function faked only in an earlier test. WP_Mock,
    unless its strict mode is on, returns `null`, so the result depends on the order of the
    tests.

  WP_Mock's advantage is that 10up maintains it; Brain Monkey is a smaller project. If it's
  ever abandoned, only `tests/phpunit/Base_Unit_Test_Case.php` and the tests' fakes change.
- **TypeScript 6.0**: `typescript-eslint`, used to lint TypeScript, supports versions below 6.1.
- **PHPCompatibilityWP 3.0 alpha** (with PHPCompatibility 10.0.0-alpha2): the stable version
  has no checks for PHP 8. Alpha 3 of PHPCompatibility needs PHP_CodeSniffer 4, which WPCS
  doesn't support yet.
- **Vitest 5**, the default test runner of `@wordpress/scripts` since version 36 (it runs
  through `wp-scripts test-unit-js`). `vitest.config.mjs` reads JSX in `.js` files, as
  create-block writes them, and pre-bundles the block editor packages
  (`deps.optimizer.client`): `@wordpress/blocks` imports a JSON file in a way Node rejects. If
  a test imports another package that fails to load, add it to that list. Vite may suggest
  `@vitejs/plugin-react` instead of `@vitejs/plugin-react-swc`: the project follows
  WordPress's migration guide, which uses the latter.
- **Jest**: the template used it until the `jest-final` git tag. Start from that tag for a
  project that needs Jest.
- **PHPStan** ignores the missing return type of the `*_block_init()` function that
  create-block generates, so generated code stays as it is.

## License

The template's tooling is MIT. The sample plugin and theme are GPL-2.0-or-later, like
WordPress.

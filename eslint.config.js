const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');
const globals = require('globals');

const SHORT_NAME_EXCEPTIONS = ['id', 'to', 'up', 'ok', 'tv', 'ms', '_'];

// React 19: `ref` is a regular prop (see RoomGrid), so forwardRef is not needed.
const REACT_19_RESTRICTED_IMPORTS = [
  {
    name: 'react',
    importNames: ['forwardRef', 'ElementRef'],
    message: 'React 19 passes `ref` as a prop: type it as `ref?: Ref<…>` instead.',
  },
];

module.exports = defineConfig([
  globalIgnores(['node_modules/', 'android/', 'ios/', 'dist/', '.expo/', 'coverage/']),

  expoConfig,

  prettierRecommended,

  {
    rules: {
      curly: ['error', 'all'],
      eqeqeq: ['error', 'always'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'id-length': ['error', { min: 3, properties: 'never', exceptions: SHORT_NAME_EXCEPTIONS }],
      'padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
        { blankLine: 'always', prev: 'block-like', next: '*' },
        { blankLine: 'always', prev: '*', next: 'block-like' },
        { blankLine: 'always', prev: 'directive', next: '*' },
      ],
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },

  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      // Components are arrow functions: `export const Card = ({ room }: CardProps) => { … }`.
      'react/function-component-definition': [
        'error',
        { namedComponents: 'arrow-function', unnamedComponents: 'arrow-function' },
      ],
      'no-restricted-imports': ['error', { paths: REACT_19_RESTRICTED_IMPORTS }],
    },
  },

  // Imports in src/ use the `@/` alias (tsconfig `paths`) for anything outside the file's own
  // folder; `./` stays for siblings (RoomCard.styles, RoomCard.types). Circular imports fail lint.
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    settings: {
      'import/internal-regex': '^@/',
    },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: REACT_19_RESTRICTED_IMPORTS,
          patterns: [
            {
              regex: '^\\.\\./',
              message: 'Import from outside this folder with the alias: `@/features/…`.',
            },
          ],
        },
      ],
      'import/no-cycle': ['error', { ignoreExternal: true }],
    },
  },

  // A component file holds components (plus their hooks/helpers). Everything else lives next to
  // it: RoomCard.tsx, RoomCard.styles.ts, RoomCard.types.ts, RoomCard.constants.ts.
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.object.name='StyleSheet'][callee.property.name='create']",
          message: 'Move styles to <Component>.styles.ts.',
        },
        {
          selector:
            ':matches(Program, ExportNamedDeclaration) > :matches(TSInterfaceDeclaration, TSTypeAliasDeclaration)',
          message: 'Move interfaces and types to <Component>.types.ts.',
        },
        {
          selector:
            ':matches(Program, ExportNamedDeclaration) > VariableDeclaration > VariableDeclarator[id.name=/^[A-Z][A-Z0-9_]+$/]',
          message: 'Move constants to <Component>.constants.ts.',
        },
        {
          selector:
            ':matches(Program, ExportNamedDeclaration) > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression > ObjectPattern > TSTypeAnnotation > TSTypeLiteral',
          message: 'Name the props type and put it in <Component>.types.ts.',
        },
      ],
    },
  },

  // Atomic Design (https://atomicdesign.bradfrost.com/chapter-2/): each level only builds on the
  // levels below it. Atoms and molecules are driven by props alone; organisms may read feature
  // hooks and stores; pages wire data into templates. Logic (features, services, shared) never
  // imports UI.
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/components/atoms',
              from: [
                './src/components/molecules',
                './src/components/organisms',
                './src/components/templates',
              ],
              message: 'Atoms are the smallest level: they cannot use molecules or above.',
            },
            {
              target: './src/components/molecules',
              from: ['./src/components/organisms', './src/components/templates'],
              message: 'Molecules are built from atoms only.',
            },
            {
              target: './src/components/organisms',
              from: './src/components/templates',
              message: 'Organisms are built from molecules and atoms, not templates.',
            },
            {
              target: ['./src/components/atoms/**', './src/components/molecules/**'],
              from: ['./src/features/*/hooks/**', './src/features/*/store/**'],
              message:
                'Atoms and molecules are driven by props: read data in an organism or a page.',
            },
            {
              target: './src/components',
              from: './src/pages',
              message: 'Components never import pages.',
            },
            {
              target: [
                './src/features',
                './src/services',
                './src/shared',
                './src/config',
                './src/theme',
              ],
              from: ['./src/components', './src/pages'],
              message: 'Logic modules never import UI.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/*.fixtures.ts'],
    languageOptions: {
      globals: globals.jest,
    },
  },

  {
    files: ['*.config.js', 'plugins/**/*.ts', 'scripts/**/*.mjs', 'scripts/**/*.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
]);

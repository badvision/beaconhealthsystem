module.exports = {
  root: true,
  extends: 'airbnb-base',
  env: {
    browser: true,
  },
  parser: '@babel/eslint-parser',
  parserOptions: {
    allowImportExportEverywhere: true,
    sourceType: 'module',
    requireConfigFile: false,
  },
  rules: {
    'import/extensions': ['error', { js: 'always' }], // require js file extensions in imports
    'linebreak-style': ['error', 'unix'], // enforce unix linebreaks
    'no-param-reassign': [2, { props: false }], // allow modifying properties of param
  },
  overrides: [
    {
      // Phase B shared helpers: DOM-free, Node-testable (globalThis instead of window)
      files: ['scripts/consent.js', 'scripts/location.js', 'scripts/filter-state.js', 'scripts/events.js', 'scripts/news.js'],
      env: { browser: true, es2020: true },
    },
    {
      // Wire Blocks runtime + tooling (adapted from badvision/smb-eds-template)
      files: [
        'scripts/block-bus.js', 'scripts/wiring*.js', 'tools/sidekick/**/*.js', 'tools/wiring-auth/**/*.js',
      ],
      env: { browser: true, es2020: true },
      rules: {
        // hoisted helpers / closure state referenced before their declaration line
        'no-use-before-define': ['error', { functions: false, variables: false }],
        'import/no-unresolved': ['error', { ignore: ['^https://'] }], // DA SDK
      },
    },
    {
      files: ['test/**/*.js'],
      env: { node: true, browser: true, es2022: true },
      rules: {
        'max-len': 'off',
        'no-underscore-dangle': 'off',
        'no-restricted-syntax': 'off',
        'no-empty-function': 'off',
        'no-use-before-define': ['error', { functions: false }],
        'no-void': 'off',
        'no-nested-ternary': 'off',
        'max-classes-per-file': 'off',
      },
    },
  ],
};

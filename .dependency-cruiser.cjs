module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'domain-is-pure',
      severity: 'error',
      from: { path: '^src/domain' },
      to: {
        path: '^(src/(app|features|infrastructure|providers)|node_modules/(react|next|@tanstack))',
      },
    },
    {
      name: 'shared-is-independent',
      severity: 'error',
      from: { path: '^src/shared' },
      to: { path: '^src/(app|features|domain|infrastructure|providers)' },
    },
    {
      name: 'infrastructure-no-ui',
      severity: 'error',
      from: { path: '^src/infrastructure' },
      to: { path: '^src/(app|features|providers)' },
    },
    {
      name: 'features-no-routing',
      severity: 'error',
      from: { path: '^src/features' },
      to: { path: '^src/app' },
    },
    ...['home', 'markets', 'trade', 'auth', 'assets', 'kyc', 'account'].map(
      (name) => ({
        name: `public-api-${name}`,
        severity: 'error',
        from: { path: '^src/', pathNot: `^src/features/${name}/` },
        to: {
          path: `^src/features/${name}/`,
          pathNot: `^src/features/${name}/index.tsx?$`,
        },
      }),
    ),
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      extensions: ['.ts', '.tsx', '.js', '.json'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};

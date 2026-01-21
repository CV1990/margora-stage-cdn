import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 5173,
    cors: true,
    fs: {
      // Permitir servir archivos desde el monorepo
      allow: ['..'],
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'MargoraStageCDN',
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: ['graphql', 'graphql-request', 'three'],
      output: {
        globals: {
          graphql: 'GraphQL',
          'graphql-request': 'GraphQLRequest',
          three: 'THREE',
        },
      },
    },
  },
});

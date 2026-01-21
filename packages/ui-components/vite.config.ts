import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 5174,
    cors: true,
    fs: {
      // Permitir servir archivos desde el monorepo
      allow: ['..'],
    },
  },
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        hero: resolve(__dirname, 'src/hero/index.ts'),
      },
      formats: ['es'],
      fileName: (format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: ['lit', 'three'],
      output: {
        globals: {
          lit: 'lit',
          three: 'THREE',
        },
      },
    },
  },
});

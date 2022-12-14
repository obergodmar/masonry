import react from '@vitejs/plugin-react'

import { defineConfig } from 'vite'

import { name } from './package.json'

export default defineConfig({
  root: 'src',
  plugins: [
    react({
      include: '**/*.{jsx,tsx}',
    }),
  ],
  build: {
    emptyOutDir: true,
    outDir: '../dist',
    lib: {
      entry: 'index.ts',
      name,
      fileName: (format) => `masonry-lib.${format}.js`,
    },
    rollupOptions: {
      external: ['react'],
      output: {
        globals: {
          react: 'React',
        },
      },
    },
  },
})

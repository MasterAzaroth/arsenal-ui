import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: { index: 'src/index.ts', tokens: 'src/tokens.ts' }, formats: ['es'] },
    // The apps bring these. The icons are built in, so there is nothing else to install.
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', /^motion/] },
    minify: false,
  },
  test: { environment: 'jsdom', include: ['tests/**/*.test.tsx'], setupFiles: ['tests/setup.ts'], pool: 'threads' },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      // @ resolves to src/ — use in imports instead of ../../
      // e.g. import { useAuth } from '@/context/AuthContext'
      '@': resolve(__dirname, 'src'),
    },
  },

  css: {
    preprocessorOptions: {
      scss: {
        // Silence Bootstrap 5 internal Dart Sass 2.x deprecation warnings.
        // These come from Bootstrap's own source and are not our code.
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
      },
    },
  },
});

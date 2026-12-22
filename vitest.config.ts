import solid from '@solidjs/vite-plugin'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { tsconfigPaths: true, conditions: ['browser'] },
        plugins: [solid()],
        test: {
          name: 'solid',
          environment: 'jsdom',
          include: ['src/**/*.test.tsx'],
          server: { deps: { inline: [/@ui-sdk/, /@solidjs/, /solid-js/] } },
        },
      },
      {
        oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
        test: {
          name: 'react',
          environment: 'node',
          include: ['registry/**/*.test.ts'],
        },
      },
    ],
  },
})

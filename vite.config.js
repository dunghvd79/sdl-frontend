/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    // Node 25+ có sẵn `localStorage` toàn cục (Web Storage của Node); thiếu --localstorage-file thì nó là undefined
    // và đè lên localStorage của jsdom → mọi test dùng localStorage lỗi. Tắt bản của Node khi chạy test.
    poolOptions: {
      forks: { execArgv: ['--no-experimental-webstorage'] },
      threads: { execArgv: ['--no-experimental-webstorage'] },
    },
  },
})

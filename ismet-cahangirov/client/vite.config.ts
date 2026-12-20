import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const clientRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(clientRoot, 'index.html'),
        lessons: resolve(clientRoot, 'lessons.html'),
        lesson: resolve(clientRoot, 'lesson.html'),
        ai: resolve(clientRoot, 'ai.html'),
        about: resolve(clientRoot, 'about.html'),
      },
    },
  },
})

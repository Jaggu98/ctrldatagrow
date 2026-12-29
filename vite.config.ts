import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { generateGalleryManifest } from './scripts/generate-gallery.mjs'

function galleryWatcherPlugin(): Plugin {
  return {
    name: 'gallery-watcher',
    buildStart() {
      try {
        generateGalleryManifest();
      } catch (err) {
        console.error('Error generating gallery manifest on build start:', err);
      }
    },
    configureServer(server) {
      try {
        generateGalleryManifest();
      } catch (err) {
        console.error('Error generating gallery manifest on server start:', err);
      }

      server.watcher.add('public/gallery');
      server.watcher.on('all', (event, filePath) => {
        if (filePath.includes('public/gallery') || filePath.includes('public\\gallery')) {
          console.log(`[gallery] Detected ${event} on ${filePath}. Updating manifest...`);
          try {
            generateGalleryManifest();
          } catch (err) {
            console.error('Error updating gallery manifest:', err);
          }
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), galleryWatcherPlugin()],
  build: {
    rollupOptions: {
      output: {
        // Libraries change rarely, so browsers can keep them between releases
        manualChunks: {
          react: ['react', 'react-dom'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
  server: {
    port: 3000,
    open: false,
  },
})

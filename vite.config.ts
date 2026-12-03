import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Warn when the social-preview URL in .env still holds the placeholder. */
function checkSiteUrl(siteUrl: string | undefined): Plugin {
  return {
    name: 'check-site-url',
    apply: 'build',
    buildStart() {
      if (!siteUrl || siteUrl.includes('YOUR-SUBDOMAIN')) {
        this.warn('VITE_SITE_URL in .env is not set to the live URL; link previews (og:image, canonical) will be broken.')
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), tailwindcss(), checkSiteUrl(env.VITE_SITE_URL)],
  }
})

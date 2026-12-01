import { defineConfig } from 'vite';

// base './' = relativní cesty, takže build funguje i na GitHub Pages v podsložce
export default defineConfig({ base: './' });

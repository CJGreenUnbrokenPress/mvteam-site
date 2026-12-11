import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'build-ipad-single-file-embed',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const indexPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(indexPath)) {
            return;
          }

          let html = fs.readFileSync(indexPath, 'utf8');

          // Inline mascot icon data URI if present so Google Sites Embed has zero relative /assets requests
          const mascotPath = path.join(
            distDir,
            'assets/aistudio/Screenshot_blue_devil_dd19c2ac.png'
          );
          if (fs.existsSync(mascotPath)) {
            const mascotUri = `data:image/png;base64,${fs.readFileSync(mascotPath).toString('base64')}`;
            html = html.replace(
              /\/assets\/aistudio\/Screenshot_blue_devil_dd19c2ac\.png/g,
              mascotUri
            );
          }

          // Inline all local CSS stylesheets and drop modulepreload tags
          html = html.replace(/<link\b[^>]*>/gi, (tag) => {
            if (/modulepreload/i.test(tag)) return '';
            if (!/stylesheet/i.test(tag)) return tag;
            const match = tag.match(/href=["']\.?\/?([^"']+)["']/i);
            if (!match || /^https?:/i.test(match[1])) return tag;
            const cssPath = path.join(distDir, match[1]);
            if (!fs.existsSync(cssPath)) return tag;
            const cssContent = fs.readFileSync(cssPath, 'utf8').replace(/<\/style/gi, '<\\/style');
            return `<style>\n${cssContent}\n</style>`;
          });

          // Collect and inline all local JS bundles cleanly before </body> so #root always exists
          const inlinedScripts: string[] = [];
          html = html.replace(
            /<script\b[^>]*\bsrc=["']\.?\/?([^"']+)["'][^>]*>\s*<\/script>/gi,
            (tag, src) => {
              if (/^https?:/i.test(src)) return tag;
              const jsPath = path.join(distDir, src);
              if (!fs.existsSync(jsPath)) return tag;
              const jsContent = fs.readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script');
              inlinedScripts.push(`<script type="module">\n${jsContent}\n</script>`);
              return '';
            }
          );

          if (inlinedScripts.length > 0) {
            const payload =
              `<script>window.__MV_SINGLE_FILE_EMBED__ = true;</script>\n${inlinedScripts.join('\n')}\n</body>`;
            html = html.replace(/<\/body>/i, () => payload);
          }

          // Normalize doctype to <!DOCTYPE html>
          html = html.replace(/^<!doctype html>/i, '<!DOCTYPE html>');
          fs.writeFileSync(path.join(distDir, 'ipad-embed.txt'), html, 'utf8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

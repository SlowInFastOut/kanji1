import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './'（相対パス）にしておくと、GitHub Pages の
// https://<user>.github.io/<リポジトリ名>/ でもリポジトリ名を書かずに動きます。
// 画面遷移は React の state で行うので（ルーター不使用）、相対パスで問題ありません。
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});

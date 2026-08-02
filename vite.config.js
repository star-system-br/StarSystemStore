import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// IMPORTANTE: troque "pdv-multiloja" pelo nome exato do seu repositório no GitHub
// Ex: se seu repo é github.com/seu-usuario/meu-pdv, use base: '/meu-pdv/'
export default defineConfig({
  plugins: [react()],
  base: '/StarSystemStore/',
})
# 📱 Padrão de Projeto Arquitetural — PWA Moderno (React 19 + Vite + Tailwind CSS + PWA Workbox + Supabase)

> **Documento de Especificação e Blueprint:** Guia de referência técnica completo para inicialização de novas aplicações Progressive Web Apps (PWA) de alto padrão visual, performance instantânea e suporte offline.

---

## 📑 Sumário

1. [Visão Geral da Arquitetura](#1-visão-geral-da-arquitetura)
2. [Estrutura Canónica de Pastas](#2-estrutura-canónica-de-pastas)
3. [Ficheiros de Configuração Base](#3-ficheiros-de-configuração-base)
   - [package.json](#packagejson)
   - [vite.config.js](#viteconfigjs)
   - [tailwind.config.js](#tailwindconfigjs)
   - [vercel.json](#verceljson)
4. [Design System & Estilos Globais](#4-design-system--estilos-globais)
   - [src/index.css](#srcindexcss)
5. [Camada Core e Utilitários](#5-camada-core-e-utilitários)
   - [src/lib/supabase.js](#srclibsupabasejs)
   - [src/hooks/usePwaInstall.js](#srchooksusepwainstalljs)
   - [src/hooks/useOnlineStatus.js](#srchooksuseonlinestatusjs)
   - [src/utils/imageCompression.js](#srcutilsimagecompressionjs)
6. [Layout e Componentes Estruturais](#6-layout-e-componentes-estruturais)
   - [src/components/layout/AppShell.jsx](#srccomponentslayoutappshelljsx)
   - [src/components/common/PwaInstallPrompt.jsx](#srccomponentscommonpwainstallpromptjsx)
   - [src/components/common/OfflineBanner.jsx](#srccomponentscommonoofflinebannerjsx)
7. [Entrypoint & Roteamento](#7-entrypoint--roteamento)
   - [src/main.jsx](#srcmainjsx)
   - [src/App.jsx](#srcappjsx)
8. [Checklist de Inicialização Rápida](#8-checklist-de-inicialização-rápida)

---

## 1. Visão Geral da Arquitetura

O padrão utiliza uma arquitetura **Mobile-First / Shell Layered**, priorizando:
- **Zero CLS & 100dvh nativo**: Prevenção de quebras de layout na barra de navegação dos browsers mobile.
- **Safe Area Insets**: Compatibilidade automática com entalhes (notches) e barras gestuais do iOS e Android.
- **Offline First & Auto-Update**: Service Worker configurado via `vite-plugin-pwa` e `Workbox`.
- **Bundle Splitting inteligente**: Divisão de chunks Rollup para carregamento abaixo de 1 segundo.

```
┌────────────────────────────────────────────────────────┐
│               App Shell (100dvh / Safe Area)           │
│  ┌──────────────────────────────────────────────────┐  │
│  │   Top Header / Navbar (Sticky + Glassmorphism)   │  │
│  ├──────────────────────────────────────────────────┤  │
│  │                                                  │  │
│  │   Dynamic Content (Outlet / Smooth Scroll)       │  │
│  │   - Pages                                        │  │
│  │   - Feature Components                           │  │
│  │   - UI Primitives                                │  │
│  │                                                  │  │
│  ├──────────────────────────────────────────────────┤  │
│  │   Bottom Navigation Bar (Fixed + Mobile Tabs)    │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```

---

## 2. Estrutura Canónica de Pastas

```text
meu-novo-pwa/
├── public/
│   ├── favicon.ico
│   ├── icon-192.png                  # Ícone PWA Standard & Maskable (192x192)
│   ├── icon-512.png                  # Ícone PWA Alta Resolução (512x512)
│   ├── apple-touch-icon.png          # Ícone iOS Safari
│   └── screenshots/                  # Imagens de preview da App
├── src/
│   ├── assets/                       # Vetores SVG, logotipos e ilustrações
│   ├── components/
│   │   ├── ui/                       # Primitivas puras e atómicas (Button, Input, Modal, Badge, Toast)
│   │   ├── layout/                   # AppShell, Navbar, MobileBottomNav, Container
│   │   ├── common/                   # PwaInstallPrompt, OfflineBanner, ErrorBoundary, SEOHead
│   │   └── [feature]/                # Módulos de domínio funcional (ex: auth, catalog, checkout)
│   ├── context/                      # Contextos de UI e Sessão (AuthContext, ToastContext)
│   ├── hooks/                        # Custom hooks (usePwaInstall, useOnlineStatus, useDebounce)
│   ├── lib/                          # Clientes e instâncias SDK (supabase.js)
│   ├── pages/                        # Ecrãs e Vistas da aplicação
│   ├── services/                     # Chamadas a APIs e Queries isoladas
│   ├── utils/                        # Utilitários de formatação, validação e compressão
│   ├── App.jsx                       # Orquestrador de Rotas
│   ├── index.css                     # Design System Tokens, CSS reset & Utilitários
│   └── main.jsx                      # Ponto de entrada (DOM Mount + Providers)
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

---

## 3. Ficheiros de Configuração Base

### `package.json`
```json
{
  "name": "meu-novo-pwa",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port 3000 --host",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint ."
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.98.0",
    "@tanstack/react-query": "^5.90.0",
    "browser-image-compression": "^2.0.2",
    "clsx": "^2.1.1",
    "date-fns": "^4.1.0",
    "framer-motion": "^12.34.0",
    "lucide-react": "^0.575.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "react-router-dom": "^6.30.0",
    "tailwind-merge": "^3.0.0"
  },
  "devDependencies": {
    "@eslint/js": "^9.39.0",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "@vitejs/plugin-react": "^5.2.0",
    "autoprefixer": "^10.4.27",
    "eslint": "^9.39.0",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.19",
    "vite": "^7.3.0",
    "vite-plugin-pwa": "^1.2.0"
  }
}
```

---

### `vite.config.js`
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.ico', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Nome da Aplicação',
        short_name: 'MinhaApp',
        description: 'Descrição completa do PWA',
        theme_color: '#0F172A',
        background_color: '#F8FAFC',
        display: 'standalone',
        orientation: 'portrait-primary',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true
      }
    })
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-icons': ['lucide-react'],
          'vendor-supabase': ['@supabase/supabase-js']
        }
      }
    },
    chunkSizeWarningLimit: 800
  },
  server: {
    port: 3000,
    host: true
  }
})
```

---

### `tailwind.config.js`
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          500: '#0284C7',
          600: '#0369A1',
          700: '#075985',
        },
        surface: {
          light: '#F8FAFC',
          dark: '#0F172A',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'subtle': '0 2px 8px -2px rgba(0, 0, 0, 0.05)',
        'premium': '0 12px 32px -4px rgba(0, 0, 0, 0.08)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
```

---

### `vercel.json`
```json
{
  "rewrites": [
    {
      "source": "/((?!manifest\\.json|sw\\.js|workbox-.*|icon.*|favicon\\.ico).*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/manifest.json",
      "headers": [
        { "key": "Content-Type", "value": "application/manifest+json" },
        { "key": "Cache-Control", "value": "public, max-age=3600" }
      ]
    },
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" }
      ]
    }
  ]
}
```

---

## 4. Design System & Estilos Globais

### `src/index.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --color-bg: #F8FAFC;
    --color-text: #0F172A;
    --color-muted: #64748B;
  }

  html {
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    scroll-behavior: smooth;
  }

  body {
    background-color: var(--color-bg);
    color: var(--color-text);
    min-height: 100dvh;
    overflow-x: hidden;
  }

  /* Suporte nativo para Notches / Safe Areas */
  .safe-top {
    padding-top: env(safe-area-inset-top, 0px);
  }
  .safe-bottom {
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
}

@layer components {
  /* Contenedor Mobile PWA */
  .app-shell {
    @apply w-full max-w-lg mx-auto min-h-[100dvh] flex flex-col relative bg-white shadow-2xl overflow-x-hidden;
  }

  .app-content {
    @apply flex-1 overflow-y-auto overflow-x-hidden pb-24;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-y: contain;
  }

  /* Glassmorphism Navigation */
  .glass-header {
    @apply sticky top-0 z-40 backdrop-blur-md bg-white/85 border-b border-slate-100;
  }

  .glass-bottom-nav {
    @apply fixed bottom-0 left-0 right-0 z-40 backdrop-blur-lg bg-white/90 border-t border-slate-100;
  }

  /* Botão Base com Feedback Tátil */
  .btn-primary {
    @apply w-full py-4 px-6 rounded-2xl bg-brand-500 hover:bg-brand-600 active:scale-[0.97] text-white font-bold transition-all duration-150 flex items-center justify-center gap-2 shadow-premium;
  }
}
```

---

## 5. Camada Core e Utilitários

### `src/lib/supabase.js`
```javascript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Variáveis de ambiente VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY em falta no .env.local')
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})
```

---

### `src/hooks/usePwaInstall.js`
```javascript
import { useState, useEffect } from 'react'

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstallable, setIsInstallable] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      setIsInstalled(true)
    }

    const handlePrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setIsInstallable(true)
    }

    const handleInstalled = () => {
      setIsInstalled(true)
      setIsInstallable(false)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handlePrompt)
    window.addEventListener('appinstalled', handleInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const promptInstall = async () => {
    if (!deferredPrompt) return false
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    setIsInstallable(false)
    return outcome === 'accepted'
  }

  return { isInstallable, isInstalled, promptInstall }
}
```

---

### `src/hooks/useOnlineStatus.js`
```javascript
import { useState, useEffect } from 'react'

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return isOnline
}
```

---

### `src/utils/imageCompression.js`
```javascript
import imageCompression from 'browser-image-compression'

export async function compressImage(file, options = {}) {
  const defaultOptions = {
    maxSizeMB: 0.8,
    maxWidthOrHeight: 1280,
    useWebWorker: true,
    fileType: 'image/webp',
    ...options
  }

  try {
    return await imageCompression(file, defaultOptions)
  } catch (error) {
    console.error('Erro na compressão de imagem:', error)
    return file
  }
}
```

---

## 6. Layout e Componentes Estruturais

### `src/components/layout/AppShell.jsx`
```jsx
import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Home, Compass, Bookmark, User } from 'lucide-react'
import PwaInstallPrompt from '../common/PwaInstallPrompt'
import OfflineBanner from '../common/OfflineBanner'

export default function AppShell() {
  const navItems = [
    { to: '/', label: 'Início', icon: Home },
    { to: '/explorar', label: 'Explorar', icon: Compass },
    { to: '/guardados', label: 'Salvos', icon: Bookmark },
    { to: '/perfil', label: 'Perfil', icon: User },
  ]

  return (
    <div className="app-shell">
      <OfflineBanner />
      
      <main className="app-content">
        <Outlet />
      </main>

      <PwaInstallPrompt />

      {/* Barra de Navegação Inferior Fixa */}
      <nav className="glass-bottom-nav safe-bottom max-w-lg mx-auto">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center w-full py-1 text-xs font-semibold transition-all duration-200 ${
                  isActive ? 'text-brand-500 scale-105 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              <Icon size={22} className="mb-0.5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
```

---

### `src/components/common/PwaInstallPrompt.jsx`
```jsx
import React from 'react'
import { Download, X } from 'lucide-react'
import { usePwaInstall } from '../../hooks/usePwaInstall'

export default function PwaInstallPrompt() {
  const { isInstallable, promptInstall } = usePwaInstall()
  const [dismissed, setDismissed] = React.useState(false)

  if (!isInstallable || dismissed) return null

  return (
    <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto z-50 bg-slate-900 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom duration-300">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white">
          <Download size={20} />
        </div>
        <div>
          <h4 className="text-sm font-bold">Instalar Aplicação</h4>
          <p className="text-xs text-slate-300">Acesso rápido e offline no ecrã principal</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={promptInstall}
          className="bg-white text-slate-900 px-3 py-1.5 rounded-xl text-xs font-bold active:scale-95 transition-transform"
        >
          Instalar
        </button>
        <button onClick={() => setDismissed(true)} className="p-1.5 text-slate-400 hover:text-white">
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
```

---

### `src/components/common/OfflineBanner.jsx`
```jsx
import React from 'react'
import { WifiOff } from 'lucide-react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'

export default function OfflineBanner() {
  const isOnline = useOnlineStatus()
  if (isOnline) return null

  return (
    <div className="bg-amber-500 text-white text-xs font-bold py-1.5 px-4 text-center flex items-center justify-center gap-2 sticky top-0 z-50">
      <WifiOff size={14} />
      <span>Modo Offline — A navegar em dados armazenados em cache</span>
    </div>
  )
}
```

---

## 7. Entrypoint & Roteamento

### `src/main.jsx`
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos de cache
      retry: 1,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)
```

---

### `src/App.jsx`
```jsx
import React from 'react'
import { Routes, Route } from 'react-router-dom'
import AppShell from './components/layout/AppShell'

// Vistas de Demonstração
function HomeView() {
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-black text-slate-900">Início</h1>
      <p className="text-slate-600 text-sm">Estrutura PWA pronta a ser preenchida.</p>
    </div>
  )
}

function PlaceholderView({ title }) {
  return (
    <div className="p-6">
      <h2 className="text-xl font-bold text-slate-800">{title}</h2>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AppShell />}>
        <Route index element={<HomeView />} />
        <Route path="explorar" element={<PlaceholderView title="Explorar" />} />
        <Route path="guardados" element={<PlaceholderView title="Guardados" />} />
        <Route path="perfil" element={<PlaceholderView title="Perfil" />} />
      </Route>
    </Routes>
  )
}
```

---

## 8. Checklist de Inicialização Rápida

Execute no seu terminal para configurar o novo PWA em 1 minuto:

```bash
# 1. Criar aplicação com Vite
npm create vite@latest meu-novo-pwa -- --template react

# 2. Entrar no projeto
cd meu-novo-pwa

# 3. Instalar pacotes da stack
npm install @supabase/supabase-js @tanstack/react-query date-fns lucide-react framer-motion clsx tailwind-merge browser-image-compression react-router-dom
npm install -D tailwindcss postcss autoprefixer vite-plugin-pwa

# 4. Inicializar Tailwind CSS
npx tailwindcss init -p

# 5. Criar a estrutura completa de pastas
mkdir -p src/{assets,components/{ui,layout,common},context,hooks,lib,pages,services,utils} public
```

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt'
  ],
  css: ['~/assets/css/admin.css'],
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3000',
      apiVersion: 'v1',
      firebaseApiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || '',
      firebaseAuthDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      firebaseProjectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
      firebaseStorageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      firebaseMessagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      firebaseAppId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || '',
    }
  },
  app: {
    head: {
      link: [
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800&family=Commissioner:wght@400;500;600;700&family=Source+Code+Pro:wght@500&display=swap' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200'
        }
      ]
    }
  },
      tailwindcss: {
    config: {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            canvas: '#F4F7F8',
            surface: '#FFFFFF',
            ink: '#172E35',
            'muted-text': '#63777D',
            border: '#DCE6E8',
            brand: {
              teal: '#075865',
              soft: '#E8F3F3',
            },
            success: '#1E7D5B',
            'on-success': '#FFFFFF',
            warning: '#B35C00',
            'on-warning': '#FFFFFF',
            error: '#BA1A1A',
            'on-error': '#FFFFFF',
            'success-container': '#E3F3EC',
            'warning-container': '#FCEEDD',
            'error-container': '#FBE6E6',
            'on-success-container': '#14573F',
            'on-warning-container': '#7A3D00',
            'on-error-container': '#93000A',
            primary: '#075865',
            'on-primary': '#FFFFFF',
            'primary-container': '#E8F3F3',
            'on-primary-container': '#075865',
            secondary: '#8C4E2E',
            'on-secondary': '#FFFFFF',
            'secondary-container': '#FFAE86',
            'on-secondary-container': '#793F20',
            tertiary: '#85291D',
            'on-tertiary': '#FFFFFF',
            'tertiary-container': '#A54032',
            'on-tertiary-container': '#FFD2CB',
            background: '#F4F7F8',
            'on-background': '#172E35',
            surface: '#FFFFFF',
            'surface-dim': '#DCE6E8',
            'surface-bright': '#FFFFFF',
            'surface-container-lowest': '#FFFFFF',
            'surface-container-low': '#F4F7F8',
            'surface-container': '#ECEEEF',
            'surface-container-high': '#E6E9E9',
            'surface-container-highest': '#E0E3E4',
            'on-surface': '#172E35',
            'surface-variant': '#DAE4E7',
            'on-surface-variant': '#3F484A',
            outline: '#6F797B',
            'outline-variant': '#BEC8CB',
            inverse: {
              surface: '#2D3132',
              'on-surface': '#EFF1F2',
              primary: '#87D2E1'
            }
          },
          borderRadius: {
            sm: '8px',
            DEFAULT: '14px',
            md: '16px',
            lg: '18px',
            xl: '24px',
            full: '9999px'
          },
          spacing: {
            'gutter-xs': '4px',
            'gutter-sm': '8px',
            'gutter-md': '12px',
            'gutter-lg': '16px',
            'gutter-xl': '24px',
            section: '32px',
            'page-margin': '20px'
          },
          fontFamily: {
            display: ['"Nunito"', 'sans-serif'],
            headline: ['"Nunito"', 'sans-serif'],
            title: ['"Nunito"', 'sans-serif'],
            body: ['"Commissioner"', 'sans-serif'],
            label: ['"Commissioner"', 'sans-serif'],
            mono: ['"Source Code Pro"', 'monospace']
          },
          fontSize: {
            'label-xs': ['11px', { lineHeight: '16px', fontWeight: '600' }],
            'body-sm': ['13px', { lineHeight: '18px' }],
            'body-xs': ['12px', { lineHeight: '16px' }],
            'title-sm': ['16px', { lineHeight: '22px', fontWeight: '700' }],
            'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.5px', fontWeight: '800' }],
            'headline-lg': ['30px', { lineHeight: '36px', letterSpacing: '-0.2px', fontWeight: '700' }],
            'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
            'title-md': ['18px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '700' }],
            'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
            'body-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
            'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
            'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '600' }],
            'mono-md': ['16px', { lineHeight: '22px', letterSpacing: '0.5px', fontWeight: '600' }]
          },
          transitionDuration: {
            'state-change': '120ms',
            'surface-enter': '260ms',
            'surface-exit': '160ms'
          }
        }
      }
    }
  }
})

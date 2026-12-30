/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js, jsx, ts, tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Navy palette from THEME_STITCH_GUIDE.md
        navy: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#93c5fd',
          300: '#60a5fa',
          400: '#3b82f6',
          500: '#2563eb',
          600: '#1e40af',
          700: '#1e3a5f',
          800: '#0f2340',
          900: '#001f3f',
          950: '#020617',
        },
        // Emerald accent (syariah-compliant)
        emerald: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#81e6d9',
          400: '#67e8f9',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#082f29',
        },
        // Semantic colors
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
        info: '#0ea5e9',
        
        // Neutral/Surface
        surface: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
        },
        neutral: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
        
        // On colors
        on: {
          primary: '#ffffff',
          surface: '#0f172a',
          surface_variant: '#334155',
          primary_container: '#dbeafe',
          border: '#e2e8f0',
        }
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
      spacing: {
        'gutter': '1rem',
        'space-xs': '0.25rem',
        'space-sm': '0.5rem',
        'space-md': '1rem',
        'space-lg': '1.5rem',
        'space-xl': '2rem',
        'margin': '1rem',
        'margin-desktop': '2rem',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
        full: '9999px',
      },
      borderWidth: {
        DEFAULT: '1px',
      },
      fontSize: {
        'display-lg': ['3rem', { lineHeight: '3.5rem', 'letterSpacing': '-0.02em', 'fontWeight': '700' }],
        'headline-lg': ['2rem', { lineHeight: '2.5rem', 'letterSpacing': '-0.01em', 'fontWeight': '600' }],
        'headline-md': ['1.375rem', { lineHeight: '1.75rem', 'letterSpacing': '-0.01em', 'fontWeight': '600' }],
        'headline-sm': ['1.125rem', { lineHeight: '1.5rem', 'letterSpacing': '-0.01em', 'fontWeight': '600' }],
        'body-lg': ['1rem', { lineHeight: '1.5rem', 'fontWeight': '400' }],
        'body-md': ['0.875rem', { lineHeight: '1.25rem', 'fontWeight': '400' }],
        'body-sm': ['0.75rem', { lineHeight: '1rem', 'fontWeight': '400' }],
        'label-lg': ['0.875rem', { lineHeight: '1rem', 'fontWeight': '600', 'letterSpacing': '0.01em' }],
        'label-md': ['0.75rem', { lineHeight: '1rem', 'fontWeight': '600', 'letterSpacing': '0.01em' }],
        'label-sm': ['0.6875rem', { lineHeight: '0.875rem', 'fontWeight': '600', 'letterSpacing': '0.1em' }],
      },
      fontWeight: {
        thin: 100,
        extralight: 200,
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
        extrabold: 800,
        black: 900,
      },
      lineHeight: {
        none: '1',
        tight: '1.25',
        snug: '1.375',
        normal: '1.5',
        relaxed: '1.625',
        loose: '2',
      },
      letterSpacing: {
        tighter: '-0.02em',
        tight: '-0.01em',
        normal: '0em',
        wide: '0.01em',
        wider: '0.02em',
        widest: '0.04em',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(0,0,0,.05)',
        md: '0 4px 6px rgba(0,0,0,.1)',
        lg: '0 10px 15px rgba(0,0,0,.1)',
        glowsy: '0 0 24px rgba(37,99,235,.25)',
        card: '0 8px 32px rgba(0, 31, 63, 0.08)',
      },
      borderColor: {
        DEFAULT: '#e2e8f0',
        sublte: '#cbd5e1',
      },
      opacity: {
        '004': '0.04',
        '008': '0.08',
      },
      transitionProperty: {
        DEFAULT: 'color, background-color, border-color, text-decoration-color, fill, stroke',
        heights: 'heights',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
      animation: {
        'fade-in': 'fadeIn 200ms ease-out',
        'fade-in-slow': 'fadeIn 300ms ease-out',
        'slide-up': 'slideUp 200ms ease-out',
        'slide-down': 'slideDown 200ms ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      }
    },
    plugins: [
      require('@tailwindcss/typography'),
      require('@tailwindcss/forms'),
      require('@tailwindcss/aspect-ratio'),
    ],
  },
  plugins: [],
}

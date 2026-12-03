/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        panel: 'var(--prs-panel)',
        'panel-header': 'var(--prs-panel-header)',
        'panel-hover': 'var(--prs-panel-hover)',
        'panel-active': 'var(--prs-panel-active)',
        surface: 'var(--prs-bg)',
        border: 'var(--prs-border)',
        'border-light': 'var(--prs-border-light)',
        text: 'var(--prs-text)',
        'text-dim': 'var(--prs-text-dim)',
        'text-bright': 'var(--prs-text-bright)',
        accent: 'var(--prs-accent)',
        'accent-hover': 'var(--prs-accent-hover)',
        'accent-dim': 'var(--prs-accent-dim)',
        warning: 'var(--prs-warning)',
        danger: 'var(--prs-danger)',
        success: 'var(--prs-success)',
        ink: 'var(--prs-ink)',
        pink: 'var(--prs-pink)',
        purple: 'var(--prs-purple)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        ui: 'var(--font-retro)',
        mono: 'var(--font-mono)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      fontSize: {
        xs: ['12px', '15px'],
        sm: ['13px', '18px'],
      },
    },
  },
  plugins: [],
}

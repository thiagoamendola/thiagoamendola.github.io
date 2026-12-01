/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        // Navbar colors
        'navbar-bg': '#453657',
        'navbar-text': '#ffffff',
        'navbar-hover-text': '#94a3b8',
        'navbar-border': '#ffffff',
        'navbar-hover-border': '#94a3b8',
        // Intro colors
        'intro-bg': '#453657',
        'intro-text': '#ffffff',
        // Project Card colors
        'projects-bg': '#251d30',
        'project-card-bg': '#453657',
        'project-title': '#ffffff',
        'project-description': '#ffffff',
        'project-feature': '#ffffff',
        'project-itchio-bg': '#FA5C5C',
        'project-itchio-hover': '#881337',
        'project-github-bg': '#111111',
        'project-github-hover': '#1f2937', // black
        'project-openprocessing-bg': '#475569',
        'project-openprocessing-hover': '#1e293b',
        'project-instagram-bg': '#FF0069',
        'project-instagram-hover': '#FF009C',
        'project-tag-bg': '#6b7280', // gray-500
        'project-tag-text': '#e5e7eb', // gray-200
        // Contact colors
        'contacts-bg': '#453657',
        'contacts-text': '#ffffff',
        'contacts-icon-github': '#d6d7da',
        'contacts-icon-linkedin': '#2563eb',
        'contacts-icon-itchio': '#fa5c5c',
        'contacts-icon-hover-github': '#212731',
        'contacts-icon-hover-linkedin': '#374151',
        'contacts-icon-hover-itchio': '#374151',
      },
    },
  },
  plugins: [],
}


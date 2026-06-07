import { Controller } from "@hotwired/stimulus"

const THEMES = {
  purple: {
    primary: '#7c3aed',
    primaryRgb: '124, 58, 237',
    secondary: '#3b82f6',
    secondaryRgb: '59, 130, 246'
  },
  cyan: {
    primary: '#06b6d4',
    primaryRgb: '6, 182, 212',
    secondary: '#ec4899',
    secondaryRgb: '236, 72, 153'
  },
  emerald: {
    primary: '#10b981',
    primaryRgb: '16, 185, 129',
    secondary: '#06b6d4',
    secondaryRgb: '6, 182, 212'
  },
  solar: {
    primary: '#f97316',
    primaryRgb: '249, 115, 22',
    secondary: '#f43f5e',
    secondaryRgb: '244, 63, 94'
  }
}

export default class extends Controller {
  static targets = [ "panel", "option" ]

  connect() {
    const activeTheme = localStorage.getItem('portfolio-theme') || 'purple'
    this.applyTheme(activeTheme)
    this.updateActiveButton(activeTheme)

    // Close panel on clicking outside
    this.clickOutsideHandler = this.closeOnOutsideClick.bind(this)
    document.addEventListener("click", this.clickOutsideHandler)
  }

  disconnect() {
    document.removeEventListener("click", this.clickOutsideHandler)
  }

  toggle(event) {
    event.stopPropagation()
    this.panelTarget.classList.toggle('is-open')
  }

  selectTheme(event) {
    const themeName = event.currentTarget.dataset.themeName
    if (!themeName || !THEMES[themeName]) return

    this.applyTheme(themeName)
    localStorage.setItem('portfolio-theme', themeName)
    this.updateActiveButton(themeName)
    
    // Smoothly close panel after selection
    setTimeout(() => {
      this.panelTarget.classList.remove('is-open')
    }, 400)
  }

  applyTheme(themeName) {
    const theme = THEMES[themeName]
    const root = document.documentElement
    
    root.style.setProperty('--accent-primary', theme.primary)
    root.style.setProperty('--accent-primary-rgb', theme.primaryRgb)
    root.style.setProperty('--accent-secondary', theme.secondary)
    root.style.setProperty('--accent-secondary-rgb', theme.secondaryRgb)
  }

  updateActiveButton(themeName) {
    this.optionTargets.forEach(button => {
      if (button.dataset.themeName === themeName) {
        button.classList.add('is-active')
      } else {
        button.classList.remove('is-active')
      }
    })
  }

  closeOnOutsideClick(event) {
    if (!this.element.contains(event.target)) {
      this.panelTarget.classList.remove('is-open')
    }
  }
}

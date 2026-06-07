import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  connect() {
    const revealElements = this.element.querySelectorAll('.scroll-reveal')
    if (revealElements.length === 0) return

    const observerOptions = {
      root: null, // viewport
      rootMargin: '0px 0px -80px 0px', // trigger slightly before entering
      threshold: 0.05
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          obs.unobserve(entry.target) // reveal only once
        }
      })
    }, observerOptions)

    revealElements.forEach(el => {
      observer.observe(el)
    })
  }
}

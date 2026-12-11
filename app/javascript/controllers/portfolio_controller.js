import { Controller } from "@hotwired/stimulus"

const HR_DATASET = {
  ensemble: {
    all: { aff: 154, non: 32, disp: 18, ages: [40, 75, 59, 30] },
    avec_option: { aff: 110, non: 0, disp: 0, ages: [20, 50, 45, 15] },
    sans_option: { aff: 44, non: 32, disp: 18, ages: [20, 25, 14, 15] }
  },
  cadres: {
    all: { aff: 48, non: 4, disp: 2, ages: [5, 22, 18, 9] },
    avec_option: { aff: 42, non: 0, disp: 0, ages: [3, 18, 16, 5] },
    sans_option: { aff: 6, non: 4, disp: 2, ages: [2, 4, 2, 4] }
  },
  non_cadres: {
    all: { aff: 106, non: 28, disp: 16, ages: [35, 53, 41, 21] },
    avec_option: { aff: 68, non: 0, disp: 0, ages: [17, 32, 29, 10] },
    sans_option: { aff: 38, non: 28, disp: 16, ages: [18, 21, 12, 11] }
  }
}

export default class extends Controller {
  static targets = [
    "mobileMenu",
    "toast",
    "toastText",
    "palette",
    "paletteInput",
    "paletteList",
    "paletteOption",
    "caseTab",
    "casePane",
    "hrCatBtn",
    "hrOptBtn",
    "hrTotalLabel",
    "hrAffVal",
    "hrAffBar",
    "hrNonVal",
    "hrNonBar",
    "hrDispVal",
    "hrDispBar",
    "hrAgeNum0",
    "hrAgeBar0",
    "hrAgeNum1",
    "hrAgeBar1",
    "hrAgeNum2",
    "hrAgeBar2",
    "hrAgeNum3",
    "hrAgeBar3",
    "formStatus",
    "submitBtn"
  ]

  connect() {
    this.hrCat = "ensemble"
    this.hrOpt = "all"
    this.paletteIndex = 0
    this.toastTimer = null

    this.boundKeydown = this.handleGlobalKeydown.bind(this)
    window.addEventListener("keydown", this.boundKeydown)

    this.initReveal()
  }

  disconnect() {
    window.removeEventListener("keydown", this.boundKeydown)
    if (this.revealObserver) this.revealObserver.disconnect()
  }

  /* --- 1. SCROLL REVEAL --- */
  initReveal() {
    const items = this.element.querySelectorAll("[data-reveal]")
    if (!("IntersectionObserver" in window)) {
      items.forEach(el => el.classList.add("is-revealed"))
      return
    }

    this.revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed")
          this.revealObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" })

    items.forEach(el => this.revealObserver.observe(el))
  }

  /* --- 2. THEME TOGGLE --- */
  toggleTheme() {
    const root = document.documentElement
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark"
    const next = current === "dark" ? "light" : "dark"
    root.setAttribute("data-theme", next)
    try {
      localStorage.setItem("dani-theme", next)
    } catch (e) {}
    this.showToast(next === "light" ? "Thème clair activé" : "Thème sombre activé")
  }

  /* --- 3. MOBILE MENU --- */
  toggleMobileMenu() {
    if (!this.hasMobileMenuTarget) return
    this.mobileMenuTarget.classList.toggle("is-open")
  }

  closeMobileMenu() {
    if (!this.hasMobileMenuTarget) return
    this.mobileMenuTarget.classList.remove("is-open")
  }

  /* --- 4. CLIPBOARD COPY & TOAST --- */
  async copyText(event) {
    const btn = event.currentTarget
    const val = btn.dataset.copyValue
    const label = btn.dataset.copyLabel || "Copié dans le presse-papiers"
    await this.copyString(val, label)
  }

  async copyString(text, label = "Copié dans le presse-papiers") {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
    } catch (e) {
      const ta = document.createElement("textarea")
      ta.value = text
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      ta.remove()
    }
    this.showToast(label)
  }

  showToast(message) {
    if (!this.hasToastTarget || !this.hasToastTextTarget) return
    this.toastTextTarget.textContent = message
    this.toastTarget.classList.add("is-visible")
    clearTimeout(this.toastTimer)
    this.toastTimer = setTimeout(() => {
      this.toastTarget.classList.remove("is-visible")
    }, 2600)
  }

  /* --- 5. COMMAND PALETTE (⌘K / Ctrl+K) --- */
  handleGlobalKeydown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault()
      if (this.hasPaletteTarget && this.paletteTarget.hidden) {
        this.openPalette()
      } else {
        this.closePalette()
      }
      return
    }

    if (event.key === "Escape" && this.hasPaletteTarget && !this.paletteTarget.hidden) {
      event.preventDefault()
      this.closePalette()
    }
  }

  openPalette() {
    if (!this.hasPaletteTarget) return
    this.paletteTarget.hidden = false
    if (this.hasPaletteInputTarget) {
      this.paletteInputTarget.value = ""
      this.filterPalette()
      requestAnimationFrame(() => this.paletteInputTarget.focus())
    }
  }

  closePalette() {
    if (!this.hasPaletteTarget) return
    this.paletteTarget.hidden = true
  }

  backdropClose(event) {
    if (event.target === this.paletteTarget) {
      this.closePalette()
    }
  }

  visibleOptions() {
    return this.paletteOptionTargets.filter(opt => !opt.hidden)
  }

  filterPalette() {
    const q = (this.paletteInputTarget.value || "").trim().toLowerCase()
    this.paletteOptionTargets.forEach(opt => {
      const haystack = `${opt.textContent} ${opt.dataset.keywords || ""}`.toLowerCase()
      opt.hidden = q.length > 0 && !haystack.includes(q)
    })
    this.paletteIndex = 0
    this.syncPaletteSelection()
  }

  navigatePalette(event) {
    const visible = this.visibleOptions()
    if (visible.length === 0) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      this.paletteIndex = (this.paletteIndex + 1) % visible.length
      this.syncPaletteSelection()
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      this.paletteIndex = (this.paletteIndex - 1 + visible.length) % visible.length
      this.syncPaletteSelection()
    } else if (event.key === "Enter") {
      event.preventDefault()
      const target = visible[this.paletteIndex]
      if (target) this.executeOption(target)
    }
  }

  syncPaletteSelection() {
    const visible = this.visibleOptions()
    this.paletteOptionTargets.forEach(opt => opt.classList.remove("is-selected"))
    const active = visible[this.paletteIndex]
    if (active) {
      active.classList.add("is-selected")
      active.scrollIntoView({ block: "nearest" })
    }
  }

  runCommand(event) {
    this.executeOption(event.currentTarget)
  }

  executeOption(option) {
    this.closePalette()
    if (option.dataset.url) {
      window.open(option.dataset.url, "_blank", "noopener,noreferrer")
    } else if (option.dataset.anchor) {
      const el = document.querySelector(option.dataset.anchor)
      if (el) el.scrollIntoView({ behavior: "smooth" })
    } else if (option.dataset.copy) {
      this.copyString(option.dataset.copy, `Copié : ${option.dataset.copy}`)
    } else if (option.dataset.themeToggle) {
      this.toggleTheme()
    }
  }

  /* --- 6. ENTERPRISE CASE STUDIES --- */
  selectCase(event) {
    const id = event.currentTarget.dataset.case
    this.caseTabTargets.forEach(tab => {
      const active = tab.dataset.case === id
      tab.classList.toggle("is-active", active)
      tab.setAttribute("aria-selected", active ? "true" : "false")
    })
    this.casePaneTargets.forEach(pane => {
      pane.hidden = pane.dataset.case !== id
    })
  }

  /* --- 7. HR ANALYTICS INTERACTIVE DEMO --- */
  setHrCategory(event) {
    this.hrCat = event.currentTarget.dataset.cat
    this.hrCatBtnTargets.forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.cat === this.hrCat)
    })
    this.renderHrViz()
  }

  setHrOption(event) {
    this.hrOpt = event.currentTarget.dataset.opt
    this.hrOptBtnTargets.forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.opt === this.hrOpt)
    })
    this.renderHrViz()
  }

  renderHrViz() {
    const entry = HR_DATASET[this.hrCat]?.[this.hrOpt]
    if (!entry) return

    const total = entry.aff + entry.non + entry.disp
    const pct = (v) => (total > 0 ? Math.round((v / total) * 100) : 0)

    this.hrTotalLabelTarget.textContent = `${total} salariés`

    const pAff = pct(entry.aff)
    const pNon = pct(entry.non)
    const pDisp = pct(entry.disp)

    this.hrAffValTarget.textContent = `${entry.aff} (${pAff}%)`
    this.hrAffBarTarget.style.width = `${pAff}%`

    this.hrNonValTarget.textContent = `${entry.non} (${pNon}%)`
    this.hrNonBarTarget.style.width = `${pNon}%`

    this.hrDispValTarget.textContent = `${entry.disp} (${pDisp}%)`
    this.hrDispBarTarget.style.width = `${pDisp}%`

    const maxAge = Math.max(...entry.ages, 1)
    entry.ages.forEach((count, idx) => {
      const numEl = this[`hrAgeNum${idx}Target`]
      const barEl = this[`hrAgeBar${idx}Target`]
      if (numEl) numEl.textContent = String(count)
      if (barEl) barEl.style.height = `${Math.max(8, Math.round((count / maxAge) * 100))}%`
    })
  }

  /* --- 8. WORKING CONTACT FORM --- */
  async submitContact(event) {
    event.preventDefault()
    const form = event.currentTarget
    const statusEl = this.formStatusTarget
    const btn = this.submitBtnTarget
    const formData = new FormData(form)

    const payload = {
      name: (formData.get("name") || "").toString().trim(),
      email: (formData.get("email") || "").toString().trim(),
      subject: (formData.get("subject") || "").toString().trim(),
      message: (formData.get("message") || "").toString().trim(),
      website: (formData.get("website") || "").toString().trim()
    }

    if (!payload.name || !payload.email || !payload.message) {
      statusEl.textContent = "Merci de compléter votre nom, email et message."
      statusEl.classList.add("is-error")
      return
    }

    statusEl.textContent = ""
    statusEl.classList.remove("is-error")

    if (this.element.dataset.staticMode === "true") {
      const subject = payload.subject || `Contact portfolio — ${payload.name}`
      const body = [
        "Bonjour Dani,",
        "",
        payload.message,
        "",
        "—",
        `${payload.name} (${payload.email})`
      ].join("\n")
      window.location.href = `mailto:dani.derbala77210@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      statusEl.textContent = "Votre client mail a été ouvert avec le message pré-rempli."
      this.showToast("Ouverture de votre client mail…")
      return
    }

    btn.disabled = true

    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || ""

    try {
      const res = await fetch("/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "X-CSRF-Token": csrf
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()
      if (!res.ok || !data.ok) {
        statusEl.textContent = data.error || "Une erreur est survenue."
        statusEl.classList.add("is-error")
      } else {
        form.reset()
        statusEl.textContent = data.message || "Message envoyé."
        statusEl.classList.remove("is-error")
        this.showToast("Message envoyé avec succès")
      }
    } catch (e) {
      statusEl.textContent = "Impossible d'envoyer le message pour le moment."
      statusEl.classList.add("is-error")
    } finally {
      btn.disabled = false
    }
  }
}

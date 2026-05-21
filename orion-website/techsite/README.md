# ⬡ ORION — Next-Gen Software Company Website

A stunning, fully interactive 3D tech company website built with vanilla JavaScript, Three.js, and modern CSS. Includes a live chat widget, multi-step demo booking system, pricing toggle, and animated 3D scenes.

![ORION Website](https://img.shields.io/badge/status-production--ready-4af0c4?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
![Three.js](https://img.shields.io/badge/Three.js-r128-white?style=flat-square)

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 🌐 **3D Hero Scene** | Interactive Three.js particle field + animated torus knot |
| 📅 **Book a Demo Modal** | 4-step booking flow: call type → calendar → time slot → info |
| 💬 **Live Chat Widget** | Smart bot responses, quick replies, typing indicator |
| 💰 **Pricing Toggle** | Monthly/Annual billing switch with animated price updates |
| 🎨 **Scroll Animations** | Intersection Observer reveals + counter animations |
| 📱 **Fully Responsive** | Mobile-first, works on all screen sizes |
| 🌙 **Dark Tech Aesthetic** | Deep dark palette with cyan accent (#4af0c4) |
| 🖱️ **Custom Cursor** | Magnetic cursor ring with hover state |
| 📝 **Contact Form** | Validated form with success state |
| 🎭 **3D About Scene** | Rotating icosahedron wireframe canvas |
| 🔤 **Syntax Highlighting** | Tab-switching code demo (TypeScript, Python, Go) |
| 🚀 **Animated Loader** | Progress bar with canvas particle background |

---

## 🚀 Quick Start

### Option 1 — Open directly in browser
```bash
git clone https://github.com/YOUR_USERNAME/orion-website.git
cd orion-website
open index.html
```

### Option 2 — Local dev server (recommended)
```bash
# Using Node.js
npx serve .

# Using Python 3
python3 -m http.server 8080

# Using VS Code
# Install "Live Server" extension, right-click index.html → "Open with Live Server"
```

---

## 📁 File Structure

```
orion-website/
├── index.html          # Main HTML — all sections & modals
├── css/
│   └── style.css       # Full design system (variables, components, responsive)
├── js/
│   └── main.js         # All JavaScript — 3D, booking, chat, animations
├── README.md           # This file
├── LICENSE             # MIT License
└── .github/
    └── workflows/
        └── deploy.yml  # GitHub Pages auto-deploy workflow
```

---

## 🌍 Deploy to GitHub Pages

This repo includes a GitHub Actions workflow for automatic deployment.

### Steps:

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "feat: initial ORION website"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/orion-website.git
   git push -u origin main
   ```

2. **Enable GitHub Pages:**
   - Go to your repo → **Settings** → **Pages**
   - Under **Source**, select **GitHub Actions**
   - The workflow (`.github/workflows/deploy.yml`) will auto-deploy on every push to `main`

3. **Your site will be live at:**
   ```
   https://YOUR_USERNAME.github.io/orion-website/
   ```

### Manual deploy alternative (no Actions):
- Settings → Pages → **Deploy from branch** → select `main` / `/ (root)`

---

## 🎨 Customization Guide

### Colors (in `css/style.css`)
```css
:root {
  --bg: #050810;          /* Main background */
  --accent: #4af0c4;      /* Primary accent (cyan-green) */
  --accent-2: #63b3ed;    /* Secondary accent (blue) */
  --accent-3: #7c3aed;    /* Tertiary accent (purple) */
  --text: #e2e8f0;        /* Primary text */
  --text-muted: #718096;  /* Muted text */
}
```

### Company Name & Content
- Replace all instances of **"ORION"** in `index.html` with your company name
- Update meta tags (`<title>`, `<meta name="description">`)
- Edit pricing amounts in the `data-monthly` / `data-annual` attributes
- Update contact details (email, phone, office locations)

### Adding Real Video
In `index.html`, find `.video-placeholder` and replace with:
```html
<iframe width="100%" height="100%"
  src="https://www.youtube.com/embed/YOUR_VIDEO_ID?autoplay=1"
  frameborder="0" allowfullscreen>
</iframe>
```

### Connecting a Real Contact Form
In `js/main.js`, find the contact form handler and replace the `setTimeout` with a real API call:
```javascript
// Example: Formspree
const res = await fetch('https://formspree.io/f/YOUR_ID', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
});
```

### Connecting a Real Calendar
Replace the booking modal's time-slot system with [Calendly](https://calendly.com/):
```html
<!-- In index.html booking modal, replace mStep2–mStep4 with: -->
<div class="calendly-inline-widget"
  data-url="https://calendly.com/YOUR_USERNAME/30min">
</div>
<script src="https://assets.calendly.com/assets/external/widget.js"></script>
```

### Connecting Real Chat
Replace the chat bot with [Intercom](https://intercom.com/), [Crisp](https://crisp.chat/), or [Tawk.to](https://tawk.to/) by adding their embed snippet before `</body>`.

---

## 🔧 Dependencies

All loaded via CDN — no npm install required:

| Library | Version | Purpose |
|---------|---------|---------|
| [Three.js](https://threejs.org/) | r128 | 3D scenes (hero + about) |
| [Google Fonts](https://fonts.google.com/) | — | Syne, IBM Plex Mono, Inter |

---

## 📄 License

MIT License — free to use, modify, and deploy commercially.

---

## 🙋 Support

- Open an [Issue](../../issues) for bugs
- Start a [Discussion](../../discussions) for questions

---

*Built with precision. Powered by Three.js. ⬡*

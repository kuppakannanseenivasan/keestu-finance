# Finance Tool Platform

A production-ready React + Tailwind web app with real-time finance calculators, educational explainers, smart insights, and interactive charts.

## Features

- EMI Calculator (`/calculators/emi`)
- SIP Calculator (`/calculators/sip`)
- Compound Interest Calculator (`/calculators/compound`)
- Financial Goal Calculator (homepage)
- Financial Clone (salary replacement timeline) (homepage)
- AI chatbot navigator (open-source LLM via Ollama + fallback intent routing)
- Beginner + Pro mode toggle
- English + Tamil language switch
- Dark mode
- Share/Download result actions
- Chart.js visualizations (pie + line)
- SEO-friendly explanation sections (what, formula, example, FAQ)
- Mobile-first responsive design
- Validation for negative values and invalid numbers
- Disclaimer and privacy-safe behavior (no sensitive data storage)

## Tech Stack

- React (Vite)
- Tailwind CSS
- Chart.js + react-chartjs-2
- React Router

## Run Locally

```bash
npm install
npm run dev
```

### Optional: Enable Open-Source AI Chatbot (Ollama)

1. Install and run [Ollama](https://ollama.com/).
2. Pull a model:

```bash
ollama pull llama3.2:3b
```

3. (Optional) choose model in `.env`:

```bash
VITE_OLLAMA_MODEL=llama3.2:3b
```

4. Start app and use **Ask Finance AI** button.

If Ollama is not running, chatbot automatically falls back to local smart routing logic.

Production build:

```bash
npm run build
npm run preview
```

## Sample Input Scenarios

- EMI: ₹10,00,000, 9%, 15 years
- SIP: ₹5,000/month, 12%, 15 years
- Compound: ₹2,00,000, 8%, 10 years
- Goal: ₹1,00,00,000 in 15 years @ 12%
- Salary replacement: Salary ₹1,00,000, corpus ₹5,00,000, monthly invest ₹25,000 @ 11%

## Disclaimer

This calculator provides estimates only. No sensitive financial data is stored.

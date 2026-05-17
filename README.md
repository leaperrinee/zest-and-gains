# Zest & Gains

Book de recettes fitness & mediterraneen.

## Mise en ligne sur Netlify

### 1. Deployer sur Netlify
- Uploade ce dossier sur GitHub
- Connecte GitHub a Netlify
- Netlify detecte automatiquement la config

### 2. Ajouter la cle API Anthropic
Dans Netlify > Site settings > Environment variables :
- Nom : `ANTHROPIC_API_KEY`
- Valeur : ta cle API (depuis platform.anthropic.com)

## Developpement local
```
npm install
npm run dev
```

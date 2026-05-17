import { useState, useRef, useEffect } from 'react'

const C = {
  orange: '#E8773A', orangeLight: '#FFF0E8', green: '#4A7C59', greenLight: '#EFF6F1',
  sand: '#F7F4EF', dark: '#1C1917', mid: '#6B6560', light: '#C8C3BC',
  border: '#EDE8E2', white: '#FFFFFF', red: '#DC2626', redLight: '#FEF2F2',
}

const CATEGORIES = {
  'Petit-dejeuner':       { emoji: '🌅', subcategories: ['Omelettes et Oeufs', 'Smoothies et Bowls', 'Pancakes et Crepes'] },
  'Entrees et Salades':   { emoji: '🥗', subcategories: ['Salades repas', 'Soupes', 'Entrees legeres'] },
  'Plats principaux':     { emoji: '🍽️', subcategories: ['Viandes et Volailles', 'Poissons et Fruits de mer', 'Pates et Cereales', 'Vegetarien'] },
  'Snacks et Collations': { emoji: '⚡', subcategories: ['Post-entrainement', 'Dips et Spreads', 'Energy balls'] },
  'Desserts':             { emoji: '🍓', subcategories: ['Healthy sweets', 'Proteines', 'Glaces et Sorbets'] },
}

const PHOTOS = {
  poulet:   'https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?w=800',
  saumon:   'https://images.pexels.com/photos/3655916/pexels-photo-3655916.jpeg?w=800',
  salade:   'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?w=800',
  oeuf:     'https://images.pexels.com/photos/824635/pexels-photo-824635.jpeg?w=800',
  pate:     'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?w=800',
  smoothie: 'https://images.pexels.com/photos/775032/pexels-photo-775032.jpeg?w=800',
  soupe:    'https://images.pexels.com/photos/539451/pexels-photo-539451.jpeg?w=800',
  dessert:  'https://images.pexels.com/photos/1126359/pexels-photo-1126359.jpeg?w=800',
  default:  'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?w=800',
}

function getPhoto(name) {
  const lower = (name || '').toLowerCase()
  for (const key in PHOTOS) {
    if (key !== 'default' && lower.includes(key)) return PHOTOS[key]
  }
  return PHOTOS.default
}

const INITIAL_RECIPES = [
  {
    id: 1,
    name: 'Bowl Poulet Grille et Quinoa Mediterraneen',
    category: 'Plats principaux',
    subcategory: 'Viandes et Volailles',
    prepTime: '20 min', cookTime: '15 min',
    photo: 'https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?w=800',
    macros: { calories: 487, proteines: 42, glucides: 38, lipides: 12 },
    ingredients: ['150g de blanc de poulet', '60g de quinoa cru', '1/2 concombre', '8 tomates cerises', '30g de feta', '1/4 oignon rouge', '1 cs huile d olive', 'Jus d un demi citron', 'Origan, sel, poivre'],
    steps: ['Cuire le quinoa dans 2x son volume d eau, 15 min a feu doux.', 'Assaisonner le poulet avec origan, sel, poivre et huile d olive.', 'Griller le poulet 6-7 min de chaque cote.', 'Couper le concombre, tomates et oignon en petits des.', 'Laisser reposer le poulet 3 min puis trancher.', 'Assembler le bowl avec quinoa, legumes, poulet, feta et citron.'],
    tags: ['proteine', 'sans gluten', 'mediterraneen'],
  },
  {
    id: 2,
    name: 'Omelette Blanche Epinards et Chevre',
    category: 'Petit-dejeuner',
    subcategory: 'Omelettes et Oeufs',
    prepTime: '5 min', cookTime: '8 min',
    photo: 'https://images.pexels.com/photos/824635/pexels-photo-824635.jpeg?w=800',
    macros: { calories: 312, proteines: 38, glucides: 4, lipides: 16 },
    ingredients: ['5 blancs d oeufs', '1 oeuf entier', '50g d epinards frais', '30g de fromage de chevre', '1/2 cc huile de coco', 'Sel, poivre, muscade'],
    steps: ['Battre les blancs et l oeuf entier, assaisonner.', 'Chauffer l huile de coco dans une poele anti-adhesive.', 'Verser les oeufs et laisser prendre 2 min a feu moyen.', 'Ajouter les epinards et le chevre sur une moitie.', 'Replier l omelette et cuire encore 2 min.', 'Servir avec une pincee de muscade.'],
    tags: ['faible glucides', 'rapide', 'proteine'],
  },
  {
    id: 3,
    name: 'Saumon Teriyaki et Brocoli Vapeur',
    category: 'Plats principaux',
    subcategory: 'Poissons et Fruits de mer',
    prepTime: '10 min', cookTime: '12 min',
    photo: 'https://images.pexels.com/photos/3655916/pexels-photo-3655916.jpeg?w=800',
    macros: { calories: 420, proteines: 38, glucides: 22, lipides: 18 },
    ingredients: ['160g de filet de saumon', '150g de brocoli', '1 cs sauce soja', '1 cc miel', '1 cc huile de sesame', '1/2 cc gingembre rape', 'Graines de sesame'],
    steps: ['Melanger sauce soja, miel, huile de sesame et gingembre.', 'Mariner le saumon 5 minutes.', 'Cuire le brocoli a la vapeur 5 min.', 'Saisir le saumon 4 min de chaque cote en l arrosant de marinade.', 'Servir avec le brocoli et saupoudrer de graines de sesame.'],
    tags: ['omega-3', 'sans gluten', 'rapide'],
  },
]

// Call our Netlify function (secure - API key stays server-side)
async function callAI(system, messages) {
  const res = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, messages, max_tokens: 1000 }),
  })
  if (!res.ok) throw new Error('Erreur serveur ' + res.status)
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data.content.filter(b => b.type === 'text').map(b => b.text).join('')
}

async function parseRecipeWithAI(text, imageBase64) {
  const catList = Object.entries(CATEGORIES)
    .map(([cat, { subcategories }]) => `${cat}: ${subcategories.join(', ')}`)
    .join('\n')

  const system = `Tu es un assistant culinaire expert en nutrition. Analyse la recette et retourne UNIQUEMENT un objet JSON valide, sans texte avant ou apres, sans backticks.

Categories disponibles:
${catList}

Si des infos manquent (macros, ingredients, etapes, temps), estime-les pour 1 portion.

Pour la photo, choisis l URL Pexels la plus adaptee:
- poulet/viande: https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?w=800
- saumon/poisson: https://images.pexels.com/photos/3655916/pexels-photo-3655916.jpeg?w=800
- salade/bowl: https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?w=800
- oeufs/omelette: https://images.pexels.com/photos/824635/pexels-photo-824635.jpeg?w=800
- pates: https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?w=800
- smoothie: https://images.pexels.com/photos/775032/pexels-photo-775032.jpeg?w=800
- soupe: https://images.pexels.com/photos/539451/pexels-photo-539451.jpeg?w=800
- dessert: https://images.pexels.com/photos/1126359/pexels-photo-1126359.jpeg?w=800

Format JSON attendu:
{"name":"Nom du plat","category":"categorie","subcategory":"sous-categorie","prepTime":"X min","cookTime":"X min","photo":"url","macros":{"calories":0,"proteines":0,"glucides":0,"lipides":0},"ingredients":["ingredient 1"],"steps":["Etape 1."],"tags":["tag"],"completions":["ce qui a ete estime"]}`

  const userContent = imageBase64
    ? [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } },
        { type: 'text', text: text ? 'Description en complement:\n' + text : 'Analyse cette image de recette.' },
      ]
    : [{ type: 'text', text: 'Analyse cette recette:\n\n' + text }]

  const raw = await callAI(system, userContent)
  const clean = raw.replace(/```json/gi, '').replace(/```/g, '').trim()
  const parsed = JSON.parse(clean)
  parsed.id = Date.now()
  if (!parsed.photo) parsed.photo = getPhoto(parsed.name)
  return parsed
}

function printRecipe(r) {
  const w = window.open('', '_blank')
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${r.name}</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'DM Sans',sans-serif;padding:40px;color:#1C1917;max-width:700px;margin:auto}.header{display:flex;justify-content:space-between;align-items:center;padding-bottom:16px;border-bottom:3px solid #E8773A;margin-bottom:24px}.brand{font-family:'Playfair Display',serif;font-size:20px;color:#E8773A}img{width:100%;height:260px;object-fit:cover;border-radius:16px;margin-bottom:24px}h1{font-family:'Playfair Display',serif;font-size:28px;margin-bottom:6px}.meta{color:#aaa;font-size:13px;margin-bottom:24px}.macros{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:28px}.macro{background:#FFF0E8;border-radius:12px;padding:14px;text-align:center}.mv{font-size:22px;font-weight:800;color:#E8773A}.ml{font-size:10px;color:#aaa;text-transform:uppercase;letter-spacing:1px;margin-top:3px}h3{font-family:'Playfair Display',serif;font-size:14px;color:#E8773A;text-transform:uppercase;letter-spacing:2px;margin:20px 0 10px}.ing{padding:7px 0;border-bottom:1px solid #F5F2EE;font-size:14px}.step{display:flex;gap:12px;margin-bottom:10px}.num{background:#E8773A;color:#fff;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0}.st{font-size:14px;line-height:1.7;padding-top:2px}.footer{margin-top:32px;text-align:center;color:#ddd;font-size:11px;border-top:1px solid #eee;padding-top:14px}</style>
  </head><body>
  <div class="header"><span class="brand">ZEST & GAINS</span><span style="color:#aaa;font-size:12px">1 portion - ${r.prepTime}</span></div>
  <img src="${r.photo}"/><h1>${r.name}</h1>
  <div class="meta">${r.category} - ${r.subcategory} - ${r.prepTime} prep. - ${r.cookTime} cuisson</div>
  <div class="macros">
    <div class="macro"><div class="mv">${r.macros.calories}</div><div class="ml">Calories</div></div>
    <div class="macro"><div class="mv">${r.macros.proteines}g</div><div class="ml">Proteines</div></div>
    <div class="macro"><div class="mv">${r.macros.glucides}g</div><div class="ml">Glucides</div></div>
    <div class="macro"><div class="mv">${r.macros.lipides}g</div><div class="ml">Lipides</div></div>
  </div>
  <h3>Ingredients</h3>${r.ingredients.map(i => `<div class="ing">- ${i}</div>`).join('')}
  <h3>Preparation</h3>${r.steps.map((s, i) => `<div class="step"><div class="num">${i + 1}</div><div class="st">${s}</div></div>`).join('')}
  <div class="footer">Zest & Gains - Recettes fitness & mediterraneennes - 1 portion</div>
  </body></html>`)
  w.document.close()
  setTimeout(() => w.print(), 600)
}

function RecipeCard({ recipe, onClick }) {
  const [hov, setHov] = useState(false)
  const [imgOk, setImgOk] = useState(true)
  const catEmoji = (CATEGORIES[recipe.category] || {}).emoji || '🍽️'
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: C.white, borderRadius: 20, overflow: 'hidden', cursor: 'pointer', border: `1px solid ${C.border}`, boxShadow: hov ? '0 12px 40px rgba(0,0,0,0.12)' : '0 2px 14px rgba(0,0,0,0.05)', transform: hov ? 'translateY(-5px)' : 'none', transition: 'all 0.25s' }}>
      <div style={{ position: 'relative', height: 200, background: C.sand, overflow: 'hidden' }}>
        {imgOk
          ? <img src={recipe.photo} alt={recipe.name} onError={() => setImgOk(false)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: hov ? 'scale(1.06)' : 'scale(1)', transition: 'transform 0.4s' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 }}>{catEmoji}</div>
        }
        <div style={{ position: 'absolute', top: 12, left: 12, background: C.orange, color: '#fff', borderRadius: 20, padding: '4px 12px', fontSize: 10, fontWeight: 700 }}>{recipe.subcategory || recipe.category}</div>
      </div>
      <div style={{ padding: '18px 20px 20px' }}>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, marginBottom: 14, lineHeight: 1.3 }}>{recipe.name}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, marginBottom: 14 }}>
          {[['Kcal', recipe.macros.calories, ''], ['Prot.', recipe.macros.proteines, 'g'], ['Glu.', recipe.macros.glucides, 'g'], ['Lip.', recipe.macros.lipides, 'g']].map(([l, v, u]) => (
            <div key={l} style={{ background: C.orangeLight, borderRadius: 8, padding: '7px 4px', textAlign: 'center' }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: C.orange }}>{v}{u}</div>
              <div style={{ fontSize: 9, color: C.mid, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 1 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12, color: C.light }}>{recipe.prepTime} + {recipe.cookTime}</span>
          <span style={{ fontSize: 12, color: C.orange, fontWeight: 700 }}>Voir →</span>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [recipes, setRecipes] = useState(INITIAL_RECIPES)
  const [view, setView] = useState('home')
  const [selectedCat, setSelectedCat] = useState(null)
  const [selectedSub, setSelectedSub] = useState(null)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [search, setSearch] = useState('')
  const [addText, setAddText] = useState('')
  const [addImage, setAddImage] = useState(null)
  const [addImagePreview, setAddImagePreview] = useState(null)
  const [addStep, setAddStep] = useState('input')
  const [addError, setAddError] = useState('')
  const [previewRecipe, setPreviewRecipe] = useState(null)
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Bonjour ! Dis-moi ce que tu as dans ton frigo ou ce dont tu as envie - je te suggere une recette !' }])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [toast, setToast] = useState('')
  const fileInputRef = useRef(null)
  const chatEnd = useRef(null)

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, chatLoading])

  const notify = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }
  const goHome = () => { setView('home'); setSelectedCat(null); setSelectedSub(null); setSearch('') }

  const displayed = search
    ? recipes.filter(r => r.name.toLowerCase().includes(search.toLowerCase()) || r.ingredients.some(i => i.toLowerCase().includes(search.toLowerCase())))
    : selectedSub ? recipes.filter(r => r.subcategory === selectedSub)
    : selectedCat ? recipes.filter(r => r.category === selectedCat)
    : recipes

  function handleImageUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      setAddImage(ev.target.result.split(',')[1])
      setAddImagePreview(ev.target.result)
    }
    reader.readAsDataURL(file)
  }

  async function handleAIImport() {
    if (!addText.trim() && !addImage) { setAddError('Ajoute une description ou un screenshot.'); return }
    setAddError(''); setAddStep('loading')
    try {
      const result = await parseRecipeWithAI(addText, addImage)
      setPreviewRecipe(result); setAddStep('preview')
    } catch (e) {
      setAddError('Erreur : ' + e.message); setAddStep('input')
    }
  }

  function handleSaveRecipe() {
    setRecipes(p => [...p, previewRecipe])
    setPreviewRecipe(null); setAddText(''); setAddImage(null); setAddImagePreview(null); setAddStep('input')
    goHome(); notify('Recette ajoutee !')
  }

  async function sendChat() {
    if (!chatInput.trim() || chatLoading) return
    const msg = chatInput.trim()
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setChatInput(''); setChatLoading(true)
    try {
      const list = recipes.map(r => `- ${r.name} (${r.category} / ${r.subcategory}) : ${r.ingredients.join(', ')}`).join('\n')
      const system = `Tu es l assistant culinaire de Zest & Gains (recettes fitness et mediterraneennes).\nRecettes disponibles:\n${list}\n\nReponds en francais, 3-5 phrases max, recommande UNIQUEMENT des recettes de la liste.`
      const text = await callAI(system, [{ type: 'text', text: msg }])
      setMessages(prev => [...prev, { role: 'assistant', text }])
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Erreur : ' + e.message }])
    }
    setChatLoading(false)
  }

  const nb = active => ({ background: active ? C.orange : 'transparent', color: active ? C.white : C.mid, border: 'none', borderRadius: 20, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' })
  const inp = { border: `1px solid ${C.border}`, borderRadius: 12, padding: '12px 16px', fontSize: 14, outline: 'none', background: C.white, color: C.dark }
  const backBtn = { background: 'none', border: 'none', color: C.orange, fontSize: 14, cursor: 'pointer', fontWeight: 700, marginBottom: 20 }
  const primaryBtn = { background: C.orange, color: C.white, border: 'none', borderRadius: 12, padding: '12px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }
  const secondaryBtn = { background: C.white, color: C.orange, border: `2px solid ${C.orange}`, borderRadius: 12, padding: '10px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }

  return (
    <div style={{ minHeight: '100vh', background: C.sand, fontFamily: "'DM Sans',sans-serif", color: C.dark }}>

      {/* NAV */}
      <nav style={{ background: C.white, borderBottom: `1px solid ${C.border}`, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60, position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 12px rgba(0,0,0,0.06)' }}>
        <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: C.orange, letterSpacing: 2, cursor: 'pointer' }} onClick={goHome}>ZEST & GAINS</span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button style={nb(view === 'home')} onClick={goHome}>Recettes</button>
          <button style={nb(view === 'assistant')} onClick={() => setView('assistant')}>Assistant IA</button>
          <button style={nb(view === 'add')} onClick={() => { setView('add'); setAddStep('input'); setAddError('') }}>+ Ajouter</button>
        </div>
      </nav>

      {/* HOME */}
      {view === 'home' && (
        <>
          <div style={{ background: `linear-gradient(135deg,${C.orangeLight} 0%,#FFFDF9 60%,${C.greenLight} 100%)`, padding: '48px 24px 40px', textAlign: 'center' }}>
            <div style={{ display: 'inline-block', background: C.orange + '18', color: C.orange, borderRadius: 20, padding: '5px 14px', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14 }}>Fitness & Mediterraneen</div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(26px,5vw,44px)', fontWeight: 700, margin: '0 0 10px', lineHeight: 1.15 }}>
              Ton book de recettes<br /><span style={{ color: C.orange }}>saines & savoureuses</span>
            </h1>
            <p style={{ color: C.mid, fontSize: 14, marginBottom: 24 }}>{recipes.length} recettes · Macros calcules · 1 portion</p>
            <div style={{ maxWidth: 440, margin: '0 auto' }}>
              <input style={{ ...inp, borderRadius: 50, padding: '12px 22px', width: '100%', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }} placeholder="Rechercher un plat ou un ingredient..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          <div style={{ maxWidth: 1080, margin: '0 auto', padding: '36px 24px' }}>
            {search ? (
              <>
                <p style={{ color: C.mid, fontSize: 14, marginBottom: 20 }}>{displayed.length} resultat(s) pour "{search}"</p>
                {displayed.length === 0
                  ? <p style={{ textAlign: 'center', color: C.light, padding: '40px 0' }}>Aucune recette trouvee</p>
                  : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))', gap: 20 }}>
                      {displayed.map(r => <RecipeCard key={r.id} recipe={r} onClick={() => { setSelectedRecipe(r); setView('detail') }} />)}
                    </div>}
              </>
            ) : !selectedCat ? (
              <>
                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, marginBottom: 20 }}>Explorer par categorie</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 14, marginBottom: 40 }}>
                  {Object.entries(CATEGORIES).map(([cat, { emoji }]) => {
                    const count = recipes.filter(r => r.category === cat).length
                    return (
                      <div key={cat} onClick={() => setSelectedCat(cat)}
                        style={{ background: C.white, borderRadius: 18, padding: '24px 14px', textAlign: 'center', cursor: 'pointer', border: `1px solid ${C.border}`, transition: 'all 0.2s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = C.orange; e.currentTarget.style.transform = 'translateY(-3px)' }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = 'none' }}>
                        <div style={{ fontSize: 30, marginBottom: 8 }}>{emoji}</div>
                        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{cat}</div>
                        <div style={{ fontSize: 11, color: C.light }}>{count} recette{count !== 1 ? 's' : ''}</div>
                      </div>
                    )
                  })}
                </div>
                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, marginBottom: 20 }}>Toutes les recettes</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))', gap: 20 }}>
                  {recipes.map(r => <RecipeCard key={r.id} recipe={r} onClick={() => { setSelectedRecipe(r); setView('detail') }} />)}
                </div>
              </>
            ) : (
              <>
                <button style={backBtn} onClick={() => { setSelectedCat(null); setSelectedSub(null) }}>← Toutes les categories</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                  <span style={{ fontSize: 30 }}>{(CATEGORIES[selectedCat] || {}).emoji}</span>
                  <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24 }}>{selectedCat}</h2>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
                  {[{ label: `Tout (${recipes.filter(r => r.category === selectedCat).length})`, value: null },
                    ...((CATEGORIES[selectedCat] || {}).subcategories || []).map(s => ({ label: `${s} (${recipes.filter(r => r.subcategory === s).length})`, value: s }))
                  ].map(item => (
                    <button key={item.label} onClick={() => setSelectedSub(item.value)}
                      style={{ background: selectedSub === item.value ? C.orange : C.white, color: selectedSub === item.value ? C.white : C.mid, border: `1px solid ${selectedSub === item.value ? C.orange : C.border}`, borderRadius: 20, padding: '7px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                      {item.label}
                    </button>
                  ))}
                </div>
                {displayed.length === 0
                  ? <p style={{ textAlign: 'center', color: C.light, padding: '40px 0' }}>Aucune recette ici pour l instant</p>
                  : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))', gap: 20 }}>
                      {displayed.map(r => <RecipeCard key={r.id} recipe={r} onClick={() => { setSelectedRecipe(r); setView('detail') }} />)}
                    </div>}
              </>
            )}
          </div>
        </>
      )}

      {/* DETAIL */}
      {view === 'detail' && selectedRecipe && (
        <div style={{ maxWidth: 740, margin: '0 auto', padding: '28px 24px' }}>
          <button style={backBtn} onClick={() => setView('home')}>← Retour</button>
          <div style={{ width: '100%', height: 280, background: C.sand, borderRadius: 20, marginBottom: 24, overflow: 'hidden' }}>
            <img src={selectedRecipe.photo} alt={selectedRecipe.name} onError={e => e.target.style.display = 'none'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 11, color: C.orange, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 }}>{selectedRecipe.category} › {selectedRecipe.subcategory}</div>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(20px,4vw,30px)', fontWeight: 700, lineHeight: 1.2, marginBottom: 6 }}>{selectedRecipe.name}</h1>
              <p style={{ color: C.light, fontSize: 13 }}>1 portion · {selectedRecipe.prepTime} prep. · {selectedRecipe.cookTime} cuisson</p>
            </div>
            <button onClick={() => printRecipe(selectedRecipe)} style={secondaryBtn}>Exporter PDF</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, margin: '24px 0' }}>
            {[['Calories', selectedRecipe.macros.calories, 'kcal', C.orange], ['Proteines', selectedRecipe.macros.proteines, 'g', C.green], ['Glucides', selectedRecipe.macros.glucides, 'g', '#B07A3C'], ['Lipides', selectedRecipe.macros.lipides, 'g', C.mid]].map(([l, v, u, col]) => (
              <div key={l} style={{ background: C.sand, borderRadius: 12, padding: '12px 8px', textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: col }}>{v}{u}</div>
                <div style={{ fontSize: 10, color: C.mid, textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 14, color: C.orange, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 14 }}>Ingredients</div>
            {selectedRecipe.ingredients.map((ing, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: `1px solid ${C.border}`, fontSize: 14 }}>
                <span style={{ color: C.orange }}>·</span>{ing}
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 14, color: C.orange, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 14 }}>Preparation</div>
            {selectedRecipe.steps.map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <div style={{ background: C.orange, color: C.white, borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                <div style={{ fontSize: 14, lineHeight: 1.7, paddingTop: 3, color: '#444' }}>{step}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD */}
      {view === 'add' && (
        <div style={{ maxWidth: 680, margin: '0 auto', padding: '28px 24px' }}>
          <button style={backBtn} onClick={goHome}>← Retour</button>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, marginBottom: 8 }}>Ajouter une recette</h2>
          <p style={{ color: C.mid, fontSize: 14, marginBottom: 24 }}>Colle un screenshot Instagram/TikTok, une description, ou un nom de plat - l IA complete tout automatiquement</p>

          {addStep === 'input' && (
            <>
              <div onClick={() => fileInputRef.current?.click()}
                style={{ border: `2px dashed ${addImagePreview ? C.orange : C.border}`, borderRadius: 16, padding: addImagePreview ? 0 : '28px 20px', textAlign: 'center', cursor: 'pointer', background: addImagePreview ? 'transparent' : C.white, marginBottom: 14, overflow: 'hidden' }}>
                {addImagePreview
                  ? <div style={{ position: 'relative' }}>
                      <img src={addImagePreview} alt="preview" style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 14 }} />
                      <div onClick={e => { e.stopPropagation(); setAddImage(null); setAddImagePreview(null) }}
                        style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.6)', color: '#fff', borderRadius: 20, padding: '4px 12px', fontSize: 12, cursor: 'pointer' }}>Retirer</div>
                    </div>
                  : <>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>📸</div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>Glisse un screenshot ici</div>
                      <div style={{ fontSize: 13, color: C.light }}>Post Instagram, TikTok, photo du plat (JPG, PNG)</div>
                    </>}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '14px 0' }}>
                <div style={{ flex: 1, height: 1, background: C.border }} /><span style={{ fontSize: 12, color: C.light }}>et / ou</span><div style={{ flex: 1, height: 1, background: C.border }} />
              </div>
              <textarea style={{ border: `1px solid ${C.border}`, borderRadius: 14, padding: 16, fontSize: 14, lineHeight: 1.7, minHeight: 140, outline: 'none', resize: 'vertical', background: C.white, color: C.dark, width: '100%', fontFamily: 'inherit' }}
                value={addText} onChange={e => setAddText(e.target.value)}
                placeholder="Exemples :&#10;- Poulet marine citron-herbes, 30g de proteines&#10;- Description copiee d un post Insta&#10;- Juste le nom du plat suffit !" />
              {addError && <div style={{ background: C.redLight, border: `1px solid ${C.red}`, borderRadius: 10, padding: '10px 14px', fontSize: 13, color: C.red, marginTop: 10 }}>{addError}</div>}
              <button style={{ ...primaryBtn, width: '100%', marginTop: 14 }} onClick={handleAIImport}>Analyser avec l IA</button>
            </>
          )}

          {addStep === 'loading' && (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div style={{ fontSize: 44, marginBottom: 18 }}>🍋</div>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, marginBottom: 8 }}>L IA analyse ta recette...</p>
              <p style={{ color: C.mid, fontSize: 14 }}>Calcul des macros, selection de la photo...</p>
            </div>
          )}

          {addStep === 'preview' && previewRecipe && (
            <>
              <div style={{ background: C.greenLight, border: `1px solid ${C.green}`, borderRadius: 12, padding: '12px 16px', marginBottom: 18, fontSize: 13 }}>
                <strong style={{ color: C.green }}>Recette analysee et completee !</strong>
                {previewRecipe.completions?.length > 0 && <div style={{ marginTop: 6, color: C.green }}>L IA a estime : {previewRecipe.completions.join(' - ')}</div>}
              </div>
              <div style={{ background: C.white, borderRadius: 18, overflow: 'hidden', border: `1px solid ${C.border}`, marginBottom: 18 }}>
                <div style={{ height: 210, background: C.sand }}>
                  <img src={previewRecipe.photo} alt={previewRecipe.name} onError={e => e.target.style.display = 'none'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: '18px 22px' }}>
                  <div style={{ fontSize: 11, color: C.orange, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 }}>{previewRecipe.category} › {previewRecipe.subcategory}</div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 19, fontWeight: 700, marginBottom: 14 }}>{previewRecipe.name}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
                    {[['Kcal', previewRecipe.macros.calories, ''], ['Prot.', previewRecipe.macros.proteines, 'g'], ['Glu.', previewRecipe.macros.glucides, 'g'], ['Lip.', previewRecipe.macros.lipides, 'g']].map(([l, v, u]) => (
                      <div key={l} style={{ background: C.orangeLight, borderRadius: 10, padding: '9px 5px', textAlign: 'center' }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: C.orange }}>{v}{u}</div>
                        <div style={{ fontSize: 9, color: C.mid, textTransform: 'uppercase', marginTop: 2 }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button style={{ ...primaryBtn, flex: 1 }} onClick={handleSaveRecipe}>Ajouter au book</button>
                <button style={secondaryBtn} onClick={() => setAddStep('input')}>← Modifier</button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ASSISTANT */}
      {view === 'assistant' && (
        <div style={{ maxWidth: 600, margin: '0 auto', padding: '28px 24px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)' }}>
          <button style={backBtn} onClick={goHome}>← Retour</button>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, marginBottom: 4 }}>Assistant Zest & Gains</h2>
          <p style={{ color: C.mid, fontSize: 13, marginBottom: 18 }}>Dis-moi ce que tu as dans ton frigo ou ce dont tu as envie !</p>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 12 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', background: m.role === 'user' ? C.orange : C.white, color: m.role === 'user' ? C.white : C.dark, borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px', padding: '11px 15px', maxWidth: '82%', fontSize: 14, lineHeight: 1.6, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: m.role === 'assistant' ? `1px solid ${C.border}` : 'none' }}>
                {m.text}
              </div>
            ))}
            {chatLoading && <div style={{ alignSelf: 'flex-start', background: C.white, border: `1px solid ${C.border}`, borderRadius: '18px 18px 18px 4px', padding: '11px 16px', fontSize: 14, color: C.mid }}>En train de reflechir...</div>}
            <div ref={chatEnd} />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <input style={{ ...inp, flex: 1, borderRadius: 50, padding: '11px 18px' }} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChat()} placeholder="Ex: J ai du poulet et des courgettes..." />
            <button style={{ background: C.orange, color: C.white, border: 'none', borderRadius: 50, padding: '11px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }} onClick={sendChat}>Envoyer</button>
          </div>
        </div>
      )}

      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: C.dark, color: C.white, borderRadius: 12, padding: '12px 20px', fontSize: 14, zIndex: 999, boxShadow: '0 6px 24px rgba(0,0,0,0.2)' }}>{toast}</div>}
    </div>
  )
}

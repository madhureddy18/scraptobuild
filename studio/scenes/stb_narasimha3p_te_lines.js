// Narasimha Part 3/3 — "The Pillar" (rebuild, 8 Dec 2026, Maddy's shot-by-shot script). REAL-HUMAN 3D (MakeHuman cast) + Gemini voices:
// narrator Algenib, Hiranyakashipu Alnilam, Prahlada Puck (studio/voices/stb_narasimha3p_te.json). text = Romanized Telugu subtitle (*word* = yellow).
// Line 01 carries 1.2 s of lead silence so the king's finger enters the frame before he speaks. The long gap after 'a' is the silent second knock.
// Source: Srimad Bhagavatam, Skandha 7, Chapter 8 (the pillar, Narasimha). The dialogue is a dramatization.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.4, cut: true, ...o });
window.STB_LINES = [
  LN('q', 'అయితే, <short pause> ఈ స్తంభంలో కూడా ఉన్నాడా?', 'Aithe… ee *stambhamlo* kooda unnaadaa?', { who: 'hiranyakashipu', gap: 0 }),
  LN('a', 'ఉన్నాడు, నాన్నా.', '*Unnaadu*, naannaa.', { who: 'prahlada', gap: 0.35 }),
  LN('s', 'ఆ శబ్దం విని, <short pause> వెనక్కి తగ్గింది రాజే.', 'Aa *shabdam* vini… venakki taggindi raaje.', { gap: 5.714 }),
  LN('r', 'ఆ స్తంభం నుంచి బయటకొచ్చింది, <short pause> నరసింహుడు.', 'Aa stambham nunchi bayatakocchindi… *Narasimhudu*.', { gap: 1.107 }),
  LN('e', 'తండ్రికి భయం. ప్రహ్లాదుడికి, <short pause> తన హరి.', 'Tandriki bhayam. Prahladudiki… tana *Hari*.', { gap: 0.864 }),
].map(l => ({ ...l, omniSpeed: 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };

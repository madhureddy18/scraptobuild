// Narasimha Part 3/3 — the pillar, at dusk, on the threshold (Telugu daily reel, batch 22 Nov 2026). Narrator = Gemini TTS voice Algenib (one take), MODERN EXPLAINER rewrite 2 Dec 2026. text = Tinglish subtitle (*word* = yellow).
// Source: Bhagavata Purana, Canto 7 ch. 8-9 ("is He in this pillar?"; Narasimha bursts from the pillar, neither man nor animal; at the doorway (threshold), at dusk, on his lap, with his nails; the devas and Lakshmi cannot calm him, Brahma sends Prahlada, Narasimha places his hand on Prahlada's head). Series Narasimha 3/3.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.45, ...o });
window.STB_LINES = [
  LN("recap", "నిన్న చూశాం. ఎన్ని చేసినా ప్రహ్లాదుడు చావలేదు. ఈ రోజు, ఆ వరంలోని ప్రతి లొసుగూ బయటపడుతుంది.", "Ninna choosaam. Enni chesinaa *Prahlaadudu* chaavaledu. Ee roju, aa varamloni prathi losugoo bayatapaduthundi."),
  LN("roar", "హిరణ్యకశిపుడు గర్జించాడు. ఎవరి బలం చూసుకుని, నువ్వు నన్ను ఎదిరిస్తున్నావు?", "Hiranyakashipudu *garjinchaadu*. Evari balam choosukuni, nuvvu nannu edhiristhunnaavu?"),
  LN("every", "నారాయణుడు అంతటా ఉన్నాడు నాన్నా. నీలో, నాలో, అన్నిటిలో.", "Naaraayanudu *anthataa* unnaadu naannaa. Neelo, naalo, annitilo."),
  LN("pillar", "అయితే, ఈ స్తంభంలో ఉన్నాడా?", "Aithe, ee *sthambhamlo* unnaadaa?"),
  LN("yes", "ఉన్నాడు నాన్నా!", "*Unnaadu* naannaa!"),
  LN("strike", "కోపంతో ఆ స్తంభాన్ని గట్టిగా కొట్టాడు.", "Kopamtho aa sthambhaanni *gattigaa* kottaadu."),
  LN("burst", "స్తంభం పగిలింది. భయంకరమైన గర్జనతో నరసింహుడు బయటకు వచ్చాడు!", "Sthambham pagilindi. Bhayankaramaina garjanatho *Narasimhudu* bayataku vachaadu!"),
  LN("door", "ఇప్పుడు ఆ వరాన్ని చూడండి. మనిషీ కాదు, జంతువూ కాదు. అతన్ని ఎత్తుకుని గుమ్మం దగ్గరకు తీసుకెళ్ళాడు.", "Ippudu aa varaanni choodandi. Manishee kaadu, janthuvoo kaadu. Athanni etthukuni *gummam* daggaraku theesukellaadu."),
  LN("dusk", "ఇంట్లోనూ కాదు, బయటా కాదు. సరిగ్గా సంధ్యా సమయం. పగలూ కాదు, రాత్రీ కాదు.", "Intlonoo kaadu, bayataa kaadu. Sarigga *sandhyaa* samayam. Pagaloo kaadu, raathree kaadu."),
  LN("lap", "తన ఒడిలో పడుకోబెట్టాడు. భూమీ కాదు, ఆకాశమూ కాదు.", "Thana *odilo* padukobettaadu. Bhoomee kaadu, aakaashamoo kaadu."),
  LN("nails", "ఏ ఆయుధమూ కాదు. తన గోళ్ళతోనే హిరణ్యకశిపుడిని చీల్చేశాడు!", "Ye aayudhamoo kaadu. Thana *gollathone* Hiranyakashipudini cheelchesaadu!"),
  LN("calm", "ఆ కోపాన్ని దేవతలు కూడా తగ్గించలేకపోయారు. చివరికి చిన్న ప్రహ్లాదుడే వెళ్ళి, ఆయన పాదాల దగ్గర కూర్చున్నాడు.", "Aa kopaanni devathalu kooda thagginchalekapoyaaru. Chivariki chinna *Prahlaadude* velli, aayana paadaala daggara koorchunnaadu."),
  LN("soft", "స్వామి తన చేయి అతని తల మీద పెట్టాడు. కోపం కరిగి, కరుణగా మారింది.", "Swaami thana cheyi athani thala meeda pettaadu. Kopam karigi, *karunagaa* maarindi."),
  LN("end", "అంటే, నిజమైన భక్తి ఉంటే, దేవుడు స్తంభంలో నుంచి కూడా వస్తాడు.", "Ante, nijamaina *bhakthi* unte, devudu sthambhamlo nunchi kooda vasthaadu."),
  LN("cta", "ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!", "Inka ilaanti kathala kosam, *follow* avvandi!"),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };

// Why is Brahma rarely worshipped? Narrator = Gemini TTS voice Algenib (one take), MODERN EXPLAINER rewrite 2 Dec 2026. text = Tinglish subtitle (*word* = yellow).
// Source: Padma Purana (Srishti Khanda) — Brahma's yajna at Pushkar, Savitri is late, Brahma marries Gayatri for the ritual, Savitri curses that he be worshipped only at Pushkar.
// Shiva Purana (Vidyeshvara Samhita) — the pillar of fire; Brahma lies with the Ketaki flower; Shiva says he will not be worshipped. Pushkar's Brahma temple (Rajasthan) is the famous one.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN("hook", "సృష్టి మొత్తం చేసింది బ్రహ్మ. కానీ ఆయనకి దాదాపు గుడులే లేవు. ఎందుకో తెలుసా?", "Srushti mottham chesindi Brahma. Kaani aayanaki daadaapu *gudule* levu. Enduko thelusaa?", { gap: 0.35 }),
  LN("lotus", "పద్మ పురాణం ప్రకారం, కథ ఒక తామర పువ్వుతో మొదలవుతుంది. బ్రహ్మ చేతిలోంచి అది భూమి మీద పడింది.", "*Padma Puraanam* prakaaram, katha oka thaamara puvvutho modalavuthundi. Brahma chethilonchi adi bhoomi meeda padindi."),
  LN("lake", "అది పడిన చోట ఒక సరస్సు పుట్టింది. అదే ఇప్పటి పుష్కర్.", "Adi padina chota oka sarassu puttindi. Ade ippati *Pushkar*."),
  LN("yagna", "అక్కడ బ్రహ్మ ఒక పెద్ద యజ్ఞం మొదలుపెట్టాడు. దేవతలంతా వచ్చేశారు.", "Akkada Brahma oka pedda *yagnam* modalupettaadu. Devathalantha vachesaaru."),
  LN("late", "కానీ ఇక్కడే చిక్కు. యజ్ఞంలో భార్య పక్కన ఉండాలి. బ్రహ్మ భార్య సావిత్రి ఇంకా రాలేదు.", "Kaani ikkade *chikku*. Yagnamlo bhaarya pakkana undaali. Brahma bhaarya Saavithri inka raaledu.", { gap: 0.4 }),
  LN("time", "ముహూర్తం దాటిపోతోంది. అందుకే బ్రహ్మ, గాయత్రి అనే అమ్మాయిని అక్కడికక్కడే పెళ్ళి చేసుకున్నాడు.", "Muhoortham daatipothondi. Anduke Brahma, *Gaayathri* ane ammaayini akkadikakkade pelli chesukunnaadu."),
  LN("arrive", "యజ్ఞం మొదలైంది. అప్పుడే సావిత్రి వచ్చింది. చూస్తే, తన స్థానంలో ఇంకొకరు కూర్చుని ఉన్నారు!", "Yagnam modalaindi. Appude Saavithri vachindi. Chooste, thana sthaanamlo *inkokaru* koorchuni unnaaru!", { gap: 0.4 }),
  LN("curse", "కోపంతో శపించింది. ఈ పుష్కర్ లో తప్ప, భూమి మీద ఎక్కడా నిన్ను ఎవరూ పూజించరు!", "Kopamtho shapinchindi. Ee Pushkar lo thappa, bhoomi meeda *ekkadaa* ninnu evaru poojincharu!", { gap: 0.4 }),
  LN("hill", "ఆ తర్వాత సావిత్రి దగ్గర్లోని కొండ మీదకి వెళ్ళిపోయింది. ఆ కొండ మీద ఇప్పటికీ సావిత్రి గుడి ఉంది.", "Aa tharvaatha Saavithri daggarloni konda meedaki vellipoyindi. Aa konda meeda ippatikee *Saavithri gudi* undi."),
  LN("pillar", "ఇంకా ఆసక్తికరమైన విషయం ఏంటంటే, శివ పురాణంలో ఇంకో కారణం కూడా ఉంది. అంతులేని ఒక అగ్ని స్తంభం.", "Inka aasakthikaramaina vishayam entante, *Shiva Puraanamlo* inko kaaranam kooda undi. Anthuleni oka agni sthambham."),
  LN("race", "దాని చివర ఎవరు ముందు కనుక్కుంటారో అని, బ్రహ్మ పైకి, విష్ణువు కిందకి బయల్దేరారు.", "Daani chivara evaru mundu kanukkuntaaro ani, Brahma *paiki*, Vishnuvu kindaki bayaldeeraaru."),
  LN("lie", "బ్రహ్మకి చివర దొరకలేదు. కానీ చూశాను అని అబద్ధం చెప్పాడు. దానికి మొగలి పువ్వు సాక్ష్యం!", "Brahmaki chivara dorakaledu. Kaani choosaanu ani *abaddham* cheppaadu. Daaniki mogali puvvu saakshyam!", { gap: 0.4 }),
  LN("shiva", "శివుడికి కోపం వచ్చింది. ఇక నుంచి నీకు పూజలు ఉండవు అన్నాడు.", "Shivudiki kopam vachindi. Ika nunchi neeku *poojalu* undavu annaadu.", { gap: 0.4 }),
  LN("today", "అంటే రెండు కథలూ ఒకటే చెప్తున్నాయి. అందుకే రాజస్థాన్ లోని పుష్కర్ బ్రహ్మ ఆలయం అంత ప్రత్యేకం.", "Ante rendu kathaloo okate chepthunnaayi. Anduke Rajasthan loni *Pushkar* Brahma aalayam antha prathyekam."),
  LN("cta", "ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!", "Inka ilaanti kathala kosam, *follow* avvandi!", { gap: 0.2 }),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };

// Narasimha Part 1/3 — Hiranyakashipu's boon (Telugu daily reel, batch 22 Nov 2026). Narrator = Gemini TTS voice Algenib (one take), MODERN EXPLAINER rewrite 2 Dec 2026. text = Tinglish subtitle (*word* = yellow).
// Source: Bhagavata Purana, Canto 7 ch. 2-4 (Hiranyaksha killed by Varaha; Hiranyakashipu's tapas on Mandara, anthill and ants eating his flesh, the heat scorching the worlds; Brahma revives him with kamandalu water; boon: not by man or animal, not inside or outside, not by day or night, not on ground or in sky, not by any weapon; conquers the three worlds, takes Indra's seat). Series Narasimha 1/3.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN("hook", "దేవుడు కూడా చంపలేనంత వరం సంపాదించిన రాక్షసుడు ఒకడు ఉన్నాడు. అదెలా సాధ్యమైందో తెలుసా?", "Devudu kooda champalenantha *varam* sampaadinchina raakshasudu okadu unnaadu. Adelaa saadhyamaindo thelusaa?"),
  LN("who", "అతనే హిరణ్యకశిపుడు. భాగవతం ప్రకారం, అతని తమ్ముడు హిరణ్యాక్షుడిని, విష్ణువు వరాహ అవతారంలో చంపాడు.", "Athane *Hiranyakashipudu*. Bhaagavatham prakaaram, athani thammudu Hiranyaakshudini, Vishnuvu Varaaha avathaaramlo champaadu."),
  LN("vow", "ప్రతీకారం తీర్చుకోవాలి. అందుకే మందర పర్వతం మీద ఘోరమైన తపస్సు మొదలుపెట్టాడు.", "*Pratheekaaram* theerchukovaali. Anduke Mandara parvatham meeda ghoramaina thapassu modalupettaadu."),
  LN("tapas", "ఒంటి కాలి మీద నిలబడి, ఏళ్ళ తరబడి, కొంచెం కూడా కదలకుండా.", "Onti kaali meeda nilabadi, yella tharabadi, konchem kooda *kadalakundaa*."),
  LN("anthill", "ఎంతలా అంటే, అతని శరీరం మీద పుట్ట కట్టింది. చీమలు అతని మాంసాన్నే తినేశాయి!", "Enthalaa ante, athani shareeram meeda *putta* kattindi. Cheemalu athani maamsaanne thinesaayi!"),
  LN("heat", "ఆ తపస్సు వేడికి లోకాలన్నీ కాలిపోతున్నాయి. దేవతలు భయపడిపోయారు.", "Aa thapassu *vediki* lokaalanni kaalipothunnaayi. Devathalu bhayapadipoyaaru."),
  LN("brahma", "బ్రహ్మ దేవుడు వచ్చి, కమండలంలోని నీళ్ళు చల్లాడు. అతని శరీరం మళ్ళీ బంగారంలా మెరిసింది.", "*Brahma* devudu vachi, kamandalamloni neellu challaadu. Athani shareeram malli bangaaramlaa merisindi."),
  LN("ask", "ఇక్కడే అతని తెలివి చూడండి. ఒక్కో దారి మూసేస్తూ వరం అడిగాడు.", "Ikkade athani *thelivi* choodandi. Okko daari moosesthoo varam adigaadu."),
  LN("b1", "మనిషి వల్ల కానీ, జంతువు వల్ల కానీ, నాకు చావు రాకూడదు.", "Manishi valla kaani, *janthuvu* valla kaani, naaku chaavu raakoodadu."),
  LN("b2", "ఇంట్లో కానీ, బయట కానీ. పగలు కానీ, రాత్రి కానీ.", "Intlo kaani, bayata kaani. *Pagalu* kaani, raathri kaani."),
  LN("b3", "భూమి మీద కానీ, ఆకాశంలో కానీ. ఏ ఆయుధంతోనూ నేను చావకూడదు.", "Bhoomi meeda kaani, aakaashamlo kaani. Ye *aayudhamthonoo* nenu chaavakoodadu."),
  LN("granted", "బ్రహ్మ తథాస్తు అన్నాడు. ఆ క్షణం నుంచి, మూడు లోకాలూ అతని కాళ్ళ కిందే.", "Brahma *thathaasthu* annaadu. Aa kshanam nunchi, moodu lokaaloo athani kaalla kinde."),
  LN("throne", "ఇంద్రుడి సింహాసనం లాక్కున్నాడు. ఇక నేనే దేవుడిని అని ప్రకటించాడు.", "Indrudi simhaasanam laakkunnaadu. Ika *nene* devudini ani prakatinchaadu."),
  LN("twist", "కానీ అసలు ట్విస్ట్ ఏంటంటే, అతని సొంత ఇంట్లోనే ఒక చిన్న పిల్లాడు, విష్ణువు పేరు జపిస్తున్నాడు!", "Kaani asalu twist entante, athani sontha intlone oka chinna pillaadu, *Vishnuvu* peru japisthunnaadu!"),
  LN("cta", "మిగతా కథ రేపు Part 2 లో, ఫాలో అవ్వండి!", "Migathaa katha repu *Part 2* lo, follow avvandi!"),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };

// Ashwatthama: the curse that keeps him alive. Narrator = Gemini TTS voice Algenib (one take), MODERN EXPLAINER rewrite 2 Dec 2026. text = Tinglish subtitle (*word* = yellow).
// Source: Mahabharata, Sauptika Parva — Drona's son, born with a gem on his forehead; after Duryodhana falls he sees an owl attack sleeping crows and plans a night attack;
// kills the sleeping Upapandavas and Dhrishtadyumna; uses the Brahmashira; turns it toward the Pandava wombs (Uttara); Krishna curses him to wander for 3000 years, alone and diseased;
// the gem is taken and given to Draupadi. "He still roams the earth" (chiranjeevi) is belief / later tradition — said as "nammakam".
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN("hook", "అశ్వత్థామ ఇప్పటికీ బతికే ఉన్నాడని చాలా మంది నమ్ముతారు. కానీ మహాభారతం నిజంగా ఏం చెప్తుందో తెలుసా?", "Ashwatthaama ippatikee bathike unnaadani chaalaa mandi nammuthaaru. Kaani Mahaabhaaratham *nijamgaa* em chepthundo thelusaa?", { gap: 0.35 }),
  LN("who", "అతను ద్రోణాచార్యుడి కొడుకు. పుట్టినప్పుడే నుదుటి మీద ఒక మణితో పుట్టాడు.", "Athanu Dronaachaaryudi koduku. Puttinappude nuduti meeda oka *manitho* puttaadu."),
  LN("gem", "ఆ మణి ఉన్నంత వరకు ఆకలి, దప్పిక, భయం, ఏవీ అతన్ని ఏమీ చేయలేవు.", "Aa mani unnantha varaku aakali, dappika, *bhayam*, evee athanni emee cheyalevu."),
  LN("rage", "యుద్ధంలో తండ్రిని మోసంతో చంపారు. దుర్యోధనుడు కూడా పడిపోయాడు. అశ్వత్థామ లోపల రగిలిపోతున్నాడు.", "Yuddhamlo thandrini mosamtho champaaru. Duryodhanudu kooda padipoyaadu. Ashwatthaama lopala *ragilipothunnaadu*."),
  LN("owl", "ఆ రాత్రి ఒక మర్రి చెట్టు కింద కూర్చున్నాడు. అప్పుడే ఒక గుడ్లగూబ, నిద్రపోతున్న కాకుల మీద దాడి చేయడం చూశాడు.", "Aa raathri oka marri chettu kinda koorchunnaadu. Appude oka *gudlagooba*, nidrapothunna kaakula meeda daadi cheyadam choosaadu."),
  LN("raid", "అదే ఐడియా! చీకట్లో పాండవ శిబిరంలోకి దూరి, నిద్రపోతున్న ద్రౌపది కొడుకులను చంపేశాడు.", "Ade *idea*! Cheekatlo Paandava shibiramloki doori, nidrapothunna Draupadi kodukulanu champesaadu.", { gap: 0.4 }),
  LN("chase", "పాండవులు వెంటాడారు. తప్పించుకోలేక, అశ్వత్థామ బ్రహ్మశిర అస్త్రం వదిలాడు!", "Paandavulu ventaadaaru. Thappinchukoleka, Ashwatthaama *Brahmashira* asthram vadilaadu!"),
  LN("clash", "అర్జునుడు కూడా అదే అస్త్రం వేశాడు. రెండూ ఢీకొంటే లోకమే కాలిపోయేలా ఉంది.", "Arjunudu kooda ade asthram veshaadu. Rendoo dheekonte *lokame* kaalipoyelaa undi.", { gap: 0.4 }),
  LN("recall", "ఇక్కడే ట్విస్ట్. వ్యాసుడు ఆపమన్నాడు. అర్జునుడు తన అస్త్రాన్ని వెనక్కి తీసుకున్నాడు. కానీ అశ్వత్థామకు అది తెలియదు.", "Ikkade *twist*. Vyaasudu aapamannaadu. Arjunudu thana asthraanni venakki theesukunnaadu. Kaani Ashwatthaamaku adi theliyadu."),
  LN("womb", "అందుకే దాన్ని ఉత్తర గర్భం వైపు మళ్ళించాడు.", "Anduke daanni *Uttara* garbham vaipu mallinchaadu.", { gap: 0.4 }),
  LN("curse", "కృష్ణుడు శపించాడు. మూడు వేల ఏళ్ళు ఒంటరిగా, గాయాలతో, ఈ భూమి మీద తిరుగుతావు!", "Krishnudu shapinchaadu. *Moodu vela* yellu ontarigaa, gaayaalatho, ee bhoomi meeda thiruguthaavu!", { gap: 0.45 }),
  LN("gemloss", "నుదుటి మీది మణిని తీసి ద్రౌపదికి ఇచ్చారు. మిగిలింది, ఎప్పటికీ మానని ఒక గాయం.", "Nuduti meedi manini theesi Draupadiki ichaaru. Migilindi, eppatikee *maanani* oka gaayam."),
  LN("belief", "మహాభారతం సౌప్తిక పర్వం చెప్పేది ఈ శాపం వరకే. అతను ఇప్పటికీ బతికే ఉన్నాడు అనేది మాత్రం, తర్వాత వచ్చిన నమ్మకం.", "Mahaabhaaratham *Sauptika parvam* cheppedi ee shaapam varake. Athanu ippatikee bathike unnaadu anedi maathram, tharvaatha vachina nammakam."),
  LN("cta", "ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!", "Inka ilaanti kathala kosam, *follow* avvandi!", { gap: 0.2 }),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };

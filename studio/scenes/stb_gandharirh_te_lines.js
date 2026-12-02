// Why did Gandhari blindfold herself for life? (Telugu daily reel, batch 22 Nov 2026). Narrator = Gemini TTS voice Algenib (one take), MODERN EXPLAINER rewrite 2 Dec 2026. text = Tinglish subtitle (*word* = yellow).
// Source: Mahabharata, Adi Parva (Sambhava parva: Gandhari worships Shiva, boon of 100 sons; Bhishma asks for her for Dhritarashtra; she learns he is blind and bandages her eyes with a cloth folded many times, resolving not to surpass her husband); Stri Parva (she glances from under the blindfold at Yudhishthira's toes, his nails turn dark; she curses Krishna that his race will perish in the 36th year).
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.5, ...o });
window.STB_LINES = [
  LN("hook", "కళ్ళు బాగానే ఉన్నాయి. అయినా ఒక రాణి జీవితాంతం కళ్ళకు గంతలు కట్టుకుంది. ఎందుకో తెలుసా?", "Kallu baagaane unnaayi. Ainaa oka raani jeevithaantham kallaku *ganthalu* kattukundi. Enduko thelusaa?"),
  LN("who", "ఆమె గాంధార దేశపు రాకుమారి, గాంధారి. శివుడికి పెద్ద భక్తురాలు.", "Aame Gaandhaara deshapu raakumaari, *Gaandhaari*. Shivudiki pedda bhakthuraalu."),
  LN("boon", "శివుడి వరంతో, ఆమెకు వంద మంది కొడుకులు పుడతారని తెలిసింది.", "Shivudi varamtho, aameku *vanda* mandi kodukulu pudathaarani thelisindi."),
  LN("prop", "ఆ విషయం విని, భీష్ముడు హస్తినాపురం నుంచి పెళ్ళి సంబంధం పంపాడు.", "Aa vishayam vini, *Bheeshmudu* Hasthinaapuram nunchi pelli sambandham pampaadu."),
  LN("blind", "కానీ ఇక్కడే షాక్. పెళ్ళికొడుకు ధృతరాష్ట్రుడు. పుట్టుకతోనే కళ్ళు లేవు!", "Kaani ikkade *shock*. Pellikoduku Dhrutharaashtrudu. Puttukathone kallu levu!"),
  LN("quiet", "ఆ మాట విన్న గాంధారి, ఒక్క క్షణం ఏమీ మాట్లాడలేదు.", "Aa maata vinna Gaandhaari, okka kshanam emee *maatlaadaledu*."),
  LN("cloth", "తర్వాత ఒక గుడ్డని ఎన్నో మడతలు పెట్టి, తన కళ్ళకు గట్టిగా కట్టేసుకుంది.", "Tharvaatha oka guddani enno madathalu petti, thana kallaku *gattigaa* kattesukundi."),
  LN("why", "మహాభారతం ప్రకారం, ఆమె ఆలోచన ఒక్కటే. భర్తకు లేని చూపు నాకెందుకు? ఆయన్ని మించి నేను ఉండకూడదు.", "Mahaabhaaratham prakaaram, aame aalochana okkate. Bharthaku leni *choopu* naakenduku? Aayanni minchi nenu undakoodadu."),
  LN("years", "అలా ఎన్నో ఏళ్ళు, తన పిల్లల ముఖాలు కూడా ఆమె చూడలేదు.", "Alaa enno yellu, thana pillala *mukhaalu* kooda aame choodaledu."),
  LN("war", "కురుక్షేత్ర యుద్ధంలో, ఆ వంద మంది కొడుకులూ చనిపోయారు.", "Kurukshethra yuddhamlo, aa vanda mandi kodukuloo *chanipoyaaru*."),
  LN("toe", "ఇంకా షాకింగ్ విషయం ఏంటంటే, కోపంతో గంతల కింద నుంచి ధర్మరాజు కాలి వేళ్ళను ఒక్కసారి చూసింది. ఆ గోళ్ళు నల్లగా మాడిపోయాయి!", "Inka shocking vishayam entante, kopamtho ganthala kinda nunchi Dharmaraaju kaali vellanu okkasaari choosindi. Aa *gollu* nallagaa maadipoyaayi!"),
  LN("curse", "కృష్ణుడిని కూడా శపించింది. ముప్పై ఆరు ఏళ్ళలో, నీ వంశం కూడా ఇలాగే నాశనం అవుతుంది!", "Krishnudini kooda *shapinchindi*. Muppai aaru yellalo, nee vamsham kooda ilaage naasanam avuthundi!"),
  LN("end", "భర్త కోసం చూపునే వదిలేసింది. కానీ ఆమె ఒక్క చూపు ఎంత శక్తివంతమో, ఆ రోజే అందరికీ తెలిసింది.", "Bhartha kosam choopune vadilesindi. Kaani aame okka choopu entha *shakthivanthamo*, aa roje andarikee thelisindi."),
  LN("cta", "ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!", "Inka ilaanti kathala kosam, *follow* avvandi!"),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };

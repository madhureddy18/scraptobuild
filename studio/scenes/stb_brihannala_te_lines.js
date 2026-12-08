// FILM: In Amaravati Arjuna bows to Urvashi as the mother of his race, so she curses him to live among women as a eunuch dancer;
//       Indra shrinks the curse to one year, so in the thirteenth year of exile Arjuna hides in Virata's palace as Brihannala, braid and bangles,
//       teaching princess Uttara to dance — and when the Kauravas raid Virata's cattle, the dancer climbs the shami tree and takes down the Gandiva.
// CHANGE: the curse that broke him becomes the disguise that saved the Pandavas' exile.
// THE TRANSITION TO SEE: the bangled hand pulling the Gandiva out of the bundle in the shami tree — the dancer becomes the archer.
// Sources: Mahabharata, Vana Parva (Indralokagamana), KM Ganguli sections 45–46 (Urvashi sent to Arjuna; "as Kunti, Madri and Sachi are to me,
// so art thou, the mother of my race"; the curse to live among women as a dancer, regarded as a eunuch; Indra: it will serve you for one year,
// in the thirteenth year). Virata Parva (Brihannala teaches dance to Uttara; weapons hidden in the shami tree; Go-grahana: Arjuna alone defeats
// the Kuru army incl. Bhishma, Drona, Karna). Arjuna's and Urvashi's lines are dramatised from those passages.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN('hook', 'మహాభారతంలో గొప్ప విలుకాడు అర్జునుడు, ఒక సంవత్సరం పాటు ఆడపిల్లలకి డాన్స్ నేర్పించాడని తెలుసా?', 'Mahabharatamlo goppa vilukaadu Arjunudu, oka samvatsaram paatu aadapillalaki *dance* nerpinchaadani telusa?', { gap: 0.35 }),
  LN('why', 'దానికి కారణం, ఒక అప్సరస ఇచ్చిన శాపం.', 'Daaniki kaaranam, oka apsarasa ichina *shaapam*.'),
  LN('amara', 'వనపర్వం ప్రకారం, దివ్యాస్త్రాల కోసం అర్జునుడు, ఇంద్రుడి అమరావతికి వెళ్ళాడు.', 'Vana Parvam prakaaram, divyaasthraala kosam Arjunudu, Indrudi *Amaravathi*ki vellaadu.'),
  LN('night', 'ఒక రాత్రి, అప్సరస ఊర్వశి, అతని గదికి వచ్చింది.', 'Oka raathri, apsarasa *Oorvashi*, athani gadhiki vachindi.'),
  LN('bow', 'కానీ అర్జునుడు, కళ్ళు దించుకుని, ఆమెకి నమస్కారం పెట్టాడు.', 'Kaani Arjunudu, kallu dinchukuni, aameki *namaskaaram* pettaadu.'),
  LN('amma', 'అమ్మా, నువ్వు మా పురువంశానికి తల్లివి. కుంతీ మాద్రీ లాగే, నువ్వు కూడా నాకు తల్లివే.', 'Ammaa, nuvvu maa Puru vamshaaniki *thallivi*. Kunthi Maadri laage, nuvvu kooda naaku thallive.', { who: 'arjuna', gap: 0.4 }),
  LN('pururava', 'ఎందుకంటే ఊర్వశి, అతని పూర్వీకుడు పురూరవుడి భార్య.', 'Endukante Oorvashi, athani poorveekudu *Pururavudi* bhaarya.'),
  LN('curse', 'అయితే, ఆడవాళ్ళ మధ్య, నపుంసకుడిగా, నాట్యం చేస్తూ బతుకు!', 'Ayithe, aadavaalla madhya, *napumsakudi*gaa, naatyam chesthoo bathuku!', { who: 'urvashi', gap: 0.4 }),
  LN('indra', 'ఇక్కడే అసలు ట్విస్ట్. ఇంద్రుడు ఆ శాపాన్ని ఒక్క సంవత్సరానికి తగ్గించి, అదే నీకు వరం అవుతుంది అన్నాడు.', 'Ikkade asalu twist. Indrudu aa shaapaanni okka samvatsaraaniki thagginchi, ade neeku *varam* avuthundi annaadu.', { gap: 0.45 }),
  LN('exile', 'పదమూడో ఏడాది, అజ్ఞాతవాసం. పాండవులు విరాటరాజు కొలువులో దాక్కున్నారు.', 'Padamoodo edaadi, *agnyaathavaasam*. Paandavulu Viraata raaju koluvulo daakkunnaaru.'),
  LN('brihan', 'జడ, గాజులు, చీరతో, అర్జునుడు బృహన్నల అయ్యాడు. రాకుమారి ఉత్తరకి నాట్యం నేర్పాడు.', 'Jada, gaajulu, cheeratho, Arjunudu *Bruhannala* ayyaadu. Raakumaari Uttharaki naatyam nerpaadu.'),
  LN('nobody', 'ప్రపంచంలోనే గొప్ప విలుకాడిని, ఒక్కరూ గుర్తుపట్టలేదు.', 'Prapanchamlone goppa vilukaadini, okkaroo *gurthupattaledu*.'),
  LN('shami', 'కౌరవులు విరాటుడి ఆవుల్ని ఎత్తుకెళ్తుంటే, బృహన్నల జమ్మి చెట్టు మీద దాచిన గాండీవం తీశాడు.', 'Kauravulu Viraatudi aavulni etthukelthunte, Bruhannala jammi chettu meeda daachina *Gaandeevam* theeshaadu.', { gap: 0.45 }),
  LN('reveal', 'ఒక్కడే, భీష్ముడు ద్రోణుడు కర్ణుడిని ఓడించాడు. ఆ శాపమే, పాండవుల అజ్ఞాతవాసాన్ని కాపాడిన కవచం అయింది!', 'Okkade, Bheeshmudu Dronudu Karnudini odinchaadu. Aa shaapame, Paandavula agnyaathavaasaanni kaapaadina *kavacham* ayindi!'),
  LN('cta', 'ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!', 'Inka ilaanti kathala kosam, *follow* avvandi!', { gap: 0.2 }),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };

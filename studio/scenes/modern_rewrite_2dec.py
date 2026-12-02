"""2 Dec 2026: rewrite the 7 queued reels' lines in the MODERN EXPLAINER style (same line ids = same shots, same facts/sources),
narrated by Gemini voice Algenib. Run from the repo root: python3 studio/scenes/modern_rewrite_2dec.py"""
import json, re, sys

R = {
'brahmarh': [
 ('hook', 'సృష్టి మొత్తం చేసింది బ్రహ్మ. కానీ ఆయనకి దాదాపు గుడులే లేవు. ఎందుకో తెలుసా?', 'Srushti mottham chesindi Brahma. Kaani aayanaki daadaapu *gudule* levu. Enduko thelusaa?'),
 ('lotus', 'పద్మ పురాణం ప్రకారం, కథ ఒక తామర పువ్వుతో మొదలవుతుంది. బ్రహ్మ చేతిలోంచి అది భూమి మీద పడింది.', '*Padma Puraanam* prakaaram, katha oka thaamara puvvutho modalavuthundi. Brahma chethilonchi adi bhoomi meeda padindi.'),
 ('lake', 'అది పడిన చోట ఒక సరస్సు పుట్టింది. అదే ఇప్పటి పుష్కర్.', 'Adi padina chota oka sarassu puttindi. Ade ippati *Pushkar*.'),
 ('yagna', 'అక్కడ బ్రహ్మ ఒక పెద్ద యజ్ఞం మొదలుపెట్టాడు. దేవతలంతా వచ్చేశారు.', 'Akkada Brahma oka pedda *yagnam* modalupettaadu. Devathalantha vachesaaru.'),
 ('late', 'కానీ ఇక్కడే చిక్కు. యజ్ఞంలో భార్య పక్కన ఉండాలి. బ్రహ్మ భార్య సావిత్రి ఇంకా రాలేదు.', 'Kaani ikkade *chikku*. Yagnamlo bhaarya pakkana undaali. Brahma bhaarya Saavithri inka raaledu.'),
 ('time', 'ముహూర్తం దాటిపోతోంది. అందుకే బ్రహ్మ, గాయత్రి అనే అమ్మాయిని అక్కడికక్కడే పెళ్ళి చేసుకున్నాడు.', 'Muhoortham daatipothondi. Anduke Brahma, *Gaayathri* ane ammaayini akkadikakkade pelli chesukunnaadu.'),
 ('arrive', 'యజ్ఞం మొదలైంది. అప్పుడే సావిత్రి వచ్చింది. చూస్తే, తన స్థానంలో ఇంకొకరు కూర్చుని ఉన్నారు!', 'Yagnam modalaindi. Appude Saavithri vachindi. Chooste, thana sthaanamlo *inkokaru* koorchuni unnaaru!'),
 ('curse', 'కోపంతో శపించింది. ఈ పుష్కర్ లో తప్ప, భూమి మీద ఎక్కడా నిన్ను ఎవరూ పూజించరు!', 'Kopamtho shapinchindi. Ee Pushkar lo thappa, bhoomi meeda *ekkadaa* ninnu evaru poojincharu!'),
 ('hill', 'ఆ తర్వాత సావిత్రి దగ్గర్లోని కొండ మీదకి వెళ్ళిపోయింది. ఆ కొండ మీద ఇప్పటికీ సావిత్రి గుడి ఉంది.', 'Aa tharvaatha Saavithri daggarloni konda meedaki vellipoyindi. Aa konda meeda ippatikee *Saavithri gudi* undi.'),
 ('pillar', 'ఇంకా ఆసక్తికరమైన విషయం ఏంటంటే, శివ పురాణంలో ఇంకో కారణం కూడా ఉంది. అంతులేని ఒక అగ్ని స్తంభం.', 'Inka aasakthikaramaina vishayam entante, *Shiva Puraanamlo* inko kaaranam kooda undi. Anthuleni oka agni sthambham.'),
 ('race', 'దాని చివర ఎవరు ముందు కనుక్కుంటారో అని, బ్రహ్మ పైకి, విష్ణువు కిందకి బయల్దేరారు.', 'Daani chivara evaru mundu kanukkuntaaro ani, Brahma *paiki*, Vishnuvu kindaki bayaldeeraaru.'),
 ('lie', 'బ్రహ్మకి చివర దొరకలేదు. కానీ చూశాను అని అబద్ధం చెప్పాడు. దానికి మొగలి పువ్వు సాక్ష్యం!', 'Brahmaki chivara dorakaledu. Kaani choosaanu ani *abaddham* cheppaadu. Daaniki mogali puvvu saakshyam!'),
 ('shiva', 'శివుడికి కోపం వచ్చింది. ఇక నుంచి నీకు పూజలు ఉండవు అన్నాడు.', 'Shivudiki kopam vachindi. Ika nunchi neeku *poojalu* undavu annaadu.'),
 ('today', 'అంటే రెండు కథలూ ఒకటే చెప్తున్నాయి. అందుకే రాజస్థాన్ లోని పుష్కర్ బ్రహ్మ ఆలయం అంత ప్రత్యేకం.', 'Ante rendu kathaloo okate chepthunnaayi. Anduke Rajasthan loni *Pushkar* Brahma aalayam antha prathyekam.'),
 ('cta', 'ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!', 'Inka ilaanti kathala kosam, *follow* avvandi!'),
],
'ashwatthamarh': [
 ('hook', 'అశ్వత్థామ ఇప్పటికీ బతికే ఉన్నాడని చాలా మంది నమ్ముతారు. కానీ మహాభారతం నిజంగా ఏం చెప్తుందో తెలుసా?', 'Ashwatthaama ippatikee bathike unnaadani chaalaa mandi nammuthaaru. Kaani Mahaabhaaratham *nijamgaa* em chepthundo thelusaa?'),
 ('who', 'అతను ద్రోణాచార్యుడి కొడుకు. పుట్టినప్పుడే నుదుటి మీద ఒక మణితో పుట్టాడు.', 'Athanu Dronaachaaryudi koduku. Puttinappude nuduti meeda oka *manitho* puttaadu.'),
 ('gem', 'ఆ మణి ఉన్నంత వరకు ఆకలి, దప్పిక, భయం, ఏవీ అతన్ని ఏమీ చేయలేవు.', 'Aa mani unnantha varaku aakali, dappika, *bhayam*, evee athanni emee cheyalevu.'),
 ('rage', 'యుద్ధంలో తండ్రిని మోసంతో చంపారు. దుర్యోధనుడు కూడా పడిపోయాడు. అశ్వత్థామ లోపల రగిలిపోతున్నాడు.', 'Yuddhamlo thandrini mosamtho champaaru. Duryodhanudu kooda padipoyaadu. Ashwatthaama lopala *ragilipothunnaadu*.'),
 ('owl', 'ఆ రాత్రి ఒక మర్రి చెట్టు కింద కూర్చున్నాడు. అప్పుడే ఒక గుడ్లగూబ, నిద్రపోతున్న కాకుల మీద దాడి చేయడం చూశాడు.', 'Aa raathri oka marri chettu kinda koorchunnaadu. Appude oka *gudlagooba*, nidrapothunna kaakula meeda daadi cheyadam choosaadu.'),
 ('raid', 'అదే ఐడియా! చీకట్లో పాండవ శిబిరంలోకి దూరి, నిద్రపోతున్న ద్రౌపది కొడుకులను చంపేశాడు.', 'Ade *idea*! Cheekatlo Paandava shibiramloki doori, nidrapothunna Draupadi kodukulanu champesaadu.'),
 ('chase', 'పాండవులు వెంటాడారు. తప్పించుకోలేక, అశ్వత్థామ బ్రహ్మశిర అస్త్రం వదిలాడు!', 'Paandavulu ventaadaaru. Thappinchukoleka, Ashwatthaama *Brahmashira* asthram vadilaadu!'),
 ('clash', 'అర్జునుడు కూడా అదే అస్త్రం వేశాడు. రెండూ ఢీకొంటే లోకమే కాలిపోయేలా ఉంది.', 'Arjunudu kooda ade asthram veshaadu. Rendoo dheekonte *lokame* kaalipoyelaa undi.'),
 ('recall', 'ఇక్కడే ట్విస్ట్. వ్యాసుడు ఆపమన్నాడు. అర్జునుడు తన అస్త్రాన్ని వెనక్కి తీసుకున్నాడు. కానీ అశ్వత్థామకు అది తెలియదు.', 'Ikkade *twist*. Vyaasudu aapamannaadu. Arjunudu thana asthraanni venakki theesukunnaadu. Kaani Ashwatthaamaku adi theliyadu.'),
 ('womb', 'అందుకే దాన్ని ఉత్తర గర్భం వైపు మళ్ళించాడు.', 'Anduke daanni *Uttara* garbham vaipu mallinchaadu.'),
 ('curse', 'కృష్ణుడు శపించాడు. మూడు వేల ఏళ్ళు ఒంటరిగా, గాయాలతో, ఈ భూమి మీద తిరుగుతావు!', 'Krishnudu shapinchaadu. *Moodu vela* yellu ontarigaa, gaayaalatho, ee bhoomi meeda thiruguthaavu!'),
 ('gemloss', 'నుదుటి మీది మణిని తీసి ద్రౌపదికి ఇచ్చారు. మిగిలింది, ఎప్పటికీ మానని ఒక గాయం.', 'Nuduti meedi manini theesi Draupadiki ichaaru. Migilindi, eppatikee *maanani* oka gaayam.'),
 ('belief', 'మహాభారతం సౌప్తిక పర్వం చెప్పేది ఈ శాపం వరకే. అతను ఇప్పటికీ బతికే ఉన్నాడు అనేది మాత్రం, తర్వాత వచ్చిన నమ్మకం.', 'Mahaabhaaratham *Sauptika parvam* cheppedi ee shaapam varake. Athanu ippatikee bathike unnaadu anedi maathram, tharvaatha vachina nammakam.'),
 ('cta', 'ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!', 'Inka ilaanti kathala kosam, *follow* avvandi!'),
],
'gandharirh': [
 ('hook', 'కళ్ళు బాగానే ఉన్నాయి. అయినా ఒక రాణి జీవితాంతం కళ్ళకు గంతలు కట్టుకుంది. ఎందుకో తెలుసా?', 'Kallu baagaane unnaayi. Ainaa oka raani jeevithaantham kallaku *ganthalu* kattukundi. Enduko thelusaa?'),
 ('who', 'ఆమె గాంధార దేశపు రాకుమారి, గాంధారి. శివుడికి పెద్ద భక్తురాలు.', 'Aame Gaandhaara deshapu raakumaari, *Gaandhaari*. Shivudiki pedda bhakthuraalu.'),
 ('boon', 'శివుడి వరంతో, ఆమెకు వంద మంది కొడుకులు పుడతారని తెలిసింది.', 'Shivudi varamtho, aameku *vanda* mandi kodukulu pudathaarani thelisindi.'),
 ('prop', 'ఆ విషయం విని, భీష్ముడు హస్తినాపురం నుంచి పెళ్ళి సంబంధం పంపాడు.', 'Aa vishayam vini, *Bheeshmudu* Hasthinaapuram nunchi pelli sambandham pampaadu.'),
 ('blind', 'కానీ ఇక్కడే షాక్. పెళ్ళికొడుకు ధృతరాష్ట్రుడు. పుట్టుకతోనే కళ్ళు లేవు!', 'Kaani ikkade *shock*. Pellikoduku Dhrutharaashtrudu. Puttukathone kallu levu!'),
 ('quiet', 'ఆ మాట విన్న గాంధారి, ఒక్క క్షణం ఏమీ మాట్లాడలేదు.', 'Aa maata vinna Gaandhaari, okka kshanam emee *maatlaadaledu*.'),
 ('cloth', 'తర్వాత ఒక గుడ్డని ఎన్నో మడతలు పెట్టి, తన కళ్ళకు గట్టిగా కట్టేసుకుంది.', 'Tharvaatha oka guddani enno madathalu petti, thana kallaku *gattigaa* kattesukundi.'),
 ('why', 'మహాభారతం ప్రకారం, ఆమె ఆలోచన ఒక్కటే. భర్తకు లేని చూపు నాకెందుకు? ఆయన్ని మించి నేను ఉండకూడదు.', 'Mahaabhaaratham prakaaram, aame aalochana okkate. Bharthaku leni *choopu* naakenduku? Aayanni minchi nenu undakoodadu.'),
 ('years', 'అలా ఎన్నో ఏళ్ళు, తన పిల్లల ముఖాలు కూడా ఆమె చూడలేదు.', 'Alaa enno yellu, thana pillala *mukhaalu* kooda aame choodaledu.'),
 ('war', 'కురుక్షేత్ర యుద్ధంలో, ఆ వంద మంది కొడుకులూ చనిపోయారు.', 'Kurukshethra yuddhamlo, aa vanda mandi kodukuloo *chanipoyaaru*.'),
 ('toe', 'ఇంకా షాకింగ్ విషయం ఏంటంటే, కోపంతో గంతల కింద నుంచి ధర్మరాజు కాలి వేళ్ళను ఒక్కసారి చూసింది. ఆ గోళ్ళు నల్లగా మాడిపోయాయి!', 'Inka shocking vishayam entante, kopamtho ganthala kinda nunchi Dharmaraaju kaali vellanu okkasaari choosindi. Aa *gollu* nallagaa maadipoyaayi!'),
 ('curse', 'కృష్ణుడిని కూడా శపించింది. ముప్పై ఆరు ఏళ్ళలో, నీ వంశం కూడా ఇలాగే నాశనం అవుతుంది!', 'Krishnudini kooda *shapinchindi*. Muppai aaru yellalo, nee vamsham kooda ilaage naasanam avuthundi!'),
 ('end', 'భర్త కోసం చూపునే వదిలేసింది. కానీ ఆమె ఒక్క చూపు ఎంత శక్తివంతమో, ఆ రోజే అందరికీ తెలిసింది.', 'Bhartha kosam choopune vadilesindi. Kaani aame okka choopu entha *shakthivanthamo*, aa roje andarikee thelisindi.'),
 ('cta', 'ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!', 'Inka ilaanti kathala kosam, *follow* avvandi!'),
],
'narasimha1rh': [
 ('hook', 'దేవుడు కూడా చంపలేనంత వరం సంపాదించిన రాక్షసుడు ఒకడు ఉన్నాడు. అదెలా సాధ్యమైందో తెలుసా?', 'Devudu kooda champalenantha *varam* sampaadinchina raakshasudu okadu unnaadu. Adelaa saadhyamaindo thelusaa?'),
 ('who', 'అతనే హిరణ్యకశిపుడు. భాగవతం ప్రకారం, అతని తమ్ముడు హిరణ్యాక్షుడిని, విష్ణువు వరాహ అవతారంలో చంపాడు.', 'Athane *Hiranyakashipudu*. Bhaagavatham prakaaram, athani thammudu Hiranyaakshudini, Vishnuvu Varaaha avathaaramlo champaadu.'),
 ('vow', 'ప్రతీకారం తీర్చుకోవాలి. అందుకే మందర పర్వతం మీద ఘోరమైన తపస్సు మొదలుపెట్టాడు.', '*Pratheekaaram* theerchukovaali. Anduke Mandara parvatham meeda ghoramaina thapassu modalupettaadu.'),
 ('tapas', 'ఒంటి కాలి మీద నిలబడి, ఏళ్ళ తరబడి, కొంచెం కూడా కదలకుండా.', 'Onti kaali meeda nilabadi, yella tharabadi, konchem kooda *kadalakundaa*.'),
 ('anthill', 'ఎంతలా అంటే, అతని శరీరం మీద పుట్ట కట్టింది. చీమలు అతని మాంసాన్నే తినేశాయి!', 'Enthalaa ante, athani shareeram meeda *putta* kattindi. Cheemalu athani maamsaanne thinesaayi!'),
 ('heat', 'ఆ తపస్సు వేడికి లోకాలన్నీ కాలిపోతున్నాయి. దేవతలు భయపడిపోయారు.', 'Aa thapassu *vediki* lokaalanni kaalipothunnaayi. Devathalu bhayapadipoyaaru.'),
 ('brahma', 'బ్రహ్మ దేవుడు వచ్చి, కమండలంలోని నీళ్ళు చల్లాడు. అతని శరీరం మళ్ళీ బంగారంలా మెరిసింది.', '*Brahma* devudu vachi, kamandalamloni neellu challaadu. Athani shareeram malli bangaaramlaa merisindi.'),
 ('ask', 'ఇక్కడే అతని తెలివి చూడండి. ఒక్కో దారి మూసేస్తూ వరం అడిగాడు.', 'Ikkade athani *thelivi* choodandi. Okko daari moosesthoo varam adigaadu.'),
 ('b1', 'మనిషి వల్ల కానీ, జంతువు వల్ల కానీ, నాకు చావు రాకూడదు.', 'Manishi valla kaani, *janthuvu* valla kaani, naaku chaavu raakoodadu.'),
 ('b2', 'ఇంట్లో కానీ, బయట కానీ. పగలు కానీ, రాత్రి కానీ.', 'Intlo kaani, bayata kaani. *Pagalu* kaani, raathri kaani.'),
 ('b3', 'భూమి మీద కానీ, ఆకాశంలో కానీ. ఏ ఆయుధంతోనూ నేను చావకూడదు.', 'Bhoomi meeda kaani, aakaashamlo kaani. Ye *aayudhamthonoo* nenu chaavakoodadu.'),
 ('granted', 'బ్రహ్మ తథాస్తు అన్నాడు. ఆ క్షణం నుంచి, మూడు లోకాలూ అతని కాళ్ళ కిందే.', 'Brahma *thathaasthu* annaadu. Aa kshanam nunchi, moodu lokaaloo athani kaalla kinde.'),
 ('throne', 'ఇంద్రుడి సింహాసనం లాక్కున్నాడు. ఇక నేనే దేవుడిని అని ప్రకటించాడు.', 'Indrudi simhaasanam laakkunnaadu. Ika *nene* devudini ani prakatinchaadu.'),
 ('twist', 'కానీ అసలు ట్విస్ట్ ఏంటంటే, అతని సొంత ఇంట్లోనే ఒక చిన్న పిల్లాడు, విష్ణువు పేరు జపిస్తున్నాడు!', 'Kaani asalu twist entante, athani sontha intlone oka chinna pillaadu, *Vishnuvu* peru japisthunnaadu!'),
 ('cta', 'మిగతా కథ రేపు Part 2 లో, ఫాలో అవ్వండి!', 'Migathaa katha repu *Part 2* lo, follow avvandi!'),
],
'narasimha2rh': [
 ('recap', 'నిన్న చూశాం. హిరణ్యకశిపుడికి దాదాపు చావే లేని వరం వచ్చింది. మరి అతని కొడుకే విష్ణు భక్తుడు ఎలా అయ్యాడు?', 'Ninna choosaam. Hiranyakashipudiki daadaapu *chaave* leni varam vachindi. Mari athani koduke Vishnu bhakthudu elaa ayyaadu?'),
 ('kayadhu', 'అతను తపస్సులో ఉన్నప్పుడు, ఇంద్రుడు అతని భార్య కయాధును ఎత్తుకెళ్ళాడు.', 'Athanu thapassulo unnappudu, Indrudu athani bhaarya *Kayaadhunu* etthukellaadu.'),
 ('narada', 'నారదుడు ఆమెను కాపాడి, తన ఆశ్రమంలో ఉంచాడు. అప్పుడు ఆమె గర్భవతి.', '*Naaradudu* aamenu kaapaadi, thana aashramamlo unchaadu. Appudu aame garbhavathi.'),
 ('womb', 'ఇక్కడే ఆసక్తికరమైన విషయం. నారదుడు చెప్పిన విష్ణు కథలన్నీ, కడుపులో ఉన్న బిడ్డ విన్నాడు. ఆ బిడ్డే ప్రహ్లాదుడు!', 'Ikkade aasakthikaramaina vishayam. Naaradudu cheppina Vishnu kathalanni, kadupulo unna bidda vinnaadu. Aa bidde *Prahlaadudu*!'),
 ('school', 'గురుకులంలో గురువులు ఏం నేర్పినా, ప్రహ్లాదుడు చెప్పేది ఒక్కటే. నారాయణ!', 'Gurukulamlo guruvulu em nerpinaa, Prahlaadudu cheppedi okkate. *Naaraayana*!'),
 ('lap', 'ఒక రోజు తండ్రి ఒడిలో కూర్చోబెట్టుకుని అడిగాడు. నాన్నా, నువ్వు నేర్చుకున్నదాంట్లో బెస్ట్ విషయం ఏంటి?', 'Oka roju thandri odilo koorchobettukuni adigaadu. Naannaa, nuvvu nerchukunnadaantlo *best* vishayam enti?'),
 ('answer', 'విష్ణువుని నమ్మడమే అన్నిటికంటే గొప్ప విద్య, నాన్నా!', '*Vishnuvuni* nammadame annitikante goppa vidya, naannaa!'),
 ('rage', 'తన శత్రువు పేరు, సొంత కొడుకు నోట్లో! హిరణ్యకశిపుడు అరిచాడు. వీడిని చంపేయండి!', 'Thana shathruvu peru, sontha koduku notlo! Hiranyakashipudu arichaadu. Veedini *champeyandi*!'),
 ('spears', 'రాక్షసులు శూలాలతో పొడిచారు. ఒక్క గాయం కూడా కాలేదు!', 'Raakshasulu shoolaalatho podichaaru. Okka *gaayam* kooda kaaledu!'),
 ('eleph', 'పెద్ద ఏనుగులతో తొక్కించారు. విషపు పాములతో కాటు వేయించారు.', 'Pedda *enugulatho* thokkinchaaru. Vishapu paamulatho kaatu veyinchaaru.'),
 ('cliff', 'కొండ మీద నుంచి తోసేశారు. విషం పెట్టారు. మంటల్లో పడేశారు.', 'Konda meeda nunchi thosesaaru. *Visham* pettaaru. Mantallo padesaaru.'),
 ('safe', 'ప్రతిసారీ ప్రహ్లాదుడు నవ్వుతూనే, నారాయణ నామం జపిస్తూనే ఉన్నాడు.', 'Prathisaaree Prahlaadudu *navvuthoone*, Naaraayana naamam japisthoone unnaadu.'),
 ('fear', 'మొదటిసారి హిరణ్యకశిపుడికి భయం వేసింది. అసలు వీడి బలం ఎక్కడి నుంచి వస్తోంది?', 'Modatisaari Hiranyakashipudiki *bhayam* vesindi. Asalu veedi balam ekkadi nunchi vasthondi?'),
 ('cta', 'మిగతా కథ రేపు Part 3 లో, ఫాలో అవ్వండి!', 'Migathaa katha repu *Part 3* lo, follow avvandi!'),
],
'narasimha3rh': [
 ('recap', 'నిన్న చూశాం. ఎన్ని చేసినా ప్రహ్లాదుడు చావలేదు. ఈ రోజు, ఆ వరంలోని ప్రతి లొసుగూ బయటపడుతుంది.', 'Ninna choosaam. Enni chesinaa *Prahlaadudu* chaavaledu. Ee roju, aa varamloni prathi losugoo bayatapaduthundi.'),
 ('roar', 'హిరణ్యకశిపుడు గర్జించాడు. ఎవరి బలం చూసుకుని, నువ్వు నన్ను ఎదిరిస్తున్నావు?', 'Hiranyakashipudu *garjinchaadu*. Evari balam choosukuni, nuvvu nannu edhiristhunnaavu?'),
 ('every', 'నారాయణుడు అంతటా ఉన్నాడు నాన్నా. నీలో, నాలో, అన్నిటిలో.', 'Naaraayanudu *anthataa* unnaadu naannaa. Neelo, naalo, annitilo.'),
 ('pillar', 'అయితే, ఈ స్తంభంలో ఉన్నాడా?', 'Aithe, ee *sthambhamlo* unnaadaa?'),
 ('yes', 'ఉన్నాడు నాన్నా!', '*Unnaadu* naannaa!'),
 ('strike', 'కోపంతో ఆ స్తంభాన్ని గట్టిగా కొట్టాడు.', 'Kopamtho aa sthambhaanni *gattigaa* kottaadu.'),
 ('burst', 'స్తంభం పగిలింది. భయంకరమైన గర్జనతో నరసింహుడు బయటకు వచ్చాడు!', 'Sthambham pagilindi. Bhayankaramaina garjanatho *Narasimhudu* bayataku vachaadu!'),
 ('door', 'ఇప్పుడు ఆ వరాన్ని చూడండి. మనిషీ కాదు, జంతువూ కాదు. అతన్ని ఎత్తుకుని గుమ్మం దగ్గరకు తీసుకెళ్ళాడు.', 'Ippudu aa varaanni choodandi. Manishee kaadu, janthuvoo kaadu. Athanni etthukuni *gummam* daggaraku theesukellaadu.'),
 ('dusk', 'ఇంట్లోనూ కాదు, బయటా కాదు. సరిగ్గా సంధ్యా సమయం. పగలూ కాదు, రాత్రీ కాదు.', 'Intlonoo kaadu, bayataa kaadu. Sarigga *sandhyaa* samayam. Pagaloo kaadu, raathree kaadu.'),
 ('lap', 'తన ఒడిలో పడుకోబెట్టాడు. భూమీ కాదు, ఆకాశమూ కాదు.', 'Thana *odilo* padukobettaadu. Bhoomee kaadu, aakaashamoo kaadu.'),
 ('nails', 'ఏ ఆయుధమూ కాదు. తన గోళ్ళతోనే హిరణ్యకశిపుడిని చీల్చేశాడు!', 'Ye aayudhamoo kaadu. Thana *gollathone* Hiranyakashipudini cheelchesaadu!'),
 ('calm', 'ఆ కోపాన్ని దేవతలు కూడా తగ్గించలేకపోయారు. చివరికి చిన్న ప్రహ్లాదుడే వెళ్ళి, ఆయన పాదాల దగ్గర కూర్చున్నాడు.', 'Aa kopaanni devathalu kooda thagginchalekapoyaaru. Chivariki chinna *Prahlaadude* velli, aayana paadaala daggara koorchunnaadu.'),
 ('soft', 'స్వామి తన చేయి అతని తల మీద పెట్టాడు. కోపం కరిగి, కరుణగా మారింది.', 'Swaami thana cheyi athani thala meeda pettaadu. Kopam karigi, *karunagaa* maarindi.'),
 ('end', 'అంటే, నిజమైన భక్తి ఉంటే, దేవుడు స్తంభంలో నుంచి కూడా వస్తాడు.', 'Ante, nijamaina *bhakthi* unte, devudu sthambhamlo nunchi kooda vasthaadu.'),
 ('cta', 'ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!', 'Inka ilaanti kathala kosam, *follow* avvandi!'),
],
'shakunirh': [
 ('hook', 'శకుని, సొంత మేనల్లుళ్ళ వంశాన్నే నాశనం చేశాడు. ఎందుకు? దీని వెనక ఒక చీకటి కథ ఉంది.', 'Shakuni, sontha menallulla *vamshaanne* naasanam chesaadu. Enduku? Deeni venaka oka cheekati katha undi.'),
 ('truth', 'కానీ ముందు ఒక నిజం. వ్యాస మహాభారతంలో శకుని, దుర్యోధనుడి మేనమామ, అతనికి దగ్గరి మనిషి మాత్రమే.', 'Kaani mundu oka *nijam*. Vyaasa Mahaabhaarathamlo Shakuni, Duryodhanudi menamaama, athaniki daggari manishi maathrame.'),
 ('folk', 'ప్రతీకారం కథ మాత్రం, తర్వాత వచ్చిన జానపద కథల్లో ఉంది.', 'Pratheekaaram katha maathram, tharvaatha vachina *jaanapada* kathallo undi.'),
 ('goat', 'ఆ కథ ప్రకారం, గాంధారి జాతకంలో దోషం ఉందని, ముందు ఆమెకు ఒక మేకతో పెళ్ళి చేశారు.', 'Aa katha prakaaram, Gaandhaari jaathakamlo *dosham* undani, mundu aameku oka mekatho pelli chesaaru.'),
 ('prison', 'అది తెలిశాక, గాంధార రాజు సుబలుడిని, అతని కొడుకులందరినీ చీకటి చెరసాలలో వేశారు.', 'Adi thelisaaka, Gaandhaara raaju Subaludini, athani kodukulandarinee cheekati *cherasaalalo* vesaaru.'),
 ('rice', 'రోజుకు అందరికీ కలిపి, ఒక్క గుప్పెడు అన్నం మాత్రమే!', 'Rojuku andarikee kalipi, okka *guppedu* annam maathrame!'),
 ('choose', 'అందరూ బతకలేరు. అందుకే అందరిలో తెలివైన శకునికే ఆ అన్నం పెట్టారు.', 'Andaroo brathakaleru. Anduke andarilo thelivaina *Shakunike* aa annam pettaaru.'),
 ('die', 'ఒక్కొక్కరుగా, అన్నలందరూ అతని కళ్ళ ముందే చనిపోయారు.', 'Okkokkarugaa, annalandaroo athani kalla munde *chanipoyaaru*.'),
 ('leg', 'తండ్రి శకుని కాలు విరగ్గొట్టాడు. ఈ కుంటితనం, మన అవమానాన్ని నీకు రోజూ గుర్తు చేయాలి!', 'Thandri Shakuni kaalu viraggottaadu. Ee *kuntithanam*, mana avamaanaanni neeku roju gurthu cheyaali!'),
 ('bones', 'ఇంకా షాకింగ్ విషయం ఏంటంటే, తండ్రి చెప్పాడు. నేను చనిపోయాక, నా ఎముకలతో పాచికలు చేసుకో. అవి నువ్వు చెప్పినట్టే పడతాయి!', 'Inka shocking vishayam entante, thandri cheppaadu. Nenu chanipoyaaka, naa *emukalatho* paachikalu chesuko. Avi nuvvu cheppinatte padathaayi!'),
 ('game', 'ఆ పాచికలతోనే జూదంలో పాండవుల రాజ్యం గెలిచాడు. ఆ ఆటే కురుక్షేత్రానికి దారి తీసింది.', 'Aa paachikalathone joodamlo Paandavula raajyam gelichaadu. Aa aate *Kurukshethraaniki* daari theesindi.'),
 ('end', 'అంటే జానపద కథ ప్రకారం, కౌరవులకు దగ్గరగా ఉంటూనే, వాళ్ళ వినాశనానికి కారణమయ్యాడు శకుని.', 'Ante jaanapada katha prakaaram, Kauravulaku daggaragaa untoone, vaalla *vinaashanaaniki* kaaranamayyaadu Shakuni.'),
 ('cta', 'ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!', 'Inka ilaanti kathala kosam, *follow* avvandi!'),
],
}

LNRE = re.compile(r'''^(\s*LN\()(['"])(\w+)\2,\s*(['"])(.*?)\4,\s*(['"])(.*?)\6(.*)$''')
if __name__ == '__main__':
    only = sys.argv[1:] or list(R)
    for scene in only:
        p = f'studio/scenes/stb_{scene}_te_lines.js'; src = open(p).read().split('\n'); new = dict((i, (o, t)) for i, o, t in R[scene]); seen = []
        for k, line in enumerate(src):
            m = LNRE.match(line)
            if not m: continue
            lid = m.group(3); assert lid in new, (scene, lid); o, t = new[lid]; seen.append(lid)
            src[k] = f'{m.group(1)}{json.dumps(lid)}, {json.dumps(o, ensure_ascii=False)}, {json.dumps(t, ensure_ascii=False)}{m.group(8)}'
        assert seen == [i for i, _, _ in R[scene]], (scene, seen)
        out = '\n'.join(src).replace("Narrator = Maddy's cloned voice (maddy2_te2).", 'Narrator = Gemini TTS voice Algenib (one take), MODERN EXPLAINER rewrite 2 Dec 2026.')
        open(p, 'w').write(out)
        json.dump({'engine': 'gemini', 'voice': 'Algenib', 'jobs': [{'text': o, 'file': f'{k:02d}.wav'} for k, (_, o, _) in enumerate(R[scene], 1)]},
                  open(f'studio/voices/stb_{scene}_te.json', 'w'), ensure_ascii=False, indent=1)
        print('ok', scene, len(seen), 'lines', sum(len(o) for _, o, _ in R[scene]), 'chars')

/* TravelTropia – trip-guide knowledge (loaded after data.js, before script.js)
   Real places, prices (EUR), transport legs, activities and "what you need" info.
   Researched Dec 2026 – indicative, always confirm before booking.            */

/* ---------- Curated places: [name, lat, lng, tags, "highlight|highlight"] ---------- */
Object.assign(CITY_DATA,{
MN:[["Ulaanbaatar",47.918,106.917,"chf","Gandan Monastery morning chanting|Chinggis Khaan National Museum|Sükhbaatar Square & Government Palace|Zaisan Memorial viewpoint|Bogd Khan Palace Museum|Tumen Ekh folk show with throat singing|Naran Tuul (Black) Market"],
 ["Terelj National Park",47.92,107.43,"o","Turtle Rock|Hike to Aryabal Meditation Temple|Chinggis Khaan Equestrian Statue (Tsonjin Boldog)|Visit a nomadic herder family|Stargazing at the ger camp"],
 ["Khustai National Park",47.70,105.88,"o","Spot wild takhi (Przewalski's) horses at dusk|Steppe hike in Khustai National Park|Takhi visitor centre"],
 ["Kharkhorin",47.197,102.823,"ho","Erdene Zuu Monastery|Kharkhorum Museum|Orkhon Valley & waterfall day trip|Turtle rock of ancient Karakorum"],
 ["Elsen Tasarkhai (Mini Gobi)",47.36,103.69,"o","Camel ride on the Elsen Tasarkhai dunes|Sunset over the sand dunes|Visit a camel-herding family"],
 ["Gobi (Dalanzadgad)",43.57,104.43,"o","Khongoryn Els singing sand dunes|Yolyn Am ice gorge hike|Bayanzag Flaming Cliffs (dinosaur fossils)|Camel trek with a herder family"],
 ["Khövsgöl Lake",50.44,100.16,"o","Hike along the shore of Lake Khövsgöl|Kayak on Lake Khövsgöl|Ride to a reindeer-herder camp (multi-day)"]],
KZ:[["Astana",51.128,71.43,"chn","Baiterek Tower viewpoint|Khan Shatyr|Hazrat Sultan Mosque|Palace of Peace and Reconciliation|Nur Alem sphere at the EXPO site|National Museum of Kazakhstan|Beshbarmak dinner at a Kazakh restaurant"],
 ["Burabay",53.083,70.30,"ow","Lake Burabay & Zhumbaktas rock|Hike up Mount Bolektau|Boat trip on Lake Burabay|Blue Bay & Okzhetpes rock viewpoint"],
 ["Almaty",43.238,76.946,"cfos","Medeu & Shymbulak cable car|Big Almaty Lake|Kok-Tobe hill cable car|Zenkov Cathedral & Panfilov Park|Green Bazaar food walk|Arasan Baths"],
 ["Charyn Canyon",43.35,79.08,"o","Hike the Valley of Castles in Charyn Canyon|Picnic by the Charyn river"],
 ["Kolsai Lakes",42.98,78.33,"o","Kolsai Lakes hike|Kaindy sunken-forest lake"],
 ["Turkistan",43.30,68.25,"h","Mausoleum of Khoja Ahmed Yasawi|Karavan-Saray evening light show|Ruins of ancient Sauran"]]
});
/* Price index (EUR): coffee, cheap meal, dinner for two, beer, water 1.5 l, transit, taxi ~5 km, 3★ hotel, hostel bed, museum */
Object.assign(PRICES,{MN:[2.2,5,28,1.8,.7,.2,4,65,11,6],KZ:[2.1,8,34,1.5,.6,.4,4,70,13,4]});
Object.assign(SAFETY,{
 MN:[1,["pick","remote"],"Generally safe and welcoming. Watch your bag at Naran Tuul market and on city buses. Outside Ulaanbaatar roads are rough and distances long – travel with a reliable driver.","102 police · 103 ambulance","C/E"],
 KZ:[1,["pick","traffic"],"Generally safe; normal precautions in Almaty and Astana. Use app taxis (Yandex Go) and drive carefully on long, fast highways.","112","C/F"]});
Object.assign(BEST,{MN:"Jun–Sep (Naadam 11–15 Jul)",KZ:"May–Jun · Sep"});
Object.assign(NEIGH,{"Ulaanbaatar":"Around Sükhbaatar Square / Peace Avenue","Astana":"Left bank near Baiterek – or the cheaper right bank","Almaty":"Around Panfilov Park / Abylai Khan Ave","Burabay":"Burabay village by the lake"});
Object.assign(VISA_LINK,{MN:"https://evisa.mn/en",KZ:"https://egov.kz/cms/en/articles/for_foreigners/visa_regime_for_foreigners"});

/* Satellite places: international flights go from the hub airport */
const HUB={"Terelj National Park":"Ulaanbaatar","Khustai National Park":"Ulaanbaatar","Kharkhorin":"Ulaanbaatar","Elsen Tasarkhai (Mini Gobi)":"Ulaanbaatar","Gobi (Dalanzadgad)":"Ulaanbaatar","Khövsgöl Lake":"Ulaanbaatar",
 "Burabay":"Astana","Charyn Canyon":"Almaty","Kolsai Lakes":"Almaty"};
/* Minimum sensible stay (days) for remote places */
const MIN_DAYS={"Gobi (Dalanzadgad)":3,"Khövsgöl Lake":3,"Kharkhorin":2,"Kolsai Lakes":2};

/* ---------- Ground legs between curated places (key = names sorted A|B) ----------
   eur = per person range, car = per vehicle (≤4 people), bus = per person budget option */
const LEGS={
 "Terelj National Park|Ulaanbaatar":{mode:"Driver / camp transfer",em:"🚙",hrs:1.5,car:40,bus:1.5,alt:"Public bus from Peace Avenue ≈ €1.50 (≈ 2 h, a few a day). Most ger camps arrange pick-up from your hotel."},
 "Khustai National Park|Ulaanbaatar":{mode:"Driver",em:"🚙",hrs:2.5,car:80,alt:"No regular bus – book the park's own transfer."},
 "Kharkhorin|Ulaanbaatar":{mode:"Driver (or daily bus)",em:"🚙",hrs:6.5,car:170,bus:10,alt:"Daily bus from Dragon bus station ≈ €10, about 7 h."},
 "Elsen Tasarkhai (Mini Gobi)|Ulaanbaatar":{mode:"Driver",em:"🚙",hrs:5,car:140,bus:9,alt:"Kharkhorin bus can drop you on the main road."},
 "Elsen Tasarkhai (Mini Gobi)|Kharkhorin":{mode:"Driver",em:"🚙",hrs:1.5,car:50},
 "Khustai National Park|Terelj National Park":{mode:"Driver",em:"🚙",hrs:3.5,car:110},
 "Gobi (Dalanzadgad)|Ulaanbaatar":{mode:"Domestic flight",em:"✈️",hrs:3.5,eur:[110,180],alt:"Or 9–10 h by road – Gobi tours usually include a driver from UB."},
 "Khövsgöl Lake|Ulaanbaatar":{mode:"Flight to Mörön + 2 h drive",em:"✈️",hrs:4.5,eur:[130,210],alt:"Or 12–14 h by road / overnight bus."},
 "Astana|Burabay":{mode:"Train (Burabay Express)",em:"🚆",hrs:2.6,eur:[6,12],alt:"Daily 11:00 from Astana, back 14:15 – or bus from Saparzhai station (≈ €6, 3.5 h), or a taxi (≈ €70)."},
 "Almaty|Charyn Canyon":{mode:"Driver / day tour",em:"🚙",hrs:3.5,car:110},
 "Almaty|Kolsai Lakes":{mode:"Driver / 2-day tour",em:"🚙",hrs:5,car:140},
 "Charyn Canyon|Kolsai Lakes":{mode:"Driver",em:"🚙",hrs:2.5,car:70},
 "Almaty|Astana":{mode:"Flight (or Talgo night train ≈ 13 h)",em:"✈️",hrs:3.8,eur:[35,95]},
 "Almaty|Turkistan":{mode:"Flight (or night train)",em:"✈️",hrs:3.5,eur:[30,80]},
 "Astana|Turkistan":{mode:"Flight",em:"✈️",hrs:3.8,eur:[35,90]}
};
/* Known flight routes (one way, economy, per person) */
const FLIGHT_ROUTES={
 "Astana|Ulaanbaatar":{eur:[190,330],note:"SCAT Airlines flies direct twice a week (≈ 3½–4½ h) since June 2026 – plan the switch day around it, or connect via Almaty (Hunnu Air)."},
 "Almaty|Ulaanbaatar":{eur:[180,320],note:"Hunnu Air flies direct about 4× a week."}
};
/* Thin routes / few carriers → fares above the distance average */
const AIR_FACTOR={MN:1.7,KZ:1.05,KG:1.2,UZ:1.1,TJ:1.3,TM:1.5,BT:1.8};
/* Countries where long overland legs mean a driver, not a train */
const NO_RAIL=["MN","KG","TJ","IS","BT","NP","LA","BO","PG"];

/* ---------- Things to do ----------
   lvl = comfort price per person by cost level 1..5 (EUR); cc = country specifics
   stay:true → replaces the hotel for the nights at that place                    */
const WANTS={
 horse:{em:"🐎",label:"Horseback riding",re:/horse|riding|gaucho|ranch|equestrian/i,lvl:[0,25,35,55,75,95],item:"Horseback ride with a local guide",dur:"2–3 h",
  cc:{MN:{where:["Terelj National Park","Kharkhorin","Khustai National Park","Khövsgöl Lake"],eur:35,item:"Horseback ride across the steppe with a herder guide",note:"Half day ≈ €30–40 pp, arranged by your ger camp (full day ≈ €55–70). Ask for a Russian/Western saddle – the traditional wooden ones are hard."},
      KZ:{where:["Burabay","Almaty"],eur:20,item:"Horse ride through the pine forest",note:"1–2 h ride from the stables ≈ 8,000–10,000 ₸ per hour (≈ €16–20). Near Almaty, half-day Tien Shan foothill rides cost ≈ €40–60."}},
  pack:["Long, stretchy trousers or riding tights","Ankle boots with a small heel","Sunscreen, sunglasses & a buff against dust"],
  need:["Check your travel insurance covers horse riding – some policies exclude it or need an add-on.","Riding helmet: bring your own or ask the stable – many local stables don't have them."]},
 ger:{em:"⛺",label:"Sleep in a yurt (ger)",stay:true,re:/\bger\b|yurt/i,item:"Night in a ger (yurt) camp",
  cc:{MN:{where:["Terelj National Park","Khustai National Park","Kharkhorin","Elsen Tasarkhai (Mini Gobi)","Gobi (Dalanzadgad)","Khövsgöl Lake"],eur:[25,55,140],meals:true,season:[5,9],note:"Tourist ger camp: shared ger with a wood stove, three meals, shared showers. Nomad-family homestay ≈ €25 pp incl. meals; luxury eco-lodges €120+."},
      KZ:{where:["Burabay","Charyn Canyon","Kolsai Lakes"],eur:[25,45,90],meals:false,season:[5,9],note:"Yurt camps near Burabay and in the Almaty region (Charyn, Kolsai) – summer only, book ahead."},
      KG:{where:[],eur:[20,35,70],meals:true,season:[6,9],note:"Yurt camps at Song-Kul and Issyk-Kul, usually with meals."}},
  pack:["Sleeping-bag liner","Head torch","Wet wipes & toilet paper","Warm layer – nights drop to 5–10 °C even in July","Power bank (electricity can be limited)"],
  need:["Bring cash – rural camps rarely take cards."]},
 hike:{em:"🥾",label:"Hiking",re:/hike|trek|trail|gorge|canyon|glacier|volcano|national park|peak|mount /i,lvl:[0,0,0,0,0,0],item:"Self-guided hike",dur:"half day",
  pack:["Broken-in hiking shoes","Light rain jacket","Refillable water bottle"]},
 desert:{em:"🐪",label:"Desert & camels",re:/dune|desert|camel|gobi|sahara|wadi/i,lvl:[0,20,30,45,60,80],item:"Camel ride in the dunes",dur:"1–2 h",
  cc:{MN:{where:["Elsen Tasarkhai (Mini Gobi)","Gobi (Dalanzadgad)"],eur:15,note:"Camel rides ≈ 40,000–60,000 ₮ per hour with a herder family."}},
  pack:["Scarf to cover your face from sand","Sunglasses"]},
 wildlife:{em:"🦓",label:"Wildlife",re:/safari|wildlife|takhi|whale|dolphin|penguin|gorilla|bear|elephant/i,lvl:[0,35,55,85,110,150],item:"Wildlife-spotting trip",dur:"half day",
  cc:{MN:{where:["Khustai National Park"],eur:20,note:"Park entry + jeep to the takhi herds ≈ €15–25 pp."}},pack:["Binoculars"]},
 culture:{em:"🏛️",label:"Museums & history",re:/museum|monaster|palace|castle|temple|mosque|cathedral|ruins|mausoleum|basilica|fort/i,lvl:[0,5,8,14,18,22],item:"Museum or historic site",dur:"2 h"},
 food:{em:"🍜",label:"Local food & markets",re:/market|food|tasting|bazaar|street food|dinner/i,lvl:[0,8,12,20,30,40],item:"Local food tasting",dur:"2 h"},
 cooking:{em:"👩‍🍳",label:"Cooking class",re:/cooking/i,lvl:[0,20,30,45,60,80],item:"Cooking class with a local",dur:"3 h"},
 wine:{em:"🍷",label:"Wine tasting",re:/wine|vineyard|cellar/i,lvl:[0,15,25,35,45,60],item:"Wine tasting",dur:"2 h"},
 beach:{em:"🏖️",label:"Beach time",re:/beach|cove|lagoon/i,lvl:[0,0,0,0,0,0],item:"Beach afternoon",dur:"half day",pack:["Swimwear","Reef-safe sunscreen"]},
 dive:{em:"🤿",label:"Snorkel or dive",re:/snorkel|dive|diving|reef/i,lvl:[0,35,50,75,95,120],item:"Snorkel or dive trip",dur:"half day",need:["Diving: bring your certification card and log book; don't fly within 18–24 h after diving."]},
 ski:{em:"⛷️",label:"Skiing",re:/ski|slopes|powder/i,lvl:[0,35,45,55,65,80],item:"Ski day (lift pass)",dur:"full day",pack:["Thermals, ski socks & goggles"]},
 spa:{em:"♨️",label:"Spa & hot springs",re:/spa|bath|onsen|thermal|hot spring|sauna/i,lvl:[0,10,20,35,50,70],item:"Spa or hot springs",dur:"2–3 h",pack:["Swimwear & flip-flops"]},
 boat:{em:"⛵",label:"Boat or kayak",re:/boat|cruise|kayak|sail/i,lvl:[0,12,20,35,50,65],item:"Boat or kayak trip",dur:"1–3 h"},
 night:{em:"🎶",label:"Shows & nightlife",re:/show|concert|jazz|throat|club|nightlife/i,lvl:[0,8,15,25,35,45],item:"Evening show",dur:"evening"}
};

/* ---------- Practical "need to know" per country ---------- */
const COUNTRY_INFO={
 MN:{money:"Cards work in Ulaanbaatar hotels, malls and most restaurants; outside the city it's mostly cash. ATMs (Khan, Golomt, TDB) are in UB and provincial centres – take out tugrik before you head into the countryside.",
  sim:"Buy a Unitel or Mobicom SIM at the airport or in town (passport needed) – about €10 for a month of data. Coverage is patchy in the countryside.",
  water:"Don't drink tap water – bottled water is cheap everywhere.",
  health:"Routine vaccines plus hepatitis A. Consider rabies (dogs and horses in the countryside, little care nearby) and tick-borne encephalitis if you hike in the forested north from May to August. Ask your GP or travel clinic 6–8 weeks before.",
  reg:"Tourist stays up to 30 days don't need registration.",time:"UTC+8",
  phrases:"Sain baina uu = hello · Bayarlalaa = thank you",tip:"Tipping isn't expected; 5–10 % for a driver or guide after a tour is appreciated.",
  extra:["Long, bumpy drives: motion-sickness tablets and a buff against dust help.","A small gift for nomad families you visit: fruit, sweets or postcards from home."],
  events:[{m:7,d1:11,d2:15,t:"Naadam festival (11–15 July): wrestling, archery and horse racing – unforgettable, but hotels and ger camps fill up and prices rise. Book early."}],
  season:{ok:[5,9],t:"Most ger camps open mid-May to mid-September; winters reach −25 °C."}},
 KZ:{money:"Cards and phone payments (Kaspi QR) work almost everywhere in cities. Carry some tenge for markets, stables and rural taxis.",
  sim:"Beeline, Kcell or Tele2 at the airport – about €5–8 for a month of data. eSIMs work too.",
  water:"Tap water is treated in Astana and Almaty, but most people drink bottled or boiled water.",
  health:"Routine vaccines plus hepatitis A. Tick-borne encephalitis is a risk in forests and mountains (Burabay, Almaty region) from April to September – use repellent and check for ticks.",
  reg:"Visa-free stays up to 30 days: you're registered automatically when you fly in – keep your entry stamp/slip. Max 90 days in any 180.",time:"UTC+5",
  phrases:"Sálem = hello · Rahmet = thank you (Russian is widely spoken: Spasibo)",tip:"Restaurants often add a 10–15 % service charge.",
  extra:["Download Yandex Go (taxis) and 2GIS (offline maps) before you land."],
  season:{ok:[5,9],t:"Best May–June and September; Astana winters drop to −30 °C."}}
};

/* ---------- Visa rules for the new countries (indicative, checked Dec 2026) ---------- */
(function(){
  const base=visaRule;
  visaRule=function(p,d){
    if(p&&d&&p!==d&&(d==="MN"||d==="KZ")){
      const g=pgroup(p);
      if(d==="KZ"&&g) return ["free","Visa-free up to 30 days (max 90 days in any 180). Passport valid for the whole stay; no separate registration for short stays when you fly in.","KZ"];
      if(d==="MN"){
        if(g==="us") return ["free","Visa-free up to 90 days for US citizens."];
        if(g==="ca") return ["free","Visa-free up to 30 days for Canadian citizens."];
        if(g){const dt=(typeof window!=="undefined"&&window.TT_TRIP_DATE)||new Date().toISOString().slice(0,10);
          if(dt&&dt<"2027-01-01") return ["free","Visa-free up to 30 days for tourism (temporary scheme for EU/UK/AU/NZ passports, valid until 31 Dec 2026).","MN"];
          return ["evisa","The 30-day visa-free scheme for EU/UK/AU/NZ passports ran until 31 Dec 2026 and no 2027 extension had been announced by mid-December 2026. Check evisa.mn – if it wasn't renewed, apply online for a K2 tourist e-visa (≈ 3 working days, passport valid 6+ months).","MN"];}
      }
    }
    return base(p,d);
  };
})();

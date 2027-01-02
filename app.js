/* Vidyavana app: every page feature. Loaded with defer after config.js and anim.js. */
{
/* ---- Anonymous interest counters (DPDP s.9(3): no tracking of individuals) ----
   Only day totals such as "ep-watch-ramayana: 12" are stored: no user id, no device id, no cookies.
   Staff visits are not counted. Rules in firestore.rules accept only the keys listed here, +1..+20 at a time. */
const VV_KEYS=['pp-day','pp-new','pp-back','pp-wk','pp-mo','visit','visit-new','visit-m','visit-d','visit-signed','src-google','src-whatsapp','src-facebook','src-instagram','src-youtube','src-direct','src-other',
 'tab-aaj','tab-pariksha','tab-foundation','tab-sadhana','tab-recite','tab-guru',
 'sub-veda','sub-sanskrit','sub-jyotisha','sub-ganita','sub-ayurveda','sub-yoga','sub-dhanurveda','sub-artha','sub-dharma','sub-itihasa','sub-darshana','sub-kavya','sub-sangeeta','sub-natya','sub-vastu','sub-vrikshayurveda','sub-rasashastra','sub-chitrakala','sub-pakashastra','sub-nauka','quiz-done',
 'ep-read-ramayana','ep-read-mahabharata','ep-read-panchatantra','ep-watch-ramayana','ep-watch-mahabharata','ep-watch-panchatantra','ep-listen-ramayana','ep-listen-mahabharata','ep-listen-panchatantra','ep-done',
 'riddle','pj-card','pj-learn','pj-quiz','pj-myloc','sl-story','sl-riddle','sl-shloka','sl-pj','sl-learn',
 'pf-start','pf-finish','enroll-start','enroll-finish','signin-open','recite-try','sadhana','fnd','mins','stay-1','stay-3','stay-10','stay-30']
 .concat(...['want','int','not'].map(p=>['veda','sanskrit','jyotisha','ganita','ayurveda','yoga','dhanurveda','artha','dharma','itihasa','darshana','kavya','sangeeta','natya','vastu','vrikshayurveda','rasashastra','chitrakala','pakashastra','nauka'].map(x=>p+'-'+x)));
/* Our own phones and computers: opening any page once with ?mine=1 stops counting that browser, ?mine=0 starts it again.
   Robots and test browsers are never counted. window.VV_OFF() is true when this browser must not be counted. */
window.VV_OFF = function () { try { if (window.VV_STATS_TEST) return !!localStorage.getItem('vv2-staff'); return !!localStorage.getItem('vv2-staff') || !!navigator.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent); } catch (e) { return false; } };
(function () { try {
  var u = new URL(location.href), m = u.searchParams.get('mine'); if (m !== '1' && m !== '0') return;
  if (m === '1') localStorage.setItem('vv2-staff', '1'); else localStorage.removeItem('vv2-staff');
  u.searchParams.delete('mine'); history.replaceState(null, '', u.pathname + u.search + u.hash);
  var d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = m === '1' ? 'Done. Your visits from this browser are not counted now.' : 'Visits from this browser are counted again.';
  d.style.cssText = 'position:fixed;left:16px;right:16px;top:84px;z-index:9999;max-width:440px;margin:auto;padding:16px 18px;border-radius:14px;background:#112A22;color:#fff;font:600 17px/1.45 Mukta,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)';
  document.body.appendChild(d); setTimeout(function () { d.remove(); }, 9000);
} catch (e) {} })();
let vvQ={},vvT=null,vvKnown=!window.VV_CLOUD_READY; // vvKnown: we know if this is the Acharya or a guru (set in connect)
try{const o=JSON.parse(localStorage.getItem('vv2-q')||'null');if(o){localStorage.removeItem('vv2-q');vvQ=o}}catch(e){}
// each count is also kept per age group (c = children, t = teens, a = adults), never per person
const vvGrp=()=>{try{const g=(JSON.parse(localStorage.getItem('vv2-prof'))||{}).grp||'';return /^Child/.test(g)?'c':/^Teen/.test(g)?'t':/^Adult/.test(g)?'a':''}catch(e){return ''}};
function vvStat(k){if(!VV_KEYS.includes(k))return;const g=vvGrp();[k].concat(g?[k+'@'+g]:[]).forEach(x=>vvQ[x]=Math.min(20,(vvQ[x]||0)+1));if(!vvT)vvT=setTimeout(vvFlush,8000)}
// active time: one count per minute the page is open and visible; milestones once per visit
setInterval(()=>{if(document.visibilityState!=='visible')return;let m=0;try{m=(+sessionStorage.getItem('vv2-m')||0)+1;sessionStorage.setItem('vv2-m',m)}catch(e){return}
 vvStat('mins');if([1,3,10,30].includes(m))vvStat('stay-'+m)},60000);
function vvFlush(){clearTimeout(vvT);vvT=null;const ks=Object.keys(vvQ);if(!ks.length)return;
 // someone is signed in but we do not know who yet: wait, or keep the counts for the next visit, so the Acharya is never counted
 try{if(!vvKnown&&localStorage.getItem('vv-auth')&&!localStorage.getItem('vv2-staff')){localStorage.setItem('vv2-q',JSON.stringify(vvQ));if(document.visibilityState!=='hidden')vvT=setTimeout(vvFlush,12000);return}localStorage.removeItem('vv2-q')}catch(e){}
 const q=vvQ;vvQ={};
 try{if(typeof staff==='function'&&staff()){localStorage.setItem('vv2-staff','1');return}if(VV_OFF())return}catch(e){}
 if(!/(^|\.)vidyavanagurukul\.in$/.test(location.hostname)&&!window.VV_STATS_TEST)return;
 // sent to Vina's server (Cloudflare), not straight to Firestore, so the database can require App Check
 const U=((window.VV_CONFIG||{}).ai||{}).url;if(!U)return;const url=U.replace(/\/+$/,'')+'/stat',body=JSON.stringify({c:q});
 try{if(!(navigator.sendBeacon&&navigator.sendBeacon(url,new Blob([body],{type:'text/plain'}))))fetch(url,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body}).catch(()=>{})}catch(e){}}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')vvFlush()});addEventListener('pagehide',vvFlush);
// how many people: once a day, week and month for each browser; the browser remembers it, we get only a +1 (same rule as js/vc.js)
(()=>{try{const d=new Date(Date.now()+5.5*36e5),day=d.toISOString().slice(0,10),wk=new Date(d-((d.getUTCDay()+6)%7)*864e5).toISOString().slice(0,10),mo=day.slice(0,7),s=JSON.parse(localStorage.getItem('vv2-c-pp')||'{}');if(s.d===day)return;
 vvStat('pp-day');vvStat(s.d?'pp-back':'pp-new');if(s.w!==wk)vvStat('pp-wk');if(s.m!==mo)vvStat('pp-mo');localStorage.setItem('vv2-c-pp',JSON.stringify({d:day,w:wk,m:mo}))}catch(e){}})();
(()=>{let s=null;try{s=sessionStorage.getItem('vv2-v')}catch(e){}if(s)return;try{sessionStorage.setItem('vv2-v','1')}catch(e){}
 vvStat('visit');vvStat(matchMedia('(max-width:760px)').matches?'visit-m':'visit-d');
 try{if(!localStorage.getItem('vv2-seen')){vvStat('visit-new');localStorage.setItem('vv2-seen','1')}if(localStorage.getItem('vv-auth'))vvStat('visit-signed')}catch(e){}
 let src='direct';try{const u=new URLSearchParams(location.search).get('utm_source')||'',r=document.referrer?new URL(document.referrer).hostname:'';const t=(u+' '+r).toLowerCase();
  if(r&&r.endsWith('vidyavanagurukul.in')&&!u)return;src=/google/.test(t)?'google':/whatsapp|wa\.me/.test(t)?'whatsapp':/facebook|fb\./.test(t)?'facebook':/instagram/.test(t)?'instagram':/youtube|youtu\.be/.test(t)?'youtube':t.trim()?'other':'direct'}catch(e){}
 vvStat('src-'+src)})();
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button,a');if(!t)return;
 if(t.id==='acctBtn'&&/sign in/i.test(t.textContent)||/^(wG|wO|epG|epO)$/.test(t.id))vvStat('signin-open');
 else if(t.closest('#rec')&&(t.id==='chk'||/start listening/i.test(t.textContent)))vvStat('recite-try');
 else if(t.id==='pjMe')vvStat('pj-myloc')},true);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S={
 veda:{n:'Veda path',d:'वेद',k:'veda',p:'Vedic chanting, memory and ritual'},
 sanskrit:{n:'Sanskrit & Vyakarana',d:'संस्कृत',k:'veda',p:'Language, grammar and the sound of words'},
 dharma:{n:'Dharma Shastra',d:'धर्म',k:'veda',p:'Duty, ethics, law and the stages of life'},
 sangeeta:{n:'Sangeeta',d:'संगीत',k:'kala',p:'Swara, raga and tala, rooted in the Samaveda'},
 natya:{n:'Natya',d:'नाट्य',k:'kala',p:'Dance, drama and the theory of rasa'},
 kavya:{n:'Kavya',d:'काव्य',k:'kala',p:'Poetry and literature, from Valmiki to Kalidasa'},
 vastu:{n:'Vastu & Shilpa',d:'वास्तु',k:'kala',p:'Architecture, sculpture, metalwork and crafts'},
 chitrakala:{n:'Chitrakala',d:'चित्रकला',k:'kala',p:'Painting, colour and folk art, from Ajanta to Warli'},
 ganita:{n:'Vedic Ganita',d:'गणित',k:'ganita',p:'Fast mental maths and number puzzles'},
 jyotisha:{n:'Jyotisha',d:'ज्योतिष',k:'ganita',p:'Ancient astronomy: Sun, Moon and nakshatras'},
 rasashastra:{n:'Rasashastra',d:'रसशास्त्र',k:'ganita',p:'Early chemistry: atoms, dyes, glass, alloys and scent'},
 darshana:{n:'Darshana & Tarka',d:'दर्शन',k:'darshana',p:'Philosophy, logic and the art of debate'},
 itihasa:{n:'Itihasa',d:'इतिहास',k:'darshana',p:'The epics, their heroes and their lessons'},
 ayurveda:{n:'Ayurveda',d:'आयुर्वेद',k:'ayu',p:'Herbs, doshas and the science of healthy living'},
 yoga:{n:'Yoga & Dhyana',d:'योग',k:'ayu',p:'Asana, breath and the stilling of the mind'},
 vrikshayurveda:{n:'Vrikshayurveda',d:'वृक्षायुर्वेद',k:'ayu',p:'Plant science: soil, seeds, water and healing trees'},
 pakashastra:{n:'Pakashastra',d:'पाकशास्त्र',k:'ayu',p:'The science of cooking, food and the six tastes'},
 dhanurveda:{n:'Dhanurveda',d:'धनुर्वेद',k:'kshatra',p:'Archery, martial arts and physical training'},
 artha:{n:'Arthashastra & Niti',d:'अर्थ',k:'kshatra',p:'Economics, statecraft and leadership'},
 nauka:{n:'Nauka & Jala Vidya',d:'नौका',k:'kshatra',p:'Ships, seafaring, monsoon winds and water wisdom'}};
const K={
 veda:{n:'Veda Kula',d:'वेद',t:'Sacred word',c:'#8e2a1c',w:'For students drawn to chanting, scripture, language and dharma.'},
 kala:{n:'Kala Kula',d:'कला',t:'Arts & making',c:'#6e2244',w:'For musicians, dancers, poets, painters and makers.'},
 ganita:{n:'Ganita Kula',d:'गणित',t:'Number & sky',c:'#1b355f',w:'For quick, precise minds drawn to patterns, the stars and how things are made.'},
 darshana:{n:'Darshana Kula',d:'दर्शन',t:'Mind & story',c:'#3f2f5c',w:'For thinkers and storytellers who ask “why?”.'},
 ayu:{n:'Ayu Kula',d:'आयु',t:'Body & breath',c:'#1d4a35',w:'For students drawn to health, healing, plants, food and inner calm.'},
 kshatra:{n:'Kshatra Kula',d:'क्षात्र',t:'Strength & leadership',c:'#6b4513',w:'For future protectors, explorers, planners and leaders.'}};
const ORDER=Object.keys(S);
Object.values(K).forEach(k=>k.s=[]);ORDER.forEach(s=>K[S[s].k].s.push(s));
const Q=(s,t,q,o,a,h,e)=>({s,t,q,o,a,h,e});
const R=[
 Q('veda',1,'How many Vedas are there, and which is the oldest?',['Four, and the Rigveda is oldest','Three, and the Samaveda is oldest','Four, and the Atharvaveda is oldest','Five, and the Yajurveda is oldest'],0,'Its hymns praise Agni in the very first verse.','Rig, Yajur, Sama and Atharva; the Rigveda is the oldest.'),
 Q('veda',2,'The Gayatri mantra, taught to every student at upanayana, first appears in which Veda?',['Yajurveda','Rigveda','Samaveda','Atharvaveda'],1,'It is in the third mandala, by the sage Vishwamitra.','Rigveda 3.62.10, composed by Vishwamitra.'),
 Q('veda',3,'To keep every syllable exact, students chanted in patterns like pada, krama, jata and ghana. What does the krama pattern do?',['Recites the hymn backwards','Sets each word to a raga','Recites words in overlapping pairs: 1-2, 2-3, 3-4','Skips every other word'],2,'Each word is chanted twice, joined to its neighbours.','Krama links words in overlapping pairs, so any error is caught.'),
 Q('sanskrit',1,'I wrote nearly 4,000 sutras so short that grammarians said saving half a syllable felt like celebrating the birth of a son. Who am I?',['Patanjali','Panini','Kalidasa','Katyayana'],1,'My work is called the Ashtadhyayi, “eight chapters”.','Panini’s Ashtadhyayi is the foundation of Sanskrit grammar.'),
 Q('sanskrit',2,'Join with sandhi: deva + ālaya (a house of the gods). What word is formed?',['Devoalaya','Devālaya','Develaya','Devayālaya'],1,'Two “a” sounds side by side merge into one long ā.','a + ā = ā (savarna dirgha sandhi), giving devālaya, a temple.'),
 Q('sanskrit',3,'Rāma + īśvara joins into one word (a famous temple town). Which form is correct?',['Rāmīśvara','Rāmaiśvara','Rāmeśvara','Rāmayeśvara'],2,'a + ī does not lengthen; it becomes a guna vowel.','a + ī = e (guna sandhi), giving Rāmeśvara.'),
 Q('dharma',1,'A gurukul student lives in the first of the four ashramas (stages of life). Which one?',['Grihastha','Vanaprastha','Sannyasa','Brahmacharya'],3,'It is the stage of study and self-discipline.','Brahmacharya (student), grihastha (householder), vanaprastha (retreat), sannyasa (renunciation).'),
 Q('dharma',2,'The four purusharthas, the aims of life, are dharma, artha, kama and…?',['Moksha','Karma','Bhakti','Shanti'],0,'It means liberation.','Dharma (duty), artha (wealth), kama (desire) and moksha (liberation).'),
 Q('dharma',3,'Before “dharma” became a central word, the Rigveda spoke of a cosmic order that keeps the sun rising and rivers flowing. What is it called?',['Maya','Rta','Shakti','Lila'],1,'Its opposite, disorder, is anrta.','Rta is the Vedic cosmic order from which the idea of dharma grew.'),
 Q('sangeeta',1,'Which Veda is sung rather than recited, and is called the root of Indian music?',['Rigveda','Samaveda','Yajurveda','Atharvaveda'],1,'Its name comes from “saman”, meaning song.','The Samaveda sets Rigvedic verses to melody, the root of Indian music.'),
 Q('sangeeta',2,'I have 16 beats in four equal parts, and my third part begins with an empty wave (khali). Which tala am I?',['Dadra','Keherwa','Rupak','Teentaal'],3,'My name means “three claps”.','Teentaal: 4+4+4+4 beats, claps on 1, 5 and 13, khali on 9.'),
 Q('sangeeta',3,'Two swaras are “achala”: they never become komal (flat) or tivra (sharp). Which two?',['Sa and Pa','Re and Dha','Ga and Ni','Ma and Sa'],0,'They are the drone notes of the tanpura.','Sa and Pa are fixed; the other five swaras have altered forms.'),
 Q('natya',1,'Which text by Bharata Muni is called the “fifth Veda” and is the root of Indian dance and drama?',['Natyashastra','Abhinaya Darpana','Gita Govinda','Sangeeta Ratnakara'],0,'Its name joins natya (drama) and shastra (science).','Bharata’s Natyashastra, open to all, was called the fifth Veda.'),
 Q('natya',2,'A performance should awaken “rasa” in the audience. How many rasas did Bharata first name?',['Six','Eight','Nine','Twelve'],1,'Later scholars added shanta (peace) to make one more.','Bharata named eight; shanta was added later, making the famous nine.'),
 Q('natya',3,'Dance gestures made with one hand and with two hands have different names. Which name is for one-hand gestures?',['Samyuta hasta','Asamyuta hasta','Adavu','Tirmanam'],1,'“Samyuta” means joined; add the prefix that means “not”.','Asamyuta hastas use one hand; samyuta hastas use both.'),
 Q('kavya',1,'Grief at seeing a bird shot by a hunter made me speak the first shloka ever. Who am I?',['Vyasa','Valmiki','Kalidasa','Tulsidas'],1,'I am called the adi kavi, the first poet.','Valmiki’s sorrow (shoka) for the krauncha bird became the first shloka.'),
 Q('kavya',2,'In which Kalidasa poem does an exiled yaksha send a message to his wife through a cloud?',['Raghuvamsha','Meghaduta','Kumarasambhava','Abhijnana Shakuntalam'],1,'Megha means cloud; duta means messenger.','Meghaduta, “the cloud messenger”.'),
 Q('kavya',3,'The anushtubh metre, used in most of the Ramayana and the Gita, has how many syllables per line, and how many lines?',['11 syllables × 4 lines','12 syllables × 4 lines','8 syllables × 4 lines','6 syllables × 4 lines'],2,'The whole verse has 32 syllables.','Anushtubh: four padas of eight syllables each.'),
 Q('vastu',1,'In Vastu Shastra, which direction is most favoured for a home’s main entrance, facing the rising Sun?',['North-west','South','East','West'],2,'Think of morning light entering the house.','East is traditionally favoured for entrances and morning light.'),
 Q('vastu',2,'The open centre of the Vastu Purusha Mandala, kept as a courtyard in traditional homes, is called…?',['Garbhagriha','Brahmasthana','Mandapa','Shikhara'],1,'It is the place of the creator.','The Brahmasthana is the sacred centre, kept open and light.'),
 Q('vastu',3,'The Iron Pillar in Delhi is over 1,600 years old and has barely rusted. Why?',['It is plated with gold','It is modern chromium steel','Its pure, phosphorus-rich iron formed a protective layer','It is coated every year with lacquer'],2,'The secret is in how the iron itself was made.','High-phosphorus wrought iron forms a thin protective film that resists rust.'),
 Q('ganita',1,'Ekadhikena Purvena: “one more than the one before.” Using it, what is 65 × 65?',['4225','4325','3625','4125'],0,'Multiply 6 by one more than 6, then write 25 after it.','6 × 7 = 42, then add 25: 4225. It works for any number ending in 5.'),
 Q('ganita',2,'Nikhilam: “all from 9, the last from 10.” Use it to find 98 × 97.',['9606','9416','9506','9516'],2,'Deficits from 100 are 2 and 3. Cross-subtract, then multiply the deficits.','98 − 3 = 95, and 2 × 3 = 06, so the answer is 9506.'),
 Q('ganita',3,'Of a guru’s cows, half went to the river, a third to the forest, a ninth to the hill, and 4 stayed at the ashram. How many cows?',['36','54','72','81'],2,'Add the fractions first. What part is left?','1/2 + 1/3 + 1/9 = 17/18, so 4 cows are 1/18 of the herd: 72.'),
 Q('jyotisha',1,'In the Puranas the Moon has 27 wives, daughters of Daksha, and spends one night with each. What are they in the sky?',['The rashis','The grahas','The nakshatras','The tithis'],2,'They are lunar mansions, not zodiac signs.','The 27 nakshatras are star groups the Moon passes through, about one per day.'),
 Q('jyotisha',2,'Aryabhata explained that the stars seem to move westward each night. What was his reason?',['The stars orbit the Earth','The Earth spins on its axis','The Sun pulls the stars','Winds in the sky carry them'],1,'He compared it to a man in a boat who sees the shore moving.','Aryabhata (499 CE) taught that the Earth rotates, making the sky appear to turn.'),
 Q('jyotisha',3,'Rahu and Ketu are called shadow planets. In astronomy, what are they really?',['Two dark moons','The points where the Moon’s path crosses the Sun’s path','Two comets','Dwarf planets beyond Saturn'],1,'Eclipses happen only near them.','They are the lunar nodes; eclipses occur when the Sun and Moon are near them.'),
 Q('darshana',1,'“The hill has fire, because it has smoke.” In Nyaya logic, which part of this is the hetu (the reason)?',['The hill','The fire','The smoke','The kitchen'],2,'The hetu is the sign you can see that proves what you can’t.','Smoke is the hetu; fire is what is proved (sadhya); the hill is the subject (paksha).'),
 Q('darshana',2,'All Vedantis are thinkers. Some thinkers are poets. So some Vedantis must be poets. Is this reasoning sound?',['Yes, always','No, the poets may be other thinkers','Yes, if there are many Vedantis','Only if all poets are thinkers'],1,'Draw circles: must the poet circle touch the Vedanti circle?','The poets could all be thinkers who are not Vedantis, so it does not follow.'),
 Q('darshana',3,'In dim light a rope is mistaken for a snake. Which school uses this to teach that the world we see is an appearance over one deeper reality?',['Charvaka','Mimamsa','Advaita Vedanta','Vaisheshika'],2,'Adi Shankaracharya taught this school.','Advaita Vedanta: the world (snake) is superimposed on Brahman (rope).'),
 Q('itihasa',1,'I spoke the Mahabharata without pause while Ganesha wrote it down. Who am I?',['Valmiki','Vyasa','Vashishtha','Narada'],1,'I am also said to have arranged the Vedas.','Ved Vyasa narrated the Mahabharata; Ganesha was his scribe.'),
 Q('itihasa',2,'I was refused as a student, yet I learned archery before the guru’s image, and gave my thumb as gurudakshina. Who am I?',['Karna','Ekalavya','Abhimanyu','Barbarika'],1,'I was a Nishada prince of the forest.','Ekalavya practised before an image of Drona and gave his right thumb when asked.'),
 Q('itihasa',3,'On the way to protect his yagna, which sage taught Rama and Lakshmana the Bala and Atibala mantras that free one from hunger and tiredness?',['Vashishtha','Vishwamitra','Agastya','Bharadwaja'],1,'He was a king before he became a brahmarishi.','Vishwamitra taught them Bala and Atibala in the Bala Kanda of the Ramayana.'),
 Q('ayurveda',1,'I am golden, I live in every Indian kitchen, and Ayurveda calls me haridra. What am I?',['Saffron','Ginger','Turmeric','Mustard'],2,'I stain your fingers yellow.','Haridra is turmeric, valued in Ayurveda for healing and immunity.'),
 Q('ayurveda',2,'Which dosha is made of space and air, and governs all movement in the body?',['Pitta','Kapha','Vata','Ojas'],2,'Its name comes from “va”, to move like the wind.','Vata (space + air) governs movement; Pitta is fire + water; Kapha is earth + water.'),
 Q('ayurveda',3,'Ayurveda names six tastes (rasa). Which list is complete?',['Sweet, sour, salty, pungent, bitter, astringent','Sweet, sour, salty, spicy, bitter, umami','Sweet, sour, salty, bitter, cold, hot','Sweet, salty, pungent, bitter, oily, dry'],0,'Think of raw banana or unripe fruit for the last one.','Madhura, amla, lavana, katu, tikta and kashaya: the six rasas.'),
 Q('yoga',1,'I am counted but never seen. Slow me down and the mind follows. What am I?',['The heartbeat','The breath','A thought','Time'],1,'Pranayama is the practice of controlling me.','The breath: slowing it calms the mind, the basis of pranayama.'),
 Q('yoga',2,'Patanjali’s second sutra defines yoga as “yogaś citta-vṛtti-nirodhaḥ”. What does it mean?',['Yoga is bending the body','Yoga is the stilling of the mind’s movements','Yoga is union with nature','Yoga is control of food'],1,'Citta is mind; vritti are its waves.','Yoga is the stilling of the fluctuations of the mind (Yoga Sutra 1.2).'),
 Q('yoga',3,'In Patanjali’s eight limbs, which limb comes right after pranayama?',['Dharana','Asana','Pratyahara','Dhyana'],2,'It means drawing the senses inward, like a tortoise pulling in its limbs.','Yama, niyama, asana, pranayama, pratyahara, dharana, dhyana, samadhi.'),
 Q('dhanurveda',1,'My guru asked what I could see on the tree. I said, “Only the eye of the bird.” Who am I?',['Bhima','Arjuna','Karna','Yudhishthira'],1,'My guru was Drona.','Arjuna saw only his target, so Drona let him shoot.'),
 Q('dhanurveda',2,'Kalaripayattu, one of the oldest martial arts in the world, comes from which state?',['Punjab','Manipur','Kerala','Rajasthan'],2,'It is practised in a pit-like arena called a kalari.','Kalaripayattu comes from Kerala.'),
 Q('dhanurveda',3,'On flat ground and ignoring air, at what angle should an arrow leave the bow to fly the farthest?',['30°','45°','60°','90°'],1,'Too low and it lands early; too high and it only goes up.','45° gives the best balance of height and forward speed.'),
 Q('artha',1,'I wrote the Arthashastra and was guru and minister to Chandragupta Maurya. Who am I?',['Chanakya','Bhartrihari','Vidura','Shukracharya'],0,'I am also called Kautilya and Vishnugupta.','Chanakya (Kautilya) wrote the Arthashastra.'),
 Q('artha',2,'Chanakya’s four upayas for handling a rival go from gentlest to harshest. Which order is right?',['Danda, bheda, dana, sama','Sama, dana, bheda, danda','Bheda, sama, danda, dana','Dana, sama, danda, bheda'],1,'Talk first, punish last.','Sama (persuasion), dana (gifts), bheda (division), danda (force).'),
 Q('artha',3,'A merchant buys cloth for ₹80, sells it for ₹100, and pays a tax of one-tenth of the selling price. What is his profit as a percentage of cost?',['25%','20%','12.5%','10%'],2,'Profit is 100 − 80 − 10. Compare that to 80.','₹10 profit on ₹80 cost is 12.5%.'),
Q('vrikshayurveda',1,'Vrikshayurveda means “Ayurveda for trees”. Like a vaidya, Surapala diagnosed sick plants using which three ideas?',['Root, stem and leaf','Vata, pitta and kapha','Sun, rain and wind','Sattva, rajas and tamas'],1,'They are the same three doshas used for people.','Surapala grouped plant illnesses as vata, pitta or kapha types.'),
 Q('vrikshayurveda',2,'Surapala sorted land into dry jangala, marshy anupa, and a balanced middle kind. What is the balanced kind called?',['Usara','Sadharana','Maru','Urvara'],1,'Its name means “common” or “ordinary”.','Sadharana land is neither too dry nor too wet.'),
 Q('vrikshayurveda',3,'Surapala describes a liquid plant food made by fermenting natural materials in water for some days. What is it called?',['Kunapajala','Panchamrita','Kanji','Arka'],0,'Its name contains “jala”, water.','Kunapajala is a fermented liquid manure.'),
 Q('rasashastra',1,'The sage Kanada said all matter is built from tiny particles that cannot be divided. What did he call them?',['Rasa','Paramanu','Bhuta','Bindu'],1,'“Param” means the ultimate.','Kanada’s Vaisheshika school taught that matter is made of paramanus.'),
 Q('rasashastra',2,'A blue dye from India was so famous that its English name comes from a Greek word meaning “from India”. Which dye?',['Madder','Henna','Indigo','Saffron'],2,'Blue jeans are still dyed with it.','Indigo, from the Greek indikon.'),
 Q('rasashastra',3,'Kannauj perfumers heat flowers in a copper pot; the steam travels through a bamboo pipe and cools in a flask of sandalwood oil. What process is this?',['Fermentation','Distillation','Filtering','Smelting'],1,'Heat to make vapour, cool to make liquid.','The deg-bhapka method is distillation.'),
 Q('chitrakala',1,'Warli painters of Maharashtra draw whole villages in white rice paste using only three shapes. Which three?',['Circle, triangle, square','Star, moon, sun','Heart, leaf, flower','Dot, wave, spiral'],0,'A dancer is two triangles meeting at the tips.','Warli art uses circles, triangles and squares.'),
 Q('chitrakala',2,'The six limbs (shadanga) of painting begin with rupabheda. What is rupabheda?',['Mixing colours','Knowing how forms differ from one another','Framing a picture','Polishing with stone'],1,'Rupa means form.','Rupabheda is knowing forms; then come proportion, feeling, grace, likeness and colour.'),
 Q('chitrakala',3,'The Ajanta murals, about 1,500 years old or more, were painted on what?',['Canvas stretched on wood','Lime plaster laid over the cave rock','Palm leaves','Glass panels'],1,'A layer of mud and fibre came first.','They are tempera paintings on dry lime plaster.'),
 Q('pakashastra',1,'Idli batter left overnight puffs up and turns slightly sour. Who did the work?',['The salt','Tiny microbes fermenting it','The steel vessel','The moonlight'],1,'Curd sets the same way.','Microbes ferment the batter, making gas and a little acid.'),
 Q('pakashastra',2,'Which spice, now in almost every Indian kitchen, came from the Americas and reached India through the Portuguese, with Goa among its first homes?',['Black pepper','Chilli','Turmeric','Cardamom'],1,'Before it, food was made hot with pepper and ginger.','Chilli arrived in the 1500s.'),
 Q('pakashastra',3,'While the Pandavas hid in King Virata’s palace, Bhima worked as the royal cook. What name did he use?',['Brihannala','Kanka','Ballava','Tantipala'],2,'Brihannala was Arjuna and Kanka was Yudhishthira.','Bhima became Ballava, the cook.'),
 Q('nauka',1,'Indian sailors crossed to Arabia and back in old wooden ships with no engines. What carried them?',['Ocean whales','The seasonal monsoon winds','Magnetic rocks','River currents'],1,'It turns around with the seasons.','They sailed out on one monsoon and home on the other.'),
 Q('nauka',2,'In this Harappan town in Gujarat, a large brick basin may be one of the world’s oldest docks. Which town?',['Mohenjo-daro','Kalibangan','Lothal','Rakhigarhi'],2,'It had a famous bead factory too.','Lothal, more than 4,000 years ago.'),
 Q('nauka',3,'Which Chola king sent a navy across the Bay of Bengal to Srivijaya around 1025 CE?',['Karikala','Rajaraja I','Rajendra I','Kulottunga I'],2,'He was the son of the builder of the Brihadishvara temple.','Rajendra Chola I, son of Rajaraja I.')];
const LV=p=>p>=75?'Uttama':p>=40?'Madhyama':'Prarambha';
const first=s=>R.findIndex(x=>x.s===s&&x.t===1),deep=s=>[2,3].map(t=>R.findIndex(x=>x.s===s&&x.t===t));

/* ---- kula houses: sigils and mottos ---- */
const SIG={veda:'<path d="M24 8c5 7 9 11 9 17a9 9 0 0 1-18 0c0-4 2-6 4-9 1 3 3 4 5 4-2-4-2-8 0-12z"/><path d="M12 39h24M16 44h16"/>',
 kala:'<path d="M24 12c4 5 5 11 0 20-5-9-4-15 0-20zM24 32c-6-1-12-5-14-12 6 0 11 4 14 12zM24 32c6-1 12-5 14-12-6 0-11 4-14 12z"/><path d="M12 39h24"/>',
 ganita:'<path d="M24 6l3.5 10.5L38 13l-6 9 10 4-10 3 6 9-10.5-3.5L24 45l-3.5-10.5L10 38l6-9-10-3 10-4-6-9 10.5 3.5z"/><circle cx="24" cy="25.5" r="3"/>',
 darshana:'<path d="M10 30c4 7 24 7 28 0zM38 30l5-3"/><path d="M24 26c-3-4-2-9 0-13 2 4 3 9 0 13z"/><path d="M18 41h12"/>',
 ayu:'<path d="M12 38C12 20 22 10 38 10c0 16-10 26-26 28z"/><path d="M12 38L30 18M20 30h7M24 25v-6"/>',
 kshatra:'<path d="M14 8c14 6 14 30 0 36"/><path d="M14 8v36"/><path d="M8 26h32M35 21l6 5-6 5"/>'};
const SUBSIG={"veda": "<path d=\"M24 4c2.6 3 4 5.2 4 7.4a4 4 0 0 1-8 0c0-2.2 1.4-4.4 4-7.4z\"/><rect x=\"7\" y=\"19\" width=\"34\" height=\"6\" rx=\"3\"/><rect x=\"7\" y=\"27\" width=\"34\" height=\"6\" rx=\"3\"/><rect x=\"7\" y=\"35\" width=\"34\" height=\"6\" rx=\"3\"/><path d=\"M24 17v26\"/><circle cx=\"24\" cy=\"30\" r=\"1.6\"/>", "sanskrit": "<path d=\"M37 7C25 11 17 21 15 33l-2 7 7-2c11-2 20-10 23-21-3 1.5-6 2.3-9 2.3 3-2.6 5-6 3-12.3z\"/><path d=\"M13 40L27 24\"/><path d=\"M8 43h14\"/>", "dharma": "<circle cx=\"24\" cy=\"24\" r=\"15\"/><circle cx=\"24\" cy=\"24\" r=\"3\"/><path d=\"M24 9v12M24 27v12M9 24h12M27 24h12M13.4 13.4l8.5 8.5M26.1 26.1l8.5 8.5M34.6 13.4l-8.5 8.5M21.9 26.1l-8.5 8.5\"/>", "sangeeta": "<circle cx=\"13\" cy=\"35\" r=\"8.5\"/><path d=\"M8.5 35a4.5 4.5 0 0 1 9 0\"/><path d=\"M19 29.5L36 12.5M21.5 32L38.5 15\"/><circle cx=\"39\" cy=\"10\" r=\"3.6\"/><path d=\"M24 24.5l2.5 2.5M27.5 21l2.5 2.5M31 17.5l2.5 2.5\"/><path d=\"M41.5 7l2-2M36.5 6.5l-1.5-2\"/>", "natya": "<path d=\"M12 9h24v13c0 9-5.5 16-12 16S12 31 12 22z\"/><path d=\"M17 19q2.5-2.5 5 0M26 19q2.5-2.5 5 0\"/><path d=\"M19 27q5 4.5 10 0\"/><path d=\"M24 38v5M20 43h8\"/>", "kavya": "<path d=\"M24 14c-4.5-3.5-10.5-4.5-16-3.5v26c5.5-1 11.5 0 16 3.5 4.5-3.5 10.5-4.5 16-3.5v-26c-5.5-1-11.5 0-16 3.5z\"/><path d=\"M24 14v26\"/><path d=\"M12 18c3-.5 6 0 8 1M12 24c3-.5 6 0 8 1M28 19c2-1 5-1.5 8-1M28 25c2-1 5-1.5 8-1\"/>", "vastu": "<circle cx=\"24\" cy=\"5.5\" r=\"1.8\"/><path d=\"M24 8c-6.5 5.5-10 10.5-11 16h22c-1-5.5-4.5-10.5-11-16z\"/><path d=\"M18 17h12M16 21h16\"/><path d=\"M14 24h20v14H14z\"/><path d=\"M21 38v-6a3 3 0 0 1 6 0v6\"/><path d=\"M8 42h32\"/>", "ganita": "<rect x=\"9\" y=\"9\" width=\"30\" height=\"30\" rx=\"1\"/><circle cx=\"24\" cy=\"24\" r=\"15\"/><path d=\"M9 39L39 9\"/><circle cx=\"24\" cy=\"24\" r=\"1.4\"/>", "jyotisha": "<path d=\"M30 8a14 14 0 1 0 10 24 11 11 0 1 1-10-24z\"/><path d=\"M14 10l1.2 2.8L18 14l-2.8 1.2L14 18l-1.2-2.8L10 14l2.8-1.2z\"/><circle cx=\"20\" cy=\"38\" r=\"1.3\"/><circle cx=\"9\" cy=\"28\" r=\"1\"/>", "darshana": "<path d=\"M5 24c5-8 11.5-12 19-12s14 4 19 12c-5 8-11.5 12-19 12S10 32 5 24z\"/><circle cx=\"24\" cy=\"24\" r=\"6\"/><circle cx=\"24\" cy=\"24\" r=\"1.6\"/><path d=\"M24 6v3M24 39v3\"/>", "itihasa": "<path d=\"M14 9h21a4 4 0 0 1 0 8H14\"/><path d=\"M14 9a4 4 0 0 0-4 4v0a4 4 0 0 0 4 4v20a4 4 0 0 0 4 4h20a4 4 0 0 0 0-8\"/><path d=\"M35 17v16\"/><path d=\"M19 23h11M19 28h11M19 33h7\"/>", "ayurveda": "<path d=\"M9 27h30c0 8-6.7 14-15 14S9 35 9 27z\"/><path d=\"M27 27l10-17\"/><path d=\"M14 23c0-7 4.5-11 11-11 0 7-4.5 11-11 11z\"/><path d=\"M14 23l6-6\"/>", "yoga": "<circle cx=\"24\" cy=\"10\" r=\"4\"/><path d=\"M24 15v12\"/><path d=\"M24 19c-5 2-8.5 6-9.5 11M24 19c5 2 8.5 6 9.5 11\"/><path d=\"M9 36c6 4 24 4 30 0\"/><path d=\"M13 33c4-3.5 18-3.5 22 0\"/>", "dhanurveda": "<circle cx=\"22\" cy=\"26\" r=\"14\"/><circle cx=\"22\" cy=\"26\" r=\"8\"/><circle cx=\"22\" cy=\"26\" r=\"2\"/><path d=\"M22 26L40 8\"/><path d=\"M40 8l1-5M40 8l5-1M36 12l1-5M36 12l5-1\"/>", "artha": "<path d=\"M24 7v33M15 41h18M9 13h30\"/><circle cx=\"24\" cy=\"7\" r=\"2\"/><path d=\"M9 13l-5 11M9 13l5 11M39 13l-5 11M39 13l5 11\"/><path d=\"M3.5 24a5.5 3 0 0 0 11 0zM33.5 24a5.5 3 0 0 0 11 0z\"/>", "vrikshayurveda": "<circle cx=\"24\" cy=\"16\" r=\"10\"/><path d=\"M24 26v14\"/><path d=\"M24 33l-5-4M24 30l5-4\"/><path d=\"M24 40c-3 0-7 1-10 3M24 40c3 0 7 1 10 3M24 40v3\"/>", "rasashastra": "<path d=\"M19 6h10M21 6v13L10 38a3 3 0 0 0 2.6 4.5h22.8A3 3 0 0 0 38 38L27 19V6\"/><path d=\"M14.5 31h19\"/><circle cx=\"21\" cy=\"37\" r=\"1.6\"/><circle cx=\"28\" cy=\"35\" r=\"1.2\"/>", "chitrakala": "<path d=\"M24 7C14 7 6 14 6 23c0 8 6 13 12 13 3 0 4-2 4-4s2-4 5-4h5c5 0 10-3 10-9C42 12 34 7 24 7z\"/><circle cx=\"14\" cy=\"21\" r=\"2\"/><circle cx=\"21\" cy=\"14\" r=\"2\"/><circle cx=\"31\" cy=\"15\" r=\"2\"/><path d=\"M29 42l13-13\"/>", "pakashastra": "<path d=\"M7 22h34\"/><path d=\"M10 22c0 10 6 17 14 17s14-7 14-17\"/><path d=\"M18 43h12\"/><path d=\"M17 16c-2-2 2-4 0-7M24 16c-2-2 2-4 0-7M31 16c-2-2 2-4 0-7\"/>", "nauka": "<path d=\"M8 30h32l-5 7H13z\"/><path d=\"M25 30V6l11 20H25\"/><path d=\"M23 10L13 26h10\"/><path d=\"M5 43c3-2 6-2 9 0s6 2 9 0 6-2 9 0 6 2 9 0\"/>"};
const subMed=(k,sz=58)=>{const c=(K[(S[k]||{}).k]||{}).c||'#0f2a22';return `<svg class="smed" width="${sz}" height="${sz}" viewBox="0 0 56 56" aria-hidden="true"><defs><radialGradient id="smg-${k}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs><circle cx="28" cy="28" r="27" fill="${c}"/><circle cx="28" cy="28" r="27" fill="url(#smg-${k})"/><circle cx="28" cy="28" r="26" fill="none" stroke="#d6ae5c" stroke-width="1.6"/><circle cx="28" cy="28" r="22.2" fill="none" stroke="#d6ae5c" stroke-opacity=".55" stroke-width=".7" stroke-dasharray="1.2 2.2"/><g transform="translate(11.2 11.2) scale(.7)" fill="none" stroke="#f6e7c1" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${SUBSIG[k]||''}</g></svg>`};
const sigil=(k,sz=44)=>`<svg class="sigil" width="${sz}" height="${sz}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIG[k]||''}</svg>`;
const MOTTO={veda:['स्वाध्यायान्मा प्रमदः','Never neglect your own study'],kala:['सत्यं शिवं सुन्दरम्','Truth, goodness and beauty'],ganita:['गणितं मूर्धनि स्थितम्','Mathematics stands at the crown'],darshana:['तमसो मा ज्योतिर्गमय','Lead me from darkness to light'],ayu:['शरीरमाद्यं खलु धर्मसाधनम्','A healthy body is the first tool of dharma'],kshatra:['धर्मो रक्षति रक्षितः','Dharma protects those who protect it']};
document.getElementById('kulaGrid').innerHTML=Object.entries(K).map(([id,k])=>`<div class="kula" style="background:${k.c}"><div class="dv">${k.d}</div><span class="ksig">${sigil(id,46)}</span><h3>${k.n}</h3><p class="kmotto"><span class="dv2">${MOTTO[id][0]}</span><br>${MOTTO[id][1]}</p><b>${k.t}</b><p class="kw">${k.s.map(s=>S[s].n).join(', ')}. ${k.w}</p></div>`).join('');

const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const fresh=()=>({name:'',grp:'',q:ORDER.map(first),i:0,ans:{},top3:null,brk:false});
let st=store.get('vv2-state')||fresh();
let ph='ask',pick=-1,hint=false,t0=Date.now(),tick=null;
const box=document.getElementById('test');
const N1=ORDER.length;

function round1Top(){
 return ORDER.map((s,o)=>{const a=st.ans[first(s)]||{c:false,int:0,h:false,ms:99999};return [s,(a.c?(a.h?1.2:2):0)+(a.c&&a.ms<25000?.3:0)+a.int*1.5-o/1000]}).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
}
function calc(){
 const sub={};ORDER.forEach(k=>sub[k]={pts:0,max:0,int:0,n:0,c:0});
 let P=0,M=0,C=0,A=0;
 Object.entries(st.ans).forEach(([id,a])=>{const r=R[id],x=sub[r.s];x.n++;x.max+=r.t;x.int+=a.int;A++;M+=r.t;if(a.c){x.c++;C++;const p=r.t*(a.h?.6:1)*(a.ms<25000?1.15:1);x.pts+=p;P+=Math.min(p,r.t)}});
 const out={};ORDER.forEach(k=>{const x=sub[k];out[k]=[Math.min(100,Math.round(x.pts/Math.max(1,x.max)*100)),Math.round(x.int/(2*Math.max(1,x.n))*100)]});
 const rank=ORDER.slice().sort((a,b)=>(.55*out[b][0]+.45*out[b][1])-(.55*out[a][0]+.45*out[a][1]));
 const pct=Math.round(C/Math.max(1,A)*100);
 return {subj:out,top:rank[0],second:rank[1],kula:S[rank[0]].k,level:LV(pct),pct,prajna:Math.round(P/Math.max(1,M)*100)};
}
function save(){store.set('vv2-state',st);if(db&&me)saveProg()}
function render(){
 clearInterval(tick);
 if(st.mode==='direct')return rDirect();
 if(!st.name&&!st.mode)return chooser();
 if(!st.name){box.innerHTML=`<h3>Find my path</h3><p class="note">2 rounds · 26 riddles · about 14 minutes · your progress is kept on this device if you leave.</p>
 <form id="f">${nameFields()}<p style="margin-top:18px"><button>Start round one</button></p></form>${backLink()}`;wireBack();
  document.getElementById('f').onsubmit=e=>{e.preventDefault();if(!takeName())return;st=Object.assign(fresh(),{mode:'path'});vvStat('pf-start');st.name=prof.name;st.grp=prof.grp;save();t0=Date.now();ph='ask';render()};return}
 if(st.brk){box.innerHTML=`<p class="note">Round one complete</p><h3>The guru sees promise in three subjects</h3>
  <p>From your answers and your curiosity, round two will go deeper into:</p>
  <div style="display:grid;gap:10px;margin:12px 0 18px">${st.top3.map(s=>`<div class="sub" style="border-left:6px solid ${K[S[s].k].c}"><span class="dv" style="font-size:20px;color:var(--saf)">${S[s].d}</span> <b>${S[s].n}</b></div>`).join('')}</div>
  <p class="note">Six harder riddles: two in each subject.</p><p><button id="go">Start round two</button></p>`;
  document.getElementById('go').onclick=()=>{st.brk=false;t0=Date.now();ph='ask';save();render()};return}
 if(st.i>=st.q.length)return result();
 const id=st.q[st.i],r=R[id],s=S[r.s],tier=['','Easy','Medium','Hard'][r.t];
 const r2=st.i>=N1,pos=r2?`Round two · riddle ${st.i-N1+1} of ${st.q.length-N1}`:`Round one · riddle ${st.i+1} of ${N1}`;
 const prog=r2?(st.i-N1)/(st.q.length-N1):st.i/N1;
 box.innerHTML=`<div class="meta"><span>${pos} · ${tier}</span><span id="clk">0s</span></div><div class="bar"><i style="width:${prog*100}%"></i></div>
 <span class="tag" style="background:${K[s.k].c};margin:0"><span class="dv">${s.d}</span> · ${s.n}</span>
 <p class="q">${r.q}</p><div class="opts">${r.o.map((o,j)=>`<button class="opt" data-j="${j}">${o}</button>`).join('')}</div>
 <div id="hx"></div><div id="fb"></div>`;
 const opts=[...box.querySelectorAll('.opt')],hx=document.getElementById('hx');
 if(ph==='ask'){
  hx.innerHTML=hint?`<div class="hint">Hint: ${r.h}</div>`:`<p style="margin-top:12px"><button class="ghost" id="hb">Show a hint (costs a little score)</button></p>`;
  const hb=document.getElementById('hb');if(hb)hb.onclick=()=>{hint=true;render()};
  const clk=document.getElementById('clk');tick=setInterval(()=>{clk.textContent=Math.round((Date.now()-t0)/1000)+'s'},1000);
  opts.forEach(b=>b.onclick=()=>{pick=+b.dataset.j;st.ans[id]={c:pick===r.a,h:hint,ms:Date.now()-t0,int:-1,p:pick};ph='rate';save();render()});
 }else{
  const a=st.ans[id];opts.forEach((b,j)=>{b.disabled=true;if(j===r.a)b.classList.add('ok');else if(j===a.p)b.classList.add('no')});
  document.getElementById('clk').textContent=Math.round(a.ms/1000)+'s';
  const last=st.i===st.q.length-1&&st.top3;
  document.getElementById('fb').innerHTML=`<div class="fb"><b style="color:var(${a.c?'--ok':'--bad'})">${a.c?'Correct.':'Not quite.'}</b> ${r.e}
  <p style="margin:12px 0 0;font-weight:600">Did this riddle spark your curiosity?</p>
  <div class="rate">${['Not for me','Interesting','I want to learn this'].map((t,v)=>`<button class="ghost${a.int===v?' on':''}" data-v="${v}">${t}</button>`).join('')}</div>
  <p style="margin-top:14px"><button id="nx" ${a.int<0?'disabled':''}>${last?'See my result':st.i===N1-1?'Finish round one':'Next riddle'}</button></p></div>`;
  box.querySelectorAll('.rate button').forEach(b=>b.onclick=()=>{if(a.int<0)vvStat(['not','int','want'][+b.dataset.v]+'-'+r.s);a.int=+b.dataset.v;save();render()});
  document.getElementById('nx').onclick=()=>{st.i++;if(st.i===N1&&!st.top3){st.top3=round1Top();st.top3.forEach(s=>st.q.push(...deep(s)));st.brk=true}
   ph='ask';hint=false;pick=-1;t0=Date.now();save();render();box.scrollIntoView({block:'start'})};
 }
}
function barsOf(sj,t3){const subj={};ORDER.forEach(k=>{const v=(sj&&sj[k])||[0,0];subj[k]=[Number(v[0])||0,Number(v[1])||0]});t3=Array.isArray(t3)?t3:[];return ORDER.slice().sort((a,b)=>(subj[b][0]+subj[b][1])-(subj[a][0]+subj[a][1])).map(k=>`<div class="row"><span>${S[k].n}${t3.includes(k)?' <b style="color:var(--saf)">★</b>':''}</span><div class="duo"><span style="width:${Math.max(2,subj[k][0])}%;background:var(--blue)" title="Ability ${subj[k][0]}%"></span><span style="width:${Math.max(2,subj[k][1])}%;background:var(--saf)" title="Interest ${subj[k][1]}%"></span></div></div>`).join('')}
function result(){
 const r=calc(),k=K[r.kula];
 if(!st.saved){st.saved=Date.now();vvStat('pf-finish');save();const keep=prog.enr&&K[prog.enr.kula];if(!keep){prog.kula=r.kula;prog.level=r.level;saveProg()}
  push({uid:me||'',name:st.name,grp:st.grp,kula:keep?prog.enr.kula:r.kula,level:keep?prog.enr.level:r.level,pct:r.pct,prajna:r.prajna,top:r.top,top3:st.top3,subj:r.subj,via:prog.enr&&prog.enr.via||'path',enrolled:prog.enr?prog.enr.at:0,at:st.saved,...(keep?{suggest:{kula:r.kula,level:r.level}}:{})});award('join',20,'for finding your path')}
 box.innerHTML=`<p class="note">Result for ${esc(st.name)} · ${esc(st.grp)}</p>
 <div style="background:${k.c};color:#fff;border-radius:16px;padding:18px 20px;margin:8px 0 18px"><div class="dv" style="font-size:26px">${k.d}</div><div class="big">${k.n}</div><p style="margin:.3em 0 0">${r.level} batch · ${r.pct}% riddles correct · Prajna score ${r.prajna}/100</p></div>
 <p>Your strongest pull is towards <b>${S[r.top].n}</b>, followed by <b>${S[r.second].n}</b>. ${k.w} ${r.level==='Uttama'?'You are ready for deep texts.':r.level==='Madhyama'?'Steady study, part by part, will take you far.':'Start with foundation stories and lessons; curiosity matters more than marks now.'}</p>
 ${enrollCard(r.kula,r.level,'path')}
 <h3 style="margin-top:20px">Ability and interest by subject</h3><div class="legend"><span><i style="background:var(--blue)"></i>Ability</span><span><i style="background:var(--saf)"></i>Interest</span><span>★ tested deeper</span></div>${barsOf(r.subj,st.top3)}
 <p style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px"><a class="btn ghost" href="#learn-${r.top}" style="background:transparent;color:var(--ink);border-color:var(--line)">Read about ${S[r.top].n}</a><button class="ghost" id="rt">New student / retake</button></p>`;
 document.getElementById('rt').onclick=()=>{st=fresh();save();render()};
}

/* ---- enrollment: path finder or direct ---- */
const CFG=window.VV_CONFIG||{};
const staff=()=>isAdmin||!!guru;
function access(){if(!CFG.paywall||staff())return true;const e=prog.enr;return !!(e&&(e.status==='active'||(Number(e.until)||0)>Date.now()))}
const fmtD=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
function accessLine(){const e=prog.enr;if(!CFG.paywall)return 'Free during our launch period.';if(!e)return `Includes a ${CFG.trialDays||7}-day free trial.`;
 if(e.status==='active')return 'Your enrollment is active.';return (Number(e.until)||0)>Date.now()?`Free trial until ${fmtD(e.until)}.`:`Your free trial has ended. ${CFG.contactEmail?'Write to '+esc(CFG.contactEmail)+' to continue.':''}`}
function enrollCard(kula,level,via){const k=K[kula],e=prog.enr,same=e&&e.kula===kula&&e.level===level;
 if(same)return `<div class="enr on"><b>✓ Enrolled in ${k.n} · ${esc(level)} batch</b><p class="note">Since ${fmtD(e.at)}. ${accessLine()}</p><p class="frow" style="margin-top:8px"><a class="btn" href="#learn-${k.s[0]}">Start learning</a><a class="btn ghost" href="#guru">My guru</a></p></div>`;
 if(e&&K[e.kula])return `<div class="enr"><b>You are enrolled in ${K[e.kula].n} · ${esc(e.level)} batch.</b><p class="note">This result points to ${k.n} · ${esc(level)}. You can move, or stay where you are.</p><p class="frow" style="margin-top:8px"><button data-enroll="${kula}|${level}|${via}">Move me to ${k.n} · ${esc(level)}</button></p></div>`;
 return `<div class="enr"><b>Enroll in ${k.n} · ${esc(level)} batch</b><p class="note" style="margin-bottom:0">Unlock every part of every subject, through the Prarambha, Madhyama and Uttama tracks, video lessons, recitation practice, progress reports and certificates.</p><p class="note"><b>${accessLine()}</b></p><p class="frow"><button data-enroll="${kula}|${level}|${via}">Enroll now</button><span class="note" id="enrMsg" role="status"></span></p></div>`}
function enroll(kula,level,via){
 if(window.VV_CLOUD_READY&&!me){const m=document.getElementById('enrMsg');if(m)m.textContent='Sign in as a parent to enroll. Your result is kept.';window.VV_ACCOUNT&&VV_ACCOUNT.open();return}
 const moving=!!prog.enr;prog.enr={at:moving?prog.enr.at:Date.now(),via:moving?prog.enr.via:via,kula,level,status:prog.enr&&prog.enr.status==='active'?'active':CFG.paywall?'trial':'free',until:prog.enr&&prog.enr.until?prog.enr.until:CFG.paywall?Date.now()+(CFG.trialDays||7)*864e5:0};
 prog.kula=kula;prog.level=level;saveProg();
 const l=local(),rec=l[l.length-1];if(rec){Object.assign(rec,{kula,level,via:rec.via||via,enrolled:prog.enr.at});delete rec.suggest;store.set('vv2-local',l);cloudSet('shishyas',rec)}
 draw();render();if(curTab==='guru')rGur()}
document.getElementById('test').addEventListener('click',e=>{const b=e.target.closest('[data-enroll]');if(!b)return;const [k,l,v]=b.dataset.enroll.split('|');if(K[k]&&LVLS.includes(l))enroll(k,l,v)});
function chooser(){box.innerHTML=`<h3>How would you like to join?</h3><div class="routes">
 <button class="route rec" data-m="path"><span class="tag" style="background:var(--saf);margin:0">Recommended</span><b>Find my path</b><span>26 riddles across all 20 subjects, about 14 minutes. Discover where ability and curiosity meet, then enroll in the kula and batch that fit.</span></button>
 <button class="route" data-m="direct"><b>I know what I want to study</b><span>Pick your kula, answer a 5-riddle check so we place you in the right batch, and enroll. About 3 minutes.</span></button></div>`;
 box.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{st=Object.assign(fresh(),{mode:b.dataset.m});save();render()})}
const backLink=()=>`<p class="note" style="margin-top:14px"><button class="linkbtn" id="rtBack">← Choose another way to join</button></p>`;
function wireBack(){const b=document.getElementById('rtBack');if(b)b.onclick=()=>{st=fresh();save();render()}}
function pickFive(kula){const ids=R.map((r,i)=>[r,i]).filter(([r])=>S[r.s].k===kula),sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const t=n=>sh(ids.filter(([r])=>r.t===n)).map(x=>x[1]);return [...t(1).slice(0,2),...t(2).slice(0,2),...t(3).slice(0,1)]}
let dPick=-1;
function rDirect(){
 if(!st.name||!st.dk){box.innerHTML=`<h3>Enroll directly</h3><form id="df">${nameFields()}
  <fieldset class="kpick"><legend>Which kula do you want to join?</legend>${Object.entries(K).map(([id,k])=>`<label class="kopt" style="--kc:${k.c}"><input type="radio" name="dk" value="${id}" required${st.dk===id?' checked':''}><span><b>${k.n}</b><small>${k.s.map(s=>S[s].n).join(', ')}</small></span></label>`).join('')}</fieldset>
  <p style="margin-top:16px"><button>Start the 5-riddle check</button></p></form>${backLink()}`;wireBack();
  document.getElementById('df').onsubmit=e=>{e.preventDefault();const dk=(box.querySelector('[name=dk]:checked')||{}).value;if(!K[dk]||!takeName())return;
   st=Object.assign(fresh(),{mode:'direct',name:prof.name,grp:prof.grp,dk,q:pickFive(dk),i:0,ans:{}});vvStat('enroll-start');dPick=-1;save();render()};return}
 if(st.i<st.q.length){const id=st.q[st.i],r=R[id],s=S[r.s],a=st.ans[id];
  box.innerHTML=`<div class="meta"><span>Placement check · riddle ${st.i+1} of ${st.q.length} · ${['','Easy','Medium','Hard'][r.t]}</span><span>${K[st.dk].n}</span></div><div class="bar"><i style="width:${st.i/st.q.length*100}%"></i></div>
  <span class="tag" style="background:${K[s.k].c};margin:0"><span class="dv">${s.d}</span> · ${s.n}</span><p class="q">${r.q}</p><div class="opts">${r.o.map((o,j)=>`<button class="opt${a?(j===r.a?' ok':j===a.p?' no':''):''}" data-j="${j}"${a?' disabled':''}>${o}</button>`).join('')}</div>
  ${a?`<div class="fb"><b style="color:var(${a.c?'--ok':'--bad'})">${a.c?'Correct.':'Not quite.'}</b> ${r.e}<p style="margin-top:14px"><button id="dn">${st.i===st.q.length-1?'See my batch':'Next riddle'}</button></p></div>`:''}`;
  box.querySelectorAll('.opt:not([disabled])').forEach(b=>b.onclick=()=>{const p=+b.dataset.j;st.ans[id]={c:p===r.a,p};save();render()});
  const dn=document.getElementById('dn');if(dn)dn.onclick=()=>{st.i++;save();render();box.scrollIntoView({block:'start'})};return}
 const ks=K[st.dk].s;let P=0,M=0,C=0;const by={};ks.forEach(s=>by[s]=[0,0]);
 st.q.forEach(id=>{const r=R[id],a=st.ans[id]||{};M+=r.t;by[r.s][1]+=r.t;if(a.c){P+=r.t;C++;by[r.s][0]+=r.t}});
 const pct=Math.round(P/Math.max(1,M)*100),level=LV(pct),top=ks.slice().sort((a,b)=>by[b][0]/Math.max(1,by[b][1])-by[a][0]/Math.max(1,by[a][1]))[0],k=K[st.dk];
 if(!st.saved){st.saved=Date.now();vvStat('enroll-finish');save();const sub={};ORDER.forEach(s=>sub[s]=ks.includes(s)?[Math.round(by[s][0]/Math.max(1,by[s][1])*100),100]:[0,0]);
  const keep=prog.enr&&K[prog.enr.kula];if(!keep){prog.kula=st.dk;prog.level=level;saveProg()}
  push({uid:me||'',name:st.name,grp:st.grp,kula:keep?prog.enr.kula:st.dk,level:keep?prog.enr.level:level,pct:Math.round(C/st.q.length*100),prajna:pct,top,top3:[top],subj:sub,via:prog.enr&&prog.enr.via||'direct',enrolled:prog.enr?prog.enr.at:0,at:st.saved,...(keep?{suggest:{kula:st.dk,level}}:{})});award('join',20,'for finding your path')}
 box.innerHTML=`<p class="note">Placement for ${esc(st.name)} · ${esc(st.grp)}</p>
 <div style="background:${k.c};color:#fff;border-radius:16px;padding:18px 20px;margin:8px 0 18px"><div class="dv" style="font-size:26px">${k.d}</div><div class="big">${k.n}</div><p style="margin:.3em 0 0">${level} batch · ${C} of ${st.q.length} riddles correct</p></div>
 <p>${level==='Uttama'?'You already know a lot here. Your batch goes into deep texts.':level==='Madhyama'?'A good base. Your batch studies steadily, part by part.':'A fresh start. Your batch begins with foundation stories and lessons, where curiosity matters more than marks.'} You can move to another batch later if one suits you better.</p>
 ${enrollCard(st.dk,level,'direct')}
 <p class="frow" style="margin-top:18px"><button class="ghost" id="fullPf">Also take the full path finder</button><button class="ghost" id="rt">New student / start again</button></p>`;
 document.getElementById('rt').onclick=()=>{st=fresh();save();render()};
 document.getElementById('fullPf').onclick=()=>{st=Object.assign(fresh(),{mode:'path',name:st.name,grp:st.grp});t0=Date.now();ph='ask';save();render()};
}

/* ---- profile, progress & cloud ---- */
let prof=store.get('vv2-prof')||{name:'',grp:'Adults (18+)'};
if(!prof.name&&st.name)prof={name:st.name,grp:st.grp};
let prog=store.get('vv2-prog')||{};prog.found=prog.found||{};prog.days=prog.days||{};prog.recite=prog.recite||{};prog.read=prog.read||{};
const GRPS=['Children (8–12)','Teens (13–17)','Adults (18+)'];
function nameFields(){return `<label for="nm">Your name</label><input id="nm" maxlength="40" required autocomplete="name" value="${esc(prof.name)}">
<label for="gp">Age group</label><select id="gp">${GRPS.map(g=>`<option${g===prof.grp?' selected':''}>${g}</option>`).join('')}</select>`}
function takeName(){const n=document.getElementById('nm').value.trim();if(!n)return false;prof={name:n,grp:document.getElementById('gp').value};store.set('vv2-prof',prof);return true}
function gate(el,after){if(prof.name)return false;el.innerHTML=`<h3>First, tell us who you are</h3><form id="gf">${nameFields()}<p style="margin-top:16px"><button>Continue</button></p></form>`;
 el.querySelector('#gf').onsubmit=e=>{e.preventDefault();if(takeName()){saveProg();after()}};return true}
let db=null,me=null,usr=null,dict=null,isAdmin=false,cloud=[],progMap={},batches={},myNote=null,sample=false,shown=[];
const pend={},busy={};
async function cloudSet(c,o){if(!db||!me)return;pend[c]=o;if(busy[c])return;busy[c]=true;
 while(pend[c]){const x=pend[c];pend[c]=null;try{await db.collection(c).doc(me).set(JSON.parse(JSON.stringify(x)))}catch(e){}}busy[c]=false}
function saveProg(){prog.name=prof.name;prog.uid=me||'';prog.at=Date.now();prog.st=st&&st.name?st:null;store.set('vv2-prog',prog);cloudSet('progress',prog)}
const one=r=>!r?null:typeof r.data==='function'?(r.data()||null):(r.data&&typeof r.data==='object'?r.data:r);
const docsOf=s=>(Array.isArray(s)?s:(s&&s.docs)||[]).map(d=>[d.id,typeof d.data==='function'?d.data():(d.data||d)]).filter(x=>x[1]);
const dk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dayN=n=>{const d=new Date();d.setDate(d.getDate()-n);return dk(d)};
function streaks(days){days=days||{};const full=k=>Array.isArray(days[k])&&days[k].length>=4;let cur=0,i=full(dayN(0))?0:1;while(full(dayN(i))){cur++;i++}
 let best=0,run=0;for(let n=400;n>=0;n--){if(full(dayN(n))){run++;best=Math.max(best,run)}else run=0}return {cur,best}}

/* ---- tabs ---- */
const TABS=[['aaj','Today'],['pariksha','Enroll'],['foundation','Foundation'],['sadhana','Sadhana'],['recite','Recitation'],['guru','My progress']];
const tabsEl=document.getElementById('tabs');
tabsEl.innerHTML=TABS.map(([id,t])=>`<button role="tab" data-t="${id}" aria-selected="false">${t}</button>`).join('');
let curTab='pariksha';
let vvShown=0;
function show(t,scroll){if(vvShown++)vvStat('tab-'+t);curTab=t;TABS.forEach(([id])=>{document.getElementById(id).hidden=id!==t;tabsEl.querySelector(`[data-t="${id}"]`).setAttribute('aria-selected',String(id===t))});
 ({aaj:rAaj,foundation:rFnd,sadhana:rSad,recite:rRec,guru:rGur}[t]||(()=>{}))();
 if(scroll)document.getElementById('shishya').scrollIntoView({block:'start'})}
tabsEl.onclick=e=>{const b=e.target.closest('[data-t]');if(b)show(b.dataset.t)};
function route(){const h=location.hash.slice(1);
 if(h==='katha'||h.startsWith('katha-')){kpOpen(h.slice(6),false);return}
 if(!kp.hidden)kpClose();
 if(h==='visitors'){vdOpen();return}if(!vdE.hidden)vdClose(true);
 if(h==='gita'){gHome();return}
 if(h.startsWith('gita-')){gOpen(h.slice(5));return}
 if(!gt.hidden)gClose(true);
 if(h==='direct'){if(!st.name||st.saved){st=Object.assign(fresh(),{mode:'direct'});save();render()}try{history.replaceState(null,'','#pariksha')}catch(e){}show('pariksha',true);return}
 if(h==='learn-panchang'){openPj();return}
 if(h==='panchang-calendar'){openPjM(0);return}
 if(h==='panchang-reminders'){pjM.toRem=1;openPjM();return}
 if(h.startsWith('learn-')&&S[h.slice(6).split('-')[0]]){openReader(h.slice(6));return}
 if(!rd.hidden){rd.hidden=true;document.body.style.overflow='';rdId=null;drawSubs()}
 if(TABS.some(([id])=>id===h))show(h,true)}
addEventListener('hashchange',route);

/* ---- foundation (upanayana) course ---- */
const LESSONS=[
 ['What a gurukul is','A gurukul is the guru’s household (kula). Students lived and learned with the guru and shared the daily work of the ashram. Learning came not only from books but from living closely with someone wiser.','What does “kula” mean in gurukul?',['Book','Family or household','Temple'],1],
 ['The guru–shishya bond','“Gu” is said to mean darkness and “ru” the one who removes it. The shishya listens with trust and serves; the guru gives knowledge freely. At the end the shishya offers gurudakshina, a gift of thanks, never a fee.','What is gurudakshina?',['A monthly fee','A gift of thanks at the end of study','An entrance exam'],1],
 ['Sitting and breathing','Study begins with a steady seat: sit cross-legged (sukhasana), spine straight, shoulders relaxed. Breathe slowly through the nose, a little longer out than in. A steady body makes a steady mind.','Which is the simple cross-legged seat?',['Sukhasana','Shavasana','Tadasana'],0],
 ['How sounds are arranged','The Devanagari alphabet is ordered by where each sound is made: the throat (ka), the palate (cha), the roof of the mouth (ṭa), the teeth (ta) and the lips (pa). Knowing this makes chanting clear.','Where in the mouth is “pa” made?',['The throat','The teeth','The lips'],2],
 ['Dinacharya: the daily routine','Students rose in brahma muhurta, about an hour and a half before sunrise, the calmest time for prayer and study. The day then moved through bathing, practice, study, seva and rest at the same times each day.','Brahma muhurta begins about how long before sunrise?',['10 minutes','1 hour 36 minutes','4 hours'],1],
 ['Seva: learning by serving','Fetching water, tending cows and cooking were part of learning in the ashram. Seva builds humility and teamwork, and teaches that knowledge must be useful to others.','Why was seva part of a student’s day?',['To save money for the guru','To build humility and usefulness','As a punishment'],1],
 ['How to study: three steps','The Upanishads describe three steps: shravana (listening carefully), manana (thinking it over and questioning) and nididhyasana (dwelling on it until it becomes your own).','What is manana?',['Listening','Reflecting and questioning','Memorising by repetition'],1]];
const PATHS={
 veda:['Swara: the three Vedic accents','Chant the Shanti mantras','Sanskrit reader, part one','Introduction to the Dharma Shastras'],
 kala:['Sa to Sa: the seven swaras','Rasa and abhinaya basics','Kalidasa in simple Sanskrit','Vastu: drawing your first mandala'],
 ganita:['Vedic sutras for quick arithmetic','Squares, cubes and roots','Nakshatras and the lunar month','Aryabhata’s astronomy'],
 darshana:['The six darshanas in brief','Nyaya: how an argument is built','Stories of the Ramayana','Debate practice (vada)'],
 ayu:['Dinacharya and ritucharya','The three doshas','Surya namaskar and pranayama','Yoga Sutras, chapter one'],
 kshatra:['Strength and stamina training','Stance and aim: archery basics','The Arthashastra in brief','Leadership stories from the epics']};
let fOpen=null,fMsg='';
function rFnd(){const el=document.getElementById('fnd');if(gate(el,rFnd))return;
 const done=LESSONS.filter((_,i)=>prog.found[i]).length,next=LESSONS.findIndex((_,i)=>!prog.found[i]),open=fOpen??next;
 let h=`<div class="meta"><span>${done} of ${LESSONS.length} lessons done</span></div><div class="bar"><i style="width:${done/LESSONS.length*100}%"></i></div>`;
 h+=LESSONS.map(([t,b,q,o],i)=>{const d=prog.found[i],lock=!d&&i!==next;
  return `<div class="ls${d?' done':''}${lock?' lock':''}"><h4><span>${i+1}. ${t}</span><span class="note">${d?'Done':lock?'Locked':''}</span></h4>${i===open&&!lock?`<p>${b}</p><p style="font-weight:600;margin-bottom:8px">${q}</p><div class="opts">${o.map((x,j)=>`<button class="opt" data-l="${i}" data-j="${j}">${x}</button>`).join('')}</div>${fMsg?`<p class="note" style="margin-top:8px">${fMsg}</p>`:''}`:d?`<button class="ghost" data-open="${i}" style="margin-top:8px;min-height:36px;padding:6px 12px">Read again</button>`:''}</div>`}).join('');
 if(next<0){const k=prog.kula&&K[prog.kula];h=`<div style="background:var(--saf2);border-radius:14px;padding:16px;margin-bottom:12px"><h3>Upanayana complete</h3>${k?`<p style="margin:0">Your ${k.n} study path is open:</p><ol>${PATHS[prog.kula].map(p=>`<li>${p}</li>`).join('')}</ol>`:'<p>Enroll in a kula to open its study path.</p><p><a class="btn" href="#pariksha">Enroll</a></p>'}</div>`+h}
 el.innerHTML=h;
 el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const i=+b.dataset.l,j=+b.dataset.j;if(j===LESSONS[i][4]){if(!prog.found[i])setTimeout(()=>award('found:'+i,5,'for the lesson'),0);prog.found[i]=1;if(!prog.foundAt&&LESSONS.every((_,n)=>prog.found[n]))prog.foundAt=Date.now();fOpen=null;fMsg='';saveProg()}else fMsg='Not quite. Read the lesson again and try once more.';rFnd()});
 el.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{fOpen=+b.dataset.open;fMsg='';rFnd()});
}

/* ---- daily sadhana tracker ---- */
const TASKS=[['pratah','Pratah smaran','Morning prayer on waking'],['yoga','Yoga asana','15 minutes of asana'],['prana','Pranayama','10 slow rounds of breath'],['study','Swadhyaya','30 minutes of study'],['japa','Japa or dhyana','10 minutes of quiet'],['seva','Seva','Help someone today']];
function rSad(){const el=document.getElementById('sad');if(gate(el,rSad))return;
 const t=dk(new Date()),today=prog.days[t]||[],s=streaks(prog.days);
 el.innerHTML=`<div class="stat"><div><b>${s.cur}</b><span>day streak</span></div><div><b>${s.best}</b><span>best streak</span></div><div><b>${today.length}/6</b><span>done today</span></div></div>
 ${TASKS.map(([id,n,d])=>`<button class="task${today.includes(id)?' on':''}" data-k="${id}" aria-pressed="${today.includes(id)}"><span class="bx"></span><span><b>${n}</b><small>${d}</small></span></button>`).join('')}
 <p style="margin:16px 0 0;font-weight:600">Last 14 days</p><div class="days">${Array.from({length:14},(_,i)=>{const k=dayN(13-i),n=(prog.days[k]||[]).length;return `<i class="${n>=4?'f':n?'p':''}" title="${k}: ${n} of 6"></i>`}).join('')}</div><div class="meta"><span>2 weeks ago</span><span>Today</span></div>`;
 el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const a=prog.days[t]||[],k=b.dataset.k;prog.days[t]=a.includes(k)?a.filter(x=>x!==k):[...a,k];saveProg();if(prog.days[t].length>=4)award('sad:'+t,10,'for a full sadhana day');rSad()});
}

/* ---- recitation practice ---- */
const SL=[
 {id:'guru',n:'Guru vandana',dv:'गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः ।<br>गुरुः साक्षात् परब्रह्म तस्मै श्रीगुरवे नमः ॥',ro:'gurur brahma gurur vishnuh gurur devo maheshvarah guruh sakshat parabrahma tasmai shri gurave namah',m:'The guru is Brahma, Vishnu and Maheshvara; the guru is the supreme itself. Salutations to that guru.'},
 {id:'sarasvati',n:'Saraswati vandana',dv:'सरस्वति नमस्तुभ्यं वरदे कामरूपिणि ।<br>विद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा ॥',ro:'sarasvati namastubhyam varade kamarupini vidyarambham karishyami siddhir bhavatu me sada',m:'Salutations to you, Saraswati, giver of boons. I begin my studies; may I always succeed.'},
 {id:'ganesha',n:'Ganesha vandana',dv:'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।<br>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥',ro:'vakratunda mahakaya suryakoti samaprabha nirvighnam kuru me deva sarvakaryeshu sarvada',m:'O curved-trunked mighty one, bright as a million suns: remove the obstacles from all my work, always.'},
 {id:'saha',n:'Saha navavatu',dv:'ॐ सह नाववतु । सह नौ भुनक्तु । सह वीर्यं करवावहै ।<br>तेजस्वि नावधीतमस्तु मा विद्विषावहै ॥ ॐ शान्तिः शान्तिः शान्तिः ॥',ro:'om saha navavatu saha nau bhunaktu saha viryam karavavahai tejasvi navadhitamastu ma vidvishavahai om shantih shantih shantih',m:'The gurukul’s own prayer, said by guru and shishya together: may we be protected together, nourished together and work together with energy; may our study shine, and may we never quarrel. Peace, peace, peace.'},
 {id:'asato',n:'Asato ma',dv:'ॐ असतो मा सद्गमय । तमसो मा ज्योतिर्गमय ।<br>मृत्योर्मा अमृतं गमय ॥ ॐ शान्तिः शान्तिः शान्तिः ॥',ro:'om asato ma sadgamaya tamaso ma jyotirgamaya mrityorma amritam gamaya om shantih shantih shantih',m:'Lead me from the unreal to the real, from darkness to light, from death to immortality. Peace, peace, peace.'},
 {id:'purna',n:'Purnamadah',dv:'ॐ पूर्णमदः पूर्णमिदं पूर्णात्पूर्णमुदच्यते ।<br>पूर्णस्य पूर्णमादाय पूर्णमेवावशिष्यते ॥',ro:'om purnamadah purnamidam purnat purnamudachyate purnasya purnamadaya purnamevavashishyate',m:'That is whole, this is whole; from the whole, the whole comes forth. Take the whole from the whole, and the whole remains.'},
 {id:'karagre',n:'Karagre vasate',dv:'कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती ।<br>करमूले तु गोविन्दः प्रभाते करदर्शनम् ॥',ro:'karagre vasate lakshmih karamadhye sarasvati karamule tu govindah prabhate karadarshanam',m:'A morning verse: Lakshmi lives at the fingertips, Saraswati in the middle of the palm and Govinda at its base, so begin the day by looking at your hands.'},
 {id:'mrityunjaya',n:'Mahamrityunjaya',dv:'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।<br>उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात् ॥',ro:'om tryambakam yajamahe sugandhim pushtivardhanam urvarukamiva bandhanan mrityor mukshiya mamritat',m:'We worship the three-eyed one, fragrant, who makes all things grow. As a ripe cucumber falls free of its vine, may we be freed from death, and not from immortality.'},
 {id:'gita247',n:'Gita 2.47',dv:'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।<br>मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',ro:'karmanyevadhikaraste ma phaleshu kadachana ma karmaphalaheturbhur ma te sangostvakarmani',m:'Your right is to the work alone, never to its fruits. Do not work for the fruit, and do not cling to doing nothing.'},
 {id:'gayatri',n:'Gayatri mantra',dv:'ॐ भूर्भुवः स्वः । तत्सवितुर्वरेण्यं<br>भर्गो देवस्य धीमहि । धियो यो नः प्रचोदयात् ॥',ro:'om bhur bhuvah svah tat savitur varenyam bhargo devasya dhimahi dhiyo yo nah prachodayat',m:'We meditate on the radiant light of the divine Sun; may it inspire our minds.'}];
const norm=w=>w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z]/g,'').replace(/w/g,'v').replace(/ee/g,'i').replace(/oo/g,'u').replace(/([bcdgjkpt])h/g,'$1').replace(/sh/g,'s').replace(/(.)\1/g,'$1').replace(/[ah]+$/,'');
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const sim=(a,b)=>1-lev(a,b)/Math.max(a.length,b.length,1);
function grade(target,said){const W=said.split(/\s+/).map(norm).filter(Boolean),joined=W.join('');
 return target.split(' ').map(t=>{const n=norm(t);return [t,W.some(w=>sim(w,n)>=.7)||(n.length>=3&&joined.includes(n))]})}
let rSel='guru',rHide=false,rHeard='',rLive='',rRes=null,rListen=false;
/* ---- reciting aloud in the browser (Chrome, Edge, Safari): Hindi speech recognition, turned into English letters for checking ---- */
const DVC={'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'n','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'n','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','ळ':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h'};
const DVV={'अ':'a','आ':'a','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au'},DVM={'ा':'a','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au','ॅ':'e','ॉ':'o'};
function dev2rom(t){let o='';const a=[...String(t)];for(let i=0;i<a.length;i++){const c=a[i];
 if(DVC[c]){o+=DVC[c];let n=a[i+1];if(n==='़'){i++;n=a[i+1]}if(n==='्')i++;else if(DVM[n]){o+=DVM[n];i++}else o+='a'}
 else if(DVV[c])o+=DVV[c];else if(DVM[c])o+=DVM[c];else if(c==='ं'||c==='ँ')o+='m';else if(c==='ः')o+='h';else if(c==='ॐ')o+='om';else if(c==='।'||c==='॥')o+=' ';else if(c!=='ऽ'&&c!=='़')o+=c}
 return o.toLowerCase()}
function webDict(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
 let rec=null,want=false,lang='hi-IN',tries=0,stopRes=null;const cb={p:()=>{},f:()=>{},s:()=>{}};
 return {start(){return new Promise((res,rej)=>{try{rec=new SR();rec.lang=lang;rec.continuous=true;rec.interimResults=true;tries=0;
   rec.onresult=e=>{let fin='',part='';for(let i=e.resultIndex;i<e.results.length;i++){const t=dev2rom(e.results[i][0].transcript);if(e.results[i].isFinal)fin+=' '+t;else part+=' '+t}if(fin)cb.f({text:fin});cb.p({text:part})};
   rec.onerror=ev=>{if(ev.error==='language-not-supported'&&lang!=='en-IN'){lang='en-IN';try{rec.lang=lang}catch(x){}}if(/not-allowed|service-not-allowed|audio-capture/.test(ev.error)){want=false;rej(ev)}};
   rec.onstart=()=>res();
   rec.onend=()=>{if(want&&tries++<30){try{rec.start();return}catch(e){}}want=false;cb.s({state:'idle'});if(stopRes){stopRes();stopRes=null}};
   want=true;rec.start()}catch(e){want=false;rej(e)}})},
  stop(){want=false;return new Promise(r=>{stopRes=r;try{rec?rec.stop():r()}catch(e){r()}setTimeout(()=>{if(stopRes){stopRes();stopRes=null}},2500)})},
  onPartial(f){cb.p=f},onFinal(f){cb.f=f},onState(f){cb.s=f}}}
function useDict(dc){if(!dc)return;dict=dc;
 dict.onPartial(({text})=>{rLive=text||'';const l=document.getElementById('live');if(l&&rListen)l.textContent=(rHeard+' '+rLive).trim()});
 dict.onFinal(({text})=>{rHeard+=' '+(text||'');rLive='';const l=document.getElementById('live');if(l&&rListen)l.textContent=rHeard.trim()});
 dict.onState(({state})=>{if(state==='idle'&&rListen){rListen=false;finish(rHeard+' '+rLive)}})}
useDict(webDict());
/* ---- listen first: the shloka is chanted slowly, whole or line by line ---- */
let rPlay=null,rPlayTok=0,rPlayMsg='',rPlayTip=false,rRate=Number(store.get('vv2-rate'))||.55;
const RATES=[[.42,'Very slow'],[.55,'Slow'],[.75,'Normal']];
const SYN=('speechSynthesis' in window)&&typeof SpeechSynthesisUtterance!=='undefined'?window.speechSynthesis:null;
const hiVoice=()=>{try{return SYN?SYN.getVoices().find(v=>/^hi[-_]IN/i.test(v.lang))||null:null}catch(e){return null}};
const enVoice=()=>{try{const v=SYN.getVoices();return v.find(x=>/en[-_]IN/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}catch(e){return null}};
function chunksOf(s){return s.dv.replace(/<br>/g,'।').replace(/&amp;/g,'&').split(/[।॥]/).map(x=>x.trim()).filter(Boolean)}
function voicesReady(){return new Promise(res=>{try{if(SYN.getVoices().length)return res();const t=setTimeout(res,1500);SYN.addEventListener('voiceschanged',()=>{clearTimeout(t);res()},{once:true})}catch(e){res()}})}
function chant(t,tok){return new Promise(res=>{if(tok!==rPlayTok)return res(0);const v=hiVoice(),t0=Date.now();let done=false;
 const fin=()=>{if(!done){done=true;clearTimeout(tm);res(Date.now()-t0)}};
 try{const u=new SpeechSynthesisUtterance(t);u.lang=v?v.lang:'hi-IN';try{if(v)u.voice=v}catch(x){}u.rate=rRate;u.pitch=1;u.onend=fin;u.onerror=fin;var tm=setTimeout(fin,t.length*220+5000);SYN.speak(u)}catch(e){fin()}})}
const wait=(ms,tok)=>new Promise(r=>{const t=setTimeout(r,ms);if(tok!==rPlayTok){clearTimeout(t);r()}});
function setPlayMsg(m){rPlayMsg=m;const e=document.getElementById('playMsg');if(e)e.innerHTML=m}
function stopPlay(){rPlayTok++;rPlay=null;try{SYN&&SYN.cancel()}catch(e){}setPlayMsg('');const a=document.getElementById('plAll'),b=document.getElementById('plRep');if(a)a.textContent='▶ Listen';if(b)b.textContent='🔁 Repeat after me'}
async function playShloka(mode){const s=curSL();stopPlay();if(!SYN)return;const tok=++rPlayTok;rPlay=mode;rRec();
 await voicesReady();if(tok!==rPlayTok)return;if(!hiVoice()){rPlayTip=true;const e=document.getElementById('playTip');if(e)e.hidden=false}const parts=chunksOf(s);
 if(mode==='all'){setPlayMsg('Listen carefully…');for(const p of parts){if(tok!==rPlayTok)return;setPlayMsg(`<span class="dv">${esc(p)}</span>`);await chant(p,tok);await wait(Math.round(350/rRate*.55),tok)}
  if(tok===rPlayTok){rPlay=null;rRec();setPlayMsg('Now chant along, or press “Repeat after me”.')}return}
 for(let i=0;i<parts.length;i++){if(tok!==rPlayTok)return;setPlayMsg(`<b>Listen</b> · line ${i+1} of ${parts.length}<br><span class="dv">${esc(parts[i])}</span>`);
  const ms=await chant(parts[i],tok);if(tok!==rPlayTok)return;await wait(250,tok);setPlayMsg(`<b style="color:var(--saf)">Your turn: say it</b> · line ${i+1} of ${parts.length}<br><span class="dv">${esc(parts[i])}</span>`);await wait(Math.max(2200,ms*1.3),tok)}
 if(tok===rPlayTok){rPlay=null;rRec();setPlayMsg('Well done. Now hide the text and recite it all from memory.')}}
function finish(text){const w=grade(curSL().ro,text||''),pct=Math.round(w.filter(x=>x[1]).length/w.length*100);rRes={w,pct};prog.recite[rSel]=Math.max(prog.recite[rSel]||0,pct);saveProg();if(pct>=90)award('rec90:'+rSel,15,'for your recitation');rRec()}
function rRec(){const el=document.getElementById('rec');if(gate(el,rRec))return;
 const s=curSL(),best=prog.recite[s.id];if(s.id!==rSel)rSel=s.id;
 const isG=/^g\d+\.\d+$/.test(s.id),gch=isG?(GSL.find(x=>x.id===s.id)||{}).ch:0,chip=x=>`<button class="ghost${x.id===rSel?' on':''}" data-s="${x.id}">${x.audio||x.yt?'🎙 ':''}${x.n}${prog.recite[x.id]!=null?` · ${prog.recite[x.id]}%`:''}</button>`;
 el.innerHTML=`<div class="rgrp" role="group" aria-label="Shloka collection"><button class="${isG?'':'on'}" data-rg="p">🙏 Prayers</button>${GSL.length?`<button class="${isG?'on':''}" data-rg="g">📜 Bhagavad Gita (${GSL.length})</button>`:''}</div>${isG?`<label class="rchl">Chapter <select id="rCh">${GCH.map(c=>`<option value="${c.n}"${c.n===gch?' selected':''}>${c.n}. ${esc(c.en)}</option>`).join('')}</select></label><div class="chips">${allSL().filter(x=>/^g\d/.test(x.id)&&(GSL.find(y=>y.id===x.id)||{}).ch===gch).map(chip).join('')}</div>`:`<div class="chips">${allSL().filter(x=>!/^g\d+\.\d+$/.test(x.id)).map(chip).join('')}</div>`}
 ${rHide?`<p class="note">Text hidden. Recite or write it from memory.</p>`:`<div class="sl dv">${s.dv}</div><p class="note" style="margin:0">${esc(s.ia||s.ro)}</p><p style="margin:.6em 0 0">${s.m}</p>`}
 ${guruVoice(s)}
 <p style="margin:14px 0"><button class="ghost" id="hide">${rHide?'Show the text':'Hide the text'}</button></p>
 ${dict?`<div class="fb"><b>Recite aloud</b><p class="note" style="margin:2px 0 8px">Press start, allow the microphone, chant clearly at a steady pace, then press stop.</p><button id="mic">${rListen?'Stop and check':'Start listening'}</button><p class="note" id="live" style="min-height:1.5em"></p></div>`:''}
 <div class="fb"><b>Write from memory</b><textarea id="mem" placeholder="Type the shloka in English letters, e.g. gurur brahma…"></textarea><p style="margin-top:8px"><button class="ghost" id="chk">Check my recitation</button></p></div>
 ${rRes?`<div class="fb" aria-live="polite"><b>${rRes.pct}% of words correct</b>${best!=null?` · best ${best}%`:''}<div class="words">${rRes.w.map(([t,ok])=>`<span class="${ok?'y':'n'}">${esc(t)}</span>`).join(' ')}</div><p class="note">${rRes.pct>=90?'Excellent. Your guru will see this score.':rRes.pct>=60?'Good. Practise the struck-out words and try again.':'Keep going: read it aloud three times, then try again.'}</p></div>`:''}
 ${dict?'':'<p class="note">This browser can’t listen to recitation. Open Vidyavana in Chrome to recite aloud, or use “Write from memory”.</p>'}`;
 const lv=document.getElementById('live');if(lv)lv.textContent=rListen?(rHeard+' '+rLive).trim()||'Listening…':'';
 wireGuruVoice(el,s);
 el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{stopPlay();rSel=b.dataset.s;rRes=null;rRec()});
 el.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{stopPlay();rSel=b.dataset.rg==='g'?(GSL[0]||SL[0]).id:SL[0].id;rRes=null;rRec()});
 {const rc=document.getElementById('rCh');if(rc)rc.onchange=()=>{const f=GSL.find(x=>x.ch===+rc.value);if(f){stopPlay();rSel=f.id;rRes=null;rRec()}}}
 document.getElementById('hide').onclick=()=>{rHide=!rHide;rRec()};
 document.getElementById('chk').onclick=()=>finish(document.getElementById('mem').value);
 const mic=document.getElementById('mic');
 if(mic)mic.onclick=()=>{
  if(!rListen){stopPlay();rHeard='';rLive='';rRes=null;let p;try{p=dict.start()}catch(e){p=Promise.reject(e)}
   Promise.resolve(p).catch(()=>{rListen=false;rRec();const l=document.getElementById('live');if(l)l.textContent='Microphone not available. Use “Write from memory” instead.'});
   rListen=true;rRec()}
  else{Promise.resolve(dict.stop()).catch(()=>{}).then(()=>{if(rListen){rListen=false;finish(rHeard+' '+rLive)}})}};
}

/* ---- my guru ---- */
function rGur(){const el=document.getElementById('gur');if(gate(el,rGur))return;
 const s=streaks(prog.days),fd=Object.keys(prog.found).length,rc=Object.values(prog.recite).map(Number);
 const k=prog.kula&&K[prog.kula],b=k?batches[prog.kula+'-'+prog.level]:null;
 el.innerHTML=(k?`<div style="background:${k.c};color:#fff;border-radius:14px;padding:16px 18px"><div class="dv" style="font-size:22px">${k.d}</div><h3 style="margin:0">${k.n} · ${esc(prog.level)} batch</h3>
 ${b&&b.guru?`<p style="margin:.4em 0 0">Guru: <b>${esc(b.guru)}</b>${b.time?` · ${esc(b.time)}`:''}</p>${/^https:\/\//.test(b.link||'')?`<p style="margin:10px 0 0"><a class="btn" style="background:#fff;color:#26170a;border-color:#fff" href="${esc(b.link)}" target="_blank" rel="noopener">Join the live class</a></p>`:''}`:(cloudMode&&classes.some(c=>c.batch===myBatch())?'<p style="margin:.4em 0 0">Your live classes are listed below.</p>':'<p style="margin:.4em 0 0">Study at your own pace: lessons, stories, quizzes and recitation.</p>')}</div>`
 :`<p>Enroll first, with the path finder or directly, so you can be placed in a kula and batch.</p><p><a class="btn" href="#pariksha">Enroll</a></p>`)+
 `${gurLive()}${myNote&&myNote.text?`<h3 style="margin-top:20px">Guru’s feedback</h3><div class="hint" style="white-space:pre-wrap">${esc(myNote.text)}</div><p class="note">${myNote.at?esc(new Date(myNote.at).toLocaleDateString()):''}${myNote.guru?' · '+esc(myNote.guru):''}</p>`:''}
 <h3 style="margin-top:20px">Your progress check-in</h3><div class="stat"><div><b>${fd}/7</b><span>foundation lessons</span></div><div><b>${s.cur}</b><span>day sadhana streak</span></div><div><b>${rc.length?Math.max(...rc)+'%':'–'}</b><span>best recitation</span></div><div><b>${Object.keys(prog.read).length}/${TOT()}</b><span>chapters read</span></div></div>
 ${db&&me?'':'<p class="note">Progress is saved on this device. Sign in to keep it safe on every device.</p>'}${gurAwards()}${prog.movedAt&&Date.now()-prog.movedAt<14*864e5&&K[prog.kula]?`<p class="hint">Your guru moved you to ${K[prog.kula].n} · ${esc(prog.level)} batch.</p>`:''}${b&&b.guru?'':`<div class="ci" id="ciG" style="margin-top:22px"></div>`}`;
 wireAwards(el);ciDraw('ciG');
}

/* ---- Live classes: interest only (Vidyavana is self-study for now) ---- */
const CI_MODES=[['online','Online live classes'],['goa','In-person classes in Goa'],['either','Either is fine']];
const ciEdit={};
const ciOn=()=>prog.classInt&&!prog.classInt.off?prog.classInt:null;
const ciSubName=k=>k==='gita'?'Bhagavad Gita':(S[k]?S[k].n:k);
function ciDrawAll(){['ciG','ciH'].forEach(id=>{if(document.getElementById(id))ciDraw(id)})}
function ciDraw(id){const el=document.getElementById(id);if(!el)return;const c=ciOn(),signed=!!(db&&me);
 if(c&&!ciEdit[id]){el.innerHTML=`<div class="cidone"><h3>✓ You asked for live classes</h3><p><b>${esc((CI_MODES.find(m=>m[0]===c.mode)||['',''])[1])}</b> · ${(c.subs||[]).map(k=>esc(ciSubName(k))).join(', ')}${c.city?' · '+esc(c.city):''}</p>
  <p class="note">${signed?'Thank you. We will write to the email or phone of your account when classes begin.':'Saved on this device only. Sign in so we can reach you when classes begin.'}</p>
  <p class="frow">${signed?'':'<button class="ghost" data-ci="in">Sign in</button>'}<button class="ghost" data-ci="ed">Change</button><button class="ghost" data-ci="off">Remove my request</button></p></div>`}
 else{const v=c||{mode:'',subs:[],city:''};
  el.innerHTML=`<h3>Would you join live classes?</h3>
  <p class="lmob">Want live classes with gurus, online or in Goa? Tell us below.</p><p class="ldesk">Right now Vidyavana is for self-study: lessons, stories, quizzes and recitation practice. If enough learners ask, we will start live classes with gurus, online or in Goa. Tell us what you would like, and we will contact you when classes begin.</p>
  <form class="ciF"><fieldset><legend>How would you like to learn?</legend><div class="cich">${CI_MODES.map(([k,t])=>`<label><input type="radio" name="${id}m" value="${k}"${v.mode===k?' checked':''}> ${t}</label>`).join('')}</div></fieldset>
  <fieldset><legend>Which subjects? Choose any.</legend><div class="cich">${['gita'].concat(ORDER).map(k=>`<label><input type="checkbox" value="${k}"${(v.subs||[]).includes(k)?' checked':''}> ${esc(ciSubName(k))}</label>`).join('')}</div></fieldset>
  <label for="${id}c">City and country <span class="note">(optional)</span></label><input id="${id}c" maxlength="60" value="${esc(v.city||'')}" placeholder="e.g. Ponda, Goa or Pune, India">
  <p class="frow"><button>${c?'Save changes':'Count me in'}</button>${c?'<button type="button" class="ghost" data-ci="cx">Cancel</button>':''}<span class="note" role="status"></span></p></form>`;
  const f=el.querySelector('form');f.onsubmit=e=>{e.preventDefault();const mode=(f.querySelector('input[type=radio]:checked')||{}).value,subs=[...f.querySelectorAll('input[type=checkbox]:checked')].map(x=>x.value),msg=f.querySelector('[role=status]');
   if(!mode){msg.textContent='Please choose how you would like to learn.';return}if(!subs.length){msg.textContent='Please choose at least one subject.';return}
   prog.classInt={mode,subs,city:document.getElementById(id+'c').value.trim().slice(0,60),at:Date.now()};ciEdit.ciG=ciEdit.ciH=false;saveProg();ciDrawAll()}}
 el.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{const k=b.dataset.ci;
  if(k==='in'){window.VV_ACCOUNT&&VV_ACCOUNT.open();return}
  if(k==='ed'){ciEdit[id]=true;ciDraw(id);return}
  if(k==='cx'){ciEdit[id]=false;ciDraw(id);return}
  if(k==='off'){prog.classInt={off:true,at:Date.now()};saveProg();ciDrawAll()}})}
function ciAdmin(){const L=Object.values(progMap).filter(p=>p&&p.classInt&&!p.classInt.off&&p.classInt.mode);
 let h='<h3 style="margin-top:26px">Live class requests</h3>';if(!L.length)return h+'<p class="note">No requests yet. Learners who are signed in and ask for live classes appear here.</p>';
 const M={},Sb={};L.forEach(p=>{M[p.classInt.mode]=(M[p.classInt.mode]||0)+1;(p.classInt.subs||[]).forEach(s=>Sb[s]=(Sb[s]||0)+1)});
 h+=`<div class="stat">${CI_MODES.map(([k,t])=>`<div><b>${M[k]||0}</b><span>${t}</span></div>`).join('')}<div><b>${L.length}</b><span>requests in all</span></div></div>
 <p><b>Most wanted:</b> ${Object.entries(Sb).sort((x,y)=>y[1]-x[1]).map(([s,n])=>esc(ciSubName(s))+' ('+n+')').join(', ')}</p>
 <div style="overflow-x:auto"><table class="sttab"><thead><tr><th>Learner</th><th>How</th><th>Subjects</th><th>City</th><th>Asked on</th><th>Contact</th></tr></thead><tbody>${L.sort((x,y)=>y.classInt.at-x.classInt.at).map(p=>`<tr><td>${esc(p.name||'—')}</td><td>${esc((CI_MODES.find(m=>m[0]===p.classInt.mode)||['',''])[1])}</td><td>${(p.classInt.subs||[]).map(s=>esc(ciSubName(s))).join(', ')}</td><td>${esc(p.classInt.city||'—')}</td><td>${esc(new Date(p.classInt.at).toLocaleDateString())}</td><td>${p.parent?`<button class="ghost" data-cic="${esc(p.parent)}">Show</button>`:'—'}</td></tr>`).join('')}</tbody></table></div>
 <p class="note">Only signed-in learners can be counted and contacted. Contact details come from the parent's account.</p>`;return h}
function ciAdminWire(el){el.querySelectorAll('[data-cic]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const p=one(await db.collection('parents').doc(b.dataset.cic).get());const t=p?[p.name,p.email,p.phone].filter(Boolean).join(' · '):'';b.replaceWith(Object.assign(document.createElement('span'),{textContent:t||'Not available'}))}catch(e){b.textContent='Could not load';b.disabled=false}})}

/* ---- Acharya board ---- */
const local=()=>store.get('vv2-local')||[];
const acS=document.getElementById('acStatus'),det=document.getElementById('detail');
function push(rec){const l=local();l.push(rec);store.set('vv2-local',l);draw();cloudSet('shishyas',rec)}
const SAMPLE=[['Aarav','ganita','Uttama',88,'ganita'],['Meera','kala','Madhyama',61,'sangeeta'],['Ishaan','darshana','Madhyama',55,'itihasa'],['Kavya','ayu','Uttama',79,'yoga'],['Rohan','kshatra','Prarambha',34,'dhanurveda'],['Diya','veda','Uttama',83,'sanskrit'],['Arjun','kshatra','Madhyama',62,'artha'],['Sanvi','darshana','Uttama',76,'darshana'],['Vihaan','kala','Prarambha',38,'natya'],['Anaya','veda','Madhyama',58,'veda'],['Kabir','kala','Uttama',81,'vastu'],['Riya','ayu','Prarambha',31,'ayurveda']].map(([name,kula,level,prajna,top])=>({name,kula,level,prajna,top,at:0}));
const LVLS=['Uttama','Madhyama','Prarambha'];
function draw(){
 let list=[...cloud];const seen=new Set(list.map(x=>x.name+'|'+x.at));local().forEach(x=>{if(!seen.has(x.name+'|'+x.at))list.push(x)});
 if(sample)list=list.concat(SAMPLE);shown=list;
 document.getElementById('board').innerHTML=Object.entries(K).filter(([id])=>isAdmin||!guru||guru.batches.some(b=>b.startsWith(id+'-'))).map(([id,k])=>{const m=list.filter(x=>x.kula===id);
  return `<div class="col"><header style="background:${k.c}"><b>${k.n}</b><span>${m.length} student${m.length===1?'':'s'}</span></header>${LVLS.map(lv=>{const key=id+'-'+lv,bt=batches[key]||{},b=m.filter(x=>x.level===lv).sort((a,c)=>(c.prajna||0)-(a.prajna||0));
   if(!b.length&&!isAdmin&&!(guru&&guru.batches.includes(key)))return '';
   return `<div class="batch"><h4>${lv} batch</h4>${bt.guru?`<p class="ginfo">Guru ${esc(bt.guru)}${bt.time?' · '+esc(bt.time):''}</p>`:''}${b.map(x=>`<button class="chip" data-i="${list.indexOf(x)}"><span>${esc(x.name)}${x.enrolled?' <span class="okc" title="Enrolled">✓</span>':''}${x.at?'':' <span class="note">(sample)</span>'}</span><span>${esc(S[x.top]?.n||'')} · ${Number(x.prajna)||0}</span></button>`).join('')}${isAdmin?`<button class="ghost" data-b="${key}" style="margin-top:8px;min-height:36px;padding:6px 12px;font-size:14px">${bt.guru?'Edit guru & class':'Set guru & class'}</button>`:''}</div>`}).join('')||'<div class="empty">No students yet.</div>'}</div>`}).join('');
}
document.getElementById('board').onclick=e=>{const c=e.target.closest('[data-i]'),b=e.target.closest('[data-b]');if(c)openStu(shown[+c.dataset.i]);else if(b)openBatch(b.dataset.b)};
function closeBtn(){return `<button class="ghost" id="dx" style="min-height:36px;padding:6px 12px">Close</button>`}
function wireClose(){document.getElementById('dx').onclick=()=>{det.innerHTML=''}}
async function openStu(x){if(!x)return;const p=(x.uid&&progMap[x.uid])||{},s=streaks(p.days),rc=Object.values(p.recite||{}).map(Number);
 const bt=batches[x.kula+'-'+x.level]||{};
 det.innerHTML=`<div class="meta"><span>${esc(K[x.kula]?.n||'')} · ${esc(x.level)} batch</span>${closeBtn()}</div>
 <h3>${esc(x.name)}</h3><p class="note" style="margin:0 0 4px">${x.via==='direct'?'Enrolled directly (5-riddle placement check)':'Joined through the path finder'} · ${x.enrolled?'enrolled '+esc(fmtD(x.enrolled)):'<b>not enrolled yet</b>'}${x.suggest&&K[x.suggest.kula]?' · path finder suggested '+esc(K[x.suggest.kula].n+' · '+x.suggest.level):''}</p><p class="note" style="margin:0">${esc(x.grp||'')}${x.pct!=null?` · ${Number(x.pct)||0}% correct`:''} · Prajna ${Number(x.prajna)||0}/100</p>
 <div class="stat" style="margin-top:12px"><div><b>${Object.keys(p.found||{}).length}/7</b><span>foundation</span></div><div><b>${s.cur}</b><span>day streak (best ${s.best})</span></div><div><b>${rc.length?Math.max(...rc)+'%':'–'}</b><span>best recitation</span></div><div><b>${Object.keys(p.read||{}).length}/${TOT()}</b><span>chapters read</span></div></div>
 ${Object.keys(p.read||{}).length?`<p class="note" style="margin-top:0">Read: ${Object.entries(p.read).filter(([k])=>S[String(k).split('-')[0]]).map(([k,v])=>esc(chName(k))+' ('+(Number(v.q)||0)+'/3)').join(', ')}</p>`:''}
 ${x.subj?`<div class="legend"><span><i style="background:var(--blue)"></i>Ability</span><span><i style="background:var(--saf)"></i>Interest</span><span>★ tested deeper</span></div>${barsOf(x.subj,x.top3)}`:''}
 ${cloudMode&&x.uid&&db&&canTeach(x.kula+'-'+x.level)?`<div class="frow" style="margin:14px 0 4px"><label for="mvB" style="margin:0">Move to</label><select id="mvB" style="width:auto;flex:1;min-width:180px">${bOpts(allBatches(),x.kula+'-'+x.level)}</select><button class="ghost sm" id="mvGo">Move</button><button class="ghost sm" id="stRep">Progress report</button></div><p class="note" id="mvMsg" role="status"></p>`:''}
 ${x.uid&&db&&canTeach(x.kula+'-'+x.level)?`<label for="fbk">Feedback for ${esc(x.name)}</label><textarea id="fbk" placeholder="What went well, and what to practise next"></textarea><p style="margin-top:8px;display:flex;flex-wrap:wrap;gap:10px;align-items:center"><button id="fbs">Send feedback</button><span class="note" id="fbm"></span></p>`:`<p class="note">${x.at?'Feedback can be sent once this student’s parent signs in (with Google or an email link) and their result is saved to the class.':'Sample student: shown to preview the layout.'}</p>`}`;
 wireClose();det.scrollIntoView({block:'nearest'});
 const mv=document.getElementById('mvB');if(mv)document.getElementById('mvGo').onclick=async()=>{const m=document.getElementById('mvMsg'),nb=mv.value,[kula,level]=nb.split('-');if(nb===x.kula+'-'+x.level){m.textContent='Already in this batch.';return}
  m.textContent='Moving…';try{await db.collection('shishyas').doc(x.uid).upd({kula,level,batch:nb,movedBy:myEmail,movedAt:Date.now()});x.kula=kula;x.level=level;draw();m.textContent=`Moved to ${bName(nb)}. ${x.name} sees it next time they open Vidyavana.`}catch(e){m.textContent='Could not move. Only the Acharya and this batch’s guru can move a student.'}};
 const rp=document.getElementById('stRep');if(rp)rp.onclick=async()=>{let n=null;try{n=one(await db.collection('notes').doc(x.uid).get())}catch(e){}openPV(reportHTML(p,x.name,x.kula,x.level,n,x),false)};
 const ta=document.getElementById('fbk');if(!ta)return;
 try{const n=one(await db.collection('notes').doc(x.uid).get());if(n&&n.text&&!ta.value)ta.value=n.text}catch(e){}
 document.getElementById('fbs').onclick=async()=>{const m=document.getElementById('fbm');m.textContent='Sending…';
  try{await db.collection('notes').doc(x.uid).set({text:ta.value.trim(),at:Date.now(),guru:(guru&&!isAdmin?guru.name:bt.guru)||''});m.textContent='Sent. The student sees it under My guru.'}catch(e){m.textContent='Could not send. Only the Acharya and this batch’s guru can write feedback.'}};
}
function openBatch(key){const [kid,lv]=key.split('-'),bt=batches[key]||{};
 det.innerHTML=`<div class="meta"><span>${esc(K[kid].n)} · ${esc(lv)} batch</span>${closeBtn()}</div><h3>Guru and live class</h3>
 <form id="bf"><label for="bg">Guru’s name</label><input id="bg" maxlength="60" value="${esc(bt.guru||'')}">
 <label for="bt">Class time</label><input id="bt" maxlength="60" placeholder="e.g. Mon, Wed, Fri · 6:30 am IST" value="${esc(bt.time||'')}">
 <label for="bl">Class link (Zoom or Google Meet)</label><input id="bl" type="url" placeholder="https://meet.google.com/…" value="${esc(bt.link||'')}">
 <p style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center"><button>Save batch</button><span class="note" id="bm"></span></p></form>`;
 wireClose();det.scrollIntoView({block:'nearest'});
 document.getElementById('bf').onsubmit=async e=>{e.preventDefault();const m=document.getElementById('bm'),link=document.getElementById('bl').value.trim();
  if(link&&!/^https:\/\//.test(link)){m.textContent='The link must start with https://';return}
  const v={key,guru:document.getElementById('bg').value.trim(),time:document.getElementById('bt').value.trim(),link};
  m.textContent='Saving…';try{await db.collection('batches').doc(key).set(v);batches[key]=v;draw();m.textContent='Saved. Students in this batch now see it.'}catch(x){m.textContent='Could not save. Only the Acharya and editors can set batches.'}};
}
document.getElementById('sampleBtn').onclick=e=>{sample=!sample;e.currentTarget.textContent=sample?'Hide the sample class':'Show a sample class';draw()};
const rows=s=>docsOf(s).map(x=>x[1]).filter(x=>x&&x.name&&K[x.kula]);
function merge(cp){Object.assign(prog.found,cp.found||{});if(cp.gita){const g=prog.gita=prog.gita||{};Object.entries(cp.gita).forEach(([k,v])=>{if(v&&!g[k])g[k]=v})}
 if(cp.enr&&K[cp.enr.kula]&&(!prog.enr||(Number(cp.enr.at)||0)<(Number(prog.enr.at)||Infinity)))prog.enr=cp.enr;
 if(cp.foundAt&&!prog.foundAt)prog.foundAt=cp.foundAt;if(cp.classInt&&(Number(cp.classInt.at)||0)>((prog.classInt&&Number(prog.classInt.at))||0))prog.classInt=cp.classInt;if(Number(cp.movedAt)>(Number(prog.movedAt)||0))prog.movedAt=cp.movedAt;
 if(cp.pts&&(Number(cp.pts.total)||0)>((prog.pts&&Number(prog.pts.total))||0))prog.pts=cp.pts;
 if(cp.dr&&(!prog.dr||(cp.dr.last||'')>(prog.dr.last||'')))prog.dr=cp.dr;
 if(cp.ep&&(Number(cp.ep.done)||0)>((prog.ep&&Number(prog.ep.done))||0))prog.ep=cp.ep;
 if(cp.eps)Object.entries(cp.eps).forEach(([k,v])=>{const a=prog.eps=prog.eps||{};if(v&&(Number(v.done)||0)>((a[k]&&Number(a[k].done))||0))a[k]=v});
 Object.entries(cp.days||{}).forEach(([k,v])=>{if(Array.isArray(v))prog.days[k]=[...new Set([...(prog.days[k]||[]),...v])]});
 Object.entries(cp.recite||{}).forEach(([k,v])=>{prog.recite[k]=Math.max(prog.recite[k]||0,Number(v)||0)});
 Object.entries(cp.read||{}).forEach(([k,v])=>{if(S[String(k).split('-')[0]]&&v){const o=prog.read[k];if(!o||(Number(v.q)||0)>(Number(o.q)||0))prog.read[k]={at:Number(v.at)||0,q:Number(v.q)||0}}});
 if(!prog.kula&&K[cp.kula]){prog.kula=cp.kula;prog.level=cp.level}}
const local0='Showing students saved on this device.';
async function useStore(d,u){
 usr=u;try{isAdmin=u?!!(await u.canEdit()):false}catch(e){}
 if(!d){acS.textContent=local0;show(curTab);return}
 db=d;try{me=u?await u.id():null}catch(e){}
 if(me){try{const cp=one(await db.collection('progress').doc(me).get());if(cp){merge(cp);if(cp.st&&cp.st.name&&!st.name){st=cp.st;store.set('vv2-state',st);render()}}}catch(e){}
  try{myNote=one(await db.collection('notes').doc(me).get())}catch(e){}
  if(cloudMode){try{const sd=one(await db.collection('shishyas').doc(me).get());if(sd&&Number(sd.movedAt)>(Number(prog.movedAt)||0)&&K[sd.kula]&&LVLS.includes(sd.level)){
   prog.kula=sd.kula;prog.level=sd.level;prog.movedAt=Number(sd.movedAt);if(prog.enr){prog.enr.kula=sd.kula;prog.enr.level=sd.level}
   const l=local(),m=l[l.length-1];if(m){Object.assign(m,{kula:sd.kula,level:sd.level,movedAt:prog.movedAt});delete m.suggest;store.set('vv2-local',l)}}}catch(e){}}
  const l=local(),mine=l[l.length-1];if(mine){mine.uid=me;store.set('vv2-local',l);cloudSet('shishyas',mine)}saveProg()}
 db.collection('batches').onSnapshot(s=>{batches={};docsOf(s).forEach(([id,v])=>{batches[v.key||id]=v});draw();if(curTab==='guru')rGur()},()=>{});
 if(cloudMode){
  db.collection('classes').onSnapshot(s=>{classes=docsOf(s).map(([id,v])=>Object.assign({},v,{id})).filter(c=>c&&c.batch&&Number(c.at));liveRefresh()},()=>{});
  db.collection('videos').onSnapshot(s=>{vids=docsOf(s).map(([id,v])=>Object.assign({},v,{id})).filter(v=>v&&/^[A-Za-z0-9_-]{11}$/.test(v.yt||'')&&S[v.subject]);liveRefresh()},()=>{});
  const shl=s=>docsOf(s).map(([id,v])=>Object.assign({},v,{id}));
  db.collection('shlokas').where('status','==','approved').onSnapshot(s=>{shlApproved=shl(s);if(curTab==='recite'&&!document.getElementById('rec').contains(document.activeElement))rRec()},()=>{});
  if(isAdmin)db.collection('shlokas').onSnapshot(s=>{shlAll=shl(s).sort((a,b)=>(b.at||0)-(a.at||0));drawDesk()},()=>{});
  else if(guru&&myEmail)db.collection('shlokas').where('by','==',myEmail).onSnapshot(s=>{shlMine=shl(s).sort((a,b)=>(b.at||0)-(a.at||0));drawDesk()},()=>{});
  if(isAdmin)db.collection('gurus').onSnapshot(s=>{gurus=docsOf(s).map(([id,v])=>Object.assign({email:id},v)).sort((a,b)=>String(a.name).localeCompare(b.name));drawDesk()},()=>{});
  if(guru&&!isAdmin){const byS={},byP={};const tb=teachB();
   acS.textContent=tb.length?'Loading your students…':'No batches are assigned to you yet.';
   tb.forEach(b=>{db.collection('shishyas').where('batch','==',b).onSnapshot(s=>{byS[b]=rows(s);cloud=Object.values(byS).flat();acS.textContent=cloud.length?`${cloud.length} student${cloud.length===1?'':'s'} in your batches.`:'No students in your batches yet.';draw()},()=>{acS.textContent='Could not load your students.'});
    db.collection('progress').where('batch','==',b).onSnapshot(s=>{byP[b]={};docsOf(s).forEach(([id,v])=>{byP[b][v.uid||id]=v});progMap=Object.assign({},...Object.values(byP))},()=>{})})}
 }
 if(isAdmin){
  db.collection('shishyas').onSnapshot(s=>{cloud=rows(s);acS.textContent=cloud.length?`${cloud.length} student${cloud.length===1?'':'s'} in the class.`:'No students have finished the path finder yet.';draw()},()=>{acS.textContent=local0});
  db.collection('progress').onSnapshot(s=>{progMap={};docsOf(s).forEach(([id,v])=>{progMap[v.uid||id]=v})},()=>{});
 }else if(!guru)acS.textContent='You can see your own result here. The full class is visible to the Acharya only.';
 if(prog.kula&&curTab==='pariksha'&&!/^#(pariksha|direct)$/.test(location.hash))curTab='aaj';
 draw();drawSubs();show(curTab);drawDesk();vdStart();orderHome();ciDrawAll();
 if(me&&rdId&&!rd.hidden&&libCache[rdId]&&partOf(rdId)>1)renderReader(libCache[rdId]);
 if(me&&!kp.hidden&&kpBody.querySelector('.kgate'))kpOpen(kpCur,false);
 drawGitaCard();if(me&&!gt.hidden&&gtCh>1&&gtBody.querySelector('.wallbox'))gOpen(gtCh);
}
async function connect(){
 if(window.VV_CLOUD_READY){
  const ac=document.getElementById('acharya'),acL=document.querySelector('nav a[href="#acharya"]');
  acS.textContent='Connecting…';
  let cl=null;try{cl=await window.VV_CLOUD_READY}catch(e){}
  if(cl){cloudMode=!!cl.cloud;myEmail=cl.email||'';guru=cl.guru||null}
  try{vvKnown=!!cl||!localStorage.getItem('vv-auth')}catch(e){vvKnown=true}if(cl&&(cl.admin||guru))try{localStorage.setItem('vv2-staff','1')}catch(e){}
  if(!cl||!(cl.admin||guru)){if(ac)ac.hidden=true;if(acL)acL.hidden=true}
  else{if(ac)ac.hidden=false;if(acL)acL.hidden=false}
  if(cl&&!cl.admin&&guru){document.getElementById('acHead').textContent='Guru desk: your batches';if(acL)acL.textContent='Guru desk';document.getElementById('acNote').textContent='Students in the batches you teach appear here. Tap a student to see their progress and send feedback. Below, schedule live classes and add video lessons.'}
  else{document.getElementById('acNote').textContent='Everyone who finishes the path finder appears here, sorted into a kula and a batch. Tap a student to see their progress and send feedback; set a guru and class link for each batch; schedule live classes, add video lessons and manage gurus below. Only Acharya accounts can see this page.';document.getElementById('sampleBtn').hidden=false}
  if(!cl){acS.textContent=local0;vdBarDraw();if(location.hash==='#visitors'&&window.VV_ACCOUNT&&VV_ACCOUNT.open)VV_ACCOUNT.open();return}
  if(cl.learner){prof={name:cl.learner.name,grp:cl.learner.grp,std:cl.learner.std||'',board:cl.learner.board||''};store.set('vv2-prof',prof);if(!st.name)render()}
  return useStore(cl.db,cl.user);
 }
 const timer=setTimeout(()=>{if(!db)acS.textContent=local0},10000);
 try{
  const c=window.claude;if(!c||!c.use){acS.textContent=local0;const ac=document.getElementById('acharya'),acL=document.querySelector('nav a[href="#acharya"]');if(ac)ac.hidden=true;if(acL)acL.hidden=true;return}
  const [d,u,dc,tt]=await Promise.all([c.use('db'),c.use('user'),c.use('dictation'),c.use('tts')]);clearTimeout(timer);if(tt){tts=tt;if(rdId&&libCache[rdId])renderReader(libCache[rdId])}
  if(dc)useDict(dc);
  await useStore(d,u);
 }catch(e){clearTimeout(timer);acS.textContent=local0}
}
/* ---- live classes, guru video lessons, guru accounts ---- */
const LINKRE=/^https:\/\/(meet\.google\.com|([a-z0-9-]+\.)?zoom\.us|meet\.jit\.si|teams\.microsoft\.com|teams\.live\.com)\/\S*$/i;
const ytId=u=>{u=String(u||'').trim();let m=u.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/);return m?m[1]:''};
const allBatches=()=>Object.keys(K).flatMap(k=>LVLS.map(l=>k+'-'+l));
const bName=b=>{const [k,l]=String(b).split('-');return K[k]?K[k].n+' · '+l:b};
const teachB=()=>isAdmin?allBatches():guru?guru.batches.filter(b=>K[b.split('-')[0]]):[];
const canTeach=b=>isAdmin||!!(guru&&guru.batches.includes(b));
const myBatch=()=>prog.kula&&prog.level?prog.kula+'-'+prog.level:'';
const when=t=>new Date(t).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const partName=p=>!p?'All parts':p==1?'Introduction':'Part '+p;
let deskFlash='',guru=null,cloudMode=false,myEmail='',classes=[],vids=[],gurus=[],deskOpen='cls',editG=null;
function upcoming(list){const now=Date.now();return list.filter(c=>c.at+(Number(c.mins)||60)*60000>now).sort((a,b)=>a.at-b.at)}
function clsRow(c,manage){const now=Date.now(),open=now>=c.at-15*60000,live=now>=c.at;
 return `<div class="cls"><div><b>${esc(c.title)}</b><span class="note">${esc(when(c.at))} · ${Number(c.mins)||60} min${c.guru?' · '+esc(c.guru):''}${manage?' · '+esc(bName(c.batch)):''}</span>${c.rec?'<span class="tag">Will be recorded</span>':''}</div>
 ${manage?`<button class="ghost sm" data-xc="${esc(c.id)}">Cancel class</button>`:open&&LINKRE.test(c.link||'')?`<a class="btn sm${live?' livebtn':''}" href="${esc(c.link)}" target="_blank" rel="noopener">${live?'Join now':'Join'}</a>`:`<span class="note">Join opens 15 min before</span>`}</div>`}
function vidCard(v,manage){return `<div class="vcard"><div class="vbox"><button class="vthumb" data-yt="${esc(v.yt)}" aria-label="Play video: ${esc(v.title)}"><img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt="" loading="lazy"><span class="vplay" aria-hidden="true">▶</span></button></div><b>${esc(v.title)}</b><span class="note">${esc(S[v.subject]?S[v.subject].n:'')}${v.part?' · '+partName(v.part):''}${v.guru?' · '+esc(v.guru):''}${manage?' · '+(v.batch?esc(bName(v.batch)):'All students'):''}</span>${manage?`<button class="ghost sm" data-xv="${esc(v.id)}">Remove</button>`:''}</div>`}
function wireVids(root){root.querySelectorAll('[data-yt]').forEach(b=>b.onclick=()=>{const id=b.dataset.yt;if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;window.VV_HUSH&&VV_HUSH();
 const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&modestbranding=1&playsinline=1';f.title=b.getAttribute('aria-label')||'Video lesson';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.replaceWith(f)})}
function seenVid(v){return v.batch?(v.batch===myBatch()||canTeach(v.batch)):true}
function drawVids(){const box=document.getElementById('rVids');if(!box||!rdId)return;const sid=subOf(rdId),p=partOf(rdId);
 const l=vids.filter(v=>v.subject===sid&&(!v.part||Number(v.part)===p)&&seenVid(v)).sort((a,b)=>(b.at||0)-(a.at||0));
 box.closest('section').hidden=!l.length;box.innerHTML=l.map(v=>vidCard(v)).join('');wireVids(box)}
function liveRefresh(){if(curTab==='guru'&&!document.getElementById('gur').contains(document.activeElement))rGur();drawVids();drawDesk()}
setInterval(()=>{if(cloudMode&&curTab==='guru'&&!document.hidden)rGur()},60000);
function gurLive(){if(!cloudMode)return '';const b=myBatch();if(!b)return '';
 if(!access())return `<h3 style="margin-top:20px">Live classes</h3><p class="note">Live classes and batch videos are for enrolled students. ${accessLine()} <a href="#pariksha">Enroll</a></p>`;
 const cl=upcoming(classes.filter(c=>c.batch===b)).slice(0,6),vl=vids.filter(v=>v.batch===b).sort((a,c)=>(c.at||0)-(a.at||0));
 return `<h3 style="margin-top:20px">Live classes</h3>${cl.length?`<div class="clist">${cl.map(c=>clsRow(c)).join('')}</div>`:'<p class="note">No live classes scheduled yet. Your guru will add them here.</p>'}
 <p class="note">Classes are for the whole batch, never one-to-one. When you join, set your display name to your first name, and keep a parent nearby for younger learners.</p>
 ${vl.length?`<h3 style="margin-top:20px">Video lessons for your batch</h3><div class="vgrid">${vl.map(v=>vidCard(v)).join('')}</div>`:''}`}
function bOpts(list,sel){return list.map(b=>`<option value="${b}"${b===sel?' selected':''}>${esc(bName(b))}</option>`).join('')}

/* ---- Acharya desk: Interest (anonymous day totals from stats/) ---- */
let intDays=7,intDocs=null,intUnsub=null,intErr='',intAgain=null,intAt=0;
const INT_SUB=['veda','sanskrit','jyotisha','ganita','ayurveda','yoga','dhanurveda','artha','dharma','itihasa','darshana','kavya','sangeeta','natya','vastu','vrikshayurveda','rasashastra','chitrakala','pakashastra','nauka'];
function intListen(){if(intUnsub||!db)return;const x=new Date(Date.now()+5.5*3600e3-31*864e5),from=x.toISOString().slice(0,10);
 // older counts are in Firestore stats/, newer ones on Vina's server: both are added together
 let fsRows=[],wkRows=[];const join=()=>{intDocs=fsRows.concat(wkRows);intErr='';vdDraw()};
 intAgain=async()=>{const U=((window.VV_CONFIG||{}).ai||{}).url;if(!U)return;try{const A=window.VV_ACCOUNT,tk=A&&A.token?await A.token():null;if(!tk)return;
  const r=await fetch(U.replace(/\/+$/,'')+'/stats',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify({from})});
  if(r.ok){wkRows=((await r.json()).rows||[]);intAt=Date.now();join()}}catch(e){}};intAgain();
 try{intUnsub=db.collection('stats').where('d','>=',from).onSnapshot(rows=>{fsRows=rows.map(r=>r.data());join()},e=>{if(wkRows.length){join();return}intErr='The counts could not be read. Check that the latest database rules are published.';vdDraw()})}catch(e){intErr='The counts could not be read.'}}
/* ---- Acharya desk: exams people asked for (kept on Vina's server, worker route /wishes) ---- */
let wishL=null,wishM=[],wishX=[],wishAll=0,wishOn=0,wishErr='';
async function wishGet(o){const U=((window.VV_CONFIG||{}).ai||{}).url,A=window.VV_ACCOUNT;try{const tk=A&&A.token?await A.token():null;if(!U||!tk)throw 0;
 const r=await fetch(U.replace(/\/+$/,'')+'/wishes',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify(o||{})});if(r.status===400||r.status===404){wishErr='Exam requests will show here once they are switched on.';vdDraw();return}if(!r.ok)throw 0;const j=await r.json();wishL=j.rows||[];wishM=j.more||[];wishErr='';
 if(!wishX.length)try{wishX=(await (await fetch('/data/exams.json')).json()).map(x=>[x.id,x.n]).sort((a,b)=>a[1]<b[1]?-1:1)}catch(e){}}catch(e){wishErr='The exam requests could not be read just now.'}
 vdDraw()}
function wishBox(){if(!wishOn){wishOn=1;wishGet()}
 let h='';if(wishErr)return h+`<p class="note">${wishErr}</p>`;if(!wishL)return h+'<p class="note">Loading…</p>';
 const top=(k,f)=>{const c={};wishM.forEach(m=>{if(m.k===k&&m[f])c[m[f]]=(c[m[f]]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,4).map(x=>{let n=x;if(f==='l')try{n=new Intl.DisplayNames(['en'],{type:'language'}).of(x)}catch(e){}return esc(n)+' '+c[x]}).join(', ')};
 const L=wishL.filter(r=>wishAll||!r.done),left=wishL.filter(r=>!r.done).length;
 h+=L.length?`<div class="wsl">${L.slice(0,60).map(r=>{const s=top(r.k,'st'),l=top(r.k,'l'),nt=wishM.filter(m=>m.k===r.k&&m.note).slice(0,12);return `<div class="wsr"><b>${esc(r.q)}</b> <span>${r.n} ${r.n===1?'request':'requests'}${r.b?`, ${r.b} want an alert`:''}</span>${s?`<div class="note">State: ${s}</div>`:''}${l?`<div class="note">Language: ${l}</div>`:''}${nt.length?`<details><summary>${nt.length} ${nt.length===1?'note':'notes'}</summary><ul>${nt.map(m=>`<li>${esc(m.note)}</li>`).join('')}</ul></details>`:''}
 ${r.done?`<p class="note">${r.done==='-'?'Hidden':'Added: '+esc((wishX.find(x=>x[0]===r.done)||[0,r.done])[1])+(r.told?', alerts sent':', alerts go out this evening after 6 PM')} <button class="ghost" data-wo="${r.k}">Undo</button></p>`:`<p class="wsa"><select data-ws="${r.k}" aria-label="Exam now on the site"><option value="">Added as…</option>${wishX.map(x=>`<option value="${esc(x[0])}">${esc(x[1])}</option>`).join('')}</select><button class="ghost" data-wh="${r.k}">Hide</button></p>`}</div>`}).join('')}</div>`:'<p class="note">No open requests yet.</p>';
 if(wishL.length>left)h+=`<button class="ghost" data-wa>${wishAll?'Show only open requests':'Show added and hidden ones too'}</button>`;
 return h+'<p class="note">Most requested first. When an exam goes live under the same name, it is marked by itself in the evening. If the name is different, choose the exam in “Added as”. People who asked for an alert then get one.</p>'}
function deskInt(){intListen();
 if(intErr)return `<p class="note">${esc(intErr)}</p>`;if(!intDocs)return '<p class="note">Loading the counts…</p>';
 const cut=new Date(Date.now()+5.5*3600e3-(intDays-1)*864e5).toISOString().slice(0,10),T={},D={};
 intDocs.forEach(r=>{if(!r||r.d<cut)return;T[r.k]=(T[r.k]||0)+(r.n||0);if(r.k==='visit')D[r.d]=(D[r.d]||0)+(r.n||0)});
 const n=k=>T[k]||0,pc=(a,b)=>b?Math.round(a/b*100)+'%':'—',av=(a,b)=>b?(a/b).toFixed(1):'—',G=[['c','Children'],['t','Teens'],['a','Adults']];
 const bar=(v,max)=>`<span class="ibar"><i style="width:${max?Math.max(2,Math.round(v/max*100)):0}%"></i></span>`;
 const days=[];for(let i=intDays-1;i>=0;i--)days.push(new Date(Date.now()+5.5*3600e3-i*864e5).toISOString().slice(0,10));const dmax=Math.max(1,...days.map(d=>D[d]||0));
 const V=n('visit');
 let h=`<div class="chips">${[[7,'Last 7 days'],[30,'Last 30 days']].map(([v,t])=>`<button class="ghost${intDays===v?' on':''}" data-id="${v}">${t}</button>`).join('')}</div>`;
 // people, not visits
 {const P={};intDocs.forEach(r=>{if(r)P[r.d+' '+r.k]=(P[r.d+' '+r.k]||0)+(r.n||0)});const dd=i=>new Date(Date.now()+5.5*3600e3-i*864e5).toISOString().slice(0,10),t0=dd(0),wd=(new Date(Date.now()+5.5*3600e3).getUTCDay()+6)%7,mdy=+t0.slice(8)-1,sm=(k,a,b)=>{let s=0;for(let i=a;i<=b;i++)s+=P[dd(i)+' '+k]||0;return s};
 const C=[['Today',0,0,'day'],['Yesterday',1,1,'day'],['This week',0,wd,'wk'],['This month',0,mdy,'mo']],row=(t,f)=>`<tr><th>${t}</th>${C.map(c=>`<td>${f(c)}</td>`).join('')}</tr>`,ppl=a=>c=>`<b>${sm(a+'-'+c[3],c[1],c[2])}</b>`,all=k=>c=>sm(k,c[1],c[2]),mk=c=>Object.keys(P).reduce((s,x)=>{const [d,k]=x.split(' ');return /^mock-/.test(k)&&d>=dd(c[2])&&d<=dd(c[1])?s+P[x]:s},0);
 h=`<h4 class="dsub">How many people</h4><div class="iscroll"><table class="itab"><thead><tr><th></th>${C.map(c=>`<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${row('Whole website',ppl('pp'))}${row('First time here',all('pp-new'))}${row('Came back',all('pp-back'))}</tbody></table></div>
 <h4 class="dsub">Exam section</h4><div class="iscroll"><table class="itab"><thead><tr><th></th>${C.map(c=>`<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${row('Students',ppl('ex'))}${row('First time here',all('ex-new'))}${row('Came back',all('ex-back'))}${row('Questions answered',all('ex-ans'))}${row('Mock tests started',mk)}${row('Mock tests finished',all('ex-mdone'))}${row('Chose their exam',all('plan-start'))}${row('Friends challenged',all('vs-send'))}${row('Started saving progress',all('save-on'))}</tbody></table></div>
 <p class="note">One phone or browser counts as one person. “Came back” counts a person once for each later day. People counting began on 28 December 2026. Your own visits are not counted once you have signed in on that phone.</p>`+h}
 if(!V&&!Object.keys(T).length)return h+'<p class="note">No visits counted yet for this period. Counting starts once the new database rules are published, and visits by you and your gurus are not counted.</p>';
 h+=`<div class="istat"><div><b>${V}</b><span>visits</span></div><div><b>${n('visit-new')}</b><span>first-time visitors</span></div><div><b>${av(n('mins'),V)}</b><span>active minutes per visit</span></div><div><b>${pc(n('stay-10'),V)}</b><span>stayed 10+ minutes</span></div></div>
 <h4 class="dsub">Visits per day</h4><div class="idays">${days.map(d=>`<span title="${d}: ${D[d]||0} visits"><i style="height:${Math.round((D[d]||0)/dmax*100)}%"></i><small>${+d.slice(8)}</small></span>`).join('')}</div>
 <h4 class="dsub">How long people stay</h4><table class="itab"><tbody>${[['1+ minute','stay-1'],['3+ minutes','stay-3'],['10+ minutes','stay-10'],['30+ minutes','stay-30']].map(([t,k])=>`<tr><th>${t}</th><td>${n(k)}</td><td>${pc(n(k),V)}</td><td>${bar(n(k),V)}</td></tr>`).join('')}</tbody></table>
 <p class="note">On phones ${pc(n('visit-m'),V)} · on computers ${pc(n('visit-d'),V)} · already signed in ${pc(n('visit-signed'),V)}</p>
 <h4 class="dsub">By age group</h4><p class="note" style="margin-top:0">From the age group people choose when they give their name; “not given” is everyone who has not chosen yet.</p>
 <div class="iscroll"><table class="itab"><thead><tr><th></th>${G.map(g=>`<th>${g[1]}</th>`).join('')}<th>Not given</th></tr></thead><tbody>${[['Visits','visit'],['Active minutes','mins'],['Chapters opened',INT_SUB.map(s=>'sub-'+s)],['Stories read, watched or heard',['ramayana','mahabharata','panchatantra'].flatMap(x=>['read','watch','listen'].map(m=>'ep-'+m+'-'+x))],['Riddles of the day','riddle'],['Panchang lesson','pj-learn'],['Path finder finished','pf-finish']].map(([t,ks])=>{ks=[].concat(ks);const tot=ks.reduce((a,k)=>a+n(k),0),gs=G.map(g=>ks.reduce((a,k)=>a+n(k+'@'+g[0]),0));return `<tr><th>${t}</th>${gs.map(v=>`<td>${v}</td>`).join('')}<td>${Math.max(0,tot-gs.reduce((a,b)=>a+b,0))}</td></tr>`}).join('')}</tbody></table></div>`;
 const subs=INT_SUB.map(s=>({s,o:n('sub-'+s),w:n('want-'+s),i:n('int-'+s),x:n('not-'+s)})).sort((a,b)=>(b.w*2+b.i+b.o)-(a.w*2+a.i+a.o)),smax=Math.max(1,...subs.map(x=>x.o));
 h+=`<h4 class="dsub">What people want to learn</h4><p class="note" style="margin-top:0">Opened = chapters opened. The other columns are the path finder question “Did this riddle spark your curiosity?”.</p>
 <div class="iscroll"><table class="itab"><thead><tr><th>Subject</th><th>Opened</th><th>I want to learn this</th><th>Interesting</th><th>Not for me</th><th></th></tr></thead><tbody>${subs.map(x=>`<tr><th>${esc(S[x.s].n)}</th><td>${x.o}</td><td><b>${x.w}</b></td><td>${x.i}</td><td>${x.x}</td><td>${bar(x.o,smax)}</td></tr>`).join('')}</tbody></table></div>
 <p class="note">Most opened by age group: ${G.map(g=>{const t=INT_SUB.map(s=>[s,n('sub-'+s+'@'+g[0])]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3);return `<b>${g[1]}</b>: ${t.length?t.map(x=>esc(S[x[0]].n)).join(', '):'no data yet'}`}).join(' · ')}</p>
 <h4 class="dsub">Daily stories</h4><table class="itab"><thead><tr><th></th><th>Read</th><th>Watched</th><th>Listened</th></tr></thead><tbody>${['ramayana','mahabharata','panchatantra'].map(x=>`<tr><th>${x[0].toUpperCase()+x.slice(1)}</th><td>${n('ep-read-'+x)}</td><td>${n('ep-watch-'+x)}</td><td>${n('ep-listen-'+x)}</td></tr>`).join('')}</tbody></table><p class="note">Episodes finished with the question: ${n('ep-done')}</p>
 <h4 class="dsub">Today tab and panchang</h4><table class="itab"><tbody>${[['Riddle of the day answered','riddle'],['Panchang card seen','pj-card'],['Panchang lesson opened','pj-learn'],['Panchang lesson quiz finished','pj-quiz'],['Panchang for own location','pj-myloc'],['Sadhana days completed','sadhana'],['Foundation lessons passed','fnd'],['Recitation practice','recite-try'],['Chapter quizzes finished','quiz-done']].map(([t,k])=>`<tr><th>${t}</th><td>${n(k)}</td></tr>`).join('')}</tbody></table>
 <h4 class="dsub">Home slideshow taps</h4><table class="itab"><tbody>${[['Story slides','sl-story'],['Panchang: Full panchang','sl-pj'],['Panchang: Learn to read it','sl-learn'],['Riddle slide','sl-riddle'],['Shloka slide','sl-shloka']].map(([t,k])=>`<tr><th>${t}</th><td>${n(k)}</td></tr>`).join('')}</tbody></table>
 <h4 class="dsub">From visit to student</h4><table class="itab"><tbody>${[['Visits','visit'],['Path finder started','pf-start'],['Path finder finished','pf-finish'],['Direct enrollment started','enroll-start'],['Direct enrollment finished','enroll-finish'],['Sign-in opened','signin-open']].map(([t,k])=>`<tr><th>${t}</th><td>${n(k)}</td><td>${bar(n(k),V)}</td></tr>`).join('')}</tbody></table>
 <h4 class="dsub">Where visitors come from</h4><table class="itab"><tbody>${['google','whatsapp','facebook','instagram','youtube','other','direct'].map(k=>[k,n('src-'+k)]).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><th>${k==='direct'?'Typed the address or a saved link':k==='other'?'Other websites':k[0].toUpperCase()+k.slice(1)}</th><td>${v}</td><td>${pc(v,V)}</td></tr>`).join('')}</tbody></table>
 <p class="note">Anonymous day totals only: no names, no device IDs and no cookies, as the DPDP Act requires for children. Visits by you and your gurus are not counted.</p>`;
 return h}
/* ---- Visitors: the Acharya's own page (#visitors), with a bar on top of the home page. Plain sentences first, every table under "All numbers". ---- */
const vdE=document.getElementById('vd'),vdB=document.getElementById('vdBody'),vdBar=document.getElementById('vdBar');let vdP='t',vdBack='',vdName={},vdF={};
const vdIst=()=>new Date(Date.now()+5.5*3600e3),vdDay=i=>new Date(vdIst()-i*864e5).toISOString().slice(0,10),vdNice=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'long',timeZone:'UTC'});
function vdSum(){const D={};(intDocs||[]).forEach(r=>{if(r&&r.d)(D[r.d]=D[r.d]||{})[r.k]=((D[r.d]||{})[r.k]||0)+(r.n||0)});return D}
function vdBarDraw(){if(!vdBar)return;const on=cloudMode&&isAdmin&&!/vina-ai/.test(location.pathname);vdBar.hidden=!on;const l=document.getElementById('vdNav');if(l)l.hidden=!on;try{if(on)localStorage.setItem('vv2-vdbar','1');else localStorage.removeItem('vv2-vdbar')}catch(e){}if(!on)return;
 const D=vdSum()[vdDay(0)]||{},w=(wishL||[]).filter(r=>!r.done).length;
 vdBar.innerHTML=`<span><b>${intDocs?`${D['pp-day']||0} ${D['pp-day']===1?'person':'people'} today`:'Your visitors'}</b><small>${intDocs?`${D['ex-day']||0} for exams${w?`, ${w} exam ${w===1?'request':'requests'}`:''}`:'Tap to see who came'}</small></span><i>Open</i>`}
function vdStart(){if(!(cloudMode&&isAdmin)){vdBarDraw();return}intListen();if(!wishOn){wishOn=1;wishGet()}vdBarDraw();if(location.hash==='#visitors')vdOpen()}
function vdOpen(){if(!(cloudMode&&isAdmin))return;
 if(vdE.hidden){lastFocus=document.activeElement;vdE.hidden=false;document.body.style.overflow='hidden';if(intAgain&&Date.now()-intAt>6e4){intAgain();wishGet()}
  if(!vdName.ok)fetch('/data/exam-index.json').then(r=>r.json()).then(j=>{j.s.forEach(s=>{if(s[0]==='mock')vdName[s[4].split('=')[1]]=s[1].replace(/ mock test$/,'')});vdName.ok=1;vdDraw()}).catch(()=>{})}
 vdDraw();vdE.scrollTop=0;document.getElementById('vdClose').focus({preventScroll:true})}
function vdClose(silent){if(vdE.hidden)return;vdE.hidden=true;document.body.style.overflow='';if(!silent){try{history.replaceState(null,'','#top')}catch(e){}tbSync()}if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
document.getElementById('vdClose').onclick=()=>vdClose();addEventListener('keydown',e=>{if(e.key==='Escape'&&!vdE.hidden)vdClose()});if(vdBar){vdBar.onclick=()=>go('visitors');try{if(localStorage.getItem('vv2-vdbar')&&!/vina-ai/.test(location.pathname)){vdBar.innerHTML='<span><b>Your visitors</b><small>Getting today’s numbers…</small></span><i>Open</i>';vdBar.hidden=false}}catch(e){}}
function vdDraw(){vdBarDraw();if(vdE.hidden)return;if(vdB.contains(document.activeElement)&&document.activeElement.tagName==='SELECT')return;
 const D=vdSum(),wd=(vdIst().getUTCDay()+6)%7,md=+vdDay(0).slice(8)-1,R={t:[0,0,'day'],y:[1,1,'day'],w:[0,wd,'wk'],m:[0,md,'mo']}[vdP],T={};
 for(let i=R[0];i<=R[1];i++){const x=D[vdDay(i)]||{};Object.keys(x).forEach(k=>T[k]=(T[k]||0)+x[k])}
 const n=k=>T[k]||0,N=v=>v.toLocaleString('en-IN'),pl=(v,a,b)=>v===1?a:b,ppl=n('pp-'+R[2]),ex=n('ex-'+R[2]),V=n('visit'),yes=(D[vdDay(1)]||{})['pp-day']||0;
 let best=null;Object.keys(D).forEach(d=>{const v=D[d]['pp-day']||0;if(v&&(!best||v>best[1]))best=[d,v]});
 const mocks=Object.keys(T).filter(k=>/^mock-/.test(k)).map(k=>[k.slice(5),T[k]]).sort((a,b)=>b[1]-a[1]),mk=mocks.reduce((a,x)=>a+x[1],0),subs=INT_SUB.map(s=>[S[s].n,n('sub-'+s)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),src=[['google','Google search'],['whatsapp','WhatsApp'],['facebook','Facebook'],['instagram','Instagram'],['youtube','YouTube'],['other','Other websites'],['direct','Typed the address or used a saved link']].map(x=>[x[1],n('src-'+x[0])]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),chap=subs.reduce((a,x)=>a+x[1],0);
 const say=vdP==='t'?(ppl>yes&&yes?`More than yesterday already. Yesterday was ${N(yes)}.`:yes?`Yesterday, the full day was ${N(yes)}. Today is not over yet.`:'Today is not over yet.'):vdP==='y'?'The full day.':vdP==='w'?'From Monday until now.':`From ${vdNice(vdDay(md))} until now.${vdDay(md)<'2026-12-28'?' Counting people began on 28 December 2026.':''}`;
 const line=(v,a,b)=>`<li><b>${N(v)}</b><span>${a}${b?`<small>${b}</small>`:''}</span></li>`,rank=(l,u)=>{const m=l.length?l[0][1]:1;return `<ol class="vdr">${l.slice(0,5).map(x=>`<li><span>${esc(x[0])}</span><i style="width:${Math.max(4,Math.round(x[1]/m*100))}%"></i><b>${N(x[1])}</b></li>`).join('')}</ol>`};
 const fold=(id,t,b)=>`<details data-f="${id}"${vdF[id]?' open':''}><summary>${t}</summary><div>${b}</div></details>`,op=(wishL||[]).filter(r=>!r.done).length,days=[...Array(14)].map((_,i)=>vdDay(13-i)),dm=Math.max(1,...days.map(d=>(D[d]||{}).visit||0));
 let h=`<div class="vdp" role="group" aria-label="Show">${[['t','Today'],['y','Yesterday'],['w','This week'],['m','This month']].map(([k,t])=>`<button type="button" data-p="${k}" aria-pressed="${vdP===k}">${t}</button>`).join('')}</div>`;
 if(!intDocs)h+=`<p class="vdn">${intErr?esc(intErr):'Loading the numbers…'}</p>`;
 else{h+=`<div class="vdbig"><b>${N(ppl)}</b><span>${pl(ppl,'person','people')} opened Vidyavana</span></div><p class="vdn">${say}${best&&best[1]>1?` <strong>Best day so far: ${vdNice(best[0])}, ${N(best[1])} people.</strong>`:''}</p>
 <ul class="vdl">${line(n('pp-new'),'came for the first time')}${line(n('pp-back'),'came back again','They liked it enough to return.')}${line(ex,`used the exam section`)}${line(n('ex-ans'),`exam ${pl(n('ex-ans'),'question','questions')} answered`)}${line(mk,`mock ${pl(mk,'test','tests')} started`,`${N(n('ex-mdone'))} finished`)}${line(chap,`gurukul ${pl(chap,'lesson','lessons')} opened`)}${line(V?Math.round(n('mins')/V):0,`${pl(V?Math.round(n('mins')/V):0,'minute','minutes')} spent in one visit, on average`)}</ul>`;
  if(mocks.length)h+=`<h3>Mock tests they chose</h3>${rank(mocks.map(x=>[vdName[x[0]]||x[0],x[1]]))}`;if(subs.length)h+=`<h3>Gurukul subjects they opened</h3>${rank(subs)}`;if(src.length)h+=`<h3>How they found us</h3>${rank(src)}`;}
 h+=`<h3>Exams people asked for${op?` <em>${op}</em>`:''}</h3>${wishBox()}`;
 if(intDocs)h+=`<h3>Visits in the last 14 days</h3><p class="vdn">One person can visit more than once.</p><div class="vdg">${days.map(d=>{const v=(D[d]||{}).visit||0;return `<span><b>${v||''}</b><i style="height:${Math.round(v/dm*100)}%"></i><small>${+d.slice(8)}</small></span>`}).join('')}</div>`;
 h+=`<h3>Your own visits</h3><p class="vdn">${VV_OFF()?'This browser is <strong>not counted</strong>.':'This browser is counted.'} Another phone, computer or browser where you are not signed in is counted like a visitor. Open this link there once, and it stops.</p><button type="button" class="ghost" data-mine>Copy the link</button>`;
 h+=`<div class="vdf">${fold('w','What do these words mean?',`<dl><dt>Person</dt><dd>One phone or computer browser. If someone uses a phone and a computer, they count as two.</dd><dt>Visit</dt><dd>Each time someone opens the website. One person can make many visits.</dd><dt>Came for the first time</dt><dd>That phone had never opened Vidyavana before.</dd><dt>Came back again</dt><dd>That phone had opened Vidyavana on an earlier day. When this number grows, people like what we make.</dd><dt>Exam section</dt><dd>Vidyavana Exams: dates, practice and mock tests.</dd><dt>Not counted</dt><dd>You and your gurus are not counted, on any phone where you have signed in on the home page, or where the link under “Your own visits” was opened once. No names are saved, so we only know how many came, not who.</dd></dl>`)}${fold('c','Live class requests',ciAdmin())}${intDocs?fold('a','All numbers, for a closer look',deskInt()):''}</div><button type="button" class="ghost vdre" data-re>Refresh the numbers</button>`;
 vdB.innerHTML=h;vdB.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{vdP=b.dataset.p;vdDraw();const z=vdB.querySelector(`[data-p="${vdP}"]`);if(z)z.focus({preventScroll:true})});vdB.querySelectorAll('details[data-f]').forEach(d=>d.ontoggle=()=>{vdF[d.dataset.f]=d.open});
 {const b=vdB.querySelector('[data-mine]'),u='https://vidyavanagurukul.in/?mine=1';if(b)b.onclick=async()=>{try{await navigator.clipboard.writeText(u);b.textContent='Copied. Open it once on the other phone.'}catch(e){b.textContent=u}}}
 vdB.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{intDays=+b.dataset.id;vdDraw()});
 vdB.querySelector('[data-re]').onclick=e=>{e.target.disabled=true;e.target.textContent='Refreshing…';Promise.all([intAgain&&intAgain(),wishGet()]).then(()=>vdDraw())};
 vdB.querySelectorAll('[data-ws]').forEach(b=>b.onchange=()=>{if(b.value){b.disabled=true;b.blur();wishGet({k:b.dataset.ws,done:b.value})}});vdB.querySelectorAll('[data-wh]').forEach(b=>b.onclick=()=>{b.disabled=true;wishGet({k:b.dataset.wh,done:'-'})});vdB.querySelectorAll('[data-wo]').forEach(b=>b.onclick=()=>{b.disabled=true;wishGet({k:b.dataset.wo,done:''})});vdB.querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>{wishAll=!wishAll;vdDraw()});ciAdminWire(vdB)}
function drawDesk(force){const el=document.getElementById('desk');if(!el)return;if(!cloudMode||!(isAdmin||guru)){el.innerHTML='';return}
 const tb=teachB(),tabs=[['cls','Live classes'],['vid','Video lessons'],['shl','Shlokas'+(isAdmin&&shlAll.some(d=>d.status!=='approved')?' ('+shlAll.filter(d=>d.status!=='approved').length+')':'')]].concat(isAdmin?[['gur','Gurus']]:[]);
 const af=document.activeElement;if(!force&&af&&af.closest&&af.closest('#desk form')&&(af.value||'').length)return;
 if(!force&&deskOpen==='shl'&&(recSt.rec||recSt.blob||[...el.querySelectorAll('#shF input[type=text],#shF input:not([type]),#shF textarea')].some(x=>x.value.trim())))return;
 let h=`<h3>${isAdmin?'Teaching desk':'Your teaching desk'}</h3><div class="chips">${tabs.map(([k,t])=>`<button class="ghost${deskOpen===k?' on':''}" data-dt="${k}">${t}</button>`).join('')}${isAdmin?'<a class="btn ghost" href="#visitors">Visitors</a>':''}</div>`;
 if(!tb.length&&deskOpen!=='gur')h+='<p class="note">No batches are assigned to you yet. Ask the Acharya to add them.</p>';
 else if(deskOpen==='cls'){const t=new Date(),d=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
  const mine=upcoming(classes.filter(c=>canTeach(c.batch)));
  h+=`<form id="lcF" class="dform"><label for="lcB">Batch</label><select id="lcB">${bOpts(tb)}</select>
  <label for="lcT">Topic</label><input id="lcT" maxlength="80" required placeholder="e.g. Chanting the Shanti mantras">
  <div class="row3"><div><label for="lcD">Date</label><input id="lcD" type="date" required value="${d}"></div><div><label for="lcH">Start time</label><input id="lcH" type="time" required value="18:00"></div><div><label for="lcM">Length</label><select id="lcM"><option>30</option><option>45</option><option selected>60</option><option>90</option></select></div></div>
  <label for="lcL">Meeting link (Google Meet, Zoom, Jitsi or Teams)</label><input id="lcL" type="url" required placeholder="https://meet.google.com/abc-defg-hij">
  <label for="lcR">Repeat</label><select id="lcR"><option value="1">Once</option><option value="4">Weekly for 4 weeks</option><option value="8">Weekly for 8 weeks</option><option value="12">Weekly for 12 weeks</option></select>
  <label class="chk"><input type="checkbox" id="lcRec"> This class will be recorded (parents and students are told in advance)</label>
  <p class="note">Turn on the waiting room or host approval in your meeting app, and admit only students you recognise.</p>
  <p class="frow"><button>Schedule class</button><span class="note" id="lcMsg" role="status"></span></p></form>
  <h4 class="dsub">Upcoming</h4>${mine.length?`<div class="clist">${mine.map(c=>clsRow(c,1)).join('')}</div>`:'<p class="note">Nothing scheduled yet.</p>'}`}
 else if(deskOpen==='vid'){const subs=ORDER.filter(s=>isAdmin||(guru&&guru.subjects.includes(s))||tb.length);
  const ml=vids.filter(v=>v.batch?canTeach(v.batch):(isAdmin||(guru&&guru.subjects.includes(v.subject)))).sort((a,b)=>(b.at||0)-(a.at||0));
  h+=`<form id="vdF" class="dform"><p class="note" style="margin-top:0">Upload to YouTube as <b>Unlisted</b>, set it as “Made for kids”, then paste the link here.</p>
  <label for="vdT">Title</label><input id="vdT" maxlength="80" required placeholder="e.g. The seven swaras, sung slowly">
  <label for="vdU">YouTube link</label><input id="vdU" type="url" required placeholder="https://youtu.be/…">
  <div class="row3"><div><label for="vdS">Subject</label><select id="vdS">${subs.map(s=>`<option value="${s}">${esc(S[s].n)}</option>`).join('')}</select></div><div><label for="vdP">Part</label><select id="vdP">${[0,1,2,3,4].map(p=>`<option value="${p}">${partName(p)}</option>`).join('')}</select></div></div>
  <label for="vdB">Who sees it</label><select id="vdB">${isAdmin||(guru&&guru.subjects.length)?'<option value="">All students (in that subject’s reading)</option>':''}${bOpts(tb)}</select>
  <p class="frow"><button>Add video</button><span class="note" id="vdMsg" role="status"></span></p></form>
  <h4 class="dsub">Your videos</h4>${ml.length?`<div class="vgrid">${ml.map(v=>vidCard(v,1)).join('')}</div>`:'<p class="note">No videos yet.</p>'}`}
 else if(deskOpen==='shl')h+=deskShl(tb);
 else if(deskOpen==='gur'&&isAdmin){const g=editG||{};
  h+=`<form id="gF" class="dform"><p class="note" style="margin-top:0">Add a guru by the Google email they will sign in with. They see only the batches you tick, and can teach and post videos there.</p>
  <label for="gN">Guru’s name</label><input id="gN" maxlength="60" required value="${esc(g.name||'')}">
  <label for="gE">Google email</label><input id="gE" type="email" required value="${esc(g.email||'')}" ${g.email?'readonly':''}>
  <fieldset class="checks"><legend>Batches they teach</legend>${allBatches().map(b=>`<label class="chk"><input type="checkbox" name="gb" value="${b}"${(g.batches||[]).includes(b)?' checked':''}> ${esc(bName(b))}</label>`).join('')}</fieldset>
  <fieldset class="checks"><legend>Subjects they can post videos to for all students</legend>${ORDER.map(s=>`<label class="chk"><input type="checkbox" name="gs" value="${s}"${(g.subjects||[]).includes(s)?' checked':''}> ${esc(S[s].n)}</label>`).join('')}</fieldset>
  <label class="chk"><input type="checkbox" id="gV" required${g.email?' checked':''}> I have checked this guru’s identity and background, and they have agreed to Vidyavana’s child-safety rules.</label>
  <p class="frow"><button>${g.email?'Save changes':'Add guru'}</button>${g.email?'<button type="button" class="ghost" id="gC">Cancel</button>':''}<span class="note" id="gMsg" role="status"></span></p></form>
  <h4 class="dsub">Gurus</h4>${gurus.length?gurus.map(x=>`<div class="cls"><div><b>${esc(x.name)}</b><span class="note">${esc(x.email)} · ${(x.batches||[]).length} batch${(x.batches||[]).length===1?'':'es'}${x.active===false?' · paused':''}</span></div><span><button class="ghost sm" data-ge="${esc(x.email)}">Edit</button> <button class="ghost sm" data-gx="${esc(x.email)}">Remove</button></span></div>`).join(''):'<p class="note">No gurus added yet. You are the Acharya and can teach every batch.</p>'}`}
 el.innerHTML=h;const fm=el.querySelector('#lcMsg,#vdMsg,#gMsg,#shMsg');if(fm&&deskFlash)fm.textContent=deskFlash;wireDesk(el)}
function twoTap(b,fn){b.onclick=()=>{if(b.dataset.sure){fn();return}b.dataset.sure=1;const t=b.textContent;b.textContent='Tap again to confirm';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=t}},4000)}}
function wireDesk(el){
 el.querySelectorAll('[data-ws]').forEach(b=>b.onchange=()=>{if(b.value){b.disabled=true;wishGet({k:b.dataset.ws,done:b.value})}});el.querySelectorAll('[data-wh]').forEach(b=>b.onclick=()=>{b.disabled=true;wishGet({k:b.dataset.wh,done:'-'})});el.querySelectorAll('[data-wo]').forEach(b=>b.onclick=()=>{b.disabled=true;wishGet({k:b.dataset.wo,done:''})});el.querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>{wishAll=!wishAll;drawDesk(1)});
 el.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{if(recSt.rec)recStop();recClear();deskOpen=b.dataset.dt;editG=null;deskFlash='';drawDesk(1)});
 wireVids(el);if(deskOpen==='shl')wireShl(el);
 el.querySelectorAll('[data-xc]').forEach(b=>twoTap(b,async()=>{try{await db.collection('classes').doc(b.dataset.xc).del()}catch(e){b.textContent='Could not cancel'}}));
 el.querySelectorAll('[data-xv]').forEach(b=>twoTap(b,async()=>{try{await db.collection('videos').doc(b.dataset.xv).del()}catch(e){b.textContent='Could not remove'}}));
 el.querySelectorAll('[data-ge]').forEach(b=>b.onclick=()=>{editG=gurus.find(x=>x.email===b.dataset.ge)||null;drawDesk(1)});
 el.querySelectorAll('[data-gx]').forEach(b=>twoTap(b,async()=>{try{await db.collection('gurus').doc(b.dataset.gx).del()}catch(e){b.textContent='Could not remove'}}));
 const id=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 const gn=b=>guru&&!isAdmin?guru.name:((batches[b]&&batches[b].guru)||'Acharya');
 const lc=document.getElementById('lcF');if(lc)lc.onsubmit=async e=>{e.preventDefault();const m=document.getElementById('lcMsg');
  const b=lc.querySelector('#lcB').value,title=lc.querySelector('#lcT').value.trim(),link=lc.querySelector('#lcL').value.trim(),at=new Date(lc.querySelector('#lcD').value+'T'+lc.querySelector('#lcH').value).getTime(),mins=Number(lc.querySelector('#lcM').value),n=Number(lc.querySelector('#lcR').value),rec=lc.querySelector('#lcRec').checked;
  if(!canTeach(b)){m.textContent='You don’t teach that batch.';return}if(!title){m.textContent='Add a topic.';return}
  if(!LINKRE.test(link)){m.textContent='Use a Google Meet, Zoom, Jitsi or Teams link starting with https://';return}
  if(!at||at+mins*60000<Date.now()){m.textContent='Pick a date and time in the future.';return}
  m.textContent='Saving…';try{for(let i=0;i<n;i++)await db.collection('classes').doc(id('c')).set({batch:b,title,at:at+i*7*864e5,mins,link,rec,guru:gn(b),by:myEmail,created:Date.now()});
   lc.reset();m.textContent=deskFlash=n>1?`${n} classes scheduled. Students in ${bName(b)} see them under My guru.`:`Scheduled. Students in ${bName(b)} see it under My guru.`;document.activeElement&&document.activeElement.blur&&document.activeElement.blur();setTimeout(()=>drawDesk(1),1500)}
  catch(x){m.textContent='Could not save. Please check your connection.'}};
 const vd=document.getElementById('vdF');if(vd)vd.onsubmit=async e=>{e.preventDefault();const m=document.getElementById('vdMsg');
  const title=vd.querySelector('#vdT').value.trim(),yt=ytId(vd.querySelector('#vdU').value),subject=vd.querySelector('#vdS').value,part=Number(vd.querySelector('#vdP').value),b=vd.querySelector('#vdB').value;
  if(!yt){m.textContent='That doesn’t look like a YouTube video link.';return}if(!title){m.textContent='Add a title.';return}
  if(b?!canTeach(b):!(isAdmin||(guru&&guru.subjects.includes(subject)))){m.textContent=b?'You don’t teach that batch.':'You can post to all students only in your own subjects. Pick one of your batches instead.';return}
  m.textContent='Saving…';try{await db.collection('videos').doc(id('v')).set({title,yt,subject,part,batch:b,guru:b?gn(b):(guru&&!isAdmin?guru.name:'Acharya'),by:myEmail,at:Date.now()});vd.reset();m.textContent=deskFlash='Added. Students see it in '+(part?partName(part)+' of ':'')+S[subject].n+(b?' and under My guru.':'.');document.activeElement&&document.activeElement.blur&&document.activeElement.blur();setTimeout(()=>drawDesk(1),1500)}
  catch(x){m.textContent='Could not save. Please check your connection.'}};
 const gf=document.getElementById('gF');if(gf){const c=document.getElementById('gC');if(c)c.onclick=()=>{editG=null;drawDesk(1)};
  gf.onsubmit=async e=>{e.preventDefault();const m=document.getElementById('gMsg'),em=gf.querySelector('#gE').value.trim().toLowerCase(),name=gf.querySelector('#gN').value.trim();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){m.textContent='Enter a valid email.';return}
   const v={name,email:em,batches:[...gf.querySelectorAll('[name=gb]:checked')].map(x=>x.value),subjects:[...gf.querySelectorAll('[name=gs]:checked')].map(x=>x.value),active:true,verified:Date.now(),added:(editG&&editG.added)||Date.now()};
   m.textContent='Saving…';try{await db.collection('gurus').doc(em).set(v);editG=null;document.activeElement&&document.activeElement.blur&&document.activeElement.blur();m.textContent=deskFlash='Saved. Ask '+name+' to sign in with '+em+'.';setTimeout(()=>drawDesk(1),1500)}catch(x){m.textContent='Could not save. Please check your connection.'}}}
}
/* ---- progress reports, certificates, badges ---- */
const cid=t=>{let h=2166136261;for(const c of String(t)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return 'VV-'+(h>>>0).toString(36).toUpperCase().padStart(7,'0')};
const partsOf=(p,k)=>rng(NP(k)).filter(q=>(p.read||{})[keyOf(k,q)]);
const hasAll=(p,k,a,b)=>rng(b).slice(a-1).every(q=>(p.read||{})[keyOf(k,q)]);
function badgesOf(p){const s=streaks(p.days),b=[],fd=Object.keys(p.found||{}).length,done=ORDER.filter(k=>hasAll(p,k,1,4));
 [[7,'7-day sadhana'],[21,'21-day sadhana'],[48,'48-day mandala'],[108,'108-day tapas']].forEach(([n,t])=>{if(s.best>=n)b.push(['🔥',t])});
 if(fd>=7)b.push(['🪔','Upanayana complete']);if(done.length)b.push(['📜',done.length+' subject'+(done.length>1?'s':'')+' complete']);
 if(Object.values(p.recite||{}).some(v=>Number(v)>=90))b.push(['🎵','Recitation 90%+']);
 if(done.some(k=>[1,2,3,4].every(q=>Number(((p.read||{})[keyOf(k,q)]||{}).q)===3)))b.push(['⭐','Perfect quizzes in a subject']);return b}
function certsOf(p){const c=[];if(Object.keys(p.found||{}).length>=7)c.push({k:'upa',t:'Upanayana foundation course',dv:'उपनयनम्',at:Number(p.foundAt)||Number(p.at)||Date.now(),c:'#1d4a35'});
 const when=(k,a,b)=>Math.max(...rng(b).slice(a-1).map(q=>Number(p.read[keyOf(k,q)].at)||0))||Date.now();
 {const g=p.gita||{};if(Array.from({length:18},(_,i)=>g[i+1]).every(Boolean))c.push({k:'gita',lab:'Bhagavad Gita',t:'Gita Path: all 18 chapters of the Shrimad Bhagavad Gita',dv:'श्रीमद्भगवद्गीता',at:Math.max(...Object.values(g).map(x=>Number(x.at)||0))||Date.now(),c:'#8a5a12'})}
 ORDER.forEach(k=>{if(hasAll(p,k,1,4))c.push({k,lab:S[k].n,t:'Prarambha course in '+S[k].n,dv:S[k].d,at:when(k,1,4),c:K[S[k].k].c});
  if(NP(k)>=6&&hasAll(p,k,5,6))c.push({k:k+'-m',lab:S[k].n+' · Madhyama',t:'Madhyama course in '+S[k].n,dv:S[k].d,at:when(k,5,6),c:K[S[k].k].c});
  if(NP(k)>=8&&hasAll(p,k,7,8))c.push({k:k+'-u',lab:S[k].n+' · Uttama',t:'Uttama course in '+S[k].n,dv:S[k].d,at:when(k,7,8),c:K[S[k].k].c})});return c}
function certHTML(ct,name){const id=cid(name+'|'+ct.k+'|'+new Date(ct.at).toDateString());
 return `<div class="cert" style="--kc:${ct.c}"><div class="cin"><div class="cseal"><img src="img/cert-seal.png" alt=""></div><p class="corg">Vidyavana Online Gurukul</p><h1>Certificate of completion</h1><p class="csm">This is to certify that</p><p class="cname">${esc(name)}</p><p class="csm">has completed the ${esc(ct.t)}</p><p class="cdv">${ct.dv}</p><p class="cbless">विद्या ददाति विनयम् · knowledge gives humility</p>
 <div class="cfoot"><div><span class="cline"></span>Acharya, Vidyavana</div><div style="text-align:right">${esc(fmtD(ct.at))}<br><small>Certificate no. ${id}</small></div></div></div></div>`}
function reportHTML(p,name,kula,level,note,rec){p=p||{};const s=streaks(p.days),mo=new Date(),pre=dk(mo).slice(0,7),k=K[kula];
 const monthDays=Object.entries(p.days||{}).filter(([d,v])=>d.startsWith(pre)&&Array.isArray(v)&&v.length>=4).length;
 const rows=ORDER.map(sb=>{const pr=partsOf(p,sb);if(!pr.length)return '';const q=pr.map(n=>Number(p.read[keyOf(sb,n)].q)||0);return `<tr><td>${S[sb].n}</td><td>${pr.length} of ${NP(sb)}${pr.length===NP(sb)?' ✓':''}</td><td>${Math.round(q.reduce((a,b)=>a+b,0)/q.length/3*100)}%</td></tr>`}).join('');
 const rc=Object.entries(p.recite||{}).map(([id,v])=>{const sl=allSL().find(x=>x.id===id);return sl?`<li>${sl.n}: best ${Number(v)||0}%</li>`:''}).join('');
 const bd=badgesOf(p),next=k?k.s.find(sb=>partsOf(p,sb).length<NP(sb)):null,nx=next?`${S[next].n}, ${partsOf(p,next).length?'Part '+(partsOf(p,next).length+1):'the introduction'}`:'';
 return `<div class="rep"><div class="rhead"><div><p class="corg">Vidyavana Online Gurukul</p><h1>Progress report</h1><p><b>${esc(name)}</b>${k?' · '+k.n+' · '+esc(level)+' batch':''}</p></div><div class="rmo">${mo.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}<br><small>Prepared ${esc(fmtD(Date.now()))}</small></div></div>
 ${rec?`<p class="note">${rec.via==='direct'?'Enrolled directly':'Joined through the path finder'}${rec.enrolled?' · enrolled '+esc(fmtD(rec.enrolled)):''}</p>`:p.enr?`<p class="note">Enrolled ${esc(fmtD(p.enr.at))}</p>`:''}
 <div class="stat"><div><b>${Object.keys(p.found||{}).length}/7</b><span>foundation lessons</span></div><div><b>${Object.keys(p.read||{}).length}/${TOT()}</b><span>parts completed</span></div><div><b>${monthDays}</b><span>full sadhana days this month</span></div><div><b>${s.cur} / ${s.best}</b><span>current / best streak</span></div><div><b>${(p.pts&&Number(p.pts.total))||0}</b><span>points · ${rankOf((p.pts&&Number(p.pts.total))||0).r[1]}</span></div></div>
 <h3>Subjects</h3>${rows?`<table class="rtab"><thead><tr><th>Subject</th><th>Parts</th><th>Quiz score</th></tr></thead><tbody>${rows}</tbody></table>`:'<p class="note">No subject parts completed yet.</p>'}
 ${rc?`<h3>Recitation</h3><ul>${rc}</ul>`:''}
 ${bd.length?`<h3>Badges</h3><p>${bd.map(([i,t])=>`<span class="badge">${i} ${esc(t)}</span>`).join(' ')}</p>`:''}
 <h3>Guru’s feedback</h3>${note&&note.text?`<p style="white-space:pre-wrap">${esc(note.text)}</p><p class="note">${note.guru?esc(note.guru)+' · ':''}${note.at?esc(fmtD(note.at)):''}</p>`:'<p class="note">No feedback yet this month.</p>'}
 ${nx?`<h3>Next step</h3><p>Continue with ${esc(nx)}.</p>`:''}</div>`}
const pv=document.getElementById('pv'),pvBody=document.getElementById('pvBody');let pvFocus=null;
function openPV(html,land){pvBody.innerHTML=html;document.getElementById('pageSz').textContent=`@page{size:A4 ${land?'landscape':'portrait'};margin:${land?'8mm':'14mm'}}`;pvFocus=document.activeElement;pv.hidden=false;document.body.style.overflow='hidden';pv.scrollTop=0;document.getElementById('pvClose').focus()}
function closePV(){pv.hidden=true;document.body.style.overflow='';if(pvFocus&&pvFocus.focus)pvFocus.focus()}
document.getElementById('pvClose').onclick=closePV;document.getElementById('pvPrint').onclick=()=>window.print();
addEventListener('keydown',e=>{if(e.key==='Escape'&&!pv.hidden)closePV()});
function gurAwards(){const bd=badgesOf(prog),cs=certsOf(prog),earned=!!prog.enr||staff();
 return `<h3 style="margin-top:20px">Badges</h3>${bd.length?`<p>${bd.map(([i,t])=>`<span class="badge">${i} ${esc(t)}</span>`).join(' ')}</p>`:'<p class="note">Earn badges with a 7-day sadhana streak, the Upanayana course, a finished subject or a 90% recitation.</p>'}
 <h3 style="margin-top:20px">Certificates</h3>${!earned?`<p class="note">Certificates and monthly progress reports are for enrolled students.${cs.length?` You have already completed ${cs.length===1?'a course':cs.length+' courses'}: enroll and your certificate${cs.length>1?'s':''} will be ready.`:''} <a href="#pariksha">Enroll</a></p>`:cs.length?`<div class="chips">${cs.map((c,i)=>`<button class="ghost" data-cert="${i}">📜 ${esc(c.k==='upa'?'Upanayana':c.lab)}</button>`).join('')}</div><p class="note">Open one to print it or save it as a PDF.</p>`:'<p class="note">Finish a track of a subject (Parts 1–4, 5–6 or 7–8), or the Upanayana course, to earn a certificate.</p>'}
 ${earned?'<p class="frow" style="margin-top:16px"><button class="ghost" id="myRep">📄 Progress report for parents</button></p>':''}`}
function wireAwards(el){const cs=certsOf(prog);el.querySelectorAll('[data-cert]').forEach(b=>b.onclick=()=>openPV(certHTML(cs[+b.dataset.cert],prof.name||prog.name||'Student'),true));
 const r=document.getElementById('myRep');if(r)r.onclick=()=>openPV(reportHTML(prog,prof.name||'Student',prog.kula,prog.level,myNote),false)}
/* ---- guru shlokas: text, guru's own chanting (recorded here or YouTube), Acharya approval ---- */
let shlApproved=[],shlMine=[],shlAll=[],recSt={rec:null,chunks:[],blob:null,url:'',t0:0,tm:null,stream:null};
const DEVA=/[ऀ-ॿ]/;
const shlNorm=d=>({id:'g-'+d.id,doc:d.id,n:esc(d.n||'Shloka'),dv:esc(d.dv||'').replace(/\r?\n/g,'<br>'),ro:String(d.ro||'').toLowerCase().replace(/[^\p{L}\s'-]/gu,' ').replace(/\s+/g,' ').trim(),m:esc(d.m||''),yt:/^[A-Za-z0-9_-]{11}$/.test(d.yt||'')?d.yt:'',audio:d.audio||'',guru:d.guru||'',batch:d.batch||'',status:d.status,custom:true});
function allSL(){const seen=new Set(),vis=shlApproved.filter(d=>!d.batch||d.batch===myBatch()||canTeach(d.batch)).sort((a,b)=>(b.approvedAt||b.at||0)-(a.approvedAt||a.at||0));
 const base=SL.concat(GSL).map(x=>{const d=vis.find(v=>v.for===x.id&&(v.audio||v.yt));return d?Object.assign({},x,{audio:d.audio||'',yt:/^[A-Za-z0-9_-]{11}$/.test(d.yt||'')?d.yt:'',guru:d.guru||''}):x});
 return base.concat(vis.filter(d=>!d.for).map(shlNorm)).filter(x=>x.ro&&!seen.has(x.id)&&seen.add(x.id))}
const curSL=()=>allSL().find(x=>x.id===rSel)||SL[0];
function guruVoice(s){if(!(s.audio||s.yt))return `<div class="fb" style="margin-top:14px"><b>Listen to your guru</b><p class="note" style="margin:2px 0 0">Your guru’s chanting of this shloka is coming soon. Until then, learn it in class from your guru: Sanskrit sounds are best learned from a real voice.</p></div>`;
 return `<div class="fb" style="margin-top:14px"><b>Chanted by ${esc(s.guru||'your guru')}</b><p class="note" style="margin:2px 0 8px">Listen to your guru first: the exact sounds and swaras.</p>${s.audio?`<div id="gAud"><button id="gAudBtn">▶ Play the guru’s chanting</button></div>`:''}${s.yt?`<div class="vbox" style="max-width:420px;margin-top:8px"><button class="vthumb" data-yt="${esc(s.yt)}" aria-label="Play the guru’s chanting video"><img src="https://i.ytimg.com/vi/${esc(s.yt)}/hqdefault.jpg" alt="" loading="lazy"><span class="vplay" aria-hidden="true">▶</span></button></div>`:''}</div>`}
async function audioURL(id){const a=one(await db.collection('shlokaAudio').doc(id).get());return a&&/^data:audio\//.test(a.data||'')?a.data:''}
function wireGuruVoice(el,s){wireVids(el);const b=document.getElementById('gAudBtn');if(!b)return;b.onclick=async()=>{stopPlay();b.disabled=true;b.textContent='Loading…';
 try{const u=await audioURL(s.audio);if(!u)throw 0;const box=document.getElementById('gAud');box.innerHTML=`<audio controls autoplay preload="auto" style="width:100%;max-width:420px" src="${u}"></audio>`}catch(e){b.disabled=false;b.textContent='Could not load. Try again'}}}
/* recording */
function recUI(){const box=document.getElementById('recBox');if(!box)return;const sec=recSt.rec?Math.round((Date.now()-recSt.t0)/1000):0;
 box.innerHTML=recSt.rec?`<button type="button" id="recStop" class="livebtn">■ Stop recording</button> <span class="note">● Recording ${sec}s (up to 150s)</span>`
 :recSt.blob?`<audio controls src="${recSt.url}" style="width:100%;max-width:420px"></audio><p class="frow" style="margin:6px 0 0"><button type="button" class="ghost sm" id="recAgain">Record again</button><button type="button" class="ghost sm" id="recDrop">Remove recording</button><span class="note">${Math.round(recSt.blob.size/1024)} KB</span></p>`
 :`<button type="button" class="ghost" id="recGo">🎙 Record your chanting</button>`;
 const g=document.getElementById('recGo'),st=document.getElementById('recStop'),ag=document.getElementById('recAgain'),dr=document.getElementById('recDrop');
 if(g)g.onclick=recStart;if(ag)ag.onclick=()=>{recClear();recStart()};if(st)st.onclick=recStop;if(dr)dr.onclick=()=>{recClear();recUI()}}
function recClear(){if(recSt.url)URL.revokeObjectURL(recSt.url);recSt.blob=null;recSt.url=''}
async function recStart(){const m=document.getElementById('shMsg');stopPlay();
 if(!navigator.mediaDevices||!window.MediaRecorder){if(m)m.textContent='This browser cannot record. Use Chrome, or add a YouTube link instead.';return}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
  const mime=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  const r=new MediaRecorder(stream,Object.assign({audioBitsPerSecond:24000},mime?{mimeType:mime}:{}));recSt.chunks=[];recSt.stream=stream;
  r.ondataavailable=e=>{if(e.data&&e.data.size)recSt.chunks.push(e.data)};
  r.onstop=()=>{recSt.blob=new Blob(recSt.chunks,{type:(r.mimeType||mime||'audio/webm').split(';')[0]});recSt.url=URL.createObjectURL(recSt.blob);recSt.rec=null;clearInterval(recSt.tm);try{stream.getTracks().forEach(t=>t.stop())}catch(e){}recUI()};
  recClear();recSt.rec=r;recSt.t0=Date.now();r.start(1000);recSt.tm=setInterval(()=>{if(Date.now()-recSt.t0>150000)recStop();else recUI()},1000);recUI();if(m)m.textContent=''}
 catch(e){if(m)m.textContent='Microphone not available. Allow the microphone for this site, or add a YouTube link instead.'}}
function recStop(){try{recSt.rec&&recSt.rec.stop()}catch(e){}}
const toData=b=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(String(f.result));f.onerror=rej;f.readAsDataURL(b)});
function shlRow(d,mode){const st=d.status==='approved';
 return `<div class="cls" style="align-items:flex-start"><div><b>${d.for?'🎙 Chanting: ':''}${esc(d.n)}</b><span class="note">${esc(d.guru||'')} · ${d.batch?esc(bName(d.batch)):'All students'}${d.audio?' · 🎙 recording':''}${d.yt?' · ▶ YouTube':''}</span>${st?'<span class="tag" style="background:#e3f1e8;color:#1f7a4a">Live for students</span>':'<span class="tag">Waiting for Acharya’s approval</span>'}
 ${mode==='review'?`<div class="shrev"><p class="dv">${esc(d.dv).replace(/\r?\n/g,'<br>')}</p><p class="note">${esc(d.ro)}</p><p>${esc(d.m)}</p>${d.audio?`<div data-aud="${esc(d.audio)}"><button type="button" class="ghost sm">▶ Play recording</button></div>`:''}${d.yt?`<p><a href="https://youtu.be/${esc(d.yt)}" target="_blank" rel="noopener">Open the YouTube video</a></p>`:''}</div>`:''}</div>
 <span style="display:grid;gap:6px">${mode==='review'?`<button class="sm" data-ok="${esc(d.id)}">Approve</button>`:''}<button class="ghost sm" data-xs="${esc(d.id)}">${mode==='review'?'Reject':'Remove'}</button></span></div>`}
function deskShl(tb){const who=`${isAdmin||guru?'<option value="">All students</option>':''}${bOpts(tb)}`;
 const pend=isAdmin?shlAll.filter(d=>d.status!=='approved'):[],live=isAdmin?shlAll.filter(d=>d.status==='approved'):shlMine;
 return `<form id="shF" class="dform"><p class="note" style="margin-top:0">Record your chanting of one of the 10 Recitation shlokas, or add a new shloka. Students hear your chanting, then recite and are checked word by word against your English-letter text. ${isAdmin?'Your own shlokas go live at once.':'The Acharya checks every shloka before students see it.'}</p>
 <label for="shW">Which shloka</label><select id="shW"><option value="">A new shloka</option>${SL.map(x=>`<option value="${x.id}">${x.n} (record chanting)</option>`).join('')}</select>
 <div id="shText"><label for="shN">Name</label><input id="shN" maxlength="60" placeholder="e.g. Shanti mantra from the Kena Upanishad">
 <label for="shD">Devanagari text</label><textarea id="shD" maxlength="1500" class="dv" placeholder="ॐ सह नाववतु …  (press Enter for a new line)"></textarea>
 <label for="shR">Same text in English letters</label><textarea id="shR" maxlength="1500" placeholder="om saha navavatu …"></textarea><p class="note" style="margin-top:4px">Students’ recitation is checked against this, so write every word.</p>
 <label for="shM">Meaning</label><textarea id="shM" maxlength="600"></textarea></div><div id="shBuilt" hidden class="shrev"></div>
 <label for="shB">Who sees it</label><select id="shB">${who}</select>
 <fieldset class="checks" style="display:block"><legend>Your chanting (one or both)</legend><div id="recBox"></div>
 <label for="shY" style="margin-top:12px">YouTube link (unlisted)</label><input id="shY" type="url" placeholder="https://youtu.be/…"></fieldset>
 <p class="frow"><button>${isAdmin?'Publish shloka':'Send for approval'}</button><span class="note" id="shMsg" role="status"></span></p></form>
 ${isAdmin?`<h4 class="dsub">Waiting for your approval</h4>${pend.length?pend.map(d=>shlRow(d,'review')).join(''):'<p class="note">Nothing waiting.</p>'}`:''}
 <h4 class="dsub">${isAdmin?'Live shlokas':'Your shlokas'}</h4>${live.length?`<div class="clist">${live.map(d=>shlRow(d,isAdmin?'live':'mine')).join('')}</div>`:'<p class="note">None yet.</p>'}`}
function wireShl(el){recUI();const w=document.getElementById('shW');if(w)w.onchange=()=>{const x=SL.find(y=>y.id===w.value);document.getElementById('shText').hidden=!!x;const bb=document.getElementById('shBuilt');bb.hidden=!x;bb.innerHTML=x?`<p class="dv">${x.dv}</p><p class="note" style="margin:0">${x.ro}</p><p class="note">Record yourself chanting exactly this text.</p>`:''};const id=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 el.querySelectorAll('[data-aud]').forEach(w=>{const b=w.querySelector('button');b.onclick=async()=>{b.textContent='Loading…';try{const u=await audioURL(w.dataset.aud);if(!u)throw 0;w.innerHTML=`<audio controls autoplay src="${u}" style="width:100%;max-width:420px"></audio>`}catch(e){b.textContent='Could not load'}}});
 el.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{const d=shlAll.find(x=>x.id===b.dataset.ok);if(!d)return;b.disabled=true;try{await db.collection('shlokas').doc(d.id).upd({status:'approved',approvedBy:myEmail,approvedAt:Date.now()});deskFlash='Approved. Students can now practise “'+d.n+'”.';drawDesk(1)}catch(e){b.disabled=false;b.textContent='Could not approve'}});
 el.querySelectorAll('[data-xs]').forEach(b=>twoTap(b,async()=>{const d=(isAdmin?shlAll:shlMine).find(x=>x.id===b.dataset.xs);if(!d)return;try{if(d.audio){try{await db.collection('shlokaAudio').doc(d.audio).del()}catch(e){}}await db.collection('shlokas').doc(d.id).del();drawDesk(1)}catch(e){b.textContent='Could not remove'}}));
 const f=document.getElementById('shF');if(!f)return;
 f.onsubmit=async e=>{e.preventDefault();const m=document.getElementById('shMsg'),v=k=>f.querySelector(k).value.trim();
  const bi=SL.find(y=>y.id===f.querySelector('#shW').value),tx=t=>String(t).replace(/<br>/g,'\n');
  const n=bi?bi.n:v('#shN'),dv=bi?tx(bi.dv):v('#shD'),ro=bi?bi.ro:v('#shR'),mn=bi?bi.m:v('#shM'),b=f.querySelector('#shB').value,ytRaw=v('#shY'),yt=ytRaw?ytId(ytRaw):'';
  if(!n){m.textContent='Give the shloka a name.';return}if(!bi&&!mn){m.textContent='Add the meaning.';return}
  if(!DEVA.test(dv)){m.textContent='The Devanagari box needs the shloka in Devanagari script.';return}
  if(!/\p{L}{2}/u.test(ro)||DEVA.test(ro)){m.textContent='Write the English-letter version using English letters.';return}
  if(ytRaw&&!yt){m.textContent='That doesn’t look like a YouTube video link.';return}
  if(recSt.rec){m.textContent='Stop the recording first.';return}
  if(!recSt.blob&&!yt){m.textContent='Add your chanting: record it here or paste a YouTube link.';return}
  if(b&&!canTeach(b)){m.textContent='You don’t teach that batch.';return}
  m.textContent='Saving…';
  try{let audio='';if(recSt.blob){const data=await toData(recSt.blob);if(data.length>950000){m.textContent='The recording is too long. Keep it under about 2 minutes, or use a YouTube link.';return}
    audio=id('a');await db.collection('shlokaAudio').doc(audio).set({data,type:recSt.blob.type,by:myEmail,at:Date.now()})}
   const gname=guru&&!isAdmin?guru.name:'Acharya';
   await db.collection('shlokas').doc(id('s')).set({n,dv,ro,m:mn,batch:b,yt,audio,guru:gname,for:bi?bi.id:'',by:myEmail,status:isAdmin?'approved':'pending',at:Date.now()});
   recClear();deskFlash=isAdmin?'Published. Students see it in Recitation.':'Sent. The Acharya will check it before students see it.';f.reset();document.activeElement&&document.activeElement.blur&&document.activeElement.blur();drawDesk(1)}
  catch(x){m.textContent='Could not save. Please check your connection.'}}}
/* ---- points, ranks, daily riddle, epic series, kula leaderboard ---- */
const RANKS=[[0,'Shishya','शिष्य'],[150,'Vidyarthi','विद्यार्थी'],[400,'Sadhaka','साधक'],[900,'Vidvan','विद्वान्'],[1800,'Pandita','पण्डित']];
const wkKey=(d=new Date())=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y=t.getUTCFullYear();return 'w'+y+'-'+String(Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7)).padStart(2,'0')};
const dayNo=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
function pts(){const P=prog.pts=prog.pts||{};P.total=Number(P.total)||0;P.log=P.log||{};P.wn=Number(P.wn)||0;P.wk=P.wk||'';return P}
function rankOf(n){let r=RANKS[0],nx=RANKS[1];RANKS.forEach((x,i)=>{if(n>=x[0]){r=x;nx=RANKS[i+1]||null}});return {r,nx}}
let toastT=null;
function toast(t){let e=document.getElementById('toast');if(!e){e=document.createElement('div');e.id='toast';e.className='toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2800)}
function backfill(){const P=pts();if(P.init)return;P.init=1;let n=0;const add=(k,v)=>{if(!P.log[k]){P.log[k]=1;n+=v}};
 Object.entries(prog.read||{}).forEach(([k,v])=>add('read:'+k,10+5*(Number(v&&v.q)||0)));Object.keys(prog.found||{}).forEach(i=>add('found:'+i,5));
 Object.entries(prog.days||{}).forEach(([d,v])=>{if(Array.isArray(v)&&v.length>=4)add('sad:'+d,10)});Object.entries(prog.recite||{}).forEach(([k,v])=>{if(Number(v)>=90)add('rec90:'+k,15)});
 P.total+=n;saveProg()}
function award(key,n,why){backfill();const P=pts();if(P.log[key])return 0;{const pre=key.split(':')[0];vvStat({dr:'riddle',ep:'ep-done',found:'fnd',read:'quiz-done',sad:'sadhana'}[pre]||(key==='learn:panchang'?'pj-quiz':''))}n=Math.max(1,Math.min(30,Math.round(n)));const before=rankOf(P.total).r;P.log[key]=1;P.total+=n;const w=wkKey();if(P.wk!==w){P.wk=w;P.wn=0}P.wn+=n;saveProg();
 if(cloudMode&&db&&me&&K[prog.kula]){try{Promise.resolve(db.collection('kulaPoints').doc(w).inc(prog.kula,n)).then(()=>{lbAt=0;if(curTab==='aaj')drawLB()}).catch(()=>{})}catch(e){}}
 const after=rankOf(P.total).r;toast(after!==before?`🎉 New rank: ${after[1]} (${after[2]})!`:`+${n} points${why?' '+why:''}${K[prog.kula]?' · '+K[prog.kula].n:''}`);return n}
const SERIES=['ramayana','mahabharata','panchatantra'];let DR=null,EPS={},EP=null,epOpen=false,epPick=-1,epSer=store.get('vv2-ser')||'';
const loadJ=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
function drToday(){const n=DR.length,h=i=>((i+7)*2654435761>>>0)%1000003,perm=[...Array(n).keys()].sort((a,b)=>h(a)-h(b));return perm[dayNo()%n]}
function drState(){const s=prog.dr=prog.dr||{};s.days=s.days||{};s.streak=Number(s.streak)||0;s.best=Number(s.best)||0;return s}
function epAll(){const a=prog.eps=prog.eps||{};if(prog.ep&&!a.ramayana){a.ramayana={done:Number(prog.ep.done)||0,at:prog.ep.at||''}}return a}
function epState(id){const a=epAll(),k=id||EP.id,s=a[k]=a[k]||{};s.done=Number(s.done)||0;s.at=s.at||'';return s}
function epToday(){const s=epState(),t=dk(new Date());if(s.done>=EP.eps.length)return {end:true};if(s.done&&s.at===t)return {wait:true,last:EP.eps[s.done-1],next:EP.eps[s.done]};return {n:s.done+1,e:EP.eps[s.done]}}
/* ---- watch or listen to a story episode (recorded storyteller: never the browser's voice) ---- */
let epMedia=null; // key of the episode whose narration player is open
const epKey=(id,n)=>id+'-'+String(n).padStart(2,'0');
const posKey='vv2-audpos';
function epMediaHTML(id,n,lead=''){const k=epKey(id,n),on=epMedia===k;
 return `<div class="epmedia" data-key="${k}"><p class="note epvl">🎬 Watch the story</p><div class="epvid"></div><div class="epbtns">${lead}<button class="ghost${on?' on':''}" data-epm="listen" aria-pressed="${on}">🎧 Listen to the story</button></div><div class="epplay"></div></div>`}
const KYT={"ramayana-01":"H8WsrI1UdCA","mahabharata-01":"YMI3bxg7pqg","panchatantra-01":"1IV-QAMjjBA"};
const kPoster=k=>KYT[k]?'https://i.ytimg.com/vi/'+KYT[k]+'/maxresdefault.jpg':'video/stories/'+k+'.jpg';
const KA_B64={"ramayana-01":1,"mahabharata-01":1,"panchatantra-01":1};
const kaBlob={},kaWait={};
function kaBlobUrl(k){ // fetch the base64 copy once, decode it to an MP3 blob URL, and keep it for repeat opens
 if(kaBlob[k])return Promise.resolve(kaBlob[k]);
 if(!kaWait[k])kaWait[k]=fetch('audio/stories/'+k+'.mp3.b64').then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}).then(t=>{
  const bin=atob(t.replace(/\s+/g,'')),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  kaBlob[k]=URL.createObjectURL(new Blob([u8],{type:'audio/mpeg'}));return kaBlob[k]}).catch(e=>{delete kaWait[k];throw e});
 return kaWait[k]}
function kaAttach(m,k,fail){
 if(kaBlob[k]){m.src=kaBlob[k];return}
 m.dataset.ka='wait';
 const np=m.play.bind(m); // a play() asked for before the audio is decoded starts as soon as it is ready
 m.play=()=>{if(m.dataset.ka!=='wait')return np();m.dataset.kaWant='1';
  try{m.muted=true;m.loop=true;m.src=KA_SILENT;const q=np();if(q&&q.then)q.then(()=>{if(m.dataset.ka==='wait'){m.pause();m.currentTime=0}},()=>{})}catch(e){} // unlock playback inside the tap, so phones allow the start after loading
  return Promise.resolve()};
 kaBlobUrl(k).then(u=>{const want=m.dataset.kaWant==='1';m.dataset.ka='ready';m.play=np;m.pause();m.loop=false;m.muted=false;m.src=u;
  if(want&&m.isConnected){const p=np();if(p&&p.catch)p.catch(()=>{})}}).catch(()=>{m.dataset.ka='fail';m.play=np;m.muted=false;fail()})}
const KA_SILENT='data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/84TAAAAAAAAAAAAASW5mbwAAAA8AAAAPAAAGYAAtLS0tLS08PDw8PDw8S0tLS0tLWlpaWlpaWmlpaWlpaWl4eHh4eHiHh4eHh4eHlpaWlpaWlqWlpaWlpbS0tLS0tLTDw8PDw8PD0tLS0tLS4eHh4eHh4fDw8PDw8PD///////8AAAAATGF2YzYxLjE5AAAAAAAAAAAAAAAAJANgAAAAAAAABmBrl8H5AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/80TEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TEUwAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TEpgAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy7/80TErAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80TErAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
function epPlayer(k,mode){
 const box=document.createElement('div');box.className='epbox';box.dataset.key=k;box.dataset.mode=mode;
 if(mode==='watch'&&KYT[k]){const f=document.createElement('iframe');f.src='https://www.youtube.com/embed/'+KYT[k]+'?rel=0&modestbranding=1';f.title='Story video, '+k.replace(/-(\d+)$/,' episode $1');f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.allowFullscreen=true;f.style.cssText='width:100%;aspect-ratio:16/9;border:0;display:block;border-radius:12px';box.prepend(f);return box}
 const m=document.createElement(mode==='watch'?'video':'audio');m.controls=true;m.preload='none';
 const fail=()=>{m.remove();if(!box.querySelector('.epna'))box.insertAdjacentHTML('beforeend','<p class="note epna">Not available right now.</p>')};
 if(mode==='watch'){m.setAttribute('playsinline','');m.poster=kPoster(k);m.src='video/stories/'+k+'-mobile.mp4'}
 else if(KA_B64[k])kaAttach(m,k,fail);
 else{m.src='audio/stories/'+k+'.mp3'}
 m.setAttribute('aria-label',(mode==='watch'?'Story video, ':'Story narration, ')+k.replace(/-(\d+)$/,' episode $1'));
 m.addEventListener('error',()=>{if(m.dataset.ka==='wait')return;fail()});
 m.addEventListener('play',()=>{if(!m.dataset.vv){m.dataset.vv='1';vvStat('ep-'+mode+'-'+k.split('-')[0])}window.__vvKeep=m;try{window.VV_HUSH&&VV_HUSH()}finally{window.__vvKeep=null}});
 if(mode==='listen'){let last=0;const pos=()=>{try{return JSON.parse(localStorage.getItem(posKey))||{}}catch(e){return {}}},save=v=>{try{const p=pos();if(v==null)delete p[k];else p[k]=v;localStorage.setItem(posKey,JSON.stringify(p))}catch(e){}};
  m.addEventListener('loadedmetadata',()=>{if(m.dataset.ka==='wait')return;const t=Number(pos()[k])||0;if(t>2&&(!m.duration||t<m.duration-3))m.currentTime=t});
  m.addEventListener('timeupdate',()=>{if(m.dataset.ka==='wait')return;if(Math.abs(m.currentTime-last)>=3){last=m.currentTime;save(Math.floor(m.currentTime))}});
  m.addEventListener('pause',()=>{if(m.dataset.ka==='wait')return;if(m.currentTime>2&&!m.ended)save(Math.floor(m.currentTime))});
  m.addEventListener('ended',()=>{if(m.dataset.ka==='wait')return;save(null)});
  const t0=Number(pos()[k])||0;if(t0>2)box.insertAdjacentHTML('beforeend',`<p class="note eprs">Continuing from ${Math.floor(t0/60)}:${String(t0%60).padStart(2,'0')}.</p>`)}
 box.prepend(m);return box}
function wireEpMedia(el,kept=[]){const take=(k,mode)=>{const i=kept.findIndex(b=>b.dataset.key===k&&b.dataset.mode===mode);return i<0?null:kept.splice(i,1)[0]};
 el.querySelectorAll('.epmedia').forEach(w=>{const k=w.dataset.key,slot=w.querySelector('.epplay');
 if(KA_B64[k])kaBlobUrl(k).catch(()=>{});
 w.querySelector('.epvid').appendChild(take(k,'watch')||epPlayer(k,'watch')); // video screen always visible; nothing downloads until play
 {const vb=w.querySelector('.epvid'),m=/^([a-z]+)-(\d+)$/.exec(k),E=m&&EPS[m[1]];if(E){const n=+m[2],v=vb.querySelector('video');if(n>1)vb.insertAdjacentHTML('beforeend',`<a class="kvb kvprev" href="#katha-${epKey(m[1],n-1)}" aria-label="Previous episode in Stories"><i>⏮</i> Ep ${n-1}</a>`);if(n<E.eps.length)vb.insertAdjacentHTML('beforeend',`<a class="kvb kvnext" href="#katha-${epKey(m[1],n+1)}" aria-label="Next episode in Stories: ${esc(E.eps[n].t)}">Next <i>⏭</i></a>`);if(v){let hT=0;vb.classList.add('kshow');const poke=()=>{vb.classList.add('kshow');clearTimeout(hT);hT=setTimeout(()=>{if(!v.paused)vb.classList.remove('kshow')},2600)};vb.addEventListener('pointermove',poke);vb.addEventListener('pointerdown',poke);v.addEventListener('play',poke);v.addEventListener('pause',()=>{clearTimeout(hT);vb.classList.add('kshow')})}vb.querySelectorAll('.kvb').forEach(x=>x.addEventListener('click',()=>{try{v&&v.pause()}catch(e){}}))}}
 if(epMedia===k){const a=take(k,'listen');if(a)slot.appendChild(a);else epMedia=null}
 w.querySelectorAll('[data-epm]').forEach(b=>b.onclick=()=>{const cur=slot.querySelector('.epbox');
  if(cur){const md=cur.querySelector('audio');if(md)md.pause();cur.remove();epMedia=null}
  else{const box=epPlayer(k,'listen');slot.appendChild(box);epMedia=k;const md=box.querySelector('audio');const p=md&&md.play();if(p&&p.catch)p.catch(()=>{})}
  const on=epMedia===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})});
 kept.forEach(b=>{const md=b.querySelector('video,audio');if(md)try{md.pause()}catch(e){}})}

/* ---- Stories: a video-platform page (#katha). Every episode can be watched any time; the one-a-day read + question stays on Today ---- */
const KDUR={"mahabharata-01":173,"mahabharata-02":80,"mahabharata-03":56,"mahabharata-04":75,"mahabharata-05":63,"mahabharata-06":53,"mahabharata-07":64,"mahabharata-08":62,"mahabharata-09":64,"mahabharata-10":67,"mahabharata-11":75,"mahabharata-12":58,"mahabharata-13":63,"mahabharata-14":60,"mahabharata-15":62,"mahabharata-16":60,"mahabharata-17":60,"mahabharata-18":52,"mahabharata-19":57,"mahabharata-20":58,"mahabharata-21":57,"mahabharata-22":57,"mahabharata-23":63,"mahabharata-24":62,"panchatantra-01":159,"panchatantra-02":50,"panchatantra-03":55,"panchatantra-04":53,"panchatantra-05":61,"panchatantra-06":56,"panchatantra-07":51,"panchatantra-08":54,"panchatantra-09":60,"panchatantra-10":54,"panchatantra-11":58,"panchatantra-12":63,"panchatantra-13":61,"panchatantra-14":52,"panchatantra-15":57,"panchatantra-16":60,"panchatantra-17":56,"panchatantra-18":63,"ramayana-01":183,"ramayana-02":69,"ramayana-03":61,"ramayana-04":57,"ramayana-05":61,"ramayana-06":60,"ramayana-07":62,"ramayana-08":60,"ramayana-09":59,"ramayana-10":51,"ramayana-11":63,"ramayana-12":61};
const kp=document.getElementById('kp'),kpBody=document.getElementById('kpBody');
let kpCur='',kpPrev='',kpTimer=null,kpStatSeen={};
const kpGet=n=>{try{return JSON.parse(localStorage.getItem(n))||{}}catch(e){return {}}},kpSet=(n,v)=>{try{localStorage.setItem(n,JSON.stringify(v))}catch(e){}};
const kpFmt=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
const kpEp=k=>{const m=/^([a-z]+)-(\d+)$/.exec(k||'');if(!m||!EPS[m[1]])return null;const n=+m[2],e=EPS[m[1]].eps[n-1];return e?{ser:m[1],n,e,k}:null};
const kpNext=k=>{const x=kpEp(k);if(!x)return '';if(x.n<EPS[x.ser].eps.length)return epKey(x.ser,x.n+1);const i=SERIES.indexOf(x.ser);return i<SERIES.length-1?epKey(SERIES[i+1],1):''};
function kpTile(k,wide){const x=kpEp(k);if(!x)return '';const w=kpGet('vv2-watched')[k],p=Number(kpGet('vv2-vidpos')[k])||0,d=KDUR[k]||0,pc=w?100:d?Math.min(96,Math.round(p/d*100)):0;
 return `<button class="ktile${k===kpCur?' now':''}${wide?' wide':''}" data-kp="${k}" aria-label="${esc(EPS[x.ser].n.replace('The ',''))}, episode ${x.n}: ${esc(x.e.t)}${w?', watched':''}"><span class="kth"><img loading="lazy" decoding="async" src="${kPoster(k)}" alt=""><i class="kdur">${d?kpFmt(d):''}</i>${w?'<i class="kw">✓ Watched</i>':''}${k===kpCur?'<i class="know">▶ Now playing</i>':'<i class="kpl" aria-hidden="true"></i>'}${pc?`<i class="kbar"><b style="width:${pc}%"></b></i>`:''}</span><span class="ktx"><em>Episode ${x.n}</em><b>${esc(x.e.t)}</b></span></button>`}
function kpRender(){const x=kpEp(kpCur);if(!x)return;if(KA_B64[kpCur])kaBlobUrl(kpCur).catch(()=>{});const kpGuest=guestWall();const S0=EPS[x.ser],nx=kpNext(kpCur),pos=kpGet('vv2-vidpos'),wat=kpGet('vv2-watched');
 const cont=Object.keys(pos).filter(k=>kpEp(k)&&!wat[k]&&k!==kpCur&&Number(pos[k])>3).slice(0,8);
 const upn=[];let u=kpCur;for(let i=0;i<5;i++){u=kpNext(u);if(!u)break;upn.push(u)}
 kpBody.innerHTML=`<div class="kstage"><div class="kmain">
  ${kpGuest?`<div class="kscreen kgate"><img src="${kPoster(kpCur)}" alt=""><button class="kgplay" id="kpGate" aria-label="Play ${esc(x.e.t)}: sign in to watch"></button><div class="kgbox" id="kpGB" hidden><b>Sign in free to watch</b><p>All 54 story episodes, and your place in every story saved on all your devices.</p><button class="abtn" id="kwG"><span class="gmark">G</span> Continue with Google</button><button class="linkbtn" id="kwO">Use an email link instead</button></div></div>`:`<div class="kscreen">${KYT[kpCur]?`<iframe id="kpV" src="https://www.youtube.com/embed/${KYT[kpCur]}?rel=0&modestbranding=1" title="${esc(S0.n)}, episode ${x.n}: ${esc(x.e.t)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;display:block"></iframe>`:`<video id="kpV" controls playsinline preload="metadata" poster="${kPoster(kpCur)}" src="video/stories/${kpCur}-mobile.mp4" aria-label="${esc(S0.n)}, episode ${x.n}: ${esc(x.e.t)}"></video>`}<div class="knext" id="kpN" hidden></div>${x.n>1?`<button class="kvb kvprev" data-kp="${epKey(x.ser,x.n-1)}" aria-label="Previous episode"><i>⏮</i> Ep ${x.n-1}</button>`:''}${nx?`<button class="kvb kvnext" data-kp="${nx}" aria-label="Next episode: ${esc(kpEp(nx).e.t)}">Next <i>⏭</i></button>`:''}</div>`}
  <div class="kinfo"><p class="kser"><span class="dv">${S0.dv}</span> · ${esc(S0.n)} · Episode ${x.n} of ${S0.eps.length}</p><h2>${esc(x.e.t)}</h2>
   <p class="kmeta">${KDUR[kpCur]?kpFmt(KDUR[kpCur])+' · ':''}${kpGuest?'Free · sign in to watch':'Free for everyone'}${wat[kpCur]?' · <b>✓ Watched</b>':''}</p>
   <div class="kact"><button class="kbtn" id="kpL" aria-pressed="false">🎧 Listen only</button><button class="kbtn" id="kpR" aria-expanded="false">📖 Read the story</button>${x.n>1?`<button class="kbtn" data-kp="${epKey(x.ser,x.n-1)}">← Episode ${x.n-1}</button>`:''}${nx?`<button class="kbtn gold" data-kp="${nx}">Next episode →</button>`:''}<button type="button" class="kbtn shbtn" data-share data-st="${esc('📖 '+S0.n+', episode '+x.n+': '+x.e.t+'\nA short illustrated story with video, free on Vidyavana:')}" data-su="/stories/${x.ser}/episode-${x.n}/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3"/></svg> Share</button></div>
   <div id="kpA"></div><div class="kread" id="kpRT" hidden>${x.e.b.map(t=>`<p>${esc(t)}</p>`).join('')}<p class="cliff">“${esc(x.e.cl)}”</p><p class="note">Answer the question for this episode and earn points on the <a href="#aaj">Today</a> tab.</p></div></div></div>
  <aside class="kside"><h3>Up next</h3>${upn.length?upn.map(k=>kpTile(k,true)).join(''):'<p class="note">You are at the last episode of all three series.</p>'}</aside></div>
  ${cont.length?`<section class="krow"><div class="krh"><h3>Continue watching</h3></div><div class="kscroll">${cont.map(k=>kpTile(k)).join('')}</div></section>`:''}
  ${SERIES.map(s=>{const E=EPS[s],nw=E.eps.filter((_,i)=>wat[epKey(s,i+1)]).length;return `<section class="krow"><div class="krh"><h3><span class="dv">${E.dv}</span> ${esc(E.n)}</h3><span class="note">${E.eps.length} episodes${nw?` · ${nw} watched`:''}</span></div><div class="kscroll" data-ser="${s}">${E.eps.map((_,i)=>kpTile(epKey(s,i+1))).join('')}</div></section>`}).join('')}`;
 document.getElementById('kpT').textContent=S0.n.replace('The ','')+' · Episode '+x.n;
 if(kpGuest){const gb=document.getElementById('kpGB'),ask=()=>{gb.hidden=false;vvStat('signin-open')};document.getElementById('kpGate').onclick=ask;document.getElementById('kwG').onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.google?VV_ACCOUNT.google():window.VV_ACCOUNT&&VV_ACCOUNT.open();document.getElementById('kwO').onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.open();document.getElementById('kpL').onclick=()=>{ask();document.querySelector('.kscreen').scrollIntoView({block:'center',behavior:'smooth'})};document.getElementById('kpR').onclick=e=>{const r=document.getElementById('kpRT'),o=r.hidden;r.hidden=!o;e.currentTarget.setAttribute('aria-expanded',String(o))};kpBody.querySelectorAll('[data-kp]').forEach(b=>b.onclick=()=>kpOpen(b.dataset.kp,false));kpBody.querySelectorAll('.kscroll').forEach(r=>{const t=r.querySelector('.now');if(t)r.scrollLeft=Math.max(0,t.offsetLeft-r.offsetLeft-12)});return}
 const v=document.getElementById('kpV'),saveP=t=>{const p=kpGet('vv2-vidpos');if(t==null)delete p[kpCur];else p[kpCur]=t;kpSet('vv2-vidpos',p)};let last=0;
 if(v&&v.tagName==='VIDEO'){
  {const sc=v.closest('.kscreen');let hT=0;sc.classList.add('kshow');const poke=()=>{sc.classList.add('kshow');clearTimeout(hT);hT=setTimeout(()=>{if(!v.paused)sc.classList.remove('kshow')},2600)};sc.addEventListener('pointermove',poke);sc.addEventListener('pointerdown',poke);v.addEventListener('play',poke);v.addEventListener('pause',()=>{clearTimeout(hT);sc.classList.add('kshow')})}
  v.addEventListener('loadedmetadata',()=>{const t=Number(kpGet('vv2-vidpos')[kpCur])||0;if(t>3&&(!v.duration||t<v.duration-3))v.currentTime=t});
  v.addEventListener('play',()=>{if(!kpStatSeen[kpCur]){kpStatSeen[kpCur]=1;vvStat('ep-watch-'+x.ser)}window.__vvKeep=v;try{window.VV_HUSH&&VV_HUSH()}finally{window.__vvKeep=null}});
  v.addEventListener('timeupdate',()=>{if(Math.abs(v.currentTime-last)>=3){last=v.currentTime;saveP(Math.floor(v.currentTime))}if(v.duration&&v.currentTime/v.duration>.92){const w=kpGet('vv2-watched');if(!w[kpCur]){w[kpCur]=1;kpSet('vv2-watched',w)}}});
  v.addEventListener('ended',()=>{saveP(null);const w=kpGet('vv2-watched');w[kpCur]=1;kpSet('vv2-watched',w);if(!nx)return;const N=document.getElementById('kpN'),y=kpEp(nx);let c=5;
   N.innerHTML=`<p>Up next</p><b>${esc(EPS[y.ser].n.replace('The ',''))} · Episode ${y.n}</b><span>${esc(y.e.t)}</span><div><button class="kbtn gold" id="kpGo">Play now</button><button class="kbtn" id="kpStop">Cancel</button></div><em id="kpC">Playing in ${c}…</em>`;N.hidden=false;
   const go=()=>{clearInterval(kpTimer);kpOpen(nx,true)};document.getElementById('kpGo').onclick=go;document.getElementById('kpStop').onclick=()=>{clearInterval(kpTimer);N.hidden=true};
   clearInterval(kpTimer);kpTimer=setInterval(()=>{c--;const C=document.getElementById('kpC');if(C)C.textContent=`Playing in ${c}…`;if(c<=0)go()},1000)});
 }else if(v){if(!kpStatSeen[kpCur]){kpStatSeen[kpCur]=1;vvStat('ep-watch-'+x.ser)}}
 document.getElementById('kpR').onclick=e=>{const r=document.getElementById('kpRT'),o=r.hidden;r.hidden=!o;e.currentTarget.setAttribute('aria-expanded',String(o));if(o)vvStat('ep-read-'+x.ser)};
 document.getElementById('kpL').onclick=e=>{const A=document.getElementById('kpA'),b=e.currentTarget;if(A.firstChild){A.innerHTML='';b.setAttribute('aria-pressed','false');b.classList.remove('on');return}
  if(v&&v.pause)v.pause();const box=epPlayer(kpCur,'listen');A.appendChild(box);b.setAttribute('aria-pressed','true');b.classList.add('on');const m=box.querySelector('audio');const p=m&&m.play();if(p&&p.catch)p.catch(()=>{})};
 kpBody.querySelectorAll('[data-kp]').forEach(b=>b.onclick=()=>kpOpen(b.dataset.kp,true));
 kpBody.querySelectorAll('.kscroll').forEach(r=>{const t=r.querySelector('.now');if(t)r.scrollLeft=Math.max(0,t.offsetLeft-r.offsetLeft-12)})}
function kpStop(){clearInterval(kpTimer);kpBody.querySelectorAll('video,audio').forEach(m=>{try{m.pause()}catch(e){}})}
async function kpOpen(k,play){
 if(kp.hidden){kpPrev=location.hash&&!location.hash.startsWith('#katha')?location.hash:kpPrev;lastFocus=document.activeElement;kp.hidden=false;document.body.style.overflow='hidden'}
 window.VV_HUSH&&VV_HUSH();kpStop();
 if(SERIES.some(x=>!EPS[x])){kpBody.innerHTML='<p class="note" style="padding:24px">Loading the stories…</p>';try{const b=await Promise.all(SERIES.map(x=>EPS[x]||loadJ('content/'+x+'.json')));b.forEach(x=>EPS[x.id]=x)}catch(e){kpBody.innerHTML='<p class="note" style="padding:24px">The stories could not load. Check your connection and try again.</p>';return}}
 if(!kpEp(k)){const pos=kpGet('vv2-vidpos'),wat=kpGet('vv2-watched');k=Object.keys(pos).find(x=>kpEp(x)&&!wat[x])||'';if(!k){for(const s of SERIES){const i=EPS[s].eps.findIndex((_,j)=>!wat[epKey(s,j+1)]);if(i>=0){k=epKey(s,i+1);break}}}if(!k)k=epKey(SERIES[0],1)}
 kpCur=k;kpRender();kp.scrollTop=0;
 const h='#katha-'+k;if(location.hash!==h){try{history.replaceState(null,'',h)}catch(e){}}
 if(play){const v=document.getElementById('kpV');const p=v&&v.play();if(p&&p.catch)p.catch(()=>{})}
 tbSync&&tbSync()}
function kpClose(){if(kp.hidden)return;kpStop();kp.hidden=true;document.body.style.overflow='';kpBody.innerHTML='';
 const back=kpPrev&&kpPrev!=='#'?kpPrev:'#top';try{history.replaceState(null,'',back)}catch(e){}kpPrev='';
 const id=back.slice(1);if(TABS.some(([t])=>t===id))show(id,true);else{const el=document.getElementById(id);if(el)el.scrollIntoView({block:'start'})}
 if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});tbSync&&tbSync()}
document.getElementById('kpClose').onclick=kpClose;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!kp.hidden)kpClose()});

/* ---- Gita Path: Shrimad Bhagavad Gita course (18 chapters, two levels). Data from gita-data.js; chapter lessons from content/gita/chNN.json ---- */
const GITA=window.VV_GITA||{ch:[],sl:[]},GSL=GITA.sl||[],GCH=GITA.ch||[];
const gt=document.getElementById('gt'),gtBody=document.getElementById('gtBody');
let gtCh=0,gtPrev='',gtQ={},gtCache={};
const gDone=()=>{const g=prog.gita=prog.gita||{};return g};
const gLevel=()=>store.get('vv2-glvl')||'kid';
const gNum=n=>String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]);
const GSHAT=[['karma','Karma Shatka','कर्मषट्कम्',1,6,'#8a2c1c'],['bhakti','Bhakti Shatka','भक्तिषट्कम्',7,12,'#5a2d6b'],['jnana','Jnana Shatka','ज्ञानषट्कम्',13,18,'#1c3a6b']];
function gCount(){return GCH.filter(c=>gDone()[c.n]).length}
function gCardHTML(){if(!GCH.length)return '';const n=gCount(),nx=(GCH.find(c=>!gDone()[c.n])||GCH[0]).n;
 return `<a class="gcard" href="#gita"><span class="gwm dv" aria-hidden="true">गीता</span><span class="gcl"><span class="gkick">Featured course · Free</span><span class="gtt dv">श्रीमद्भगवद्गीता</span><b>Gita Path: Shrimad Bhagavad Gita</b><span class="gsub">18 chapters · ${GSL.length} key shlokas · a story-first level for children and a deeper level for teens and adults</span>
  <span class="gprog" aria-hidden="true">${GCH.map(c=>`<i class="${gDone()[c.n]?'on':''}"></i>`).join('')}</span><span class="gcta">${n?n>=18?'All 18 chapters complete ✓ · see your certificate →':`${n} of 18 chapters · continue with Chapter ${nx} →`:'Begin with Chapter 1 →'}</span></span>${gChakra()}</a>`}
function gChakra(){return `<svg class="gchak" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="none" stroke="#d6ae5c" stroke-width="2"/><circle cx="60" cy="60" r="47" fill="none" stroke="#d6ae5c" stroke-opacity=".5" stroke-dasharray="2 4"/><circle cx="60" cy="60" r="9" fill="#d6ae5c"/>${Array.from({length:18},(_,i)=>{const a=i*20*Math.PI/180;return `<line x1="${60+12*Math.cos(a)}" y1="${60+12*Math.sin(a)}" x2="${60+44*Math.cos(a)}" y2="${60+44*Math.sin(a)}" stroke="#d6ae5c" stroke-width="1.6"/>`}).join('')}</svg>`}
function drawGitaCard(){const b=document.getElementById('gitaCard');if(b)b.innerHTML=gCardHTML()}
function gOpenOverlay(){if(gt.hidden){gtPrev=location.hash&&!location.hash.startsWith('#gita')?location.hash:gtPrev;lastFocus=document.activeElement;gt.hidden=false;document.body.style.overflow='hidden'}window.VV_HUSH&&VV_HUSH()}
function gHome(){gOpenOverlay();gtCh=0;document.getElementById('gtT').textContent='Gita Path';const n=gCount();
 const sh=GSHAT.map(([k,t,dv,a,b,c])=>{const got=GCH.filter(x=>x.n>=a&&x.n<=b).every(x=>gDone()[x.n]);return `<div class="gbadge${got?' got':''}" style="--kc:${c}"><span class="dv">${dv}</span><b>${t}</b><em>Chapters ${a}–${b}${got?' · earned':''}</em></div>`}).join('');
 gtBody.innerHTML=`<div class="ghero"><span class="dv gbig">श्रीमद्भगवद्गीता</span><h2>Gita Path</h2><p>The song of the Divine: Shri Krishna’s teaching to Arjuna on the battlefield of Kurukshetra, in 18 chapters and 700 shlokas. Each chapter here has a story, its key shlokas in Sanskrit with meanings, simple practices and a short quiz.</p>
  <p class="gstat"><b>${n}</b> of 18 chapters complete${n>=18?' · 🎉 Certificate earned':''}</p>${n>=18?'<p><button id="gCert" class="gbtn">🏅 View my certificate</button></p>':''}</div>
  <div class="gbadges">${sh}</div>
  <h3 class="gh3">Chapters</h3><div class="ggrid">${GCH.map(c=>`<button class="gtile${gDone()[c.n]?' done':''}" data-gch="${c.n}"><span class="gnum">${gNum(c.n)}</span><span class="gtx"><em>Chapter ${c.n} · ${c.verses} shlokas</em><b>${esc(c.en)}</b><span class="dv">${esc(c.dv)}</span></span>${gDone()[c.n]?'<i class="gok">✓</i>':''}</button>`).join('')}</div>
  <p class="note" style="margin-top:22px">Sanskrit text checked against two independent public-domain editions. Shloka numbering follows the common 700-verse edition. Meanings are written for Vidyavana in simple language.</p>`;
 gtBody.querySelectorAll('[data-gch]').forEach(b=>b.onclick=()=>gOpen(+b.dataset.gch));
 const cb=document.getElementById('gCert');if(cb)cb.onclick=()=>{const ct=certsOf(prog).find(x=>x.k==='gita');if(ct)openPV(certHTML(ct,prof.name||prog.name||'Student'),true)};
 gt.scrollTop=0;try{if(location.hash!=='#gita')history.replaceState(null,'','#gita')}catch(e){}}
async function gOpen(n){n=Number(n)||1;if(n<1||n>18)return gHome();gOpenOverlay();gtCh=n;gtQ={};const m=GCH[n-1];
 document.getElementById('gtT').textContent='Gita · Chapter '+n;try{if(location.hash!=='#gita-'+n)history.replaceState(null,'','#gita-'+n)}catch(e){}
 if(n>1&&guestWall()){gWall(m);return}
 gtBody.innerHTML='<p class="note" style="padding:20px">Loading the chapter…</p>';
 let d=gtCache[n];if(!d){try{d=gtCache[n]=await loadJ('content/gita/ch'+String(n).padStart(2,'0')+'.json?v=4')}catch(e){gtBody.innerHTML='<p class="note" style="padding:20px">This chapter could not load. Check your connection and try again.</p>';return}}
 if(gtCh===n)gRender(d)}
function gWall(m){gtBody.innerHTML=`<div class="ghero gch"><span class="gnum big">${gNum(m.n)}</span><p class="gkick">Chapter ${m.n} of 18 · ${m.verses} shlokas</p><h2>${esc(m.en)}</h2><p class="dv gdv">${esc(m.dv)}</p><p>${esc(m.sum)}</p></div>
 <div class="wallbox"><b>Sign in free to continue the Gita Path</b><p class="note">Chapter 1 is open to everyone. Sign in free to study all 18 chapters, practise every key shloka and earn your Gita certificate. Your progress is saved on every device.</p>
 <button class="abtn" id="gwG"><span class="gmark">G</span> Continue with Google</button><p class="note" style="margin:10px 0 0"><button class="linkbtn" id="gwO">Use an email link instead</button></p></div>
 <div class="rend"><button class="ghost" id="gBack">All chapters</button><button id="g1">Read Chapter 1 →</button></div>`;
 document.getElementById('gwG').onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.google?VV_ACCOUNT.google():window.VV_ACCOUNT&&VV_ACCOUNT.open();
 document.getElementById('gwO').onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.open();
 document.getElementById('gBack').onclick=gHome;document.getElementById('g1').onclick=()=>gOpen(1);gt.scrollTop=0}
function gRender(d){const n=d.n,lv=gLevel(),kid=lv==='kid',done=gDone()[n],nq=d.quiz.length,ans=Object.keys(gtQ).length,score=d.quiz.filter((q,i)=>gtQ[i]===q.a).length;
 const vid=/^[A-Za-z0-9_-]{11}$/.test(d.video||'')?d.video:'';
 gtBody.innerHTML=`<div class="ghero gch"><span class="gnum big">${gNum(n)}</span><p class="gkick">Chapter ${n} of 18 · ${d.verses} shlokas · ${esc(d.yoga)}</p><h2>${esc(d.en)}</h2><p class="dv gdv">${esc(d.dv)}</p><p>${esc(d.sum)}</p>${done?'<p class="gstat">✓ Completed</p>':''}<p class="shrow"><button type="button" class="shbtn" data-share data-st="${esc('🕉 Bhagavad Gita, chapter '+n+': '+d.en+'\n'+d.sum+'\n\nStory, shlokas and video on Vidyavana:')}" data-su="/gita/chapter-${n}/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3"/></svg> Share this chapter</button></p></div>
 <div class="glvl" role="group" aria-label="Level"><button class="${kid?'on':''}" data-lv="kid" aria-pressed="${kid}">🌱 Children</button><button class="${kid?'':'on'}" data-lv="deep" aria-pressed="${!kid}">📖 Teens and adults</button></div>
 <section class="rsec"><h3>Watch</h3>${vid?`<div class="lvbox"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${vid}?rel=0&modestbranding=1" title="Gita chapter ${n} video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`:`<div class="gvsoon"><span>▶</span><p><b>Chapter ${n} video coming soon</b><br>Until then, read the story below.</p></div>`}</section>
 <section class="rsec"><h3>${kid?'The story':'The teaching'}</h3>${(kid?d.kid:d.deep).map(x=>`<p class="rlead">${esc(x)}</p>`).join('')}</section>
 ${d.bond?`<section class="rsec gbond"><h3>Krishna and Arjuna: a sacred bond</h3><div class="gbtags">${d.bond.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>${(kid?d.bond.kid:d.bond.deep).map(x=>`<p class="rlead">${esc(x)}</p>`).join('')}</section>`:''}
 <section class="rsec"><h3>Key shlokas</h3><div class="gsls">${d.keys.map(k=>`<figure class="gsl"><figcaption><b>${n}.${k.v}</b> · ${esc({Krishna:'Shri Krishna',Arjuna:'Arjuna',Sanjaya:'Sanjaya',Dhritarashtra:'Dhritarashtra'}[k.sp]||k.sp)} speaks</figcaption><p class="dv gsdv">${k.dv}</p><p class="gia">${esc(k.ia)}</p>${kid?`<p class="gkid">🌱 ${esc(k.kid)}</p><details><summary>Full meaning</summary><p>${esc(k.m)}</p></details>`:`<p class="gm">${esc(k.m)}</p>`}<button class="ghost sm" data-rec="${k.id}">🎙 Practise reciting</button></figure>`).join('')}</div></section>
 <section class="rsec"><h3>Key ideas</h3><div class="ideas">${d.ideas.map(x=>`<div class="idea"><b>${esc(x.t)}</b><p>${esc(x.b)}</p></div>`).join('')}</div></section>
 <section class="rsec"><div class="rtry"><h3>Try it: ${esc(d.try.t)}</h3><p>${esc(d.try.b)}</p></div></section>
 <section class="rsec"><h3>Quiz</h3>${d.quiz.map((q,i)=>{const a=gtQ[i];return `<div class="fb"><b>${i+1}. ${esc(q.q)}</b><div class="opts" style="margin-top:8px">${q.o.map((o,j)=>`<button class="opt${a!=null?(j===q.a?' ok':j===a?' no':''):''}" data-gq="${i}:${j}"${a!=null?' disabled':''}>${esc(o)}</button>`).join('')}</div>${a!=null?`<p class="note" style="margin:8px 0 0"><b style="color:var(${a===q.a?'--ok':'--bad'})">${a===q.a?'Correct!':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div>`}).join('')}
 ${ans===nq?`<div class="rdone"><b>${score} of ${nq} correct.</b> ✓ Chapter ${n} complete.${n<18?` Chapter ${n+1} is next.`:' You have finished all 18 chapters of the Gita Path!'}</div>`:''}</section>
 <div class="rend"><button class="ghost" id="gBack">All chapters</button>${n<18?`<button id="gNext">Chapter ${n+1} →</button>`:'<button id="gHomeB">See my Gita Path →</button>'}</div>`;
 gtBody.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{store.set('vv2-glvl',b.dataset.lv);gRender(d)});
 gtBody.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>{rSel=b.dataset.rec;rRes=null;gClose(true);go('recite')});
 gtBody.querySelectorAll('[data-gq]').forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.gq.split(':').map(Number);gtQ[i]=j;
  if(Object.keys(gtQ).length===nq&&!gDone()[n]){const sc=d.quiz.filter((q,x)=>gtQ[x]===q.a).length;gDone()[n]={at:Date.now(),q:sc};award('gita:'+n,10+5*sc,'for Gita chapter '+n);saveProg();drawGitaCard()}
  const y=gt.scrollTop;gRender(d);gt.scrollTop=y});
 document.getElementById('gBack').onclick=gHome;const nb=document.getElementById('gNext');if(nb)nb.onclick=()=>gOpen(n+1);const hb=document.getElementById('gHomeB');if(hb)hb.onclick=gHome;
 if(!Object.keys(gtQ).length)gt.scrollTop=0}
function gClose(silent){if(gt.hidden)return;gt.hidden=true;document.body.style.overflow='';gtBody.innerHTML='';const back=gtPrev&&gtPrev!=='#'?gtPrev:'#subjects';gtPrev='';
 if(silent)return;try{history.replaceState(null,'',back)}catch(e){}const id=back.slice(1);if(TABS.some(([t])=>t===id))show(id,true);else{const el=document.getElementById(id);if(el)el.scrollIntoView({block:'start'})}
 if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});drawGitaCard()}
document.getElementById('gtClose').onclick=()=>gClose();
addEventListener('keydown',e=>{if(e.key==='Escape'&&!gt.hidden)gClose()});
const gToday=()=>GSL.length?GSL[dayNo()%GSL.length]:null;
// the Gita shloka of the day: its meaning read aloud by Vina's voice (the recording is kept on the server, so it is free after the first time)
let gdA=null;async function gdListen(b){if(gdA){gdA.pause();gdA=null;b.textContent='🔊 Listen to the meaning';return}const x=gToday(),U=((window.VV_CONFIG||{}).ai||{}).url;if(!x||!U)return;
 const a=new Audio();a.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';try{const pp=a.play();if(pp&&pp.catch)pp.catch(()=>{})}catch(e){}gdA=a;b.textContent='⏳ Getting voice…';
 try{const r=await fetch(U.replace(/\/+$/,'')+'/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:x.n+'. '+x.m})});if(!r.ok)throw 0;if(gdA!==a)return;
  a.src=URL.createObjectURL(await r.blob());a.onended=()=>{if(gdA===a){gdA=null;b.textContent='🔊 Listen to the meaning'}};await a.play();b.textContent='■ Stop';vvStat('listen')}
 catch(e){if(gdA===a){gdA=null;b.textContent='🔊 Listen to the meaning'}toast('Could not play the voice just now.')}}

/* ---- Today's panchang (calculated on the device by panchang.js; loaded only when the Today tab opens) ---- */
const PJ_HOME={lat:15.4909,lon:73.8278,name:'Panaji, Goa',tz:5.5};
const pjDate=(y,m,d)=>`${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date(Date.UTC(y,m-1,d)).getUTCDay()]}, ${d} ${['January','February','March','April','May','June','July','August','September','October','November','December'][m-1]} ${y}`;
let pjP=null,pjC={key:'',html:''},pjBusy=false;
const pjScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const pjLoad=()=>window.VV_PANCHANG?Promise.resolve():(pjP=pjP||pjScript('vendor/astronomy.min.js?v=1').then(()=>pjScript('panchang.js?v=2')).then(()=>pjScript('js/festivals.js?v=1')).catch(e=>{pjP=null;throw e}));
const pjLoc=()=>{const l=store.get('vv2-loc');return l&&isFinite(l.lat)&&isFinite(l.lon)?l:PJ_HOME};
const pjToday=L=>{const x=new Date(Date.now()+L.tz*3600e3);return [x.getUTCFullYear(),x.getUTCMonth()+1,x.getUTCDate()]};
function pjHTML(){const L=pjLoc(),[y,m,d]=pjToday(L),key=[y,m,d,L.lat,L.lon].join('|');return pjC.key===key?pjC.html:`<div class="aajh"><b>📅 Today’s panchang</b><span class="note">${esc(L.name)}</span></div><p class="note">Calculating today’s panchang…</p>`}
function pjRender(o,L,y,m,d,ttl){
 const tz=L.tz,day=Date.UTC(y,m-1,d);
 const ft=dt=>{if(!dt)return '';const x=new Date(Math.round((dt.getTime()+tz*3600e3)/60000)*60000);let h=x.getUTCHours();const mi=String(x.getUTCMinutes()).padStart(2,'0'),ap=h<12?'AM':'PM';h=h%12||12;
  const dd=Date.UTC(x.getUTCFullYear(),x.getUTCMonth(),x.getUTCDate());return `${h}:${mi} ${ap}${dd!==day?` <span class="pjn">(${x.getUTCDate()} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.getUTCMonth()]})</span>`:''}`};
 const fr=p=>p?`${ft(p[0])} – ${ft(p[1])}`:'None today';
 const tn=n=>n.en==='Purnima'||n.en==='Amavasya'?n.en:`${n.paksha} ${n.en}`;
 const row=(lab,arr,nm)=>{const a=arr[0],b=arr[1],nr=o.nextRise.getTime();
  const till=!a.end||a.end.getTime()>=nr?`all day, till ${ft(a.end)}`:`till ${ft(a.end)}${b?`, then ${esc(nm(b.name))}`:''}`;
  return `<tr><th scope="row">${lab}</th><td><b>${esc(nm(a.name))}</b> <span class="dv">${a.name.dv}</span><small>${till}</small></td></tr>`};
 const ma=o.masa;
 return `<div class="aajh"><b>${ttl||'📅 Today’s panchang'}</b><span class="note">${esc(L.name)}</span></div>
 <p class="pjdate">${pjDate(y,m,d)}</p><p class="pjday"><span class="dv">${o.vara.dv}</span> · ${o.vara.en} · ${ma.adhika?'Adhika ':''}${ma.en} <span class="dv">${ma.adhika?'अधिक ':''}${ma.dv}</span>, ${o.paksha} paksha</p>
 <table class="pjt"><tbody>${row('Tithi',o.tithi,tn)}${row('Nakshatra',o.nakshatra,n=>n.en)}${row('Yoga',o.yoga,n=>n.en)}${row('Karana',o.karana,n=>n.en)}</tbody></table>
 <div class="pjsun"><span>🌅 Sunrise<b>${ft(o.rise)}</b></span><span>🌇 Sunset<b>${ft(o.set)}</b></span><span>🌙 Moonrise<b>${o.moonrise?ft(o.moonrise):'None today'}</b></span><span>🌘 Moonset<b>${o.moonset?ft(o.moonset):'None today'}</b></span></div>
 <details class="pjd"><summary>More timings</summary><table class="pjt"><tbody>
  <tr><th scope="row">Brahma muhurta</th><td>${fr(o.brahma)}</td></tr>
  <tr><th scope="row">Abhijit muhurta</th><td>${o.abhijit?fr(o.abhijit):'None on Wednesdays'}</td></tr>
  <tr><th scope="row">Rahu Kalam</th><td>${fr(o.rahu)}</td></tr><tr><th scope="row">Yamaganda</th><td>${fr(o.yama)}</td></tr><tr><th scope="row">Gulika Kalam</th><td>${fr(o.gulika)}</td></tr>
  <tr><th scope="row">Sun sign</th><td>${o.sunRashi.en} <span class="dv">${o.sunRashi.dv}</span></td></tr><tr><th scope="row">Moon sign</th><td>${o.moonRashi.en} <span class="dv">${o.moonRashi.dv}</span></td></tr>
  <tr><th scope="row">Year</th><td>Shaka ${o.shaka}, ${o.samvatsara} samvatsara</td></tr></tbody></table></details>
 <details class="pjd"><summary>What do these mean?</summary><ul class="pjl">
  <li><b>Tithi</b>, the lunar day: each time the Moon moves 12° further ahead of the Sun. Thirty tithis make a lunar month.</li>
  <li><b>Nakshatra</b>: which of the 27 star groups the Moon is passing through.</li>
  <li><b>Yoga</b>: the Sun’s and Moon’s positions added together and divided into 27 parts.</li>
  <li><b>Karana</b>: half of a tithi. There are 11 karanas.</li>
  <li><b>Vara</b>: the weekday, named after the planet said to rule its first hour.</li>
  <li><b>Brahma muhurta</b>: about 48 minutes, ending some 48 minutes before sunrise. Traditionally the best time for study, chanting and meditation.</li>
  <li><b>Rahu Kalam, Yamaganda, Gulika</b>: parts of the day that tradition avoids for starting new work.</li></ul></details>
 ${ttl?'':'<p class="pjlearn"><a class="btn" href="#panchang-calendar">📆 Month calendar: festivals, Purnima, Ekadashi</a> '+(CFG.push?'<a class="btn ghost" href="#panchang-reminders">🔔 Reminders</a> ':'')+'<a class="btn ghost" href="#learn-panchang">📖 Learn to read the panchang</a></p>'}
 ${ttl?'':`<p class="note pjsrc">Calculated on this device using modern astronomy (Drik Ganita), the Lahiri ayanamsha and amanta months, as in Goa. For a ceremony’s muhurat, please confirm with your family priest.</p>
 <p class="pjloc">${L===PJ_HOME||L.name===PJ_HOME.name?'<button type="button" class="ghost" id="pjMe">📍 Use my location</button>':'<button type="button" class="ghost" id="pjHome">Show Panaji, Goa</button>'}</p>`}`}
// one line under today's panchang: the next festival, with its page and a greeting to share
let nxList=null;async function nxFill(el){const b=el.querySelector('#pjNx');if(!b)return;
 try{if(!nxList)nxList=await fetch('data/upcoming.json',{cache:'no-cache'}).then(r=>r.json());const L=pjLoc(),[y,m,d]=pjToday(L),t=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const f=nxList.find(x=>x.d>=t);if(!f)return;const days=Math.round((Date.parse(f.d)-Date.parse(t))/864e5),dt=new Date(f.d+'T00:00:00Z');
  const when=days===0?'today':days===1?'tomorrow':`in ${days} days`,ds=dt.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
  b.innerHTML=`<div><b>${esc(f.i)} ${days===0?'Today':'Next festival'}: ${esc(f.n)}</b> <span class="note">${ds} · ${when}</span>${f.a?`<p class="pjnxa">${esc(f.a)}</p>`:''}<p class="pjnxb"><a class="ghost sm" href="/festivals/${f.s}/">Learn more →</a><button type="button" class="ghost sm" id="pjNxG">🖼️ Greeting</button></p></div>`;b.hidden=false;
  b.querySelector('#pjNxG').onclick=async e=>{const bt=e.currentTarget;try{if(!window.VVGreet)await pjScript('js/greet.js?v=5');VVGreet.share({slug:f.s,name:f.n,icon:f.i,date:dt.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})},bt)}catch(x){toast('Could not make the greeting just now.')}}}catch(e){}}
function pjFill(el){const box=el.querySelector('#pjCard');if(!box)return;const L=pjLoc(),[y,m,d]=pjToday(L),key=[y,m,d,L.lat,L.lon].join('|');
 const wire=()=>{const me=box.querySelector('#pjMe'),hm=box.querySelector('#pjHome');
  if(me)me.onclick=()=>{if(!navigator.geolocation){toast('Location is not available on this device.');return}me.disabled=true;me.textContent='Finding your location…';
   navigator.geolocation.getCurrentPosition(p=>{store.set('vv2-loc',{lat:Math.round(p.coords.latitude*100)/100,lon:Math.round(p.coords.longitude*100)/100,name:'Your location',tz:-new Date().getTimezoneOffset()/60});pjFill(el)},
    ()=>{me.disabled=false;me.textContent='📍 Use my location';toast('Could not get your location, so the panchang stays on Panaji, Goa.')},{timeout:15000,maximumAge:36e5})};
  if(hm)hm.onclick=()=>{try{localStorage.removeItem('vv2-loc')}catch(e){}pjFill(el)}};
 if(pjC.key===key){if(box.innerHTML!==pjC.html)box.innerHTML=pjC.html;wire();return}
 box.innerHTML=pjHTML();if(pjBusy)return;
 // load the astronomy engine only when the card comes into view (keeps the home page light)
 if(!window.VV_PANCHANG&&'IntersectionObserver' in window&&!box.dataset.seen){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();box.dataset.seen='1';const b2=document.querySelector('#aajP #pjCard');if(b2)b2.dataset.seen='1';pjFill(document.getElementById('aajP'))}},{rootMargin:'300px'});io.observe(box);return}
 pjBusy=true;
 pjLoad().then(()=>new Promise(r=>setTimeout(r,30))).then(()=>{const o=VV_PANCHANG.compute(y,m,d,L.lat,L.lon,L.tz);
  pjC={key,html:o?pjRender(o,L,y,m,d):`<div class="aajh"><b>📅 Today’s panchang</b><span class="note">${esc(L.name)}</span></div><p class="note">The Sun does not rise or set here today, so a panchang cannot be calculated.</p><p class="pjloc"><button type="button" class="ghost" id="pjHome">Show Panaji, Goa</button></p>`};
  pjBusy=false;if(!window.__vvPj){window.__vvPj=1;vvStat('pj-card')}const b=document.querySelector('#aajP #pjCard');if(b){b.innerHTML=pjC.html;pjFill(document.getElementById('aajP'))}})
 .catch(()=>{pjBusy=false;box.innerHTML=`<div class="aajh"><b>📅 Today’s panchang</b></div><p class="note">The panchang could not load. Check your connection.</p><p><button type="button" class="btn sm" id="pjTry">↻ Try again</button></p>`;const t=box.querySelector('#pjTry');if(t)t.onclick=()=>pjFill(el)})}

/* ---- Panchang month calendar: every day calculated on this device, with the Moon's shape ---- */
let pjM={y:0,m:0,sel:0,days:null,key:''};
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
// the Moon as seen from India: e = how far the Moon is ahead of the Sun (0 new, 180 full)
function moonSvg(e,sz){const r=10,c=Math.cos(e*Math.PI/180),rx=(Math.abs(c)*r).toFixed(2),wax=e<180;
 const lit=wax?`M0,-${r}A${r},${r} 0 0,1 0,${r}A${rx},${r} 0 0,${c>0?0:1} 0,-${r}Z`:`M0,-${r}A${r},${r} 0 0,0 0,${r}A${rx},${r} 0 0,${c>0?1:0} 0,-${r}Z`;
 return `<svg class="mn" viewBox="-11 -11 22 22" width="${sz||22}" height="${sz||22}" aria-hidden="true"><circle r="${r}" fill="#2b3440"/>${e<3||e>357?'':`<path d="${lit}" fill="#f4e7b8"/>`}<circle r="${r}" fill="none" stroke="#c9b67a" stroke-width=".6"/></svg>`}
const pjKind=(o,P)=>{const i=o.tithi[0].i,k=[];if(i===14)k.push(['pur','🌕 Purnima']);if(i===29)k.push(['ama','🌑 Amavasya']);if(i===10||i===25)k.push(['eka',(i===10?'Shukla':'Krishna')+' Ekadashi']);
 const mr=o.moonrise?Math.floor(P.at(o.moonrise).elong/12):-1;if(mr===18)k.push(['san','Sankashti Chaturthi']);if(mr===14&&i!==14)k.push(['puv','Purnima vrat (fast)']);
 const a=Math.floor(P.at(o.rise).sidSun/30),b=Math.floor(P.at(o.nextRise).sidSun/30);if(a!==b)k.push(['snk','☀️ Sun enters '+P.names.rashi[b][0]+' (Sankranti)']);return k};
function pjMonth(y,m,L){const P=VV_PANCHANG,n=new Date(Date.UTC(y,m,0)).getUTCDate(),out=[];
 for(let d=0;d<=n+1;d++){const dt=new Date(Date.UTC(y,m-1,d)),Y=dt.getUTCFullYear(),M=dt.getUTCMonth()+1,D=dt.getUTCDate(),o=P.compute(Y,M,D,L.lat,L.lon,L.tz);
  out.push({y:Y,m:M,d:D,o,e:o?P.at(new Date(Date.UTC(Y,M-1,D,12)-L.tz*3600e3)).elong:0,k:o&&d>=1&&d<=n?pjKind(o,P):[]})}
 // festivals (Ganesh Chaturthi, Diwali, Holi…) come first in each day's list
 if(window.VV_FESTIVALS){const b=new Date(Date.UTC(y,m-1,-1)),pp0=P.compute(b.getUTCFullYear(),b.getUTCMonth()+1,b.getUTCDate(),L.lat,L.lon,L.tz);
  for(let d=1;d<=n;d++){const fs=VV_FESTIVALS.on(out[d-1].o,out[d].o,d>1?out[d-2].o:pp0,out[d+1].o);if(fs.length)out[d].k=fs.map(f=>['fes',f.icon+' '+f.name]).concat(out[d].k)}}
 return out}
// when a tithi starts and ends, from the day-by-day lists
function pjSpan(days,idx){const seq=[];days.forEach(x=>x.o&&x.o.tithi.forEach(t=>{if(t.end&&!seq.some(q=>q.end.getTime()===t.end.getTime()))seq.push({i:t.i,end:t.end})}));
 seq.sort((a,b)=>a.end-b.end);const j=seq.findIndex(q=>q.i===idx&&q.end>days[1].o.rise);return j>0?[seq[j-1].end,seq[j].end]:null}
async function openPjM(dir){rdId='pjm';
 if(rd.hidden){lastFocus=document.activeElement;rd.hidden=false;document.body.style.overflow='hidden'}
 window.VV_HUSH&&window.VV_HUSH();
 document.getElementById('rdClose').textContent='← Back';document.getElementById('rdTitle').textContent='Panchang calendar';
 rd.style.setProperty('--kc','#1d4a35');
 const L=pjLoc(),[ty,tm,td]=pjToday(L);
 if(!pjM.y||dir===0){pjM.y=ty;pjM.m=tm;pjM.sel=td}
 if(dir){pjM.m+=dir;if(pjM.m>12){pjM.m=1;pjM.y++}if(pjM.m<1){pjM.m=12;pjM.y--}pjM.sel=pjM.y===ty&&pjM.m===tm?td:0}
 const key=[pjM.y,pjM.m,L.lat,L.lon].join('|');
 if(pjM.key!==key){rdBody.innerHTML=`<div class="pjm"><p class="note">Calculating ${MON[pjM.m-1]} ${pjM.y}…</p></div>`;rd.scrollTop=0;
  try{await pjLoad();await new Promise(r=>setTimeout(r,30))}catch(e){rdBody.innerHTML='<p class="note">The calendar could not load. Check your connection and try again.</p>';return}
  if(rdId!=='pjm')return;pjM.days=pjMonth(pjM.y,pjM.m,L);pjM.key=key;if(!window.__vvPjm){window.__vvPjm=1;vvStat('pj-month')}}
 pjMDraw(L,ty,tm,td)}
// the festival page address, as built by tools/festdates.js
const pjSlug=t=>t.replace(/^\S+ /,'').replace(/\(.*?\)/g,'').replace(/\//g,' ').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function pjMDraw(L,ty,tm,td){const {y,m,days}=pjM,n=days.length-2,first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),tz=L.tz;
 const fd=dt=>{const x=new Date(Math.round((dt.getTime()+tz*3600e3)/60000)*60000);let h=x.getUTCHours();const mi=String(x.getUTCMinutes()).padStart(2,'0'),ap=h<12?'AM':'PM';h=h%12||12;return `${h}:${mi} ${ap}, ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][x.getUTCDay()]} ${x.getUTCDate()} ${MON[x.getUTCMonth()].slice(0,3)}`};
 const tShort=i=>VV_PANCHANG.names.tithi[i===29?15:i===14?14:i%15][0];
 let cells='';for(let k=0;k<first;k++)cells+='<span class="pjc0"></span>';
 for(let d=1;d<=n;d++){const x=days[d],o=x.o,k=x.k.map(z=>z[0]),cls=['pjc',...k.map(z=>'k-'+z),y===ty&&m===tm&&d===td?'today':'',d===pjM.sel?'sel':''].join(' ');
  cells+=`<button type="button" class="${cls}" data-pd="${d}" aria-label="${d} ${MON[m-1]}${o?', '+(o.tithi[0].i<15?'Shukla ':'Krishna ')+tShort(o.tithi[0].i):''}${x.k.length?', '+x.k.map(z=>z[1].replace(/^\S+ /,'')).join(', '):''}"><b>${d}</b>${moonSvg(x.e)}<small${x.k.some(z=>z[0]==='eka')?' class="pjdot"':''}>${o?tShort(o.tithi[0].i):''}</small></button>`}
 const masas=[...new Set(days.slice(1,n+1).filter(x=>x.o).map(x=>(x.o.masa.adhika?'Adhika ':'')+x.o.masa.en))].join(' → ');
 // key days of the month, with when the tithi starts and ends
 const ks=[];for(let d=1;d<=n;d++)days[d].k.forEach(([c,t])=>{let sp=null;if(c==='pur'||c==='ama'||c==='eka'){const sub=days.slice(Math.max(0,d-1),d+2);sp=pjSpan(sub,days[d].o.tithi[0].i)}ks.push({d,c,t,sp})});
 const wd=d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(Date.UTC(y,m-1,d)).getUTCDay()];
 const shareTxt=`📅 ${MON[m-1]} ${y}: key days (${L.name})\n`+ks.filter(z=>/pur|ama|eka|fes/.test(z.c)).map(z=>`${z.t.replace('Shukla ','').replace('Krishna ','')}: ${wd(z.d)} ${z.d} ${MON[m-1].slice(0,3)}`).join('\n')+'\n\nFull month panchang calendar, free on Vidyavana:';
 const sel=pjM.sel&&days[pjM.sel].o?pjRender(days[pjM.sel].o,L,y,m,pjM.sel,y===ty&&m===tm&&pjM.sel===td?'📅 Today’s panchang':'📅 Panchang for this day'):'<p class="note">Tap any date to see its full panchang.</p>';
 rdBody.innerHTML=`<div class="pjm">
  <div class="pjmh"><button type="button" class="ghost" id="pjPrev" aria-label="Previous month">◀</button><div><h2>${MON[m-1]} ${y}</h2><p class="note">${esc(masas)} · ${esc(L.name)}</p></div><button type="button" class="ghost" id="pjNext" aria-label="Next month">▶</button></div>
  <div class="pjg" role="grid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w=>`<span class="pjw">${w}</span>`).join('')}${cells}</div>
  <p class="pjlg"><span><i class="lg pur"></i>Purnima</span><span><i class="lg ama"></i>Amavasya</span><span><i class="lg eka"></i>Ekadashi</span><span><i class="lg fes"></i>Festival</span>${y!==ty||m!==tm?'<button type="button" class="ghost" id="pjNow">Today</button>':''}</p>
  <div class="pjsel" id="pjSel">${sel}</div>
  <h3>Key days in ${MON[m-1]}</h3>
  <ul class="pjks">${ks.map(z=>`<li class="k-${z.c}"><button type="button" data-pd="${z.d}"><b>${esc(z.t)}</b><span>${wd(z.d)} ${z.d} ${MON[m-1].slice(0,3)}</span>${z.sp?`<small>Tithi from ${fd(z.sp[0])} to ${fd(z.sp[1])}</small>`:''}</button>${z.c==='fes'?`<p class="pjfx"><button type="button" class="ghost sm" data-gr="${esc(z.t)}" data-gd="${z.d}">🖼️ Greeting</button><a class="ghost sm" href="/festivals/${pjSlug(z.t)}/">About</a></p>`:{eka:'ekadashi',pur:'purnima',puv:'purnima',ama:'amavasya',san:'chaturthi'}[z.c]?`<p class="pjfx"><a class="ghost sm" href="/tithi/${({eka:'ekadashi',pur:'purnima',puv:'purnima',ama:'amavasya',san:'chaturthi'})[z.c]}/">What is this day?</a></p>`:''}</li>`).join('')||'<li class="note">No key days this month.</li>'}</ul>
  <div class="pjact"><button type="button" class="btn" id="pjIcs">📲 Add festivals and key days to my phone calendar</button>
   <button type="button" class="btn ghost" id="pjPr">🖨️ Print this month</button>
   <button type="button" class="btn ghost" data-share data-su="/#panchang-calendar" data-st="${esc(shareTxt)}">Share</button></div>
  <div class="pjrem" id="pjRem"></div>
  <p class="pjloc">${L.name===PJ_HOME.name?'<button type="button" class="ghost" id="pjMe2">📍 Use my location</button>':'<button type="button" class="ghost" id="pjHome2">Show Panaji, Goa</button>'}</p>
  <p class="note pjsrc">Key days follow the usual rules: the tithi at sunrise (Purnima, Amavasya, Ekadashi) and at moonrise (Sankashti and the Purnima fast). Festivals use each one’s own time of day: midday for Ganesh Chaturthi and Ram Navami, evening for Diwali Lakshmi Puja and Holika Dahan, midnight for Janmashtami and Maha Shivaratri. Vrat days can differ by tradition and place, so for a vrat or ceremony please confirm with your family priest.</p></div>`;
 rdBody.querySelector('#pjPrev').onclick=()=>openPjM(-1);rdBody.querySelector('#pjNext').onclick=()=>openPjM(1);
 const now=rdBody.querySelector('#pjNow');if(now)now.onclick=()=>openPjM(0);
 rdBody.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>{pjM.sel=+b.dataset.pd;pjMDraw(L,ty,tm,td);const el=rdBody.querySelector('#pjSel');el&&el.scrollIntoView({behavior:'smooth',block:'start'})});
 rdBody.querySelector('#pjIcs').onclick=e=>pjIcs(e.currentTarget,L);
 rdBody.querySelector('#pjPr').onclick=()=>pjPrint(L,ks,fd);
 rdBody.querySelectorAll('[data-gr]').forEach(b=>b.onclick=async()=>{const t=b.dataset.gr,ic=t.split(' ')[0],nm=t.slice(ic.length+1),d=+b.dataset.gd;
  try{if(!window.VVGreet)await pjScript('js/greet.js?v=5');VVGreet.share({slug:pjSlug(t),name:nm,icon:ic,date:new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})},b)}catch(e){toast('Could not make the greeting just now.')}});
 remindPanel(rdBody.querySelector('#pjRem'));if(pjM.toRem){pjM.toRem=0;setTimeout(()=>{const r=rdBody.querySelector('#pjRem');r&&r.scrollIntoView({behavior:'smooth',block:'center'})},200)}
 const me=rdBody.querySelector('#pjMe2'),hm=rdBody.querySelector('#pjHome2');
 if(me)me.onclick=()=>{if(!navigator.geolocation){toast('Location is not available on this device.');return}me.disabled=true;me.textContent='Finding your location…';
  navigator.geolocation.getCurrentPosition(p=>{store.set('vv2-loc',{lat:Math.round(p.coords.latitude*100)/100,lon:Math.round(p.coords.longitude*100)/100,name:'Your location',tz:-new Date().getTimezoneOffset()/60});pjM.key='';openPjM()},
   ()=>{me.disabled=false;me.textContent='📍 Use my location';toast('Could not get your location, so the calendar stays on Panaji, Goa.')},{timeout:15000,maximumAge:36e5})};
 if(hm)hm.onclick=()=>{try{localStorage.removeItem('vv2-loc')}catch(e){}pjM.key='';openPjM()}}
// Phone reminders (Web Push): no app needed; the evening before key days and the riddle each morning
const VV_PUSH='https://vidya.vidyavana.workers.dev/push/';
const b64k=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
function remindPanel(box){if(!box)return;if(!CFG.push){box.remove();return}const st=store.get('vv2-push')||{},ok='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 box.innerHTML=`<h3>🔔 Reminders on this phone</h3>
  <label class="pjsw"><input type="checkbox" data-rm="vrat" ${st.vrat?'checked':''} ${ok?'':'disabled'}><span><b>Key days</b><small>The evening before Ekadashi, Purnima, Amavasya and Sankashti, about 6 PM (dates as in Goa)</small></span></label>
  <label class="pjsw"><input type="checkbox" data-rm="fest" ${st.fest?'checked':''} ${ok?'':'disabled'}><span><b>Festivals</b><small>The evening before each festival, about 6 PM, with timings and greetings to share</small></span></label>
  <label class="pjsw"><input type="checkbox" data-rm="riddle" ${st.riddle?'checked':''} ${ok?'':'disabled'}><span><b>Riddle of the day</b><small>Each morning, about 8 AM</small></span></label>
  <p class="note" id="rmNote">${!ok?(ios&&!standalone?'On iPhone, first add Vidyavana to your Home Screen (tap Share, then “Add to Home Screen”), open it from there, and turn reminders on here.':'This browser cannot show reminders. Please open Vidyavana in Chrome.'):Notification.permission==='denied'?'Notifications are blocked for this site. Allow them in your browser’s site settings, then try again.':'Free. You can turn them off here any time.'}</p>`;
 box.querySelectorAll('[data-rm]').forEach(cb=>cb.onchange=async()=>{const note=box.querySelector('#rmNote'),want={vrat:box.querySelector('[data-rm=vrat]').checked,fest:box.querySelector('[data-rm=fest]').checked,riddle:box.querySelector('[data-rm=riddle]').checked},ex=store.get('vv2-exams')||[],any=want.vrat||want.fest||want.riddle||ex.length;
  box.querySelectorAll('[data-rm]').forEach(x=>x.disabled=true);note.textContent='Saving…';
  try{const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
   if(any){if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw new Error('perm');
    if(!sub){const k=(await (await fetch(VV_PUSH+'key')).json()).key;sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64k(k)})}}
   if(sub){const r=await fetch(VV_PUSH+'sub',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint,...want,exams:ex})});if(!r.ok)throw new Error('save');
    if(!any)await sub.unsubscribe().catch(()=>{})}
   store.set('vv2-push',want);note.textContent=any?'✓ Reminders are on for this phone.':'Reminders are off.'}
  catch(e){const p=e&&e.message==='perm';cb.checked=!cb.checked;note.textContent=p?'Please allow notifications when your browser asks, so reminders can reach you.':'Could not save the reminder. Check your connection and try again.'}
  box.querySelectorAll('[data-rm]').forEach(x=>x.disabled=false)})}
// a calendar file for the next 12 months: phones add every Purnima, Amavasya and Ekadashi with a reminder the evening before
// a wall calendar for the month on one A4 page (or Save as PDF from the print box)
function pjPrint(L,ks,fd){const {y,m,days}=pjM,n=days.length-2,first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),T=VV_PANCHANG.names.tithi;
 const tn=i=>(i<15?'S ':'K ')+T[i===29?15:i===14?14:i%15][0];
 let P=document.getElementById('pjPrint');if(!P){P=document.createElement('div');P.id='pjPrint';document.body.appendChild(P);
  const cs=document.createElement('style');cs.textContent=`#pjPrint{display:none}
@media print{@page{size:A4 portrait;margin:10mm}body.pjprinting{background:#fff!important;padding:0!important}body.pjprinting>*:not(#pjPrint){display:none!important}
body.pjprinting>#pjPrint{display:block!important;position:static!important;font:10pt/1.3 system-ui,'Segoe UI',sans-serif;color:#111;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#pjPrint h1{font:700 22pt Georgia,serif;margin:0;text-align:center}#pjPrint .s{text-align:center;color:#444;margin:2px 0 8px;font-size:10pt}
#pjPrint table{width:100%;border-collapse:collapse;table-layout:fixed}#pjPrint th{background:#1d4a35;color:#fff;padding:4px;font-size:9.5pt}
#pjPrint td{border:1px solid #999;vertical-align:top;height:27mm;padding:3px 4px;overflow:hidden}#pjPrint td.e{background:#f6f6f6}
#pjPrint td .d{display:flex;justify-content:space-between;align-items:flex-start}#pjPrint td .d b{font:700 15pt Georgia,serif}#pjPrint td .t{font-size:8pt;color:#333;margin-top:1px}
#pjPrint td .k{font-size:8pt;font-weight:600;margin-top:2px;line-height:1.2}#pjPrint td .f{color:#b4520f}
#pjPrint td.pur{background:#fbf1cf}#pjPrint td.ama{background:#e4e7ea}#pjPrint td.fes{box-shadow:inset 0 0 0 2px #e07b2e}
#pjPrint h2{font:700 12pt Georgia,serif;margin:8px 0 4px}#pjPrint ul{columns:2;column-gap:8mm;margin:0;padding-left:16px;font-size:8.5pt}#pjPrint li{break-inside:avoid;margin:0 0 3px}#pjPrint li small{color:#555}
#pjPrint .ft{margin-top:6px;padding-top:4px;border-top:1px solid #bbb;font-size:8.5pt;color:#444;text-align:center}#pjPrint .ft b{color:#1d4a35}}`;document.head.appendChild(cs)}
 let cells='',col=0,rows='';for(let k=0;k<first;k++){cells+='<td class="e"></td>';col++}
 for(let d=1;d<=n;d++){const x=days[d],o=x.o,c=x.k.map(z=>z[0]),cl=[c.includes('pur')?'pur':'',c.includes('ama')?'ama':'',c.includes('fes')?'fes':''].join(' ');
  cells+=`<td class="${cl}"><div class="d"><b>${d}</b>${moonSvg(x.e,18)}</div><div class="t">${o?esc(tn(o.tithi[0].i)):''}</div>${x.k.map(z=>`<div class="k${z[0]==='fes'?' f':''}">${esc(z[1])}</div>`).join('')}</td>`;
  if(++col===7){rows+=`<tr>${cells}</tr>`;cells='';col=0}}
 if(col){while(col++<7)cells+='<td class="e"></td>';rows+=`<tr>${cells}</tr>`}
 const masas=[...new Set(days.slice(1,n+1).filter(x=>x.o).map(x=>(x.o.masa.adhika?'Adhika ':'')+x.o.masa.en))].join(' → ');
 const wd=d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(Date.UTC(y,m-1,d)).getUTCDay()];
 P.innerHTML=`<h1>${MON[m-1]} ${y}</h1><p class="s">Panchang calendar · ${esc(masas)} masa · ${esc(L.name)} · S = Shukla, K = Krishna (tithi at sunrise)</p>
 <table><tr>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w=>`<th>${w}</th>`).join('')}</tr>${rows}</table>
 <h2>Festivals and key days</h2><ul>${ks.map(z=>`<li><b>${esc(z.t)}</b>: ${wd(z.d)} ${z.d} ${MON[m-1].slice(0,3)}${z.sp?` <small>(tithi ${esc(fd(z.sp[0]))} to ${esc(fd(z.sp[1]))})</small>`:''}</li>`).join('')||'<li>No key days this month.</li>'}</ul>
 <p class="ft"><b>Vidyavana Online Gurukul</b> · free panchang calendar for your own place at <b>vidyavanagurukul.in</b> · Vrat days can differ by tradition, so please confirm with your family priest.</p>`;
 document.body.classList.add('pjprinting');const done=()=>{document.body.classList.remove('pjprinting');window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);
 try{vvStat('pj-print')}catch(e){}setTimeout(()=>window.print(),60)}
async function pjIcs(btn,L){const was=btn.textContent;btn.disabled=true;btn.textContent='Preparing 12 months…';await new Promise(r=>setTimeout(r,40));
 try{const P=VV_PANCHANG,[y0,m0,d0]=pjToday(L),ev=[],pad=v=>String(v).padStart(2,'0'),stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const W=[];for(let k=-2;k<367;k++){const dt=new Date(Date.UTC(y0,m0-1,d0+k));W.push(P.compute(dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate(),L.lat,L.lon,L.tz));if(k%30===29)await new Promise(r=>setTimeout(r,0))}
  for(let k=0;k<366;k++){const dt=new Date(Date.UTC(y0,m0-1,d0+k)),Y=dt.getUTCFullYear(),M=dt.getUTCMonth()+1,D=dt.getUTCDate(),o=W[k+2];if(!o)continue;const i=o.tithi[0].i;
   const fs=window.VV_FESTIVALS?VV_FESTIVALS.on(W[k+1],o,W[k],W[k+3]).map(f=>f.icon+' '+f.name):[],nm=fs.concat([i===14?'🌕 Purnima':i===29?'🌑 Amavasya':i===10?'Shukla Ekadashi':i===25?'Krishna Ekadashi':'']).filter(Boolean).join(' · ');if(!nm)continue;
   const d1=`${Y}${pad(M)}${pad(D)}`,n2=new Date(Date.UTC(Y,M-1,D+1)),d2=`${n2.getUTCFullYear()}${pad(n2.getUTCMonth()+1)}${pad(n2.getUTCDate())}`;
   ev.push(`BEGIN:VEVENT\r\nUID:vv-${d1}-${i}@vidyavanagurukul.in\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${d1}\r\nDTEND;VALUE=DATE:${d2}\r\nSUMMARY:${nm}\r\nDESCRIPTION:${(o.masa.adhika?'Adhika ':'')+o.masa.en} masa. Panchang for ${L.name.replace(/[,;]/g,' ')}. Full timings: https://vidyavanagurukul.in/#panchang-calendar\r\nTRANSP:TRANSPARENT\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${nm} tomorrow\r\nTRIGGER:-PT6H\r\nEND:VALARM\r\nEND:VEVENT`);
   }
  const ics=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Vidyavana//Panchang//EN\r\nCALSCALE:GREGORIAN\r\nX-WR-CALNAME:Vidyavana Panchang\r\n${ev.join('\r\n')}\r\nEND:VCALENDAR\r\n`;
  const f=new File([ics],'Vidyavana-Panchang.ics',{type:'text/calendar'});
  const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'Vidyavana Panchang'}).catch(dl);else dl();
  vvStat('pj-ics');btn.textContent='✓ Calendar file ready: open it to add the dates'}catch(e){btn.textContent=was;toast('Could not make the calendar file. Please try again.')}btn.disabled=false}

/* ---- Bonus lesson: Learn to read the panchang (uses today's real sky) ---- */
let pjQ={},pjOff=0;
const PJQ=[
 {q:'The Moon is 30° ahead of the Sun. Which tithi is it?',o:['Shukla Dwitiya','Shukla Tritiya','Shukla Panchami'],a:1,e:'30 ÷ 12 = 2.5, so two full tithis are over and the third has begun: Shukla Tritiya.'},
 {q:'How many nakshatras does the Moon pass through in one round of the sky?',o:['12','27','30'],a:1,e:'27 nakshatras of 13°20′ each make the full 360°. The Moon visits about one a day.'},
 {q:'In Goa months are amanta. An amanta month ends on…',o:['Amavasya, the new moon','Purnima, the full moon','Sankranti, when the Sun changes sign'],a:0,e:'“Amanta” means “ending at Amavasya”. Most of North India uses purnimanta months, which end at Purnima.'},
 {q:'Rahu Kalam is what part of the daytime?',o:['One-quarter','One-eighth','One-fifteenth'],a:1,e:'Daytime, sunrise to sunset, is split into 8 equal parts; the weekday decides which part is Rahu Kalam.'}];
async function openPj(){if(rdId!=='pj')vvStat('pj-learn');rdId='pj';pjQ={};pjOff=0;
 if(rd.hidden){lastFocus=document.activeElement;rd.hidden=false;document.body.style.overflow='hidden'}
 window.VV_HUSH&&window.VV_HUSH();
 document.getElementById('rdClose').textContent='← Back';document.getElementById('rdTitle').textContent='Learn to read the panchang';
 rd.style.setProperty('--kc',(K[(S.jyotisha||{}).k]||{}).c||'#1d4a35');
 rdBody.innerHTML=`<div class="rhero"><span class="dv">पञ्चाङ्ग</span><p class="note">Jyotisha · Bonus lesson</p><h2>Learn to read the panchang</h2><p class="rmeta">Loading today’s sky…</p></div>`;rd.scrollTop=0;
 try{await pjLoad();if(rdId==='pj'){if(guestWall())pjWall();else pjLesson()}}catch(e){if(rdId==='pj')rdBody.querySelector('.rmeta').textContent='The lesson could not load. Check your connection and try again.'}}
const pjT=(dt,tz,withDay)=>{const x=new Date(Math.round((dt.getTime()+tz*3600e3)/60000)*60000);let h=x.getUTCHours();const mi=String(x.getUTCMinutes()).padStart(2,'0'),ap=h<12?'AM':'PM';h=h%12||12;
 return (withDay?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][x.getUTCDay()]+' '+x.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.getUTCMonth()]+', ':'')+h+':'+mi+' '+ap};
function pjTithi(i){const N=VV_PANCHANG.names;return i===14?'Purnima':i===29?'Amavasya':(i<15?'Shukla ':'Krishna ')+N.tithi[i%15][0]}
function pjKar(i){const N=VV_PANCHANG.names;return i===0?N.kim[0]:i>=57?N.karF[i-57][0]:N.kar7[(i-1)%7][0]}
const pjXY=(deg,r)=>{const a=deg*Math.PI/180;return [150+r*Math.sin(a),150-r*Math.cos(a)]};
function pjWedge(a0,a1,r0,r1){const [x0,y0]=pjXY(a0,r1),[x1,y1]=pjXY(a1,r1),[x2,y2]=pjXY(a1,r0),[x3,y3]=pjXY(a0,r0),lg=a1-a0>180?1:0;
 return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r1} ${r1} 0 ${lg} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r0} ${r0} 0 ${lg} 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`}
function pjWheelT(P){const e=P.elong,cur=Math.floor(e/12);let g='';
 for(let i=0;i<30;i++){const on=i===cur;g+=`<path d="${pjWedge(i*12+.4,i*12+11.6,96,128)}" fill="${on?'#d6ae5c':i<15?'#fbf0d6':'#dfe6e1'}" stroke="none"/>`;
  const [lx,ly]=pjXY(i*12+6,112);g+=`<text x="${lx.toFixed(1)}" y="${(ly+3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="${on?700:500}" fill="${on?'#13221c':'#5b6b62'}">${i===14?'P':i===29?'A':i%15+1}</text>`}
 const [mx,my]=pjXY(e,142),[ax,ay]=pjXY(e,80),lg=e>180?1:0;
 g+=`<path d="M150 70A80 80 0 ${lg} 1 ${ax.toFixed(1)} ${ay.toFixed(1)}" fill="none" stroke="#e9a23b" stroke-width="4" stroke-linecap="round"/>`;
 g+=`<circle cx="150" cy="8" r="8" fill="#e9a23b"/><text x="162" y="12" font-size="10" font-weight="600" fill="#8a5a00">Sun</text>`;
 g+=`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7.5" fill="#f3dfae" stroke="#5b6b62"/>`;
 g+=`<text x="150" y="140" text-anchor="middle" font-size="22" font-weight="700" fill="#13221c">${e.toFixed(1)}°</text><text x="150" y="160" text-anchor="middle" font-size="11" fill="#5b6b62">Moon ahead of Sun</text><text x="150" y="178" text-anchor="middle" font-size="12" font-weight="600" fill="#8a5a00">${esc(pjTithi(cur))}</text>`;
 return `<svg viewBox="0 0 300 300" role="img" aria-label="Tithi wheel: the Moon is ${e.toFixed(1)} degrees ahead of the Sun, so the tithi is ${esc(pjTithi(cur))}">${g}</svg>`}
function pjWheelN(P){const N=VV_PANCHANG.names,m=P.sidMoon,s=P.sidSun,cur=Math.floor(m/(360/27));let g='';
 for(let i=0;i<27;i++){const a0=i*360/27,on=i===cur;g+=`<path d="${pjWedge(a0+.4,a0+360/27-.4,96,128)}" fill="${on?'#d6ae5c':i%2?'#e8eef0':'#f4f1e8'}"/>`;
  const [lx,ly]=pjXY(a0+180/27,112);g+=`<text x="${lx.toFixed(1)}" y="${(ly+3.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="${on?700:500}" fill="${on?'#13221c':'#5b6b62'}">${i+1}</text>`}
 const [mx,my]=pjXY(m,142),[sx,sy]=pjXY(s,142);
 g+=`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="7" fill="#e9a23b" opacity=".55"/><circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7.5" fill="#f3dfae" stroke="#5b6b62"/>`;
 g+=`<text x="150" y="138" text-anchor="middle" font-size="13" font-weight="700" fill="#13221c">${esc(N.nak[cur][0])}</text><text x="150" y="158" text-anchor="middle" font-size="15" fill="#13221c" font-family="'Tiro Devanagari Sanskrit',serif">${N.nak[cur][1]}</text><text x="150" y="178" text-anchor="middle" font-size="11" fill="#5b6b62">Moon at ${m.toFixed(1)}°</text>`;
 return `<svg viewBox="0 0 300 300" role="img" aria-label="Nakshatra wheel: the Moon is at ${m.toFixed(1)} degrees, in ${esc(N.nak[cur][0])}, nakshatra ${cur+1} of 27">${g}</svg>`}
function pjDayBar(o,tz){const R=o.rise.getTime(),Ld=o.set.getTime()-R,seg=Ld/8,w=o.vara.w,rk=[8,2,7,5,6,4,3][w]-1,ym=[5,4,3,2,1,7,6][w]-1,gk=[7,6,5,4,3,2,1][w]-1;let g='';
 for(let k=0;k<8;k++){const x=10+k*37.5,lab=k===rk?'Rahu':k===ym?'Yama':k===gk?'Gulika':'';g+=`<rect x="${x+1}" y="14" width="35.5" height="34" rx="5" fill="${k===rk?'#c0392b':k===ym?'#b9770e':k===gk?'#7d6608':'#eaf0ec'}" opacity="${lab?.85:1}"/>${lab?`<text x="${x+18.75}" y="35" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">${lab}</text>`:''}`}
 if(o.abhijit){const a=(o.abhijit[0].getTime()-R)/Ld*300+10,b=(o.abhijit[1].getTime()-R)/Ld*300+10;g+=`<rect x="${a.toFixed(1)}" y="52" width="${(b-a).toFixed(1)}" height="7" rx="3" fill="#1e8449"/><text x="${((a+b)/2).toFixed(1)}" y="70" text-anchor="middle" font-size="9" fill="#1e8449">Abhijit</text>`}
 g+=`<text x="10" y="9" font-size="9.5" fill="#5b6b62">🌅 ${pjT(o.rise,tz)}</text><text x="310" y="9" text-anchor="end" font-size="9.5" fill="#5b6b62">${pjT(o.set,tz)} 🌇</text>`;
 return `<svg viewBox="0 0 320 76" role="img" aria-label="Today's daytime from sunrise to sunset in 8 parts. Rahu Kalam is part ${rk+1}.">${g}</svg>`}
function pjWall(){const L=pjLoc(),[y,m,d]=pjToday(L),o=VV_PANCHANG.compute(y,m,d,L.lat,L.lon,L.tz);
 rdBody.innerHTML=`<div class="rhero"><span class="dv">पञ्चाङ्ग</span><p class="note">Jyotisha · Bonus lesson</p><h2>Learn to read the panchang</h2><p class="rmeta">About 8 minutes · built on today’s real sky · 4-question quiz</p></div>
 <div class="wall"><p class="rlead">A panchang (<span class="dv">पञ्चाङ्ग</span>, “five limbs”) is the Hindu almanac. For every day it gives five things, all worked out from where the Sun and the Moon are in the sky.${o?` Today in ${esc(L.name)} they are ${esc(pjTithi(o.tithi[0].i))}, ${o.vara.en}, ${esc(o.nakshatra[0].name.en)}, ${esc(o.yoga[0].name.en)} and ${esc(o.karana[0].name.en)}.`:''}</p><p class="rlead">In this lesson you move time with a slider and watch the Moon race ahead of the Sun, work out the tithi and nakshatra yourself, and learn where Rahu Kalam and Brahma muhurta come from.</p></div>
 <div class="wallbox"><b>Sign in free to open the lesson</b><p class="note">The panchang lesson, every part of all 20 subjects and your progress, saved on every device.${CFG.paywall?'':' Free during our launch period.'}</p>
 <button class="abtn" id="wG"><span class="gmark">G</span> Continue with Google</button><p class="note" style="margin:10px 0 0"><button class="linkbtn" id="wO">Use an email link instead</button></p></div>
 <div class="rend"><button class="ghost" id="pjToCard">Back to today’s panchang</button></div>`;
 document.getElementById('wG').onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.google?VV_ACCOUNT.google():window.VV_ACCOUNT&&VV_ACCOUNT.open();
 document.getElementById('wO').onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.open();document.getElementById('pjToCard').onclick=closeReader;rd.scrollTop=0}
function pjLesson(){const L=pjLoc(),[y,m,d]=pjToday(L),o=VV_PANCHANG.compute(y,m,d,L.lat,L.lon,L.tz),N=VV_PANCHANG.names,tz=L.tz;
 if(!o){rdBody.querySelector('.rmeta').textContent='The Sun does not rise or set here today. Choose “Show Panaji, Goa” on the panchang card and open the lesson again.';return}
 const P=VV_PANCHANG.at(new Date()),ti=Math.floor(P.elong/12),ni=Math.floor(P.sidMoon/(360/27)),ysum=P.sidSun+P.sidMoon,yarc=ysum%360,yi=Math.floor(yarc/(360/27)),ki=Math.floor(P.elong/6),done=pts().log['learn:panchang'];
 const chip=(a,b)=>`<span class="pjchip"><small>${a}</small><b>${b}</b></span>`;
 rdBody.innerHTML=`<div class="rhero"><span class="dv">पञ्चाङ्ग</span><p class="note">Jyotisha · Bonus lesson</p><h2>Learn to read the panchang</h2><p class="rmeta">About 8 minutes · built on today’s real sky · 4-question quiz${done?' · <b>completed</b>':''}</p></div>
 <nav class="rnav" aria-label="Sections">${[['pl-intro','The five limbs'],['pl-sky','Watch the sky'],['pl-yk','Yoga and karana'],['pl-month','Month and year'],['pl-day','Times of the day'],['pl-quiz','Quiz']].map(([a,t])=>`<button class="ghost" data-jump="${a}">${t}</button>`).join('')}</nav>
 <section id="pl-intro" class="rsec"><p class="rlead">A panchang (<span class="dv">पञ्चाङ्ग</span>, “five limbs”) is the Hindu almanac. For every day it gives five things, all worked out from where the Sun and the Moon are in the sky. Here they are for today, ${pjDate(y,m,d)}, in ${esc(L.name)}:</p>
  <div class="pjchips">${chip('Tithi',esc(pjTithi(o.tithi[0].i)))}${chip('Vara',o.vara.en)}${chip('Nakshatra',o.nakshatra[0].name.en)}${chip('Yoga',o.yoga[0].name.en)}${chip('Karana',o.karana[0].name.en)}</div>
  <p class="note">These are the values at sunrise, because a Hindu day runs from one sunrise to the next. Below you will see exactly how each one is found.</p></section>
 <section id="pl-sky" class="rsec"><h3>1 · Tithi and 2 · Nakshatra: watch the sky</h3>
  <p><b>Tithi, the lunar day.</b> The Moon moves faster than the Sun. Each time it gets another <b>12°</b> ahead, a new tithi begins: 30 tithis × 12° = 360°, one full lunar month. The first 15 are Shukla (bright, waxing), the next 15 Krishna (dark, waning).</p>
  <p><b>Nakshatra.</b> The sky is divided into <b>27 star groups</b> of 13°20′ each. The nakshatra is simply the one the Moon is passing through.</p>
  <div class="pjwheels"><figure><div id="pjWT"></div><figcaption>Tithi wheel: Sun fixed at the top, Moon racing ahead. P = Purnima, A = Amavasya.</figcaption></figure><figure><div id="pjWN"></div><figcaption>Nakshatra wheel: the 27 star groups, starting with Ashwini at the top. Pale disc = Sun.</figcaption></figure></div>
  <div class="pjslide"><label for="pjS">Move time: <b id="pjSl">now</b></label><input type="range" id="pjS" min="-60" max="60" step="1" value="0"><button type="button" class="ghost" id="pjNow">Back to now</button></div>
  <p class="rnote" id="pjWork"></p></section>
 <section id="pl-yk" class="rsec"><h3>3 · Yoga and 4 · Karana</h3><div class="ideas">
  <div class="idea"><b>Yoga: add the Sun and Moon</b><p>Add the Sun’s and the Moon’s positions and divide by 13°20′. Right now: Sun ${P.sidSun.toFixed(1)}° + Moon ${P.sidMoon.toFixed(1)}° = ${ysum.toFixed(1)}°${ysum>=360?`, minus 360° = ${yarc.toFixed(1)}°`:''}. ${yarc.toFixed(1)} ÷ 13.33 = ${(yarc/(360/27)).toFixed(2)}, so we are in yoga number ${yi+1}: <b>${esc(N.yoga[yi][0])}</b> (<span class="dv">${N.yoga[yi][1]}</span>).</p></div>
  <div class="idea"><b>Karana: half a tithi</b><p>Each tithi has two halves, so a month has 60 karanas. Right now the Moon is ${P.elong.toFixed(1)}° ahead: ${P.elong.toFixed(1)} ÷ 6 = ${(P.elong/6).toFixed(2)}, karana number ${ki+1} of the month: <b>${esc(pjKar(ki))}</b>. Seven “moving” karanas (Bava to Vishti) repeat eight times, and four fixed ones fill the gaps around Amavasya.</p></div>
  <div class="idea"><b>5 · Vara: the weekday</b><p>The weekday counts from sunrise, not midnight, and is named after a graha: Ravi (Sun), Soma (Moon), Mangala (Mars), Budha (Mercury), Guru (Jupiter), Shukra (Venus) and Shani (Saturn). Today is <b>${o.vara.en}</b> (<span class="dv">${o.vara.dv}</span>).</p></div></div></section>
 <section id="pl-month" class="rsec"><h3>The month and the year</h3><div class="ideas">
  <div class="idea"><b>Amanta and purnimanta</b><p>A lunar month runs from one new moon to the next. In Goa, Maharashtra, Gujarat and South India the month ends at Amavasya (amanta). Most of North India ends it at Purnima (purnimanta), so for half of each month the two systems give different month names.</p></div>
  <div class="idea"><b>How a month gets its name</b><p>A month is named by the sign the Sun is in when the month begins. Today is ${o.masa.adhika?'Adhika ':''}<b>${esc(o.masa.en)}</b> (<span class="dv">${o.masa.dv}</span>), ${esc(o.paksha)} paksha.</p></div>
  <div class="idea"><b>Adhika masa, the extra month</b><p>Twelve lunar months are about 11 days shorter than a solar year. When a lunar month passes with no sankranti (the Sun does not change sign), it becomes an extra month, adhika masa. This keeps festivals in their seasons. In 2026, May to June was Adhika Jyeshtha.</p></div>
  <div class="idea"><b>The year</b><p>The Shaka year begins on Gudi Padwa, Chaitra Shukla Pratipada. It is now Shaka ${o.shaka}, the ${esc(o.samvatsara)} year of the 60-year cycle.</p></div></div></section>
 <section id="pl-day" class="rsec"><h3>Times of the day</h3><p>Daytime, from sunrise to sunset, is split into 8 equal parts. Depending on the weekday, one part is Rahu Kalam, one Yamaganda and one Gulika: times that tradition avoids for starting new work. Abhijit, around midday, is the 8th of 15 daytime muhurtas.</p>
  <div class="pjbar">${pjDayBar(o,tz)}</div>
  <p>Before sunrise comes <b>Brahma muhurta</b> (${pjT(o.brahma[0],tz)} – ${pjT(o.brahma[1],tz)} today), traditionally the best time to study, chant and meditate.</p>
  <div class="rtry"><h3>Try it: predict tomorrow</h3><p>Tomorrow, before you open the panchang card, guess the tithi. Usually it is the next one, but not always: when a tithi is short it can start and end between two sunrises and is skipped (kshaya), and a long one can cover two sunrises and repeat (vriddhi). Spot one and you are reading the panchang like a jyotishi!</p></div></section>
 <section id="pl-quiz" class="rsec"><h3>Check your understanding</h3><div id="pjq"></div></section>
 <div class="rend"><button class="ghost" id="pjToCard">Back to today’s panchang</button><button id="pjToJy">The Jyotisha path →</button></div>`;
 rdBody.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{const t=document.getElementById(b.dataset.jump);if(t)t.scrollIntoView({block:'start',behavior:'smooth'})});
 const sky=()=>{const t=new Date(Date.now()+pjOff*6*3600e3),Q=VV_PANCHANG.at(t),c=Math.floor(Q.elong/12),n=Math.floor(Q.sidMoon/(360/27));
  document.getElementById('pjWT').innerHTML=pjWheelT(Q);document.getElementById('pjWN').innerHTML=pjWheelN(Q);
  document.getElementById('pjSl').textContent=pjOff===0?'now':(pjOff>0?'+':'−')+(Math.abs(pjOff)>=4?Math.floor(Math.abs(pjOff)/4)+' d ':'')+(Math.abs(pjOff)%4?Math.abs(pjOff)%4*6+' h':'')+' · '+pjT(t,tz,true);
  document.getElementById('pjWork').innerHTML=`${pjOff===0?'Right now':'At that time'} the Moon is <b>${Q.elong.toFixed(1)}°</b> ahead of the Sun. ${Q.elong.toFixed(1)} ÷ 12 = ${(Q.elong/12).toFixed(2)}, so ${c} tithi${c===1?' is':'s are'} complete and we are in tithi ${c+1}: <b>${esc(pjTithi(c))}</b>. The Moon is at ${Q.sidMoon.toFixed(1)}° among the stars: ${Q.sidMoon.toFixed(1)} ÷ 13.33 = ${(Q.sidMoon/(360/27)).toFixed(2)}, nakshatra ${n+1}: <b>${esc(N.nak[n][0])}</b>.${pjOff===0&&c!==o.tithi[0].i&&o.tithi[0].end?` (At sunrise it was ${esc(pjTithi(o.tithi[0].i))}; that tithi ended at ${pjT(o.tithi[0].end,tz)}. The panchang card always shows the tithi at sunrise.)`:''}`};
 const S2=document.getElementById('pjS');S2.oninput=()=>{pjOff=+S2.value;sky()};document.getElementById('pjNow').onclick=()=>{pjOff=0;S2.value=0;sky()};sky();
 const quiz=()=>{const box=document.getElementById('pjq'),n=Object.keys(pjQ).length,sc=PJQ.filter((q,i)=>pjQ[i]===q.a).length;
  box.innerHTML=PJQ.map((q,i)=>{const a=pjQ[i];return `<div class="rqq"><p class="rqt">${i+1}. ${esc(q.q)}</p><div class="opts">${q.o.map((x,j)=>`<button class="opt${a!=null&&j===q.a?' ok':a===j?' no':''}" data-q="${i}" data-j="${j}" ${a!=null?'disabled':''}>${esc(x)}</button>`).join('')}</div>${a!=null?`<p class="note" style="margin:8px 0 0"><b style="color:var(${a===q.a?'--ok':'--bad'})">${a===q.a?'Correct.':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div>`}).join('')+(n===PJQ.length?`<div class="rdone"><b>${sc} of ${PJQ.length} correct.</b> ${sc===PJQ.length?'Excellent: you can read a panchang!':'Well done for finishing.'} <button class="ghost" id="pjAgain" style="margin-left:6px;min-height:38px;padding:8px 14px">Try the quiz again</button></div>`:'');
  box.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{pjQ[+b.dataset.q]=+b.dataset.j;if(Object.keys(pjQ).length===PJQ.length){const s3=PJQ.filter((q,i)=>pjQ[i]===q.a).length;award('learn:panchang',5+3*s3,'for learning the panchang')}quiz()});
  const ag=document.getElementById('pjAgain');if(ag)ag.onclick=()=>{pjQ={};quiz()}};quiz();
 document.getElementById('pjToCard').onclick=closeReader;document.getElementById('pjToJy').onclick=()=>go('learn-jyotisha');
 document.getElementById('rdClose').focus()}
function rAaj(){const el=document.getElementById('aajP');backfill();setTimeout(()=>{try{tbSync()}catch(e){}},0);
 if(!DR||SERIES.some(x=>!EPS[x])){el.innerHTML='<p class="note">Loading today…</p>';Promise.all([loadJ('content/daily-riddles.json'),...SERIES.map(x=>loadJ('content/'+x+'.json'))]).then(([a,...b])=>{DR=a;b.forEach(x=>EPS[x.id]=x);if(curTab==='aaj')rAaj()}).catch(()=>{if(!rAaj.retried){rAaj.retried=1;setTimeout(()=>{if(curTab==='aaj')rAaj()},2500);return}
  el.innerHTML='<div class="aajc"><p style="margin:0 0 8px">Today’s riddle and story episode are taking a moment to arrive.</p><p style="margin:0;display:flex;flex-wrap:wrap;gap:8px"><button class="btn sm" id="aajRetry">↻ Try again</button><a class="btn sm ghost" href="#gita">📖 Gita Path</a><a class="btn sm ghost" href="#vina">✨ Ask Vina</a></p></div>';const rb=document.getElementById('aajRetry');if(rb)rb.onclick=()=>{rAaj.retried=0;rAaj()}});return}
 if(!EPS[epSer])epSer=SERIES.find(x=>epState(x).done<EPS[x].eps.length)||SERIES[0];EP=EPS[epSer];
 const keepBox=[...el.querySelectorAll('.epbox')];keepBox.forEach(b=>b.remove());const mzKeep=el.querySelector('#mzDay[data-on]');if(mzKeep)mzKeep.remove(); // detached and re-attached in the same task, so playback continues
 const P=pts(),{r,nx}=rankOf(P.total),k=K[prog.kula],t=dk(new Date()),wn=P.wk===wkKey()?P.wn:0;
 const pct=nx?Math.round((P.total-r[0])/(nx[0]-r[0])*100):100;
 const ds=drState(),di=drToday(),dq=DR[di],da=ds.days[t];
 const et=epToday();
 el.innerHTML=`<${k?'div':'a href="#pariksha" aria-label="Join a kula: take the path finder or enroll"'} class="rankc${k?'':' rjoin'}" style="--kc:${k?k.c:'#1d4a35'}"><span class="rsig">${k?sigil(prog.kula,48):'<span class="dv" style="font-size:30px">वि</span>'}</span><div style="flex:1;min-width:0"><p class="rk">${k?esc(k.n):'<b class="rjb">Join a kula →</b> and earn points for it'}</p><h3><span class="dv">${r[2]}</span> · ${r[1]}</h3>
  <div class="bar" style="background:rgba(255,255,255,.25)"><i style="width:${pct}%;background:#f6e7c1"></i></div><p class="rk">${P.total} points${nx?` · ${nx[0]-P.total} more to become ${nx[1]}`:' · the highest rank'}${k?` · ${wn} for your kula this week`:''}</p></div>${k?'</div>':'</a>'}
 ${k?`<p class="motto"><span class="dv">${MOTTO[prog.kula][0]}</span> · ${MOTTO[prog.kula][1]}</p>`:''}
 <div class="aajc pj" id="pjCard">${pjHTML()}</div>
 <div class="pjnx" id="pjNx" hidden></div>
 <div class="aajc"><div class="aajh"><b>🧩 Riddle of the day</b><span class="note">${ds.streak?`🔥 ${ds.streak}-day streak`:''}</span></div>
  <span class="tag" style="background:${K[S[dq.s].k].c};margin:6px 0 0">${S[dq.s].n}</span><p class="q" style="font-size:18px">${esc(dq.q)}</p>
  <div class="opts">${dq.o.map((o,j)=>`<button class="opt${da?(j===dq.a?' ok':j===da[1]?' no':''):''}" data-dr="${j}"${da?' disabled':''}>${esc(o)}</button>`).join('')}</div>
  ${da?`<p class="note" style="margin:10px 0 0"><b style="color:var(${da[1]===dq.a?'--ok':'--bad'})">${da[1]===dq.a?'Correct!':'Not quite.'}</b> ${esc(dq.e)} A new riddle comes tomorrow.</p>`:''}
  <p class="shrow"><button type="button" class="shbtn" data-share data-st="${esc('🧩 Can you solve today’s riddle?\n\n'+dq.q+'\n\n'+dq.o.map((o,j)=>'ABCD'[j]+') '+o).join('\n')+'\n\nAnswer it on Vidyavana:')}" data-su="/#aaj"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3"/></svg> Challenge a friend</button></p></div>
<div class="aajc" id="mzDayC"><div class="aajh"><b>🔥 Matchstick puzzle of the day</b></div><div id="mzDay"></div></div>
${(()=>{const x=gToday();if(!x)return '';const c=GCH[x.ch-1]||{};return `<div class="aajc gday"><div class="aajh"><b>🕉 Gita shloka of the day</b><span class="note">${x.n}</span></div><p class="dv gsdv">${x.dv}</p><p class="gia">${esc(x.ia)}</p><p>${esc(x.m)}</p><p class="gdbtn"><button class="ghost sm" id="gdLs">🔊 Listen to the meaning</button><button class="ghost sm" id="gdRec">🎙 Practise reciting</button><a class="btn sm" href="#gita-${x.ch}">📖 Chapter ${x.ch}: ${esc(c.en||'')} →</a></p><p class="shrow"><button type="button" class="shbtn" data-share data-st="${esc('🕉 Gita shloka of the day ('+x.n+')\n\n'+x.dv+'\n\n'+x.m+'\n\nRead the chapter on Vidyavana:')}" data-su="/gita/chapter-${x.ch}/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3"/></svg> Share this shloka</button></p></div>`})()}
 <div class="aajc epic"><div class="chips" style="margin:0 0 10px">${SERIES.map(x=>{const st=epState(x),e=EPS[x],t2=dk(new Date()),fresh=st.done<e.eps.length&&st.at!==t2;return `<button class="ghost sm${x===epSer?' on':''}" data-ser="${x}">${e.n.replace('The ','')}${fresh?' •':''}</button>`}).join('')}</div>
  <div class="aajh"><b>📜 ${EP.n} · <span class="dv">${EP.dv}</span></b><span class="note">${Math.min(epState().done,EP.eps.length)} of ${EP.eps.length} episodes</span></div><p class="note" style="margin:0 0 10px"><a href="#katha">🎬 Watch every episode in Stories →</a></p>
  ${et.end?`<p>You have finished the whole ${EP.n.replace('The ','')}. 🎉 ${SERIES.some(x=>epState(x).done<EPS[x].eps.length)?'Try the other series above.':'You have completed all three story series: the Ramayana, the Mahabharata and the Panchatantra. Well done, true shishya!'}</p>`
  :et.wait?`<p><b>Today’s episode is done.</b></p>${epMediaHTML(EP.id,epState().done)}<p class="cliff">“${esc(et.last.cl)}”</p><p class="note">Tomorrow: Episode ${epState().done+1}, <b>${esc(et.next.t)}</b>. Come back to find out what happens!</p>`
  :et.n>2&&guestWall()?`<p><b>Episode ${et.n}: ${esc(et.e.t)}</b></p><p class="note">Sign in free to keep following the story.</p><p><button class="abtn" id="epG" style="max-width:320px"><span class="gmark">G</span> Continue with Google</button></p><p class="note" style="margin-top:6px"><button class="linkbtn" id="epO">Use an email link instead</button></p>`
  :epOpen?`<p class="note" style="margin:0">Episode ${et.n}</p><h3 style="margin:2px 0 8px">${esc(et.e.t)}</h3>${epMediaHTML(EP.id,et.n)}${et.e.b.map(x=>`<p>${esc(x)}</p>`).join('')}
   <div class="fb"><b>${esc(et.e.q)}</b><div class="opts" style="margin-top:8px">${et.e.o.map((o,j)=>`<button class="opt${epPick>=0?(j===et.e.a?' ok':j===epPick?' no':''):''}" data-ep="${j}"${epPick>=0?' disabled':''}>${esc(o)}</button>`).join('')}</div>
   ${epPick>=0?`<p class="cliff" style="margin-top:12px">“${esc(et.e.cl)}”</p><p><button id="epDone">${et.n<EP.eps.length?'Finish today’s episode':'Finish the Ramayana'}</button></p>`:''}</div>`
  :`<p><b>Episode ${et.n}: ${esc(et.e.t)}</b></p><p class="note ldesk">About 2 minutes to read, then one question. Or watch or listen first.</p>${epMediaHTML(EP.id,et.n,'<button id="epGo">Read today’s episode</button>')}`}</div>
 <div class="aajc"><div class="aajh"><b>🏆 Kula leaderboard · this week</b></div><div id="lb"><p class="note">Loading…</p></div></div>
 <details class="aajc"><summary><b>How to earn points</b></summary><ul class="earn"><li>Finish a subject part: 10, plus 5 for each correct quiz answer</li><li>Riddle of the day: 10 (3 for trying)</li><li>Each day’s episode of a series: 8</li><li>A full sadhana day: 10</li><li>An Upanayana lesson: 5</li><li>Recitation of 90% or more: 15</li></ul><p class="note">Ranks: ${RANKS.map(x=>`${x[1]} (${x[0]})`).join(' → ')}</p></details>`;
 wireEpMedia(el,keepBox);pjFill(el);nxFill(el);
 {const box=el.querySelector('#mzDay');if(box&&window.VVMatch){if(mzKeep)box.replaceWith(mzKeep);else{box.dataset.on='1';const d=VVMatch.daily(t);
  VVMatch.mount(box,d.eq,d.n,{share:`<button type="button" class="shbtn" data-share data-st="${esc('🔥 Can you fix this matchstick puzzle?\n\n'+d.eq.replace(/-/g,' − ').replace(/\+/g,' + ').replace(/=/g,' = ')+'\n\nMove just 1 matchstick to make it correct! Try it on Vidyavana:')}" data-su="/#aaj"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3"/></svg> Challenge a friend</button>`,onDone:ok=>{if(ok)award('mz:'+t,10,'for the matchstick puzzle')}})}}}
 el.querySelectorAll('[data-dr]').forEach(b=>b.onclick=()=>{const j=+b.dataset.dr,s=drState(),y=dk(new Date(Date.now()-864e5));s.days[t]=[di,j];s.streak=s.last===y?s.streak+1:1;s.last=t;s.best=Math.max(s.best,s.streak);
  const ok=j===dq.a;award('dr:'+t,ok?10:3,ok?'for the riddle':'for trying');if(!ok)saveProg();rAaj()});
 el.querySelectorAll('[data-ser]').forEach(b=>b.onclick=()=>{el.querySelectorAll('.epbox video,.epbox audio').forEach(m=>{try{m.pause()}catch(e){}});el.querySelectorAll('.epbox').forEach(x=>x.remove());epMedia=null;epSer=b.dataset.ser;store.set('vv2-ser',epSer);epOpen=false;epPick=-1;rAaj()});
 {const gl=document.getElementById('gdLs');if(gl)gl.onclick=()=>gdListen(gl)}
 {const gr=document.getElementById('gdRec');if(gr)gr.onclick=()=>{const x=gToday();if(x){rSel=x.id;rRes=null;if(location.hash==='#recite')show('recite',true);else location.hash='#recite'}}}
 const go=document.getElementById('epGo');if(go)go.onclick=()=>{vvStat('ep-read-'+EP.id);epOpen=true;epPick=-1;rAaj()};
 el.querySelectorAll('[data-ep]').forEach(b=>b.onclick=()=>{epPick=+b.dataset.ep;rAaj()});
 const dn=document.getElementById('epDone');if(dn)dn.onclick=()=>{const s=epState();award('ep:'+EP.id+':'+et.n,8,'for the episode');s.done=et.n;s.at=t;saveProg();epOpen=false;epPick=-1;rAaj();el.scrollIntoView({block:'start'})};
 const eo=document.getElementById('epO');if(eo)eo.onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.open();
 const eg=document.getElementById('epG');if(eg)eg.onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.google?VV_ACCOUNT.google():0;
 drawLB()}
let lbCache=null,lbAt=0;
async function drawLB(){const box=document.getElementById('lb');if(!box)return;
 if(!(cloudMode&&db&&me)){box.innerHTML='<p class="note">Sign in to see which kula is leading this week.</p>';return}
 try{if(!lbCache||Date.now()-lbAt>60000){const w=wkKey(),pw=wkKey(new Date(Date.now()-7*864e5));const [a,b]=await Promise.all([db.collection('kulaPoints').doc(w).get(),db.collection('kulaPoints').doc(pw).get()]);lbCache=[one(a)||{},one(b)||{}];lbAt=Date.now()}
  const [a,b]=lbCache,rows=Object.keys(K).map(k=>[k,Number(a[k])||0]).sort((x,y)=>y[1]-x[1]),max=Math.max(1,...rows.map(x=>x[1])),lw=Object.keys(K).map(k=>[k,Number(b[k])||0]).sort((x,y)=>y[1]-x[1])[0];
  if(!document.getElementById('lb'))return;
  document.getElementById('lb').innerHTML=(lw[1]?`<p class="hint" style="margin-top:0">Last week’s champions: <b>${K[lw[0]].n}</b> with ${lw[1]} points</p>`:'')+rows.map(([k,n],i)=>`<div class="lbr${k===prog.kula?' me':''}"><span class="lbs" style="background:${K[k].c}">${sigil(k,24)}</span><span class="lbn">${i+1}. ${K[k].n}${k===prog.kula?' (yours)':''}</span><span class="lbb"><i style="width:${n/max*100}%;background:${K[k].c}"></i></span><b>${n}</b></div>`).join('')+'<p class="note">The race resets every Monday.</p>'}
 catch(e){box.innerHTML='<p class="note">The leaderboard could not load.</p>'}}
/* ---- subject reader ---- */
let tts=null;window.VV_NARR=!!store.get('vv2-narr');
const sayClean=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/×/g,' times ').replace(/[−–]/g,' minus ').replace(/→/g,' becomes ').replace(/°/g,' degrees').replace(/~/g,'about ').replace(/=/g,' equals ').replace(/[“”]/g,'').replace(/([.!?])\s*\(([^)]*)\)/g,'$1 $2.').replace(/\s*\(([^)]*)\)/g,', $1,').replace(/\s+/g,' ');
const WS=('speechSynthesis' in window)&&typeof SpeechSynthesisUtterance!=='undefined'?window.speechSynthesis:null;
const inVoice=()=>{try{return WS?WS.getVoices().find(x=>/en[-_]IN/i.test(x.lang))||null:null}catch(e){return null}};
function wsVoice(){try{const v=WS.getVoices();return inVoice()||v.find(x=>/^en/i.test(x.lang))||null}catch(e){return null}}
try{WS&&WS.getVoices();WS&&WS.addEventListener&&WS.addEventListener('voiceschanged',()=>{})}catch(e){}
function wsSay(t){return new Promise(res=>{try{const u=new SpeechSynthesisUtterance(t);const v=wsVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-IN';u.rate=.92;let done=false;const fin=()=>{if(!done){done=true;clearTimeout(tm);res()}};u.onend=fin;u.onerror=fin;const tm=setTimeout(fin,t.length*90+4000);WS.cancel();WS.speak(u)}catch(e){res()}})}
const canSpeak=()=>!!(tts||WS);
window.VV_SAY=t=>{if(inVoice())return wsSay(sayClean(t));if(tts)return Promise.resolve().then(()=>tts.speak(sayClean(t),{language:'en',rate:.95})).catch(()=>{});if(WS)return wsSay(sayClean(t));return null};
window.VV_HUSH=()=>{try{tts&&tts.stop()}catch(e){}try{WS&&WS.cancel()}catch(e){}document.querySelectorAll('video,audio').forEach(m=>{if(m!==window.__vvKeep&&!m.paused)try{m.pause()}catch(e){}})};
const MINS={};
const libCache={};
const rd=document.getElementById('reader'),rdBody=document.getElementById('rdBody');
let rdId=null,rdQ={},lastFocus=null;
const MAXP={veda:8,sanskrit:8,dharma:8,sangeeta:8,natya:8,kavya:8,vastu:8,ganita:8,jyotisha:8,darshana:8,itihasa:8,ayurveda:8,yoga:8,dhanurveda:8,artha:8,vrikshayurveda:8,rasashastra:8,chitrakala:8,pakashastra:8,nauka:8},NP=s=>MAXP[s]||4,TRACK=p=>p<=4?'Prarambha':p<=6?'Madhyama':'Uttama',PARTS=4,subOf=id=>String(id).split('-')[0],partOf=id=>Number(String(id).split('-')[1]||1),keyOf=(s,p)=>p===1?s:s+'-'+p;
const rng=n=>Array.from({length:n},(_,i)=>i+1),TOT=()=>ORDER.reduce((a,x)=>a+NP(x),0);
const partsDone=s=>rng(NP(s)).filter(p=>prog.read[keyOf(s,p)]).length;
const unlocked=(s,p)=>p===1||!!prog.read[keyOf(s,p-1)];
const LESSON_VIDS={"artha":["iIc7XDqzpoA","xeDx5mF1jq4","WdI7IIm41y4","W1PByRKZHR8","LtNXTzlJ8jg","A7nt_0Ji72I","OYJIVcsRuzs","9Mhx6CUPXCI"],"ayurveda":["ds2BiHDbrZ8","DVoyiQ6NM2c","zUSBQjzu21Y","sfNcTH-yD68","spXc4s8uNW4","n8bRf61mUzg","rSty1F2h2-o","zVI4a4BNlXM"],"darshana":["dqTwOwNy5Kw","2zmys7iPYlM","fj-vvIWMR5U","iNcKfYdMqPM","J7ZD_AoLJH0","PZEJzlVLVpg","I_XH9BNlibI","Lv2BGab3Zlc"],"dhanurveda":["7GOOFmIVTMI","XWcJ7GR9AQU","_Mxy6Nc3vgw","iaLmc5yyMPc","_h5ISXlHrZU","4s4cA9CQiZw","IohXPQvyTtw","ntqNC9VSATI"],"dharma":["Phu5RUHTvVE","9cIj4xRFCGI","KV-svz0dI9k","uRpudI4UloY","8tAU8NX2-ZI","LoZFAabazBQ","-j5UABn9P6E","-fAVe0XZtdU"],"ganita":["DtHdbib2IMU","cwnSFaR0dfA","x1PGmOBM9AA","NS-e0IQthmI","etU1XfbNAKk","Hnau85dyGsw","Q9nnMR8O2zI","CMqQVw2RPeo"],"itihasa":["v-6VrLuIbo4","gstyl-dRRdY","qTRPz6NJTkE","tSrcxlNxyjc","EuHS7h4zEmA","QyjoB-G_y9U","2k10DzA2-sE","4y_yeKAdm8U"],"jyotisha":["pthYIKCNKOc","EJBYFUGpXEc","4KHSDPhD-IM","w8nV8fDhnx0","rP_qpAWHPFo","ZmxSdvziw1Q","QzaltcNRXSo","qdCayEoANw4"],"kavya":["BVxYofEmbw4","w3v-kjJ2hHk","SMZyZGVfnlE","Pj35YNk06vE","Zsq1gtmvDmI","f_iTRF7zqC4","_Jjlg2zk39k","gpOTnG8J-Lw"],"natya":["NK2ajHPsHBs","o_LdpLLMc4g","vEfKrr46hMo","TEuhsC5y8mk","PCEYmBK9YOI","CPHSOPkAzYk","glbys3-CCWE","bbgX-KT4v7k"],"sangeeta":["onvZe2eTryo","45e7ZkDZuGQ","fCPGVosvJHA","zS0Kk_hN7GE","eoMucW28x-Y","AS18wNzyLL0","1T_dJi4Un08","RFnJgifPXg4"],"sanskrit":["FxCOmnzDafI","SNN7uIrbcgM","9_us-xporyU","LGOHYTK_TJc","vl5KRueIaJ4","dst3iH_eQHU","FPa3D2JrxVM","RVWqz88aTHQ"],"vastu":["WoBPLi1LiSE","6EfWIy99Hkc","fgJ1WVLQ6xY","Taj4GfKbOjQ","XVEKDGxMu3Y","pc0yrKRA3HA","eR1HV56F8YE","fdsHJkdSREg"],"veda":["J2hZ8tJSLGM","nsImY4B1zVg","7dYk1zcAWkc","YWZHgWBAEl4","dDFTRDqNlOM","Ym9TvkE_gdU","hEZv5NKwf8w","cH1y8lkSe9Q"],"yoga":["1B2q04yfbVs","IGxLtgBRYuA","ivaEs0ac9pc","r73wE2Q9600","HquW7EJvYwg","5tOXJHTUQkg","oGdcI_fWP-o","CP9apRJ5CIY"],"chitrakala":["j0WObS72eOc"],"rasashastra":["5cvs7q73SwA"],"vrikshayurveda":["U2y0FSi-m5g"],"pakashastra":["5S0JqL98Bq8"],"nauka":["sO18GRTdQ1E"]};
const lvId=(s,p)=>(LESSON_VIDS[s]||[])[p-1]||'';
const lvCount=s=>rng(NP(s)).filter(p=>lvId(s,p)).length;
function lvHTML(sid,p,t){const v=lvId(sid,p);if(!v)return '';return `<section id="r-video" class="rsec"><h3>Watch the lesson</h3><div class="lvbox"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${v}?rel=0&modestbranding=1" title="${esc((t||S[sid].n)+' · video lesson')}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p class="note lvn">Free for everyone · <a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">Open on YouTube</a></p></section>`}
const chName=k=>{const s=subOf(k),p=partOf(k);return S[s]?(S[s].n+(p>1?' · Part '+p:'')):k};
// the subject cards, and "Next subject": the five newest subjects come first (their videos are the quickest), then the rest in the old order. ORDER itself is left alone, because results and saved paths use it.
const CARDS=['chitrakala','rasashastra','vrikshayurveda','pakashastra','nauka'];CARDS.push(...ORDER.filter(k=>!CARDS.includes(k)));
function drawSubs(){
 document.getElementById('subGrid').innerHTML=CARDS.map(k=>{const s=S[k],n=partsDone(k);
  const lab=n>=NP(k)?'Course complete ✓':n?`Part ${n+1} of ${NP(k)} →`:'Start reading →';
  const v=lvId(k,1),vc=lvCount(k);return `<button class="sub" data-learn="${k}" style="--kc:${K[s.k].c}"><span class="stop"><span class="slock">${subMed(k)}<span class="dv sdv">${s.d}</span></span>${v?`<span class="svid" data-vid="${k}" title="Watch the ${esc(s.n)} ${vc===1?'Part 1 video lesson':'video lessons'}"><img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${v}/mqdefault.jpg" alt=""><i class="svp" aria-hidden="true"></i><em aria-hidden="true">▶ ${vc===1?'1 video':vc+' videos'}</em></span>`:`<span class="svid soon" aria-hidden="true"><em>▶ Videos coming soon</em></span>`}</span><b>${s.n}</b>${v?`<span class="vh"> · ${vc===1?'1 video lesson (Part 1)':vc+' video lessons'}</span>`:''}<p>${s.p}</p><span class="pbar" aria-hidden="true">${rng(NP(k)).map(p=>`<i class="${prog.read[keyOf(k,p)]?'on':''}"></i>`).join('')}</span><span class="sfoot${n?'':' new'}"><span class="kt"><i style="background:${K[s.k].c}"></i>${K[s.k].n}</span><span class="rs${n===PARTS?' done':''}">${lab}</span></span></button>`}).join('');
}
document.getElementById('subGrid').onclick=e=>{const b=e.target.closest('[data-learn]');if(!b)return;const s=b.dataset.learn,n=partsDone(s),vt=e.target.closest('.svid:not(.soon)');if(vt){const next=n>=NP(s)?1:n+1,tgt=keyOf(s,lvId(s,next)?next:1);go('learn-'+tgt);let t=0;const iv=setInterval(()=>{const el=document.getElementById('r-video');if(el&&rdId===tgt){clearInterval(iv);el.scrollIntoView({block:'start',behavior:'smooth'})}else if(++t>40)clearInterval(iv)},100);return}go('learn-'+keyOf(s,n>=NP(s)?1:n+1))};
{let cyc=null,cur=null;const stop=()=>{clearInterval(cyc);cyc=null;if(cur){const im=cur.querySelector('img'),k=cur.dataset.vid;if(im)im.src=`https://i.ytimg.com/vi/${lvId(k,1)}/mqdefault.jpg`;cur.classList.remove('cyc')}cur=null};const sg=document.getElementById('subGrid');sg.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=e.target.closest('.sub');const sv=c&&c.querySelector('.svid:not(.soon)');if(!sv||sv===cur)return;stop();cur=sv;sv.classList.add('cyc');let i=1;const im=sv.querySelector('img'),k=sv.dataset.vid;cyc=setInterval(()=>{if(lvCount(k)<2)return;for(let j=0;j<NP(k);j++){i=i%NP(k)+1;if(lvId(k,i))break}im.src=`https://i.ytimg.com/vi/${lvId(k,i)}/mqdefault.jpg`},1100)});sg.addEventListener('pointerout',e=>{const c=e.target.closest('.sub');if(c&&!c.contains(e.relatedTarget))stop()})}
function go(h){if(location.hash.slice(1)===h)route();else location.hash=h}
async function loadSub(id){if(libCache[id])return libCache[id];const r=await fetch('content/'+id+'.json');if(!r.ok)throw new Error(r.status);return libCache[id]=await r.json()}
function pathNav(sid,cur){return `<nav class="cpath" aria-label="Course path">${rng(NP(sid)).map(p=>{const k=keyOf(sid,p),done=!!prog.read[k],open=unlocked(sid,p);return `<button class="cp${p===cur?' cur':''}${done?' done':''}${open?'':' soon'}" data-go="${k}" aria-label="Part ${p}${done?', completed':open?'':lvId(sid,p)?', video only until the previous quiz is done':', locked until the previous quiz is done'}"><b>${done?'✓':p}</b><span>${p===1?'Intro':`<i class="lg">Part </i>${p}`}</span></button>`}).join('<i class="cpl"></i>')}</nav>`}
async function openReader(id){
 const sid=subOf(id),p=partOf(id);if(!S[sid]||p<1||p>NP(sid))return;if(rdId!==id)vvStat('sub-'+sid);rdId=id;rdQ={};document.getElementById('rdClose').textContent='← Subjects';
 if(rd.hidden){lastFocus=document.activeElement;rd.hidden=false;document.body.style.overflow='hidden'}
 window.VV_HUSH&&window.VV_HUSH();
 const s=S[sid],k=K[s.k];
 document.getElementById('rdTitle').textContent=s.n+(p>1?' · Part '+p:'');
 rd.style.setProperty('--kc',k.c);
 if(p>1&&!access()){rdBody.innerHTML=`<div class="rhero"><span class="dv">${s.d}</span><p class="note">${k.n} · ${TRACK(p)} · Part ${p} of ${NP(sid)}</p><h2>${s.n}</h2><p class="rmeta">${lvId(sid,p)?'Video lesson · free for everyone':'Part '+p+' · '+esc(TRACK(p))+' track'}</p></div>${pathNav(sid,p)}${lvHTML(sid,p)}<div class="rnote" style="margin-top:20px">${lvId(sid,p)?'The video is free for everyone. ':''}The reading and quiz for Parts 2 onwards are for enrolled students. ${accessLine()}</div><div class="rend"><button class="ghost" id="rdBack">All subjects</button><a class="btn" href="#pariksha">Enroll</a></div>`;
  wirePath();document.getElementById('rdBack').onclick=closeReader;rd.scrollTop=0;return}
 if(!unlocked(sid,p)){rdBody.innerHTML=`<div class="rhero"><span class="dv">${s.d}</span><p class="note">${k.n} · ${TRACK(p)} · Part ${p} of ${NP(sid)}</p><h2>${s.n}</h2><p class="rmeta">${lvId(sid,p)?'Video lesson · free for everyone':'Part '+p+' · '+esc(TRACK(p))+' track'}</p></div>${pathNav(sid,p)}${lvHTML(sid,p)}<div class="rnote" style="margin-top:20px">${lvId(sid,p)?'Watch the video any time. ':''}The reading and quiz for Part ${p} open when you finish the quiz in ${p-1===1?'the introduction':'Part '+(p-1)}.</div><div class="rend"><button class="ghost" id="rdBack">All subjects</button><button id="rdPrev">Go to ${p-1===1?'the introduction':'Part '+(p-1)} →</button></div>`;
  wirePath();document.getElementById('rdBack').onclick=closeReader;document.getElementById('rdPrev').onclick=()=>go('learn-'+keyOf(sid,p-1));rd.scrollTop=0;return}
 rdBody.innerHTML=`<div class="rhero"><span class="dv">${s.d}</span><p class="note">${k.n} · ${p>1?TRACK(p)+' · Part '+p+' of '+NP(sid):s.p}</p><h2>${s.n}</h2><p class="rmeta">Loading…</p></div>`;
 rd.scrollTop=0;document.getElementById('rdClose').focus();
 try{const d=await loadSub(id);if(rdId===id){if(p>1&&guestWall())renderWall(d);else renderReader(d)}}
 catch(e){if(rdId===id)rdBody.querySelector('.rmeta').textContent='This reading could not be loaded. Check your connection and try again.'}
}
const guestWall=()=>!!window.VV_CLOUD_READY&&!me&&!staff();
function renderWall(d){const sid=subOf(d.id),p=partOf(d.id),s=S[sid],k=K[s.k];
 rdBody.innerHTML=`<div class="rhero"><span class="dv">${esc(s.d)}</span><p class="note">${k.n} · ${TRACK(p)} · Part ${p} of ${NP(sid)}</p><h2>${esc(d.title||s.n)}</h2><p class="rmeta">${d.ideas.length} key ideas · 3-question quiz</p></div>${pathNav(sid,p)}${lvHTML(sid,p,d.title)}
 <div class="wall"><p class="rlead">${esc(d.intro[0]||'')}</p></div>
 <div class="wallbox"><b>Sign in free to read the full lesson and take the quiz</b><p class="note">Every part of all 20 subjects, through the Prarambha, Madhyama and Uttama tracks, saved on every device. Everything you have done so far comes with you.${CFG.paywall?'':' Free during our launch period.'}</p>
 <button class="abtn" id="wG"><span class="gmark">G</span> Continue with Google</button><p class="note" style="margin:10px 0 0"><button class="linkbtn" id="wO">Use an email link instead</button></p></div>
 <div class="rend"><button class="ghost" id="rdBack">All subjects</button></div>`;
 wirePath();document.getElementById('rdBack').onclick=closeReader;
 document.getElementById('wG').onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.google?VV_ACCOUNT.google():window.VV_ACCOUNT&&VV_ACCOUNT.open();
 document.getElementById('wO').onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.open()}
function wirePath(){rdBody.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go('learn-'+b.dataset.go))}
function closeReader(){if(rd.hidden)return;const wasPj=rdId==='pj',wasM=rdId==='pjm';window.VV_HUSH();rdBody.querySelectorAll('.lvbox iframe').forEach(f=>f.remove());rd.hidden=true;document.body.style.overflow='';rdId=null;drawSubs();
 if(location.hash.startsWith('#panchang-')){try{history.replaceState(null,'','#top')}catch(e){}} // so that the same button works again
 if(location.hash.startsWith('#learn-')){try{history.replaceState(null,'',wasPj?'#aaj':'#subjects')}catch(e){}}
 if(wasPj){show('aaj');const c=document.querySelector('#aajP #pjCard')||document.getElementById('shishya');c.scrollIntoView({block:'start'});if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});return}
 if(wasM){if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});return} // back to the same place on the page
 const el=document.getElementById('subjects');el.scrollIntoView({block:'start'});if(lastFocus&&lastFocus.focus)lastFocus.focus()}
document.getElementById('rdClose').onclick=closeReader;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!rd.hidden)closeReader()});
function renderReader(d){
 const sid=subOf(d.id),p=partOf(d.id),s=S[sid],k=K[s.k],i=CARDS.indexOf(sid),nxs=CARDS[(i+1)%CARDS.length],r=prog.read[d.id];
 const words=[...d.intro,...d.ideas.map(x=>x.b),d.example.b,d.try.b].join(' ').split(/\s+/).length,mins=Math.max(3,Math.round(words/170)+1);
 const secs=(lvId(sid,p)?[['r-video','Video']]:[]).concat([['r-intro','Introduction']]).concat(p===1||d.anim?[['r-see','See it']]:[]).concat([['r-ideas','Key ideas'],['r-ex','Example'],['r-try','Try it'],['r-quiz','Quiz']]).concat(d.deeper?[['r-more','Go deeper']]:[]);
 const nextBtn=p<NP(sid)?`<button id="rdNext" ${r?'':'disabled'}>${r?`Next: Part ${p+1} →`:`Finish the quiz to unlock Part ${p+1}`}</button>`:`<button id="rdNext">Next subject: ${S[nxs].n} →</button>`;
 rdBody.innerHTML=`<div class="rhero"><span class="dv">${esc(s.d)}</span><p class="note">${k.n} · ${p>1?TRACK(p)+' · Part '+p+' of '+NP(sid):'Introduction'}</p><h2>${esc(p>1?d.title:s.n)}</h2><p class="rmeta">About ${mins} minutes · ${d.ideas.length} key ideas · 3-question quiz${r?` · <b>completed</b>`:''}</p></div>
 ${pathNav(sid,p)}${lvHTML(sid,p,p>1?d.title:s.n)}
 <nav class="rnav" aria-label="Sections">${secs.map(([a,t])=>`<button class="ghost" data-jump="${a}">${t}</button>`).join('')}</nav>
 <section id="r-intro" class="rsec">${d.intro.map(x=>`<p class="rlead">${esc(x)}</p>`).join('')}${d.note?`<div class="rnote"><b>Please note.</b> ${esc(d.note)}</div>`:''}</section>
 <section id="r-see" class="rsec"><div class="seeh"><h3>See it in action</h3><button class="ghost narr" id="narrBtn" hidden aria-pressed="false"></button></div><div id="rAnim"></div></section>
 <section id="r-guru" class="rsec" hidden><h3>Video lessons from your guru</h3><div class="vgrid" id="rVids"></div></section>
 <section id="r-ideas" class="rsec"><h3>Key ideas</h3><div class="ideas">${d.ideas.map(x=>`<div class="idea"><b>${esc(x.t)}</b><p>${esc(x.b)}</p></div>`).join('')}</div></section>
 <section id="r-ex" class="rsec"><h3>${esc(d.example.t)}</h3><figure class="rex">${d.example.dv?`<p class="dv rsl">${esc(d.example.dv)}</p>`:''}${d.example.ro?`<p class="rro">${esc(d.example.ro)}</p>`:''}<p>${esc(d.example.b)}</p></figure></section>
 <section id="r-try" class="rsec"><div class="rtry"><h3>Try it: ${esc(d.try.t)}</h3><p>${esc(d.try.b)}</p>${sid==='jyotisha'&&(p===1||p===6)?`<p style="margin:12px 0 0"><a class="btn" href="#learn-panchang">📖 Bonus lesson: Learn to read the panchang</a></p>`:''}</div></section>
 <section id="r-quiz" class="rsec"><h3>Check your understanding</h3><div id="rq"></div></section>
 ${d.deeper?`<section id="r-more" class="rsec"><h3>Go deeper</h3><p class="note" style="margin-top:0">Parts 2 onwards of this subject go deeper in the app, through the Prarambha, Madhyama and Uttama tracks. Beyond that, explore these:</p><ul class="rmore">${d.deeper.map(x=>`<li><b>${esc(x.t)}</b><span>${esc(x.b)}</span></li>`).join('')}</ul></section>`:''}
 <div class="rend"><button class="ghost" id="rdBack">All subjects</button>${nextBtn}</div>`;
 rdBody.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{const t=document.getElementById(b.dataset.jump);rd.scrollTo({top:t.offsetTop-64,behavior:'smooth'})});
 wirePath();
 document.getElementById('rdBack').onclick=closeReader;
 document.getElementById('rdNext').onclick=()=>go('learn-'+(p<NP(sid)?keyOf(sid,p+1):nxs));
 drawQuiz(d);drawVids();
 const nb=document.getElementById('narrBtn');const setNb=()=>{nb.textContent=window.VV_NARR?'🔊 Narration on':'🔈 Narration off';nb.setAttribute('aria-pressed',String(!!window.VV_NARR));nb.classList.toggle('on',!!window.VV_NARR)};if(canSpeak()){nb.hidden=false;setNb();nb.onclick=()=>{window.VV_NARR=!window.VV_NARR;store.set('vv2-narr',window.VV_NARR);if(!window.VV_NARR)window.VV_HUSH();setNb()}}
 const an=document.getElementById('rAnim');let ok=false;try{if(window.VV_ANIM){if(p===1&&VV_ANIM[sid]){VV_ANIM[sid](an);ok=true}else if(d.anim&&VV_ANIM.tpl)ok=VV_ANIM.tpl(an,d.anim)}}catch(e){ok=false}if(!ok)an.closest('section').remove()
}
function drawQuiz(d){
 const box=document.getElementById('rq'),n=Object.keys(rdQ).length,score=d.quiz.filter((q,i)=>rdQ[i]===q.a).length,p=partOf(d.id);
 box.innerHTML=d.quiz.map((q,i)=>{const a=rdQ[i];return `<div class="rqq"><p class="rqt">${i+1}. ${esc(q.q)}</p><div class="opts">${q.o.map((o,j)=>`<button class="opt${a!=null&&j===q.a?' ok':a===j?' no':''}" data-q="${i}" data-j="${j}" ${a!=null?'disabled':''}>${esc(o)}</button>`).join('')}</div>${a!=null?`<p class="note" style="margin:8px 0 0"><b style="color:var(${a===q.a?'--ok':'--bad'})">${a===q.a?'Correct.':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div>`}).join('')+
 (n===d.quiz.length?`<div class="rdone"><b>${score} of ${d.quiz.length} correct.</b> ${score===3?'Excellent!':'Well done for finishing.'} ${p<NP(subOf(d.id))?(TRACK(p+1)!==TRACK(p)?`🎉 You finished the ${TRACK(p)} track! The ${TRACK(p+1)} track starts with Part ${p+1}, now unlocked.`:`Part ${p+1} is now unlocked.`):'You have completed every part of this subject.'} <button class="ghost" id="rqAgain" style="margin-left:6px;min-height:38px;padding:8px 14px">Try the quiz again</button></div>`:'');
 box.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{rdQ[+b.dataset.q]=+b.dataset.j;
  if(Object.keys(rdQ).length===d.quiz.length){const sc=d.quiz.filter((q,i)=>rdQ[i]===q.a).length;const old=prog.read[d.id];const first=!old;prog.read[d.id]={at:Date.now(),q:Math.max(sc,old?Number(old.q)||0:0)};saveProg();award('read:'+d.id,10+5*sc,'for finishing the part');
   if(first){const sid=subOf(d.id),pp=partOf(d.id);const cpn=rdBody.querySelector('.cpath');if(cpn)cpn.outerHTML=pathNav(sid,pp);wirePath();const nb=document.getElementById('rdNext');if(nb&&pp<NP(sid)){nb.disabled=false;nb.textContent=`Next: Part ${pp+1} →`}}}
  drawQuiz(d)});
 const ag=document.getElementById('rqAgain');if(ag)ag.onclick=()=>{rdQ={};drawQuiz(d)};
}

{const C=window.VV_CONFIG||{};if(C.orgName)document.getElementById('fOrg').textContent=C.orgName;if(C.contactEmail){const m=document.getElementById('fMail');m.innerHTML='<i class="d"> · </i>'+esc(C.contactEmail)}{const L=[];if(C.legalName)L.push('Operated by '+C.legalName+(C.address?', '+C.address:''));const g=C.grievance||{};if(g.name)L.push('Grievance officer: '+g.name+(g.email?' ('+g.email+')':''));if(L.length){const f=document.getElementById('fLegal');f.textContent=L.join(' · ');f.hidden=false}}if(window.VV_CLOUD_READY)document.getElementById('sampleBtn').hidden=true}
function orderHome(){const sh=document.getElementById('shishya'),su=document.getElementById('subjects'),ku=document.getElementById('kulas');if(!sh||!su||!ku)return;if(scrollY>300&&orderHome.done)return;orderHome.done=1;if(prog.kula){if(su.previousElementSibling!==sh&&sh.nextElementSibling!==su)su.before(sh)}else if(sh.nextElementSibling!==ku)ku.before(sh);let i=0;document.querySelectorAll('section.band').forEach(b=>{if(['subjects','kulas','shishya','acharya'].includes(b.id)){b.style.background=i%2?'var(--saf2)':'';i++}})}
orderHome();drawGitaCard();draw();drawSubs();render();show('aaj');route();connect();ciDrawAll();

/* ---- bottom toolbar (phones): mark the current place, dot on Today until the riddle is answered ---- */
function tbSync(){const T=document.getElementById('tabbar');if(!T)return;const h=location.hash.slice(1);
 const cur=!h||h==='top'?'home':h==='subjects'||h.startsWith('learn-')?'subjects':h==='aaj'?'aaj':h.startsWith('katha')?'katha':'more';
 T.querySelectorAll('a[data-tb]').forEach(a=>{if(a.dataset.tb===cur)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const d=T.querySelector('.tdot');if(d){let un=false;try{un=drState().days[dk(new Date())]===undefined}catch(e){}d.hidden=!un;d.closest('a').setAttribute('aria-label',un?'Today – new riddle waiting':'Today')}}
addEventListener('hashchange',tbSync);tbSync();

/* ---- Living arch: the home picture opens onto today (dawn scene, three story episodes, riddle, shloka) ---- */
{const W=document.getElementById('archWin');if(W){
 const box=W.querySelector('.aslides'),dots=document.getElementById('archDots'),pb=document.getElementById('archPause'),cd=document.getElementById('archNext'),
  calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let i=0,n=1,timer=null,userPaused=calm,hover=false,seen=true,built=false,pjA=null,pjKey='';
 const two=x=>String(x).padStart(2,'0');
 function storyInfo(id){const E=EPS[id];if(!E)return null;const s=epState(id),L=E.eps.length;
  if(s.done>=L)return {n:L,e:E.eps[L-1],tag:'Series complete ✓'};
  if(s.done&&s.at===dk(new Date()))return {n:s.done+1,e:E.eps[s.done],tag:'Unlocks tomorrow'};
  return {n:s.done+1,e:E.eps[s.done],tag:s.done?'Today’s episode':'Start here'}}
 function slides(){const out=[];
  const story=id=>{const E=EPS[id],x=storyInfo(id);if(!x)return '';const k=id+'-'+two(x.n),src='video/stories/'+k+'.jpg',t=String(x.e.b[0]||'');
   return `<a class="as ast" href="#aaj" data-go="story" data-ser="${id}" role="group" aria-roledescription="slide" aria-label="${esc(E.n)}, episode ${x.n}: ${esc(x.e.t)}"><img class="abg" alt="" data-src="${src}"><span class="ain"><span class="akick">📜 ${esc(x.tag)} · <span class="dv">${esc(E.dv)}</span></span><span class="apost"><img alt="" data-src="${src}"><span class="aplay" aria-hidden="true">▶</span></span><span class="atitle">${esc(E.n.replace(/^The /,''))} · Episode ${x.n}<b>${esc(x.e.t)}</b></span><span class="atease">${esc(t.length>110?t.slice(0,t.lastIndexOf(' ',105))+'…':t)}</span><span class="acta">Watch · Listen · Read →</span></span></a>`};
  const riddle=()=>{if(!DR)return '';const q=DR[drToday()],sb=S[q.s]||{},kc=(K[sb.k]||{}).c||'#3f2f5c',done=drState().days[dk(new Date())]!==undefined;
   return `<a class="as aqz" href="#aaj" data-go="riddle" style="--kc:${kc}" role="group" aria-roledescription="slide" aria-label="Riddle of the day"><span class="awm dv" aria-hidden="true">${esc(sb.d||'')}</span><span class="ain"><span class="akick">🧩 Riddle of the day · ${esc(sb.n||'')}</span><span class="aq">${esc(q.q)}</span><span class="aopts">${q.o.map(o=>`<span>${esc(o)}</span>`).join('')}</span><span class="acta">${done?'✓ Solved today · see your streak →':'Answer it for kula points →'}</span></span></a>`};
  const shloka=()=>{const x=gToday()||SL[dayNo()%SL.length];
   return `<a class="as asl" href="#recite" data-go="recite" data-sl="${x.id}" role="group" aria-roledescription="slide" aria-label="Shloka of the day: ${esc(x.n)}"><span class="ain"><span class="akick">🕉 Shloka of the day · ${esc(x.n)}</span><span class="asv dv">${x.dv.replace(/ ([।॥])/g,'&nbsp;$1')}</span><span class="atease">${esc(x.m.length>120?x.m.slice(0,x.m.lastIndexOf(' ',115))+'…':x.m)}</span><span class="acta">Learn to recite it →</span></span></a>`};
  const gvideo=()=>{const V=GCH.filter(c=>/^[A-Za-z0-9_-]{11}$/.test(c.vid||''));if(!V.length)return '';let c=V.find(x=>!gDone()[x.n]);const all=!c;if(all)c=V[dayNo()%V.length];const src='https://i.ytimg.com/vi/'+c.vid+'/hqdefault.jpg';
   return `<a class="as ast agv" href="#gita-${c.n}" data-go="gita" data-gch="${c.n}" role="group" aria-roledescription="slide" aria-label="Bhagavad Gita chapter ${c.n} video: ${esc(c.en)}"><img class="abg" alt="" data-src="${src}"><span class="ain"><span class="akick">🎬 ${all?'Watch again':c.n===1||!gDone()[c.n-1]?'Gita video':'Your next Gita chapter'} · <span class="dv">श्रीमद्भगवद्गीता</span></span><span class="apost"><img alt="" data-src="${src}"><span class="aplay" aria-hidden="true">▶</span></span><span class="atitle">Bhagavad Gita · Chapter ${c.n}<b>${esc(c.en)}</b></span><span class="atease">${esc(c.sum.length>110?c.sum.slice(0,c.sum.lastIndexOf(' ',105))+'…':c.sum)}</span><span class="acta">Watch the chapter video →</span></span></a>`};
  out.push(gvideo(),panch(),story('ramayana'),riddle(),story('mahabharata'),shloka(),story('panchatantra'));return out.filter(Boolean).join('')}
 function moonSVG(e){const r=26,cx=32,cy=32,c=Math.cos(e*Math.PI/180),rx=Math.max(.01,Math.abs(c)*r),wax=e<180,o=wax?1:0,t=wax?(c>0?0:1):(c>0?1:0);
  return `<svg class="apjmoon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="#24412f" stroke="rgba(243,223,174,.35)"/><path d="M${cx} ${cy-r}A${r} ${r} 0 0 ${o} ${cx} ${cy+r}A${rx.toFixed(2)} ${r} 0 0 ${t} ${cx} ${cy-r}Z" fill="#f3dfae"/></svg>`}
 function panch(){if(!pjA)return '';const {o,L}=pjA,tz=L.tz;
  const ft=dt=>{if(!dt)return '—';const x=new Date(Math.round((dt.getTime()+tz*3600e3)/60000)*60000);let h=x.getUTCHours();const mi=String(x.getUTCMinutes()).padStart(2,'0'),ap=h<12?'AM':'PM';h=h%12||12;return h+':'+mi+' '+ap};
  const t=o.tithi[0].name,tn=t.en==='Purnima'||t.en==='Amavasya'?t.en:t.paksha+' '+t.en,nk=o.nakshatra[0],yg=o.yoga[0],te=o.tithi[0].end,nr=o.nextRise.getTime();
  const till=x=>!x.end||x.end.getTime()>=nr?'all day':'till '+ft(x.end);
  return `<div class="as apj" role="group" aria-roledescription="slide" aria-label="Today’s panchang, ${pjA.date}: ${esc(tn)}, ${esc(nk.name.en)} nakshatra"><span class="apjsky" aria-hidden="true"></span>${moonSVG(pjA.e)}<span class="ain"><span class="akick">📅 Today’s panchang · ${esc(L.name)}</span><span class="apjdate">${pjA.date}</span><span class="apjday"><span class="dv">${o.vara.dv}</span> · ${o.masa.adhika?'Adhika ':''}${esc(o.masa.en)}</span><span class="atitle"><b>${esc(tn)} <span class="dv">${t.dv}</span></b>${till(o.tithi[0])}</span><span class="apjrows"><span>Nakshatra<b>${esc(nk.name.en)}</b>${till(nk)}</span><span>Yoga<b>${esc(yg.name.en)}</b>${till(yg)}</span></span><span class="apjsun"><span>🌅 ${ft(o.rise)}</span><span>🌇 ${ft(o.set)}</span></span><span class="apjcta"><button type="button" class="apjb" data-pj="card">Month and today →</button><button type="button" class="apjb apjl" data-pj="learn">📖 Learn to read it</button></span></span></div>`}
 const all=()=>[...box.querySelectorAll('.as')];
 function warm(j){const s=all()[j];if(s)s.querySelectorAll('img[data-src]').forEach(m=>{m.src=m.dataset.src;m.removeAttribute('data-src');m.onerror=()=>{const p=m.closest('.apost');if(p)p.classList.add('nopic');m.remove()}})}
 function showI(j,focus){const a=all();n=a.length;i=(j+n)%n;
  a.forEach((s,k)=>{const on=k===i;s.classList.toggle('on',on);s.setAttribute('aria-hidden',String(!on));s.tabIndex=on&&!s.classList.contains('as0')?0:-1;if(on)s.removeAttribute('inert');else s.setAttribute('inert','')});
  [...dots.children].forEach((d,k)=>{d.setAttribute('aria-current',String(k===i))});warm(i);warm((i+1)%n);if(focus&&a[i]&&!a[i].classList.contains('as0'))a[i].focus({preventScroll:true})}
 function build(){if(!DR||SERIES.some(x=>!EPS[x]))return;box.innerHTML=slides();built=true;const a=all();
  dots.innerHTML=a.map((s,k)=>`<button type="button" aria-label="Show ${esc(s.getAttribute('aria-label'))}"><i></i></button>`).join('');
  [...dots.children].forEach((d,k)=>d.onclick=()=>{showI(k);tick()});
  a.forEach(s=>s.onclick=e=>{const g=s.dataset.go;if(!g)return;e.preventDefault();stop();vvStat({story:'sl-story',riddle:'sl-riddle',recite:'sl-shloka'}[g]);
   if(g==='story'){epSer=s.dataset.ser;store.set('vv2-ser',epSer);epOpen=false;epPick=-1}
   if(g==='recite'){if(s.dataset.sl){rSel=s.dataset.sl;rRes=null}go('recite');return}
   if(g==='gita'){gOpen(+s.dataset.gch).then(()=>setTimeout(()=>{const v=document.querySelector('#gtBody .lvbox');if(v)v.scrollIntoView({block:'center',behavior:'smooth'})},120));return}
   const jump=()=>setTimeout(()=>{const c=document.querySelector(g==='story'?'#aajP .epic':g==='panchang'?'#aajP #pjCard':'#aajP [data-dr]');const t=c&&c.closest('.aajc');if(t)t.scrollIntoView({block:'start',behavior:'instant'})},60);
   if(location.hash==='#aaj'){go('aaj');jump()}else{addEventListener('hashchange',jump,{once:true});go('aaj')}});
  box.querySelectorAll('[data-pj]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();stop();vvStat(b.dataset.pj==='learn'?'sl-learn':'sl-pj');
   if(b.dataset.pj==='learn'){go('learn-panchang');return}
   go('panchang-calendar')});
  // a tap anywhere on the panchang slide opens the month, with today's details below it
  box.querySelectorAll('.apj').forEach(d=>d.onclick=e=>{if(e.target.closest('button,a')||!d.classList.contains('on'))return;stop();vvStat('sl-pj');go('panchang-calendar')});
  W.classList.add('live');showI(i>=a.length?0:i);tick();addPanch()}
 // the panchang slide: engine loads after the page is idle, then the slide is slipped in second
 function addPanch(){const L=pjLoc(),[y,m,d]=pjToday(L),key=[y,m,d,L.lat,L.lon].join('|');if(pjKey===key)return;pjKey=key;
  pjLoad().then(()=>{const o=VV_PANCHANG.compute(y,m,d,L.lat,L.lon,L.tz);if(!o)return;const had=!!pjA;pjA={o,L,e:Astronomy.MoonPhase(new Date()),date:pjDate(y,m,d)};
   if(!had&&i>=1)i++;build()}).catch(()=>{pjKey=''})}
 function stop(){clearTimeout(timer);timer=null}
 function tick(){stop();pb.setAttribute('aria-pressed',String(userPaused));pb.innerHTML='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="'+(userPaused?'M4 1.8l8 5.2-8 5.2z':'M3 2h2.8v10H3zM8.2 2H11v10H8.2z')+'"/></svg>';pb.setAttribute('aria-label',userPaused?'Play slideshow':'Pause slideshow');
  if(built&&!userPaused&&!hover&&seen&&!document.hidden)timer=setTimeout(()=>{showI(i+1);tick()},6500)}
 pb.onclick=()=>{userPaused=!userPaused;tick()};
 W.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;stop()}});W.addEventListener('pointerleave',()=>{hover=false;tick()});
 W.addEventListener('focusin',()=>{hover=true;stop()});W.addEventListener('focusout',()=>{hover=false;tick()});
 document.addEventListener('visibilitychange',tick);
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{seen=es[0].isIntersecting;tick()}).observe(W);
 let x0=null,y0=0;box.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
 box.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){box.dataset.swiped='1';setTimeout(()=>delete box.dataset.swiped,350);showI(i+(dx<0?1:-1));tick()}});
 box.addEventListener('click',e=>{if(box.dataset.swiped){e.preventDefault();e.stopPropagation()}},true);
 W.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showI(i+(e.key==='ArrowRight'?1:-1),true)}});
 function clock(){const d=new Date(),m=new Date(d);m.setHours(24,0,0,0);const mins=Math.max(1,Math.round((m-d)/6e4)),h=Math.floor(mins/60);
  cd.textContent=`New riddle & episodes in ${h?h+'h ':''}${mins%60}m`}
 clock();setInterval(clock,30000);
 const start=()=>{if(DR&&SERIES.every(x=>EPS[x])){build();return}
  Promise.all([DR?DR:loadJ('content/daily-riddles.json'),...SERIES.map(x=>EPS[x]||loadJ('content/'+x+'.json'))]).then(([a,...b])=>{DR=a;b.forEach(x=>EPS[x.id]=x);build()}).catch(()=>{})};
 const idle=window.requestIdleCallback||(f=>setTimeout(f,600));
 if(document.readyState==='complete')idle(start);else addEventListener('load',()=>idle(start),{once:true});
 addEventListener('hashchange',()=>{if(built)build()}); // progress may have changed (episode finished, riddle solved)
}}


/* ---- Vina AI (signed-in families and guests; answers come from the Cloudflare Worker in worker/) ---- */
{const AI=(CFG.ai)||{},NM=AI.name||'Vina';
if(AI.url){
 const st=document.createElement('style');st.textContent=`
.vmfab{position:fixed;right:16px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:25;display:flex;align-items:center;gap:8px;border:1px solid rgba(214,174,92,.55);background:var(--vana);color:#f6e7c1;border-radius:99px;padding:9px 16px 9px 10px;font:600 15px/1 inherit;box-shadow:0 10px 28px rgba(0,0,0,.28);cursor:pointer;min-height:48px}
.vmfab svg{width:28px;height:28px;flex:none}.vmfab:hover{filter:brightness(1.12)}
@media(max-width:599px){.vmfab{bottom:calc(84px + env(safe-area-inset-bottom));right:12px;padding:8px 14px 8px 8px;font-size:15px}body.typing .vmfab{display:none}}
body.rdopen .vmfab{bottom:calc(20px + env(safe-area-inset-bottom))}
#vm .sheetIn{display:flex;flex-direction:column;max-width:600px;height:min(90vh,760px);padding:0;overflow:hidden}
@media(max-width:599px){#vm{align-items:stretch}#vm .sheetIn{height:100%;max-height:none;border-radius:0}.vmh small,.vmh .nw span{display:none}.vmh:has(.vmmode) .vmt1{display:none}.vmh{gap:6px;padding:8px 6px 8px 10px}.vmh .x{min-width:34px;width:34px;padding:0}.vmh .nw{min-width:36px;width:36px;padding:0}.vmm{max-width:94%}}
.vmh{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 12px;background:var(--vana);color:#f6e7c1}.vmt1{min-width:0}
.vmh svg{width:30px;height:30px;flex:none}.vmh b{font-size:17px;display:block}.vmh small{opacity:.8;font-size:12.5px}
.vmh .x,.vmh .nw{background:none;border:0;color:inherit;cursor:pointer;min-width:44px;min-height:44px}.vmh .x{margin-left:auto;font-size:26px;line-height:1}.vmh .nw{font-size:13px;border:1px solid rgba(246,231,193,.35);border-radius:99px;min-height:34px;min-width:40px;padding:0 10px;margin-left:auto}.vmh .vmmode+.nw{margin-left:0}.vmh .nw+.nw{margin-left:4px}.vmh .nw,.vmh .x{flex:none}.vmh .nw+.x{margin-left:4px}
.vmai{margin:0;padding:4px 12px;font-size:11.5px;line-height:1.35;color:var(--mut);background:var(--saf2);border-bottom:1px solid var(--line)}
.vml{flex:1;overflow-y:auto;padding:10px 10px 6px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}
.vmm{max-width:90%;padding:10px 13px;border-radius:16px;font-size:15.5px;line-height:1.55;overflow-wrap:anywhere}
.vmm.u{align-self:flex-end;background:var(--vana);color:#f6efe0;border-bottom-right-radius:5px;white-space:pre-wrap}
.vmm.u img{display:block;max-width:180px;max-height:180px;border-radius:10px;margin-bottom:6px}
.vmm.a{align-self:flex-start;background:var(--card);border:1px solid var(--line);border-bottom-left-radius:5px}
.vmm.a ul,.vmm.a ol{margin:6px 0;padding-left:22px}.vmm.a li{margin:3px 0}.vmm.a p{margin:0 0 7px}.vmm.a p:last-child{margin:0}
.vmm.a .katex-display{margin:8px 0;overflow-x:auto;overflow-y:hidden;padding:2px 0}
.vmm.a .vmsw{font-size:12px;color:var(--mut);margin:-4px 0 8px!important}.vmm.a .vmtbl{overflow-x:auto;margin:8px 0;-webkit-overflow-scrolling:touch}.vmm.a .vmtbl table{border-collapse:collapse;min-width:100%;font-size:14px;line-height:1.4}.vmm.a .vmtbl th,.vmm.a .vmtbl td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top;min-width:110px;overflow-wrap:normal;word-break:normal;hyphens:auto}.vmm.a .vmtbl th{background:#f3ead3;font-weight:600}.vmm.a .vmtbl tr:nth-child(even) td{background:rgba(0,0,0,.02)}
.vmm.a .vmdoc{margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-left:3px solid var(--saf);border-radius:10px;background:var(--bg)}
.vmsvg{margin:8px 0;background:#fff;border:1px solid var(--line);border-radius:12px;padding:6px}.vmsvg svg{display:block;width:100%;height:auto;max-height:60vh}.vmsvg{position:relative;cursor:zoom-in}.vmsvg .vmsz{display:flex;align-items:center;gap:7px;margin:6px 0 0 auto;min-height:42px;padding:0 14px;border:1.5px solid #cfc3a3;border-radius:99px;background:#fff;color:#13221c;font:600 14px Mukta,sans-serif;cursor:pointer}.vmsvg .vmsz svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#vvPrint .vmsz{display:none!important}
.vmzi{background:#fff;border-radius:10px;flex:none;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}.vmzi>svg{display:block;width:100%;height:100%;pointer-events:none}.vmzoom img{flex:none}.vmzt{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:10px}.vmzt button{width:52px;height:52px;min-height:0;padding:0;border-radius:50%;border:1.5px solid rgba(214,174,92,.8);background:rgba(15,42,34,.9);color:#f6f1e6;display:grid;place-items:center;cursor:pointer}.vmzt svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vmdraw{color:var(--mut)}
.vmm.vmrest{align-self:stretch;max-width:none;background:var(--saf2);border:1px solid var(--line);border-radius:18px;padding:16px 18px;color:var(--ink)}.vmrest .btn.ghost{background:transparent!important;color:var(--ink)!important;border-color:var(--saf)!important}.vmrest b{font:400 21px Marcellus,serif}.vmrest p{margin:6px 0 0}.vmrest .vmrl{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.vmm.e{align-self:center;background:none;color:var(--bad);font-size:14px;text-align:center}
.vmt{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px}.vmt button.on{color:var(--grn,#1d4a35);font-weight:700;text-decoration:none}.vmt button{background:none;border:0;padding:0;color:var(--mut);font-size:12.5px;text-decoration:underline;cursor:pointer;min-height:28px}
.vmdots i{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:var(--saf);animation:vmd 1s infinite}.vmdots i:nth-child(2){animation-delay:.15s}.vmdots i:nth-child(3){animation-delay:.3s}
@keyframes vmd{0%,80%,100%{opacity:.25}40%{opacity:1}}
.vmc{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding:2px 12px 6px;scrollbar-width:none}.vmc::-webkit-scrollbar{display:none}.vmc:empty{display:none}.vmc button{flex:none;white-space:nowrap}.vmc button{font-size:13.5px;padding:7px 12px;min-height:36px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
.vmp{display:flex;align-items:center;gap:8px;padding:6px 14px 0}.vmp img{width:54px;height:54px;object-fit:cover;border-radius:8px;border:1px solid var(--line)}.vmp button{background:none;border:0;color:var(--mut);text-decoration:underline;cursor:pointer;font-size:13px}
.vmf{display:flex;align-items:flex-end;gap:6px;padding:8px 8px calc(8px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--bg)}
.vmf textarea{flex:1;min-width:0;resize:none;font:inherit;font-size:16px;line-height:1.4;padding:10px 12px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);min-height:64px}
.vmf .ic{flex:none;width:40px;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);display:grid;place-items:center;cursor:pointer;padding:0}.vmf .ic svg{width:22px;height:22px}
.vmf .ic.on{background:var(--kum);color:#fff;border-color:transparent;animation:vmpulse 1.2s infinite}@keyframes vmpulse{50%{opacity:.6}}
.vmf .go{flex:none;width:48px;height:48px;padding:0;border-radius:50%;display:grid;place-items:center}.vmf .go svg{width:22px;height:22px}.vmf .btns{display:flex;flex-direction:column;gap:6px}
.vmn{margin:0;padding:0 12px 4px;font-size:12px;color:var(--mut);text-align:right}
.vmcls{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);background:#fbf1d8;color:#0f2a22;font:inherit;font-size:14px;font-weight:600;padding:9px 14px;cursor:pointer}
.vmwho b{color:#0f2a22}.vmwho button{border:0;background:none;color:var(--safT);font:inherit;font-weight:700;padding:0 2px;cursor:pointer;text-decoration:underline;min-height:0}
.vmf{position:relative}.vmpick{position:absolute;left:8px;bottom:calc(100% + 6px);z-index:5;display:grid;background:var(--card,#fff);border:1px solid var(--line,#e5dccb);border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.18);overflow:hidden;min-width:220px}.vmpick[hidden]{display:none}.vmpick button{border:0!important;border-radius:0!important;box-shadow:none;background:none;text-align:left;padding:14px 18px;font:inherit;font-size:16px;color:inherit;cursor:pointer;min-height:48px}.vmpick button+button{border-top:1px solid var(--line,#e5dccb)!important}.vmpick button:active{background:#f3ead6}
.vmn{display:flex;align-items:center;gap:4px 10px;flex-wrap:wrap;text-align:left!important;font-size:13px!important;position:relative}.vmn[hidden]{display:none}
.vmans{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border:1.5px solid var(--line);border-radius:99px;background:var(--card);color:var(--ink);font:600 14px Mukta,sans-serif;cursor:pointer}.vmans::after{content:"";border:solid currentColor;border-width:0 2px 2px 0;padding:2.5px;transform:rotate(45deg) translate(-2px,-2px)}.vmans[data-l=best]{border-color:var(--saf);background:var(--saf2)}
.vmlvp{position:absolute;left:8px;right:8px;bottom:calc(100% + 4px);max-width:430px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;box-shadow:0 18px 44px -10px rgba(0,0,0,.4);padding:6px;z-index:5;max-height:min(66vh,460px);overflow:auto}
.vmlvp button{display:grid;grid-template-columns:1fr 22px;gap:0 10px;width:100%;text-align:left;padding:10px 12px;border:0;border-radius:13px;background:none;color:inherit;font:15px/1.35 Mukta,sans-serif;cursor:pointer;min-height:48px}.vmlvp button:hover,.vmlvp button:focus-visible{background:var(--saf2)}.vmlvp b{font-size:16.5px}.vmlvp small{grid-column:1;font-size:14px;color:var(--mut)}.vmlvp i{grid-column:2;grid-row:1/3;align-self:center;font-style:normal;color:var(--safT);font-weight:700}.vmlvp button:disabled{opacity:.55;cursor:default}
.vmlvp .vmabout{border-top:1px solid var(--line);border-radius:0 0 13px 13px;color:var(--safT);font-weight:600;margin-top:4px;display:flex;align-items:center}.vmlvp .vmabout::after{content:none}
.vmkind{display:block;margin:8px 0 0;font-size:13.5px;color:var(--mut)}.vmkind b{color:var(--ink);font-weight:600}.vmkind button{border:0;background:none;color:var(--safT);font:600 13.5px Mukta,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:6px 0;min-height:40px}
.vminfo h3{margin-bottom:4px!important}.vminfo h4{font:600 17px Mukta,sans-serif;margin:18px 0 6px}.vmlvls{display:grid;gap:10px;margin:12px 0}.vmlvls>div{border:1px solid var(--line);border-radius:16px;padding:12px 14px}.vmlvls>div.bst{border-color:var(--saf);background:var(--saf2)}.vmlvls b{font:400 20px Marcellus,serif;display:block}.vmlvls p{margin:3px 0 0;line-height:1.45}.vmlvls em{font-style:normal;font-weight:600;display:block;margin-top:5px}
.vmup{border:0;background:none;color:var(--safT);font:inherit;font-weight:700;padding:0;cursor:pointer;min-height:0}
.vmplus{padding:6px 18px 22px;overflow:auto}.vmplus h3{font-family:Marcellus,serif;font-weight:400;font-size:24px;margin:2px 0 10px;line-height:1.2}.vpk{color:var(--safT);font-weight:700;margin:6px 0 0}
.vmplus ul{padding-left:20px;margin:0 0 14px;line-height:1.55}.vmplus li{margin:6px 0}.vpn{margin:0 0 12px}
.vpb{display:grid;gap:10px;margin:4px 0 10px}.vpb button{display:flex;align-items:baseline;justify-content:space-between;gap:10px;border:1.5px solid #d6ae5c;background:#fbf1d8;color:#0f2a22;border-radius:14px;padding:12px 16px;font:inherit;cursor:pointer}.vpb button b{font-size:20px}.vpb button span{font-size:14px}.vpb button:disabled{opacity:.6}
.vpf{font-size:12.5px;color:var(--mut);line-height:1.5;margin:0 0 10px}.vpe{color:#b3261e;font-size:14px;margin:0 0 10px}
.vpback{border:0;background:none;color:var(--safT);font:inherit;font-weight:600;padding:6px 0;cursor:pointer}.vpgo{border:0;background:#0f2a22;color:#f3c96b;border-radius:99px;padding:12px 22px;font:inherit;font-weight:700;cursor:pointer;margin-top:6px}
.vmmode{display:flex;flex:1;max-width:330px;margin:0 auto;border:1px solid rgba(246,231,193,.4);border-radius:99px;padding:3px}.vmgc{margin:10px 0;padding:14px 16px;border-radius:16px;background:#fbf1cf;border:1px solid #d6ae5c}.vmgc b{font-size:16px}.vmgc p{margin:6px 0 10px;font-size:14.5px;line-height:1.5}.vmgcb{background:#1d4a35;color:#fff;border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:600;cursor:pointer;min-height:44px}.vmcode{position:relative;margin:8px 0;border-radius:10px;background:#1f2a24;color:#e8f0ea;overflow:hidden}.vmcode pre{margin:0;padding:34px 12px 12px;overflow-x:auto;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre}.vmcode button{position:absolute;top:6px;right:6px;font-size:12px;padding:4px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;cursor:pointer}.vmic{font:0.92em ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:rgba(0,0,0,.06);padding:1px 5px;border-radius:5px}
.vmh .vmh2{display:flex;align-items:center;gap:8px;flex:1;justify-content:center;min-width:0}.vmh .vmmd{position:relative;margin:0;flex:none}.vmh .vmmdm{left:0;transform:none}
.vmh .vmmd>button,.vmh .vhb{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:none;width:auto;min-width:0;min-height:42px;padding:0 14px;border-radius:99px;border:1px solid rgba(246,231,193,.4);background:rgba(255,255,255,.07);color:#fbf6ea;font:600 14.5px/1 Mukta,system-ui,sans-serif;white-space:nowrap;cursor:pointer;box-shadow:none}.vmh .vhb{background:none}.vmh .vmmd>button i{border:solid currentColor;border-width:0 2px 2px 0;padding:2.5px;margin:-3px 0 0 3px;transform:rotate(45deg)}
.vmh .vhx{flex:none;display:grid;place-items:center;width:46px;height:46px;min-width:0;min-height:0;margin:0 0 0 auto;padding:0;border:0;border-radius:50%;background:none;color:#fbf6ea;cursor:pointer;box-shadow:none}.vmh .vhg+.vhx{margin-left:0}.vmh .vhg svg{width:21px!important;height:21px!important;stroke-width:1.9!important}.vmh .vhx svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}.vmh .vhx:hover,.vmh .vhb:hover{background:rgba(255,255,255,.14);transform:none}
@media(max-width:599px){.vmh{flex-wrap:wrap;gap:4px 8px!important;padding:4px 6px 8px 12px!important}.vmh:not(:has(.vmh2)){padding-bottom:4px!important}.vmh .vmh2{order:9;flex:1 0 100%;flex-wrap:wrap;gap:6px;padding-right:6px}.vmh .vmh2>*{flex:1 1 auto}.vmh .vmmd>button{width:100%}.vmh .vmmd>button,.vmh .vhb{padding:0 10px}}
@media(max-width:345px){.vmh .vmmd>button,.vmh .vhb{padding:0 6px;font-size:13.5px;gap:4px}.vmh .vmh2{gap:5px}}
.vmmd{position:relative;margin-left:auto}.vmmd>button{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:inherit;font:inherit;font-size:14.5px;font-weight:600;white-space:nowrap;cursor:pointer}.vmmd>button span{font-size:11px;opacity:.8}.vmmdm{position:absolute;left:50%;transform:translateX(-50%);top:calc(100% + 6px);z-index:30;width:250px;max-width:calc(100vw - 16px);background:var(--card,#fff);color:var(--ink,#1b2a22);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.18);padding:6px}.vmmdm button{display:block;width:100%;text-align:left;border:0;background:none;border-radius:10px;padding:10px 12px;font:inherit;color:inherit;cursor:pointer}.vmmdm button:hover,.vmmdm button.on{background:#f3ead3}.vmmdm b{display:block;font-size:15px}.vmmdm small{display:block;font-size:12.5px;color:var(--mute,#5b6b62);margin-top:2px}
.vmmode button{flex:1 1 0;min-width:0;width:auto;min-height:40px;padding:0 4px;text-align:center;display:flex;align-items:center;justify-content:center;border-radius:99px;border:0;background:none;color:#f6e7c1;font-size:15px;font-weight:500;cursor:pointer}.vmmode button.on{background:#d6ae5c;color:#0f2a22;font-weight:600}
.vmmode button{white-space:nowrap;overflow:hidden;letter-spacing:0;font-size:clamp(12.5px,3.9vw,15px)}
@media(max-width:440px){.vmh:has(.vmmode) > :first-child:not(.vmmode){display:none}.vmh:has(.vmmode){gap:6px;padding-left:10px}.vmmode{max-width:none}}
.vmsc{margin:6px 0 0}.vmsc button{background:none;border:0;padding:0;color:var(--mut);font-size:12.5px;text-decoration:underline;cursor:pointer}
.vmw{padding:26px 22px;text-align:center}
.vmpk{padding:18px 16px;overflow-y:auto}.vmpk h3{margin:0 0 4px}.vmpk .note{margin:0 0 14px}
.vmpc{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;background:var(--card);color:var(--ink);border:1.5px solid var(--line);border-radius:16px;padding:14px;margin:0 0 10px;cursor:pointer;font:inherit}.vmpc:hover,.vmpc:focus{border-color:var(--saf)}
.vmpc{display:flex!important;justify-content:flex-start!important;min-height:0}.vmpc .pi{flex:none;width:36px;font-size:28px;line-height:1;text-align:center;position:static}.vmpc>span:last-child{flex:1;min-width:0;display:block}.vmpc b{display:block;font-size:17px}.vmpc b i{font-style:normal;font-size:11.5px;font-weight:600;background:var(--saf2);color:var(--ink);border-radius:99px;padding:2px 8px;margin-left:6px;vertical-align:2px}.vmpc small{display:block;color:var(--mut);font-size:14px;line-height:1.45;margin-top:3px}
.vmtag{display:inline-block;font-size:11.5px;font-weight:600;color:var(--mut);background:var(--saf2);border-radius:99px;padding:2px 9px;margin:0 0 6px}
.vmhist{flex:1;overflow:auto;padding:14px 16px 20px}.vmhh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}.vmhh h3{margin:0;font-size:18px}
.vmhl{list-style:none;margin:10px 0 0;padding:0}.vmhl li{display:flex;align-items:stretch;gap:6px;border:1px solid var(--line);border-radius:14px;margin:0 0 8px;background:var(--card)}
.vmho{flex:1;min-width:0;text-align:left;background:none;border:0;padding:10px 12px;cursor:pointer;color:var(--ink)}.vmho b{display:block;font-size:15px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vmho small{color:var(--mut);font-size:12.5px}
.vmhd{flex:none;background:none;border:0;min-width:44px;cursor:pointer;font-size:17px}
body.askinview .vmfab{opacity:0;pointer-events:none;transform:translateY(12px)}.vmfab{transition:opacity .2s,transform .2s}.heroask.ha-d{margin-top:18px}
@media(max-width:760px){.hero{padding-top:18px!important}.hero .wrap{row-gap:20px!important}#archNext{display:none!important}.hero .archwin .acap{margin-top:6px!important}.heroask.ha-d{margin-top:12px;max-width:none}}
.heroask{position:relative;display:flex;align-items:center;gap:8px;margin:0;max-width:560px;width:100%;background:#fffdf7;border:1.5px solid #d6ae5c;border-radius:99px;padding:5px 5px 5px 14px;box-shadow:0 10px 30px rgba(0,0,0,.18)}
.heroask .ha-ic{font-size:18px}.heroask input{flex:1;min-width:0;border:0!important;background:transparent!important;box-shadow:none!important;font:inherit;font-size:16px;color:#13221c;padding:10px 4px!important;outline:none;min-height:0;margin:0;width:auto}
.heroask button{flex:none;border-radius:99px;min-height:46px;padding:0 18px;background:#0f2a22;color:#f3c96b;border:0;font-weight:700;font-size:15.5px;letter-spacing:.2px}
.heroask button.ha-cam{width:44px;min-height:44px;height:44px;padding:0;display:grid;place-items:center;background:#fbf1d8;color:#0f2a22;border:1.5px solid #d6ae5c;margin-right:-2px}.heroask button.ha-cam svg{width:22px;height:22px}.heroask button.ha-cam:active{background:#f3e2b4}
@media(max-width:400px){.heroask{padding-left:12px;gap:6px}.heroask .ha-ic{display:none}.heroask button{padding:0 14px}}
.navvidya{flex:none;border:1px solid #d6ae5c;background:rgba(214,174,92,.14);color:#f6e7c1;border-radius:99px;min-height:38px;padding:0 14px;font-weight:600;font-size:14px;margin-right:8px;cursor:pointer;white-space:nowrap}.navvidya:hover{background:rgba(214,174,92,.3)}
@media(max-width:339px){.navvidya{display:none!important}}
@media(max-width:400px){.navvidya .nvl{display:none}.navvidya{padding:0 10px!important}}
@media(max-width:599px){.navvidya{min-height:36px;padding:0 12px;font-size:14px;margin-right:6px}.vbic svg{width:42px;height:42px}.vbhead{gap:12px}}
.vidyaband{position:relative;overflow:hidden;padding:clamp(36px,6vw,64px) 0;background:linear-gradient(180deg,var(--saf2),var(--bg))}
.vidyaband::before{content:'';position:absolute;right:max(-40px,calc(50% - 640px));top:-10px;width:min(420px,70vw);aspect-ratio:1;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cg fill='none' stroke='%23b8862f' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M100 22c16 20 24 36 24 49a24 24 0 0 1-48 0c0-13 8-29 24-49z'/%3E%3Cpath d='M100 50c7 9 10 16 10 21a10 10 0 0 1-20 0c0-5 3-12 10-21z'/%3E%3Cpath d='M38 112h124c-4 26-31 46-62 46s-58-20-62-46z'/%3E%3Cpath d='M62 112c3-8 10-12 18-12h40c8 0 15 4 18 12'/%3E%3Cpath d='M84 158l-6 18h44l-6-18'/%3E%3Cpath d='M70 176h60'/%3E%3Cpath d='M100 4v8M66 18l5 7M134 18l-5 7M48 46l8 4M152 46l-8 4'/%3E%3C/g%3E%3C/svg%3E") no-repeat center/contain;opacity:.13;pointer-events:none}
.vidyaband .wrap{position:relative}
@media(max-width:599px){.vidyaband::before{right:-60px;top:-20px;width:260px;opacity:.12}.vidyaband .wrap{padding-inline:16px}}
.vbhead{display:flex;gap:16px;align-items:flex-start;margin-bottom:22px}.vbic svg{width:56px;height:56px}.vbhead h2{margin:2px 0 6px}.vbsub{margin:0;color:var(--mut);max-width:62ch}
.vbcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.vbc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px}.vbc b{font-size:18px}.vbc p{margin:6px 0 12px;color:var(--mut)}
.vbq{display:flex;flex-wrap:wrap;gap:8px}.vbq button{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:99px;min-height:38px;padding:0 14px;font-size:14px;cursor:pointer}.vbq button:hover{border-color:var(--saf)}
.vbcta{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:22px 0 0}.vmw p{color:var(--mut)}`;document.head.appendChild(st);
 // Vina's logo: the veena seen from the side (flat top, round ribbed bowl, small gourd, curled head) and stars. ICON is for small places, ICONL for large ones
 const ICON=`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#0f2a22"/><circle cx="50" cy="50" r="47.2" fill="none" stroke="#d6ae5c" stroke-width="2.8"/><g transform="translate(50 50) scale(1) translate(-50 -50)"><g transform="translate(48.2 51.6) rotate(-62) scale(0.8)"><path d="M-49 0H33V6.2H-1C-3.5 6.2 -4.3 7.7 -5 10.2C-8.5 20.5 -16.5 30 -27 30C-40 30 -49 17 -49 0Z" fill="#d6ae5c"/><path d="M31 0C43 -1.5 53 4.5 53 14.5C53 23.5 44.5 28 39 23.7C34.7 20.3 37.3 14.3 41.6 15.7C43.2 16.2 43.7 17.7 43 19C45.7 17.8 46 13.3 43.7 10.5C41 7.2 37 6.2 31 6.2Z" fill="#d6ae5c"/><path d="M13 5.2H25C23.3 8.7 23.6 10.2 26 12.2H12C14.4 10.2 14.7 8.7 13 5.2Z" fill="#d6ae5c"/><circle cx="19" cy="19.2" r="10" fill="#d6ae5c"/><path d="M-31.5 .600L-30 -4.5H-26L-24.5 .600Z" fill="#d6ae5c"/><path d="M-46 -2L-28 -6.3L33 -4.3" fill="none" stroke="#fbf6ea" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/><path d="M-37 0C-37 13 -34.2 24 -27 30" fill="none" stroke="#0f2a22" stroke-width="2"/><path d="M-17 0C-17 13 -19.8 24 -27 30" fill="none" stroke="#0f2a22" stroke-width="2"/></g><path d="M28 20.25Q30.34 31.66 41.75 34Q30.34 36.34 28 47.75Q25.66 36.34 14.25 34Q25.66 31.66 28 20.25Z" fill="#fbf6ea"/><path d="M41.5 13.3Q42.47 18.03 47.2 19Q42.47 19.97 41.5 24.7Q40.53 19.97 35.8 19Q40.53 18.03 41.5 13.3Z" fill="#fbf6ea"/></g></svg>`,ICONL=`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#0f2a22"/><circle cx="50" cy="50" r="47.2" fill="none" stroke="#d6ae5c" stroke-width="2.8"/><g transform="translate(50 50) scale(1) translate(-50 -50)"><g transform="translate(48.2 51.6) rotate(-62) scale(0.8)"><path d="M-49 0H33V5.2H-1C-3.5 5.2 -4.3 6.7 -5 9.2C-8.5 20.5 -16.5 30 -27 30C-40 30 -49 17 -49 0Z" fill="#d6ae5c"/><path d="M31 0C43 -1.5 53 4.5 53 14.5C53 23.5 44.5 28 39 23.7C34.7 20.3 37.3 14.3 41.6 15.7C43.2 16.2 43.7 17.7 43 19C45.7 17.8 46 13.3 43.7 10.5C41 7.2 37 5.2 31 5.2Z" fill="#d6ae5c"/><path d="M13 4.2H25C23.3 7.7 23.6 9.2 26 11.2H12C14.4 9.2 14.7 7.7 13 4.2Z" fill="#d6ae5c"/><circle cx="19" cy="18.2" r="10" fill="#d6ae5c"/><path d="M1 .500V-2.3" stroke="#d6ae5c" stroke-width="1.8"/><path d="M7 .500V-2.3" stroke="#d6ae5c" stroke-width="1.8"/><path d="M13 .500V-2.3" stroke="#d6ae5c" stroke-width="1.8"/><path d="M19 .500V-2.3" stroke="#d6ae5c" stroke-width="1.8"/><path d="M25 .500V-2.3" stroke="#d6ae5c" stroke-width="1.8"/><path d="M31 .500V-2.3" stroke="#d6ae5c" stroke-width="1.8"/><path d="M-32 .600L-30 -6H-24L-22 .600Z" fill="#d6ae5c"/><path d="M-46.5 -1.7L-28 -7.3L33 -4.3" fill="none" stroke="#fbf6ea" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/><path d="M-41.5 0C-41.5 13 -37.44 24 -27 30" fill="none" stroke="#0f2a22" stroke-width="1.5"/><path d="M-34.5 0C-34.5 13 -32.4 24 -27 30" fill="none" stroke="#0f2a22" stroke-width="1.5"/><path d="M-19.5 0C-19.5 13 -21.6 24 -27 30" fill="none" stroke="#0f2a22" stroke-width="1.5"/><path d="M-12.5 0C-12.5 13 -16.56 24 -27 30" fill="none" stroke="#0f2a22" stroke-width="1.5"/></g><path d="M28 21.5Q30.12 31.88 40.5 34Q30.12 36.12 28 46.5Q25.88 36.12 15.5 34Q25.88 31.88 28 21.5Z" fill="#fbf6ea"/><path d="M41.5 13.3Q42.47 18.03 47.2 19Q42.47 19.97 41.5 24.7Q40.53 19.97 35.8 19Q40.53 18.03 41.5 13.3Z" fill="#fbf6ea"/><path d="M18 47.8Q18.71 51.29 22.2 52Q18.71 52.71 18 56.2Q17.29 52.71 13.8 52Q17.29 51.29 18 47.8Z" fill="#fbf6ea"/></g></svg>`;
 const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg>';
 const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
 const fab=document.createElement('button');fab.type='button';fab.className='vmfab';fab.id='vmBtn';fab.setAttribute('aria-label','Ask '+NM+' AI');fab.innerHTML=ICON+`<span>Ask ${esc(NM)}</span>`;document.body.appendChild(fab);
 const sh=document.createElement('div');sh.id='vm';sh.className='sheet';sh.hidden=true;sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-label',NM+' AI');sh.innerHTML='<div class="sheetIn" id="vmIn"></div>';document.body.appendChild(sh);
 // Vina's own page (/vina-ai/, made from index.html by tools/build_pages.py): the same chat, always open, with the saved chats at the side. Its look is in css/vina.css
 const VP=document.documentElement.classList.contains('vp');
 if(VP){sh.removeAttribute('aria-modal');sh.setAttribute('role','main');sh.classList.add('vx');sh.insertAdjacentHTML('afterbegin','<aside class="vx-side" id="vxSide" aria-label="Your chats"></aside><button type="button" class="vx-veil" id="vxVeil" aria-label="Close menu" tabindex="-1"></button>')}
 const inn=sh.querySelector('#vmIn'),SK='vv2-vm';
 let hist=[],busy=false,left=null,back=null,photo=null,rec=null,mode='',abortC=null,quote='';
 try{mode=localStorage.getItem('vv2-vm-mode')||''}catch(e){}
 // three ways to use Vina: Learn (tutor), Teach (teachers, adults only), Ask (general questions and tasks for anyone)
 const curMode=()=>{const g=grpNow();if(mode==='teach'&&g!=='a')return 'learn';return ['learn','teach','ask'].includes(mode)?mode:'ask'};
 const teachOn=()=>curMode()==='teach',askOn=()=>curMode()==='ask';
 try{hist=JSON.parse(sessionStorage.getItem(SK))||[]}catch(e){hist=[]}
 if(!hist.length){try{const g=JSON.parse(localStorage.getItem(SK+'-g')||'null');if(g&&g.d===new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10)&&Array.isArray(g.h))hist=g.h}catch(e){}}
 const save=()=>{const h=hist.filter(m=>!m.err&&!m.live).slice(-30).map(m=>({role:m.role,content:m.content,ph:m.ph?1:0,md:m.md||'',next:m.next||undefined,src:m.src||undefined,q:m.q||undefined,qt:m.qt||undefined,map:m.map||undefined}));try{sessionStorage.setItem(SK,JSON.stringify(h))}catch(e){}
  try{if(!cloudMode)localStorage.setItem(SK+'-g',JSON.stringify({d:new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10),h}));else localStorage.removeItem(SK+'-g')}catch(e){}};
 // saved chats: every chat of a signed-in learner is kept in Firestore (vmChats), so a teacher can open her paper again any time
 const CH='vmChats',KEEP=100;let cid='';try{cid=sessionStorage.getItem(SK+'-id')||''}catch(e){}
 const newId=()=>{cid=Date.now().toString(36)+Math.random().toString(36).slice(2,6);try{sessionStorage.setItem(SK+'-id',cid)}catch(e){}};if(!cid)newId();
 const canKeep=()=>!!(db&&me&&cloudMode);
 async function keep(){if(!canKeep())return;let a=hist.filter(m=>!m.err&&!m.live&&m.content).map(m=>({role:m.role,content:String(m.content),ph:m.ph?1:0,md:m.md||''}));if(!a.length)return;
  const fu=a.find(m=>m.role==='user');while(a.length>2&&(a.length>60||JSON.stringify(a).length>800000))a.shift();
  try{await db.collection(CH).doc(me+'_'+cid).set({parent:me.split('_')[0],who:me,id:cid,mode:curMode(),title:(fu?fu.content:'Chat').replace(/\s+/g,' ').trim().slice(0,90),at:Date.now(),msgs:a});sideKeep({key:me+'_'+cid,who:me,id:cid,mode:curMode(),title:(fu?fu.content:'Chat').replace(/\s+/g,' ').trim().slice(0,90),at:Date.now(),msgs:a})}catch(e){}}
 async function chats(){const uid=me.split('_')[0];
  const docs=await new Promise((res,rej)=>{let un=null,done=false;const fin=()=>{done=true;clearTimeout(t);setTimeout(()=>{try{un&&un()}catch(e){}},0)};const t=setTimeout(()=>{if(!done){fin();rej(new Error('timeout'))}},15000);
   try{un=db.collection(CH).where('parent','==',uid).onSnapshot(s=>{if(done)return;fin();res(docsOf(s))},e=>{if(done)return;fin();rej(e)})}catch(e){fin();rej(e)}});
  const l=docs.map(([key,d])=>Object.assign({key},d)).filter(d=>d.who===me&&Array.isArray(d.msgs)).sort((a,b)=>(b.at||0)-(a.at||0));
  l.slice(KEEP).forEach(d=>{try{db.collection(CH).doc(d.key).del().catch(()=>{})}catch(e){}});return l.slice(0,KEEP)}
 async function past(){if(busy)return;micStop();
  inn.innerHTML=head()+`<div class="vmhist"><div class="vmhh"><button type="button" class="ghost sm" id="vmBk">← Back</button><h3>Chat history</h3></div><div id="vmHL"><p class="note">Loading…</p></div></div>`;
  inn.querySelector('#vmX').onclick=close;inn.querySelector('#vmBk').onclick=()=>chat();
  const box=inn.querySelector('#vmHL');let l;try{l=await chats()}catch(e){if(box.isConnected)box.innerHTML='<p class="note">Could not load your saved chats. Check your internet and try again.</p>';return}
  if(!box.isConnected)return;
  if(!l.length){box.innerHTML=`<p class="note">No saved chats yet. From now on, every chat with ${esc(NM)} is saved here, so you can open it again any time.</p>`;return}
  const MN={learn:'Student',teach:'Teacher',ask:'General'};
  box.innerHTML=`<p class="note">Your last ${KEEP} chats are kept. Tap one to open it again.</p><ul class="vmhl">${l.map((d,i)=>`<li><button type="button" class="vmho" data-o="${i}"><b>${esc(d.title||'Chat')}</b><small>${MN[d.mode]?MN[d.mode]+' · ':''}${esc(new Date(d.at||0).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}))}</small></button><button type="button" class="vmhd" data-d="${i}" aria-label="Delete this chat">🗑</button></li>`).join('')}</ul>`;
  box.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>openChat(l[+b.dataset.o]));
  box.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{const d=l[+b.dataset.d];if(!confirm('Delete this saved chat? This cannot be undone.'))return;
   try{await db.collection(CH).doc(d.key).del();if(d.id===cid){hist=[];newId();save()}past()}catch(e){toast('Could not delete. Please try again.')}})}
 function openChat(d){hist=d.msgs.map(m=>({role:m.role,content:String(m.content||''),ph:m.ph?1:0,md:m.md||(m.role==='assistant'?d.mode:'')}));
   cid=d.id||newId()||cid;try{sessionStorage.setItem(SK+'-id',cid)}catch(e){}
   if(['learn','teach','ask'].includes(d.mode)){mode=d.mode;try{localStorage.setItem('vv2-vm-mode',mode)}catch(e){}}photo=null;save();chat()}

 // ---------- the side of Vina's page: new chat, search, saved chats by day, today's answers, account ----------
 let VC=null,vcQ='',vcMsg='';
 const VI={menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',pen:'<path d="M12 20h8M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4z"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',bin:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7M10.5 10.5v6M13.5 10.5v6"/>',home:'<path d="M3.5 10.5 12 3.8l8.5 6.7M5.8 9v10.7h12.4V9"/>',exam:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>',user:'<circle cx="12" cy="8.5" r="3.6"/><path d="M5 19.5c1-3.6 3.7-5.3 7-5.3s6 1.7 7 5.3"/>',grow:'<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>'},vi=k=>`<svg class="vx-i" viewBox="0 0 24 24" aria-hidden="true">${VI[k]}</svg>`;
 const profName=()=>{try{return (JSON.parse(localStorage.getItem('vv2-prof'))||{}).name||''}catch(e){return ''}};
 const side=()=>sh.querySelector('#vxSide');
 function sideOpen(on){sh.classList.toggle('vx-open',on);if(on){const b=side().querySelector('#vxNew');b&&b.focus({preventScroll:true})}}
 const wide=()=>matchMedia('(min-width:900px)').matches;
 function sideDraw(){const S=side();if(!S)return;
  S.innerHTML=`<div class="vx-top">${ICON}<div><b>${esc(NM)} AI</b><small>by Vidyavana</small></div><button type="button" class="vx-ib" id="vxHide" aria-label="Close menu">${vi('menu')}</button></div>
  <button type="button" class="vx-new" id="vxNew">${vi('pen')}New chat</button>
  <label class="vx-find" id="vxFind">${vi('find')}<input type="search" id="vxQ" placeholder="Search your chats" aria-label="Search your chats" autocomplete="off"></label>
  <div class="vx-list" id="vxList"></div><div class="vx-foot" id="vxFoot"></div>
  <nav class="vx-nav" aria-label="Vidyavana"><a href="/">${vi('home')}Home</a><a href="/exams/">${vi('exam')}Exams</a><a href="/vina-ai/about/">${vi('info')}About</a></nav>`;
  S.querySelector('#vxHide').onclick=()=>wide()?sh.classList.add('vx-shut'):sideOpen(false);
  S.querySelector('#vxNew').onclick=()=>{fresh1();sideOpen(false)};
  const q=S.querySelector('#vxQ');q.value=vcQ;q.oninput=()=>{vcQ=q.value;sideList()};sideList();sideFoot()}
 function fresh1(){if(busy){toast(NM+' is still writing. Please wait a moment.');return}hist=[];newId();photo=null;quote='';save();chat();sideList()}
 function sideList(){const B=side()&&side().querySelector('#vxList');if(!B)return;const F=side().querySelector('#vxFind');F.hidden=!(VC&&VC.length>5);
  if(!canKeep()){B.innerHTML=`<p class="vx-note">Sign in free and your chats are kept here, on every phone and computer you use.</p><button type="button" class="vx-gold" id="vxIn">Sign in free</button>`;B.querySelector('#vxIn').onclick=()=>signIn();return}
  if(!VC){B.innerHTML=`<p class="vx-note">${esc(vcMsg||'Loading your chats…')}</p>`;return}
  const w=vcQ.trim().toLowerCase(),l=w?VC.filter(d=>(d.title||'').toLowerCase().includes(w)||d.msgs.some(m=>String(m.content).toLowerCase().includes(w))):VC;
  if(!l.length){B.innerHTML=`<p class="vx-note">${w?'No chat has these words.':'Your chats will be listed here.'}</p>`;return}
  const day=t=>Math.floor((t+5.5*3600e3)/864e5),T=day(Date.now()),g=t=>{const n=T-day(t);return n<=0?'Today':n===1?'Yesterday':n<8?'Last 7 days':n<31?'Last 30 days':'Older'};let h='',was='';
  l.forEach(d=>{const k=g(d.at||0);if(k!==was){h+=`${was?'</ul>':''}<h2>${k}</h2><ul>`;was=k}h+=`<li${d.id===cid?' class="on"':''}><button type="button" class="vx-chat" data-c="${esc(d.key)}"${d.id===cid?' aria-current="true"':''}>${esc(d.title||'Chat')}</button><button type="button" class="vx-del" data-x="${esc(d.key)}" aria-label="Delete the chat: ${esc((d.title||'Chat').slice(0,40))}">${vi('bin')}</button></li>`});
  B.innerHTML=h+'</ul>';const by=k=>VC.find(d=>d.key===k);
  B.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(busy){toast(NM+' is still writing. Please wait a moment.');return}openChat(by(b.dataset.c));sideOpen(false);sideList()});
  B.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{const d=by(b.dataset.x);if(!d||!confirm('Delete this saved chat? This cannot be undone.'))return;
   try{await db.collection(CH).doc(d.key).del();VC=VC.filter(x=>x!==d);if(d.id===cid&&!busy){hist=[];newId();save();chat()}sideList()}catch(e){toast('Could not delete. Please try again.')}})}
 function sideFoot(){const F=side()&&side().querySelector('#vxFoot');if(!F)return;const n=profName();
  const bar=(t,a,b)=>`<div class="vx-use"><span>${t}</span><b>${a} of ${b} left</b><i><i style="width:${Math.round(100*Math.max(0,a)/Math.max(1,b))}%"></i></i></div>`;
  F.innerHTML=(cloudMode?(PL&&typeof PL.left==='number'?bar('Answers today',left==null?PL.left:left,PL.daily||10)+(typeof PL.bestLeft==='number'?bar(PL.bestPer==='day'?'Best answers today':'Best answers this month',PL.bestLeft,PL.best||5):''):''):'')+(cloudMode?`<button type="button" class="vx-me" id="vxMe">${vi('user')}<span>${esc(n||'Your account')}</span></button>`:'');
  const m=F.querySelector('#vxMe');if(m)m.onclick=()=>window.VV_ACCOUNT&&VV_ACCOUNT.open()}
 async function sideLoad(){if(!VP)return;if(!canKeep()){sideList();return}try{VC=await chats()}catch(e){vcMsg='Could not load your chats. Check your internet.'}sideList()}
 function sideKeep(d){if(!VP)return;VC=[d].concat((VC||[]).filter(x=>x.id!==d.id));sideList()}
 // the first screen of a new chat: a greeting and four things to try. A tap puts the words in the box, so nothing is asked (or counted) by mistake
 const TRY={ask:[['Write a letter','Write a leave application for 2 days'],['See a place on a map','Show a map of Hampi with the main places'],['Plan my money','Make a monthly budget for a family of 4 on ₹40,000'],['Ask with a photo','📷']],learn:[['Homework from a photo','📷'],['Explain it simply','Explain fractions simply, with a picture'],['Test me','Ask me 5 questions on the Indian Constitution, one at a time'],['Plan my studies','Make a 2-week study plan for my Class 10 Science exam']],teach:[['Question paper','Class 7 Science question paper on Heat, 20 marks, with answer key'],['Worksheet','Class 3 worksheet on plants, with a drawing to label'],['Lesson plan','40-minute lesson plan on the water cycle for Class 6'],['Report card remarks','10 report card remarks for a hard-working but shy student']]};
 function welcome(){const h=new Date(Date.now()+5.5*3600e3).getUTCHours(),n=profName().split(' ')[0],hi=h<4?'Namaste':h<12?'Suprabhat':h<17?'Namaste':'Shubh sandhya';
  return `<div class="vx-hello"><span class="vx-lamp">${ICONL}</span><h1>${hi}${cloudMode&&n?', '+esc(n):''}</h1><p>${teachOn()?'I set papers with answer keys, plan lessons and read your textbook pages.':askOn()?'I think through hard problems, read photos and PDFs, draw, make maps and search the web.':'I explain step by step, read your homework photo and test you with new questions.'}</p><div class="vx-try">${TRY[curMode()].map(([t,q])=>`<button type="button" data-vxq="${esc(q)}"><b>${esc(t)}</b><span>${q==='📷'?'Take a photo or choose a PDF':esc(q)}</span></button>`).join('')}</div>${teachOn()?`<p class="vmsc"><button type="button" id="vmSc">${(()=>{let v='';try{v=localStorage.getItem('vv2-school')||''}catch(e){}return v?'School on printouts: '+esc(v)+' (change)':'Add your school name for printouts'})()}</button></p>`:''}</div>`}
 // the big entry points of the home page lead to Vina's page; the small box stays for help in the middle of a lesson or a test
 function toPage(o){o=o||{};if(o.mode){try{localStorage.setItem('vv2-vm-picked','1')}catch(e){}if(!busy&&curMode()!==o.mode){hist=[];newId();save()}mode=o.mode;try{localStorage.setItem('vv2-vm-mode',mode)}catch(e){}}
  if(o.text){try{sessionStorage.setItem('vv2-vm-pend',JSON.stringify({text:o.text,send:!!o.send}))}catch(e){}}location.href='/vina-ai/'}
 // photo buttons of the home page: choose the photo here, then go to Vina's page with it
 function camPage(m){const f=document.createElement('input');f.type='file';f.accept='image/*,application/pdf';f.onchange=async()=>{if(!f.files[0])return;photo=null;await addPhoto(f.files[0]);if(!photo)return;
   try{sessionStorage.setItem('vv2-vm-photo',JSON.stringify(photo.pdf?photo:{full:photo.full,thumb:photo.thumb}))}catch(e){return openWith({mode:m})}toPage({mode:m})};f.click()}
 const OV=[['reader','rdTitle'],['gt','gtT'],['kp','kpT']];
 function context(){for(const [id,t] of OV){const e=document.getElementById(id);if(e&&!e.hidden){const ti=document.getElementById(t),where=(ti?ti.textContent:'').trim().slice(0,120);
   let tx=(e.innerText||'').replace(/\n{3,}/g,'\n\n').trim();tx=tx.replace(/^←\s*Back\s*/,'');if(where)tx=tx.replace(where,'').trim();return {where:where||id,text:tx.slice(0,3000)}}}
  return {where:'Vidyavana home page',text:''}}
 // answers: **bold**, "- " lists, "1. " steps and LaTeX maths (\( \) and \[ \]) drawn with KaTeX
 // drawings arrive as SVG between <<<SVG and SVG>>>: only safe shape elements are kept (no scripts, links or images)
 const SVG_OK=new Set(['svg','g','path','circle','ellipse','rect','line','polyline','polygon','text','tspan','title','desc','defs','lineargradient','radialgradient','stop']);
 function cleanSvg(src){try{const d=new DOMParser().parseFromString(src,'image/svg+xml'),r=d.documentElement;if(!r||r.nodeName.toLowerCase()!=='svg'||d.querySelector('parsererror'))return '';
   const walk=n=>{[...n.children].forEach(c=>{if(!SVG_OK.has(c.nodeName.toLowerCase())){c.remove();return}
     [...c.attributes].forEach(a=>{const k=a.name.toLowerCase(),v=a.value;if(k.startsWith('on')||k==='style'&&/url\(|expression|@import/i.test(v)||/href$/.test(k)&&!/^#/.test(v)||/^(javascript|data):/i.test(v.trim()))c.removeAttribute(a.name)});walk(c)})};
   [...r.attributes].forEach(a=>{if(/^on/i.test(a.name))r.removeAttribute(a.name)});walk(r);
   if(!r.getAttribute('viewBox')){const W=parseFloat(r.getAttribute('width'))||800,H=parseFloat(r.getAttribute('height'))||600;r.setAttribute('viewBox',`0 0 ${W} ${H}`)}
   r.removeAttribute('width');r.removeAttribute('height');r.setAttribute('role','img');return new XMLSerializer().serializeToString(r)}catch(e){return ''}}
 function svgParts(t){const out=[];String(t).replace(/(?:^|\n)[ \t]*<<<SVG[ \t]*\n([\s\S]*?)(?:\n[ \t]*SVG>>>|$)/g,(_,x)=>{const m=x.match(/<svg[\s\S]*<\/svg>/i);out.push(m?(cleanSvg(m[0])||cleanSvg(m[0].replace(/&(?!#?\w+;)/g,'&amp;'))):'');return ''});return out}

 // maps: Vina cannot see a map, so place and route questions get a button that opens the real route in Google Maps
 const MAPQ={test:t=>/\b(route (?:to|from)|directions? (?:to|from)|how (?:do i|can i|to|should i) (?:go|reach|get|travel) (?:to|from)|how far is|distance (?:from|between)|km from|near me|map of|(?:draw|make|show|sketch)\b[^.?!]{0,30}\bmap|(?:mark|locate|highlight|pinpoint|find|list|show)\s+\S[^.?!]{0,60}\s(?:in|within|near|around)\s+\S+|boundary of|(?:village|town|city|ward) (?:boundary|border))\b/i.test(t)||/(सीमा|हद्द|तालुक्यातील|जिल्ह्यातील|शहरातील|मधील|तालुका के|जिले के).{0,30}(शाळा|बँक|मंदिर|देवळ|हॉस्पिटल|रुग्णालय|स्कूल|एटीएम|पेट्रोल|दुकान)|(शाळा|बँक|मंदिर|हॉस्पिटल|स्कूल).{0,20}(जवळ|पास|लागीं)/.test(t)||/(नकाशा|नक्शा|कसे जायचे|कशें वचप|कसो वचप|कैसे जाएं|कैसे पहुंचे|कितनी दूर|किती दूर|मार्ग)/.test(t)};
 function mapGuess(t){t=String(t||'').replace(/[?.!]+$/,'').trim();if(/\b(all|every|list of|near me|nearby|boundary|border|outline)\b|सीमा|हद्द|सर्व|सगळ्या|सभी|जवळ|पास|लागीं|तालुक्यातील|जिल्ह्यातील|शहरातील|मधील|तालुका के|जिले के/i.test(t)||/\b(?:find|list|show)\s+\S.*\s(?:in|near|around)\s/i.test(t))return {ask:t};let m=t.match(/\b(?:mark|locate|highlight|pinpoint|show)\s+(?:the\s+)?(.+?)\s+(?:village\s+|town\s+|city\s+)?(?:in|within|on(?: the)? map of)\s+(.+?)(?:\s+(?:taluka|taluk|tehsil|district|state|on (?:a|the) map|map))*$/i);if(m)return {mark:m[1].replace(/\s+(village|town|city)$/i,'')+', '+m[2],in:m[2]};m=t.match(/\bmap of\s+(?:the\s+)?(.+?)(?:\s+(?:village|town|city|area|for .*))?$/i)||t.match(/^(.+?)\s+(?:village\s+)?(?:चा|ची|चो|का|की)?\s*(?:नकाशा|नक्शा)/);if(m)return {draw:m[1].replace(/^(a|the)\s+/i,'').replace(/\s*(गावाचा|गावाची|गावाचो|गावचो|गांव का|गाँव का|गावाचें|चा|ची|चो|का|की)\s*$/,'').trim()};m=t.match(/from\s+(.+?)\s+to\s+(.+)$/i);if(m)return {from:m[1],to:m[2]};
  m=t.match(/(?:to|reach|go to|get to)\s+(.+?)\s+from\s+(.+)$/i);if(m)return {to:m[1],from:m[2]};m=t.match(/^(.+?)\s+to\s+(.+?)(?:\s+(?:route|distance|by\s+\w+))?$/i);if(m&&m[1].split(' ').length<=4)return {from:m[1],to:m[2]};return {q:t.slice(0,120)}}
 function mapBtn(o){if(!o)return '';if(o.ask||o.find||o.outline){const sp=esc(JSON.stringify({find:o.find||'',label:o.label||'',outline:o.outline||'',in:o.in||''}));return `<div class="vmmap"><div class="vmmapb"><button type="button" class="vmmapgo" data-mapask="${esc(o.ask||'')}" data-spec="${o.ask?'':sp}">${o.outline?'🗺️ Mark the '+esc(o.outline.split(',')[0])+' boundary':'📍 Show '+(o.label?esc(o.label.toLowerCase()):'them')+' on a map'}</button></div><span>Drawn from real map data, with a numbered list you can download.</span></div>`}
  const e=encodeURIComponent,pl=o.mark||o.draw||o.q,u=o.to?`https://www.google.com/maps/dir/?api=1&destination=${e(o.to)}${o.from?'&origin='+e(o.from):''}`:`https://www.google.com/maps/search/?api=1&query=${e(pl)}`;
  const emb=o.to?(o.from?`https://maps.google.com/maps?saddr=${e(o.from)}&daddr=${e(o.to)}&output=embed&hl=en`:''):`https://maps.google.com/maps?q=${e(pl)}&z=14&output=embed&hl=en`;
  return `<div class="vmmap">${emb?`<div class="vmmapf"><iframe src="${esc(emb)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map of ${esc(o.to||pl)}" allowfullscreen></iframe></div>`:''}<div class="vmmapb"><a href="${esc(u)}" target="_blank" rel="noopener">📍 Open in Google Maps</a>${o.to?'':o.mark?`<button type="button" data-mapd="${esc(pl)}" data-in="${esc(o.in||'')}">📍 Mark it on a map of ${esc((o.in||'the area').split(',')[0])}</button>`:`<button type="button" data-mapd="${esc(pl)}">🗺️ Draw a proper map</button>`}</div><span>${o.to?(o.from?esc(o.from)+' → ':'Your location → ')+esc(o.to)+'<br>See the exact route, distance and time on the live map.':esc(pl)+'<br>A real map: zoom in, or draw a clean printable map with a legend.'}</span></div>`}
 function md(t){const keep=[],pics=[],mz=[],codes=[];t=String(t).replace(/```[^\n]*\n([\s\S]*?)(?:```|$)/g,(_,c)=>{codes.push(c.replace(/\n$/,''));return '\n\u0003'+(codes.length-1)+'\u0003\n'}).replace(/\n?<<<SRC[\s\S]*?(>>>|$)/g,'').replace(/\n?<<<NEXT[\s\S]*$/,'').replace(/\n?<<<MAP[^\n]*?(>>>|$)/g,'').replace(/<<<CLASS[^\n]*?(>>>|$)/g,'').replace(/<<<MATCH\s*([0-9+\-−=\s]{3,24}?)\s*\|\s*([1-9])\s*>>>/g,(_,e,n)=>{mz.push([e.replace(/\s+/g,''),n]);return '\n\u0002'+(mz.length-1)+'\u0002\n'}).replace(/<<<MATCH[^>\n]*$/,'').replace(/(?:^|\n)[ \t]*<<<SVG[ \t]*\n([\s\S]*?)(?:\n[ \t]*SVG>>>|$)/g,(_,x)=>{const m=x.match(/<svg[\s\S]*<\/svg>/i),c=m?(cleanSvg(m[0])||cleanSvg(m[0].replace(/&(?!#?\w+;)/g,'&amp;'))||'!'):'';pics.push(c);return '\n\u0001'+(pics.length-1)+'\u0001\n'}).replace(/\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)/g,m=>{keep.push(m);return '\u0000'+(keep.length-1)+'\u0000'});
  const L=esc(t).replace(/&amp;nbsp;/g,' ').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').split('\n');let h='',ls='';
  const endL=()=>{if(ls){h+='</'+ls+'>';ls=''}};
  const isRow=l=>/^\s*\|.*\|\s*$/.test(l),isSep=l=>/^\s*\|?(\s*:?-{2,}:?\s*\|)+\s*(:?-{2,}:?\s*)?$/.test(l),cells=l=>l.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(c=>c.trim());
  for(let i=0;i<L.length;i++){const l=L[i],tl=l.trim();if(tl==='&lt;&lt;&lt;DOC'){endL();h+='<div class="vmdoc">';continue}if(tl==='DOC&gt;&gt;&gt;'){endL();h+='</div>';continue}
   if(isRow(l)){const rows=[];let hd=null;for(;i<L.length&&isRow(L[i]);i++){if(isSep(L[i])){if(rows.length===1&&!hd)hd=rows.pop()}else rows.push(cells(L[i]))}i--;endL();
    if(hd||rows.length){const w=Math.max(hd?hd.length:0,...rows.map(r=>r.length)),pad=r=>r.concat(Array(Math.max(0,w-r.length)).fill(''));
     h+='<div class="vmtbl"><table>'+(hd?'<thead><tr>'+pad(hd).map(c=>'<th>'+c+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+rows.map(r=>'<tr>'+pad(r).map(c=>'<td>'+c.replace(/&lt;br\s*\/?&gt;/gi,'<br>')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}continue}
   {const hd=l.match(/^\s*#{1,6}\s+(.*)/);if(hd){endL();h+='<p><b>'+hd[1].replace(/<\/?b>/g,'').replace(/\s*#+\s*$/,'')+'</b></p>';continue}}
   let m=l.match(/^\s*[-•*]\s+(.*)/),n=l.match(/^\s*(\d+)[.)]\s+(.*)/);
   if(m||n){const tag=m?'ul':'ol';if(ls!==tag){endL();h+='<'+tag+(n&&n[1]!=='1'?' start="'+(+n[1])+'"':'')+'>';ls=tag}h+='<li>'+(m?m[1]:n[2])+'</li>'}
   else{endL();if(l.trim())h+='<p>'+l+'</p>'}}endL();
  h=h.replace(/`([^`\n]{1,80})`/g,'<code class="vmic">$1</code>').replace(/<p>\u0003(\d+)\u0003<\/p>/g,(_,k)=>`<div class="vmcode"><button type="button" data-cc="1">Copy code</button><pre><code>${esc(codes[+k]||'')}</code></pre></div>`);
  return h.replace(/<p>\u0002(\d+)\u0002<\/p>/g,(_,i)=>`<div class="mpz" data-eq="${esc(mz[+i][0])}" data-n="${mz[+i][1]}"></div>`).replace(/<p>\u0001(\d+)\u0001<\/p>/g,(_,i)=>pics[+i]==='!'?'<p class="vmdraw">🎨 This picture did not finish. Please ask again.</p>':pics[+i]?`<div class="vmsvg" data-svgz>${pics[+i]}<button type="button" class="vmsz" aria-label="Open the picture full size"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>Enlarge</button></div>`:'<p class="vmdraw">🎨 Drawing your picture… this can take a minute.</p>').replace(/\u0000(\d+)\u0000/g,(_,i)=>esc(keep[+i]))}
 let kx=null;function katexLoad(){if(kx)return kx;const css=document.createElement('link');css.rel='stylesheet';css.href='vendor/katex/katex.min.css';document.head.appendChild(css);
  kx=new Promise((res,rej)=>{const a=document.createElement('script');a.src='vendor/katex/katex.min.js';a.onload=()=>{const b=document.createElement('script');b.src='vendor/katex/auto-render.min.js';b.onload=res;b.onerror=rej;document.head.appendChild(b)};a.onerror=rej;document.head.appendChild(a)});return kx}
 function maths(el){if(!el||!/\\\(|\\\[/.test(el.textContent))return;katexLoad().then(()=>{try{window.renderMathInElement(el,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false})}catch(e){}}).catch(()=>{})}
 const clsNow=()=>{try{const p=JSON.parse(localStorage.getItem('vv2-prof'))||{};if(/^Adult/.test(p.grp||'')&&p.std!=='College')return {std:'',board:''};return {std:String(p.std||'').slice(0,30),board:String(p.board||'').slice(0,40)}}catch(e){return {}}};
// Vina notices the learner's class or board from the chat ("I'm in 7th, CBSE") and saves it, so nobody has to fill a form
const autoClass=raw=>{try{if(grpNow()==='a')return;const g=k=>{const m=String(raw).match(new RegExp(k+'\\s*=\\s*([^;>]+)','i'));return m?m[1].trim():''};let st=g('std'),bd=g('board');
  const n=st.match(/\d{1,2}/);st=/nursery|kg|lkg|ukg/i.test(st)?'Nursery / KG':/college|degree|university/i.test(st)?'College':n&&+n[0]>=1&&+n[0]<=12?'Std '+(+n[0]):'';
  bd=/cbse|ncert/i.test(bd)?'CBSE':/icse|isc/i.test(bd)?'ICSE / ISC':/goa|gbshse/i.test(bd)?'Goa Board':/maharashtra|msbshse/i.test(bd)?'Maharashtra State Board':/karnataka/i.test(bd)?'Karnataka State Board':/\bib\b|igcse|cambridge/i.test(bd)?'IB / IGCSE':/state/i.test(bd)?'Other state board':'';
  if(!st&&!bd)return;const p=JSON.parse(localStorage.getItem('vv2-prof'))||{};const nx={std:st||p.std||'',board:bd||p.board||''};if(nx.std===(p.std||'')&&nx.board===(p.board||''))return;
  localStorage.setItem('vv2-prof',JSON.stringify(Object.assign(p,nx)));if(window.VV_ACCOUNT&&VV_ACCOUNT.setClass)VV_ACCOUNT.setClass(nx).catch(()=>{})}catch(e){}};
const grpNow=()=>{try{const g=(JSON.parse(localStorage.getItem('vv2-prof'))||{}).grp||'';return /^Child/.test(g)?'c':/^Teen/.test(g)?'t':/^Adult/.test(g)?'a':''}catch(e){return ''}};
 const modes=()=>[['ask','💬','General','Ask anything, get direct answers'],['learn','📚','Student','Step-by-step teaching with practice'],...(grpNow()==='a'?[['teach','🧑‍🏫','Teacher','Papers, worksheets and lesson plans']]:[])];
 function modeCtl(){const M=modes(),c=M.find(x=>x[0]===curMode())||M[0];return `<div class="vmmd"><button type="button" id="vmMd" aria-haspopup="true" aria-expanded="false" aria-label="Mode: ${c[2]}. Change mode">${c[2]}<i aria-hidden="true"></i></button><div class="vmmdm" id="vmMdM" role="menu" hidden>${M.map(([k,i,t,d])=>`<button type="button" role="menuitemradio" aria-checked="${curMode()===k}" data-md="${k}" class="${curMode()===k?'on':''}"><b>${i} ${t}</b><small>${d}</small></button>`).join('')}</div></div>`}
 const headVP=chat=>`<div class="vx-bar"><button type="button" class="vx-ib" data-vxm="1" aria-label="Open menu: your chats">${vi('menu')}</button><b class="vx-name">${ICON}${esc(NM)} AI</b>${chat?`<button type="button" class="vx-ib" id="vmNew" aria-label="New chat">${vi('pen')}</button>`:''}<button type="button" class="vx-ib vx-sh" data-vvs data-su="/vina-ai/?utm_source=share" data-st="Try Vina AI on Vidyavana. She thinks through hard problems, reads photos and PDFs, draws maps and searches the web." aria-label="Share Vina AI"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3"/></svg></button><button type="button" id="vmX" hidden></button></div>`;
 function head(chat){if(VP)return headVP(chat);return `<div class="vmh">${ICON}<div class="vmt1"><b>${esc(NM)} AI</b><small>by Vidyavana</small></div>${chat?'<div class="vmh2">'+(()=>{const M=[['ask','💬','General','Ask anything, get direct answers'],['learn','📚','Student','Step-by-step teaching with practice'],...(grpNow()==='a'?[['teach','🧑‍🏫','Teacher','Papers, worksheets and lesson plans']]:[])],c=M.find(x=>x[0]===curMode())||M[0];
  return `<div class="vmmd"><button type="button" id="vmMd" aria-haspopup="true" aria-expanded="false" aria-label="Mode: ${c[2]}. Change mode">${c[1]} ${c[2]}<i aria-hidden="true"></i></button><div class="vmmdm" id="vmMdM" role="menu" hidden>${M.map(([k,i,t,d])=>`<button type="button" role="menuitemradio" aria-checked="${curMode()===k}" data-md="${k}" class="${curMode()===k?'on':''}"><b>${i} ${t}</b><small>${d}</small></button>`).join('')}</div></div>`})():''}${chat?(canKeep()?'<button class="vhb" type="button" id="vmHi">Chat history</button>':'')+'<button class="vhb" type="button" id="vmNew">New chat</button></div>':''}<a class="vhx vhg" href="/vina-ai/" aria-label="Open ${esc(NM)} on a full page">${vi('grow')}</a><button class="vhx" type="button" id="vmX" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`}
 function close(){micStop();if(VP)return;sh.hidden=true;document.body.style.overflow='';const t=back&&!/^(INPUT|TEXTAREA)$/.test(back.tagName)&&back.isConnected?back:null;if(t&&t.focus)t.focus({preventScroll:true});else if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}
 if(!VP)sh.addEventListener('click',e=>{if(e.target===sh)close()});sh.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
 // sign in from inside Vina: remember the chat and the unsent question, and come back to them after the page reloads
 function signIn(){const q=inn.querySelector('#vmQ');let d=q&&q.value.trim()||'';if(!d){const u=[...hist].reverse().find(m=>m.role==='user');if(u&&hist[hist.length-1]===u)d=u.content}
  try{sessionStorage.setItem('vv2-resume',JSON.stringify({at:Date.now(),d:d.slice(0,4000)}))}catch(e){}close();try{vvStat('signin-open')}catch(e){}window.VV_SIGNIN_FOR='vina';window.VV_ACCOUNT&&VV_ACCOUNT.open();
  // if the sign-in sheet is closed without signing in, go straight back to the same chat with the question kept
  let seen=false;const t0=Date.now(),w=setInterval(()=>{const a=document.getElementById('acct');if(!a){if(Date.now()-t0>20000)clearInterval(w);return}if(!a.hidden)seen=true;else if(seen){clearInterval(w);window.VV_SIGNIN_FOR='';if(!cloudMode){try{sessionStorage.removeItem('vv2-resume')}catch(e){}openWith({text:d})}}if(Date.now()-t0>600000)clearInterval(w)},300)}
 (async()=>{let r=null;try{r=JSON.parse(sessionStorage.getItem('vv2-resume')||'null')}catch(e){}if(!r||Date.now()-r.at>15*60e3)return;
  try{await window.VV_CLOUD_READY}catch(e){}await new Promise(x=>setTimeout(x,700));if(!cloudMode)return;if(!VP&&!inLesson()){location.href='/vina-ai/';return}
  try{sessionStorage.removeItem('vv2-resume')}catch(e){}hist=hist.filter(m=>!(m.role==='user'&&m===hist[hist.length-1]&&m.content===r.d));openWith({text:r.d||''})})();
 function wall(why){inn.innerHTML=head()+`<div class="vmw"><p style="font-size:42px;margin:0">🪔</p>${why==='guest'?`<h3>Enjoying ${esc(NM)}?</h3><p>You have used today’s free guest questions. Sign in free (it takes a few seconds with Google) for 10 answers a day, 5 best answers a month, and to keep your chats.</p><button type="button" id="vmIn2">Sign in free</button></div>`:`<h3>Sign in to ask ${esc(NM)}</h3><p>${esc(NM)} is the Vidyavana AI. It explains things in simple words. It helps with school homework in every subject, even from a photo, and answers everyday questions for the whole family, from writing a letter to explaining the Gita. It is free for signed-in families, with a parent's permission.</p><button type="button" id="vmIn2">Sign in free</button></div>`}`;
  inn.querySelector('#vmX').onclick=close;inn.querySelector('#vmIn2').onclick=()=>signIn()}
 const inLesson=()=>context().where!=='Vidyavana home page';
 const PRO=['Write a leave application','Estimate cement and steel for a 10×12 ft slab','Make a GST invoice for my shop','Patient leaflet on dengue in Marathi','Draft an RTI application','Fertiliser plan for 1 acre of paddy','Monthly household budget','Explain EMI on a ₹5 lakh loan','UPSC notes on the Indian Constitution'],pick3=a=>{const o=[...a].sort(()=>Math.random()-.5);return o.slice(0,3)};let proPick=null,lvOpen=false;
 const START=()=>askOn()?(grpNow()==='a'?(proPick=proPick||pick3(PRO)):grpNow()===''?['Why is the sky blue?',(proPick=proPick||pick3(PRO))[0],'Fun facts about space']:['Why is the sky blue?','Write a birthday wish','Fun facts about space']):teachOn()?['Make a worksheet','Lesson plan for a topic','Question paper with answer key','Report card remarks']:inLesson()?['Explain this page simply','Give me an example','Quiz me on this']:['📷 Help with a homework photo','Explain fractions simply','Tell me a Panchatantra story'];
 const NEXT_T=['Add an answer key','Make it easier','Make it harder','Turn it into MCQs'];
 const NEXT_A=['Make it shorter','Add more detail','Translate to Hindi'];
 const MAXQ=4000;
 const NEXT_Q=['Explain more simply','Give an example','Say it in Hindi'];
 const LVL=[['c','🧒 a child'],['s','🎒 a student'],['a','🧑 an adult'],['e','🎓 an expert']];
 const NEXT=['Explain it more simply','📐 Show it with a diagram','Give me a practice question'];
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 function chat(){const c=context();
  if(VP)inn.innerHTML=head(1)+`<div class="vml" id="vmL" aria-live="polite"></div><div class="vx-dock"><div class="vmc" id="vmC"></div><div class="vmp" id="vmP" hidden></div>
  <form class="vmf" id="vmF"><input type="file" id="vmFile" accept="image/*,application/pdf" hidden><input type="file" id="vmCap" accept="image/*" capture="environment" hidden><input type="file" id="vmPdf" accept="application/pdf" hidden><div class="vmpick" id="vmPick" hidden role="menu"><button type="button" role="menuitem" data-pk="cap">📷 Take a photo</button><button type="button" role="menuitem" data-pk="gal">🖼️ Choose from gallery</button><button type="button" role="menuitem" data-pk="pdf">📄 Choose a PDF</button></div><label for="vmQ" class="vx-sr">Your question</label><textarea id="vmQ" rows="1" placeholder="${esc(teachOn()?'Tell me the class, subject and topic':askOn()?'Ask '+NM+' AI anything':'Ask a question')}"></textarea>
  <div class="vx-row"><button type="button" class="ic" id="vmCam" aria-label="Add a photo or a PDF">${CAM}</button>${SR?`<button type="button" class="ic" id="vmMic" aria-label="Speak your question">${MIC}</button>`:''}${modeCtl()}<div class="vmn" id="vmN"></div><button class="go" id="vmS" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></div></form><p class="vx-fine">${esc(NM)} is an AI and can make mistakes. Check anything important, and never share personal details.</p></div>`;
  else inn.innerHTML=head(1)+`${(()=>{let n='';try{n=(JSON.parse(localStorage.getItem('vv2-prof'))||{}).name||''}catch(e){}return cloudMode&&n?`<p class="vmai vmwho">Asking as <b>${esc(n)}</b> <button type="button" id="vmWho">Change</button> · ${esc(NM)} is an AI. Never share personal details.</p>`:!cloudMode?`<p class="vmai vmwho"><button type="button" id="vmSI">Sign in</button> to save chats · ${esc(NM)} can make mistakes.</p>`:`<p class="vmai">${esc(NM)} is an AI, not a person, and can make mistakes. Never share personal details.</p>`})()}<div class="vml" id="vmL" aria-live="polite"></div><div class="vmc" id="vmC"></div><div class="vmp" id="vmP" hidden></div><p class="vmn" id="vmN"></p>
  <form class="vmf" id="vmF"><input type="file" id="vmFile" accept="image/*,application/pdf" hidden><input type="file" id="vmCap" accept="image/*" capture="environment" hidden><input type="file" id="vmPdf" accept="application/pdf" hidden><div class="vmpick" id="vmPick" hidden role="menu"><button type="button" role="menuitem" data-pk="cap">📷 Take a photo</button><button type="button" role="menuitem" data-pk="gal">🖼️ Choose from gallery</button><button type="button" role="menuitem" data-pk="pdf">📄 Choose a PDF</button></div><button type="button" class="ic" id="vmCam" aria-label="Add a photo of your homework">${CAM}</button>${SR?`<button type="button" class="ic" id="vmMic" aria-label="Speak your question">${MIC}</button>`:''}
  <label for="vmQ" style="position:absolute;left:-9999px">Your question</label><textarea id="vmQ" rows="2" placeholder="${esc(teachOn()?'e.g. Class 6 worksheet on plants':askOn()?'Ask anything, or give me a task…':'Ask a question…')}"></textarea><button class="go" id="vmS" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form>`;
  inn.querySelector('#vmX').onclick=close;
  inn.querySelector('#vmNew').onclick=()=>{if(busy)return;hist=[];newId();photo=null;save();chat()};const hi=inn.querySelector('#vmHi');if(hi)hi.onclick=past;
  {const mb=inn.querySelector('#vmMd'),mm=inn.querySelector('#vmMdM');if(mb&&mm){mb.onclick=e=>{e.stopPropagation();mm.hidden=!mm.hidden;mb.setAttribute('aria-expanded',String(!mm.hidden));if(!mm.hidden){const off=ev=>{if(!mm.contains(ev.target)&&ev.target!==mb){mm.hidden=true;mb.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',off,true)}};setTimeout(()=>document.addEventListener('pointerdown',off,true),0)}}}}
  inn.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{if(busy||curMode()===b.dataset.md)return;mode=b.dataset.md;try{localStorage.setItem('vv2-vm-mode',mode)}catch(e){}toast(MTAG[mode]+' is on. Your chat stays here.');chat()});
  const q=inn.querySelector('#vmQ');q.addEventListener('input',()=>{q.style.height='auto';q.style.height=Math.min(Math.round(innerHeight*.35),q.scrollHeight)+'px';let k=inn.querySelector('#vmCt');const n=q.value.length;if(n>MAXQ*.75){if(!k){k=document.createElement('span');k.id='vmCt';k.className='vmct';q.after(k)}k.textContent=`${n.toLocaleString('en-IN')} / ${MAXQ.toLocaleString('en-IN')}`;k.classList.toggle('over',n>MAXQ)}else if(k)k.remove()});
  q.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();inn.querySelector('#vmF').requestSubmit()}});
  inn.querySelector('#vmF').onsubmit=e=>{e.preventDefault();if(busy){if(abortC)abortC.abort();return}ask(q.value)};
  const wh=inn.querySelector('#vmWho');if(wh)wh.onclick=()=>{close();window.VV_ACCOUNT&&VV_ACCOUNT.open()};
  const si=inn.querySelector('#vmSI');if(si)si.onclick=()=>signIn();
  if(VP)inn.querySelectorAll('[data-vxm]').forEach(b=>b.onclick=()=>{if(wide())sh.classList.remove('vx-shut');else sideOpen(true)});
  const f=inn.querySelector('#vmFile'),fc=inn.querySelector('#vmCap'),fp=inn.querySelector('#vmPdf'),pk=inn.querySelector('#vmPick'),cb=inn.querySelector('#vmCam');
  // phones: let the learner choose camera or gallery (some phones show only the gallery for a plain file picker)
  cb.onclick=e=>{if(!matchMedia('(pointer:coarse)').matches){f.click();return}pk.hidden=!pk.hidden;if(!pk.hidden){cb.setAttribute('aria-expanded','true');const off=ev=>{if(!pk.contains(ev.target)&&ev.target!==cb&&!cb.contains(ev.target)){pk.hidden=true;cb.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',off,true)}};setTimeout(()=>document.addEventListener('pointerdown',off,true),0)}};
  pk.onclick=e=>{const b=e.target.closest('[data-pk]');if(!b)return;pk.hidden=true;cb.setAttribute('aria-expanded','false');(b.dataset.pk==='cap'?fc:b.dataset.pk==='pdf'?fp:f).click()};
  [f,fc,fp].forEach(i=>i.onchange=()=>{const x=i.files&&i.files[0];i.value='';if(x)addPhoto(x)});
  const mic=inn.querySelector('#vmMic');if(mic)mic.onclick=()=>rec?micStop():micStart();
  draw();drawPhoto();if(!matchMedia('(pointer:coarse)').matches)q.focus()}
 function bubbles(){const L=[];if(!hist.length)L.push(VP?welcome():`<div class="vmm a"><p>🙏 Namaste! I am ${esc(NM)} AI. Ask me anything: school homework in any subject (you can even send a photo of the question), writing a letter, general knowledge, or the Gita and the great stories of India.</p></div>`);
  if(!VP&&!hist.length&&askOn())L[0]=`<div class="vmm a"><p>🙏 Namaste! Ask me anything, or give me a task: write a letter or email, explain something, plan a trip or a budget, compare options, summarise a long text, or solve a problem from your work. Add a photo if it helps.</p></div>`;
  if(!VP&&!hist.length&&teachOn())L[0]=`<div class="vmm a"><p>🙏 Namaste! Teacher mode is on. I can make worksheets, question papers with answer keys, lesson plans, activities and report-card remarks for any class and board. Tell me the class, subject and topic, or send a photo of a textbook page.</p><p class="vmsc"><button type="button" id="vmSc">${(()=>{let v='';try{v=localStorage.getItem('vv2-school')||''}catch(e){}return v?'School on printouts: '+esc(v)+' (change)':'Add your school name for printouts'})()}</button></p></div>`;
  hist.forEach((m,i)=>{if(m.role==='user')L.push(`<div class="vmm u">${m.img?`<button type="button" class="vmzb" data-zoom="${i}" aria-label="Open your photo full size"><img src="${m.img}" alt="Your photo"></button>`:m.pdf?`<span class="vmpdf">📄 ${esc(m.pdf)}</span><br>`:m.ph?'📷 ':''}${m.q?`<span class="vmqq">“${esc(m.q)}”</span>${esc(m.qt||'')}`:esc(m.content)}</div>`);
   else if(m.err&&m.gx)L.push(gxCard());
   else if(m.err&&/^You have used today’s \d+ answers/.test(m.content))L.push(`<div class="vmm vmrest" role="status"><b>That is all for today</b><p>${esc(m.content)}</p>${PL&&PL.bestLeft>0?'<p class="vmrl"><button type="button" class="btn" data-ub="1">Use a best answer</button></p>':''}<p>These have no limit:</p><p class="vmrl"><a class="btn${PL&&PL.bestLeft>0?' ghost':''}" href="/practice/">Practise for an exam</a><a class="btn ghost" href="/library/">Read in the Library</a></p></div>`);
   else if(m.err&&/could not answer just now|resting/.test(m.content))L.push(`<div class="vmm vmrest" role="status"><b>🪔 ${NM} is resting</b><p>${/tomorrow/.test(m.content)?'She has had a very busy day. Please come back tomorrow morning.':'She cannot answer right now. Please come back a little later; your question is still in the box below.'}</p><p>Until then, everything here works:</p><p class="vmrl"><a class="btn" href="/practice/">Practise for an exam</a><a class="btn ghost" href="/library/">Read in the Library</a></p></div>`);
   else if(m.err)L.push(`<div class="vmm e">${esc(m.content)}${i===hist.length-1&&!busy&&hist[i-1]&&hist[i-1].role==='user'&&!hist[i-1].ph?`<div class="vmt"><button type="button" data-rg="${i}">↻ Try again</button></div>`:''}</div>`);
   else L.push(`<div class="vmm a" data-i="${i}">${MTAG[m.md]?`<span class="vmtag">${MTAG[m.md]}</span>`:''}${m.live&&!m.content.trim()?'<span class="vmdots"><i></i><i></i><i></i></span>':md(m.content)}${m.live?'':m.map?mapBtn(m.map):(hist[i-1]&&hist[i-1].role==='user'&&MAPQ.test(hist[i-1].qt||hist[i-1].content)&&!hist[i-1].ph?mapBtn(mapGuess(hist[i-1].qt||hist[i-1].content)):'')}${m.src&&m.src.length?`<p class="vmsrc"><b>Sources:</b> ${m.src.map(z=>`<a href="${esc(z.u)}" target="_blank" rel="noopener nofollow">${esc(z.t||new URL(z.u).hostname)}</a>`).join(' · ')}</p>`:''}${m.live||!m.kind?'':kindLine(m,i)}${m.live?'':`<div class="vmt">${/<<<SVG/.test(m.content)?'':`<button type="button" data-cp="${i}">Copy</button>`}${ttsOff?'':`<button type="button" data-ls="${i}" class="${lsI===i?'on':''}">${lsI===i?(lsLoad?'⏳ Getting voice…':'■ Stop'):'🔊 Listen'}</button>`}<button type="button" data-sh="${i}">Share</button><button type="button" data-pr="${i}">Print / Save PDF</button>${/^\s*\|.*\|\s*$/m.test(m.content)?`<button type="button" data-xl="${i}">Download Excel</button>`:''}${/<<<DOC/.test(m.content)?`<button type="button" data-wd="${i}">Download Word</button>`:''}${/<<<SVG/.test(m.content)?`<button type="button" data-dl="${i}">Download picture</button>`:''}${/answer key|answers?\s*:/i.test(m.content)?`<button type="button" data-pq="${i}">Print without answers</button>`:''}${i===hist.length-1&&!busy&&hist[i-1]&&hist[i-1].role==='user'&&!hist[i-1].ph?`<button type="button" data-rg="${i}">↻ Try again</button><button type="button" data-ed="${i}">✏️ Edit question</button>`:''}<button type="button" data-r="${i}">Report this answer</button></div>`}</div>`)});
  if(busy&&!(hist.length&&hist[hist.length-1].live))L.push(`<div class="vmm a vmdots" aria-label="${esc(NM)} is thinking"><i></i><i></i><i></i></div>`);
  if(!busy&&gxToday()&&!hist.some(m=>m.gx))L.push(gxCard());
  return L.join('')}
 // print or save as PDF: a clean A4 page (question papers, worksheets, notes) with maths drawn properly
 // print or save as PDF: prints a clean A4 page of this answer (question papers, worksheets, notes) right from this page
 const docOnly=t=>{const m=String(t).match(/(?:^|\n)[ \t]*<<<DOC[ \t]*\n([\s\S]*?)(?:\n[ \t]*DOC>>>|$)/);if(m)return m[1].trim();
  // older answers without markers: drop a short chatty line before the title and friendly offers at the end
  let L=String(t).replace(/^[ \t]*(<<<DOC|DOC>>>)[ \t]*$/gm,'').trim().split('\n');const ti=L.findIndex(l=>/^\s*\*\*/.test(l));if(ti>0&&ti<=3)L=L.slice(ti);
  const chat=/^\s*(tell me|let me know|would you like|shall i|do you want|if you (want|would|need|like)|i (have|’ve|'ve) assumed|i can also|happy to)/i;while(L.length>1&&(chat.test(L[L.length-1])||!L[L.length-1].trim()))L.pop();
  return L.join('\n').trim()};
 // Download a table as a real Excel file (.xlsx), built here with no library
 const docTitle=t=>{const m=String(docOnly(t)).match(/\*\*([^*\n]{3,80})\*\*/);return (m?m[1]:'Vina').replace(/[^\p{L}\p{N} _-]+/gu,' ').replace(/\s+/g,' ').trim().slice(0,60)||'Vina'};
 function dlBlob(b,n){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
 const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
 function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  for(const [name,str] of files){const d=enc.encode(str),nm=enc.encode(name);let c=0xFFFFFFFF;for(const b of d)c=CRC[(c^b)&255]^(c>>>8);c=(c^0xFFFFFFFF)>>>0;
   const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
   const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
   parts.push(h,nm,d);cen.push(e,nm);off+=30+nm.length+d.length}
  const cs=cen.reduce((a,x)=>a+(x.byteLength),0),z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,cs,true);z.setUint32(16,off,true);
  return new Blob([...parts,...cen,z],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
 function saveXlsx(el,title){const x=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
  const col=n=>{let s='';n++;while(n){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s};
  const t0=(el.querySelector('.vmdoc b, p b')||{}).textContent||title,rows=[[t0.trim(),1]],widths=[];// [values|text, style] style 1=title 2=header 3=cell 4=section
  // numbers become real numbers; Amount = Quantity x Rate and Total rows become live Excel formulas
  const num=v=>{const t=String(v).replace(/[₹,\s]|Rs\.?|INR/gi,'');return /^-?\d+(\.\d+)?$/.test(t)?+t:null};
  el.querySelectorAll('.vmtbl').forEach((w,k)=>{let p=w.previousElementSibling,lab='';while(p&&!lab){if(/^(P|DIV)$/.test(p.tagName)&&!p.classList.contains('vmtbl'))lab=(p.querySelector('b')||p).textContent.trim();p=lab?p:p.previousElementSibling}
   rows.push(null);if(lab&&lab!==t0.trim()&&lab!==title&&lab.length<140)rows.push([lab,4]);
   const trs=[...w.querySelectorAll('tr')],hd=w.querySelector('thead tr'),H=hd?[...hd.children].map(c=>c.innerText.trim()):[];
   const fi=re=>H.findIndex(h=>re.test(h)),qi=fi(/\b(qty|quantity|nos?\.?|units?|no\. of)\b/i),ri=fi(/\b(rate|price|unit cost|cost per)\b/i),ai=fi(/\b(amount|total cost|value|cost \()/i);
   let first=0,last=0;
   trs.forEach(tr=>{const isH=tr.parentNode.tagName==='THEAD',c=[...tr.children].map(td=>td.innerText.trim());c.forEach((v,j)=>{widths[j]=Math.min(42,Math.max(widths[j]||10,Math.max(...v.split('\n').map(z=>z.length))+2))});
    const rn=rows.length+1;
    if(isH){rows.push([c,2]);return}
    const tot=/^\s*(grand\s+)?total\b/i.test(c[0]||'')||/^\s*(grand\s+)?total\b/i.test(c[1]||'');
    const cells=c.map((v,j)=>{const n=num(v);
     if(!tot&&j===ai&&qi>=0&&ri>=0&&num(c[qi])!=null&&num(c[ri])!=null)return {f:`${col(qi)}${rn}*${col(ri)}${rn}`,n:n,money:1};
     if(tot&&n!=null&&first)return {f:`SUM(${col(j)}${first}:${col(j)}${last})`,n:n,money:j===ai};
     return n!=null?{n:n,money:j===ai||j===ri}:v});
    if(!tot){if(!first)first=rn;last=rn}
    rows.push([cells,tot?6:3])})});
  let r=0;const xmlRows=rows.map(q=>{r++;if(!q)return '';const [v,st]=q,cs=Array.isArray(v)?v:[v];
   return `<row r="${r}">`+cs.map((t,j)=>{const ref=`${col(j)}${r}`;
    if(t&&typeof t==='object'){const sty=st===6?(t.money?7:6):(t.money?5:8);return `<c r="${ref}" s="${sty}">${t.f?`<f>${t.f}</f>`:''}${t.n!=null?`<v>${t.n}</v>`:''}</c>`}
    return `<c r="${ref}" t="inlineStr" s="${st===6?6:st}"><is><t xml:space="preserve">${x(t)}</t></is></c>`}).join('')+'</row>'}).join('');
  const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><cols>${widths.map((w,j)=>`<col min="${j+1}" max="${j+1}" width="${w||12}" customWidth="1"/>`).join('')}</cols><sheetData>${xmlRows}</sheetData><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3EAD3"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="9"><xf/><xf fontId="2" applyFont="1"/><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment wrapText="1" vertical="top"/></xf><xf borderId="1" applyBorder="1"><alignment wrapText="1" vertical="top"/></xf><xf fontId="1" applyFont="1"/><xf numFmtId="4" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment vertical="top"/></xf><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="top"/></xf><xf numFmtId="4" fontId="1" fillId="2" borderId="1" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="top"/></xf><xf borderId="1" applyBorder="1"><alignment vertical="top"/></xf></cellXfs></styleSheet>`;
  dlBlob(zip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
   ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
   ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Vina" sheetId="1" r:id="rId1"/></sheets><calcPr fullCalcOnLoad="1"/></workbook>'],
   ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
   ['xl/worksheets/sheet1.xml',sheet],['xl/styles.xml',styles]]),title+'.xlsx')}
 // Download a document as a real Word file (.docx), built here with no library
 function saveWord(t){const title=docTitle(t),box=document.createElement('div');box.innerHTML=md(docOnly(t));
  const x=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
  const runs=(node,b)=>{let o='';node.childNodes.forEach(n=>{if(n.nodeType===3){if(n.nodeValue)o+=`<w:r>${b?'<w:rPr><w:b/></w:rPr>':''}<w:t xml:space="preserve">${x(n.nodeValue)}</w:t></w:r>`}else if(n.nodeName==='BR')o+='<w:r><w:br/></w:r>';else if(n.nodeType===1)o+=runs(n,b||/^(B|STRONG|TH)$/.test(n.nodeName))});return o};
  const para=(node,pp,b)=>`<w:p>${pp?'<w:pPr>'+pp+'</w:pPr>':''}${runs(node,b)}</w:p>`;
  let body='',first=true;
  const walk=el=>el.childNodes.forEach(n=>{if(n.nodeType!==1)return;const tg=n.nodeName;
   if(n.classList.contains('vmsvg')||n.classList.contains('mpz'))return;
   if(tg==='DIV'&&!n.classList.contains('vmtbl'))return walk(n);
   if(tg==='P'){if(first&&n.querySelector('b')&&n.textContent.trim()===n.querySelector('b').textContent.trim()){body+=para(n,'<w:jc w:val="center"/><w:spacing w:after="200"/><w:rPr><w:sz w:val="30"/></w:rPr>',true).replace(/<w:rPr><w:b\/><\/w:rPr>/g,'<w:rPr><w:b/><w:sz w:val="30"/></w:rPr>')}else body+=para(n,'<w:spacing w:after="120"/>');first=false;return}
   if(tg==='UL'||tg==='OL'){let k=+(n.getAttribute('start')||1);n.querySelectorAll(':scope>li').forEach(li=>{const pre=tg==='UL'?'•\t':(k++)+'.\t';body+=`<w:p><w:pPr><w:tabs><w:tab w:val="left" w:pos="360"/></w:tabs><w:ind w:left="360" w:hanging="360"/><w:spacing w:after="60"/></w:pPr><w:r><w:t xml:space="preserve">${pre}</w:t></w:r>${runs(li)}</w:p>`});first=false;return}
   const tb=n.querySelector('table');if(tb){const trs=[...tb.querySelectorAll('tr')],nc=Math.max(...trs.map(r=>r.children.length)),cw=Math.floor(9600/nc);
    body+=`<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(e=>`<w:${e} w:val="single" w:sz="4" w:color="555555"/>`).join('')}</w:tblBorders><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${Array(nc).fill(`<w:gridCol w:w="${cw}"/>`).join('')}</w:tblGrid>`+
     trs.map(tr=>{const hd=tr.parentNode.nodeName==='THEAD';return `<w:tr>${hd?'<w:trPr><w:tblHeader/></w:trPr>':''}`+[...tr.children].map(c=>`<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/>${hd?'<w:shd w:val="clear" w:fill="F3EAD3"/>':''}</w:tcPr>${para(c,'<w:spacing w:after="0"/>',hd)}</w:tc>`).join('')+'</w:tr>'}).join('')+'</w:tbl><w:p/>';first=false}});
  walk(box);
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const sty=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Nirmala UI"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`;
  const b=zip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
   ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
   ['word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
   ['word/document.xml',doc],['word/styles.xml',sty]]);
  dlBlob(new Blob([b],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),title+'.docx')}
 async function printOut(text){const pics=svgParts(text).filter(Boolean);text=pics.length?pics.map((_,i)=>'<<<SVG\n'+pics[i]+'\nSVG>>>').join('\n'):docOnly(text);let P=document.getElementById('vvPrint');if(!P){P=document.createElement('div');P.id='vvPrint';document.body.appendChild(P);
   const cs=document.createElement('style');cs.textContent=`#vvPrint{display:none}
@media print{@page{size:A4;margin:16mm 16mm 18mm}body.vvprinting{background:#fff!important;padding:0!important}body.vvprinting>*:not(#vvPrint){display:none!important}body.vvprinting #pv{display:none!important}body.vvprinting::before,html:has(body.vvprinting)::before{display:none!important}
body.vvprinting>#vvPrint{display:block!important;position:static!important;font:12pt/1.55 Georgia,'Times New Roman',serif;color:#111;background:#fff}
#vvPrint p{margin:0 0 8px}#vvPrint table{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:10.5pt;break-inside:auto}#vvPrint th,#vvPrint td{border:1px solid #444;padding:4px 6px;text-align:left;vertical-align:top}#vvPrint th{background:#eee}#vvPrint tr{break-inside:avoid}#vvPrint ul,#vvPrint ol{margin:4px 0 10px;padding-left:26px}#vvPrint li{margin:4px 0;break-inside:avoid}#vvPrint .katex{font-size:1.12em}
#vvPrint .pd>p:first-child>b:first-child{display:block;text-align:center;font-size:15pt;margin-bottom:4px}#vvPrint .sd{margin:6px 0 14px;padding:8px 0;border-top:1.5px solid #111;border-bottom:1.5px solid #111;font:11pt system-ui,sans-serif}#vvPrint .sd .r{display:flex;gap:14px;margin:12px 0}#vvPrint .sd .f{display:flex;gap:6px;align-items:flex-end;min-width:0}#vvPrint .sd .f b{white-space:nowrap;font-weight:600}#vvPrint .sd .f i{flex:1;font-style:normal;min-height:1.2em;white-space:pre;padding-left:4px}#vvPrint .vmsvg{border:0;padding:0;margin:0 auto;break-inside:avoid}#vvPrint .vmsvg svg{width:100%;height:auto;max-height:245mm}#vvPrint .pt{text-align:center;font:9pt system-ui,sans-serif;color:#666;margin:0 0 10px}#vvPrint .ft{margin-top:22px;padding-top:6px;border-top:1px solid #bbb;font:9pt system-ui,sans-serif;color:#666;text-align:center}}`;document.head.appendChild(cs)}
  // question papers and worksheets get the usual student details block under the title
  const head=text.split('\n').slice(0,3).join(' '),paper=/worksheet|test|question paper|exam|assessment|quiz|practice|paper|activity sheet|homework/i.test(head)||(teachOn()&&/\d+\s*marks/i.test(text));
  if(paper){// drop the AI's own name / roll no / class lines near the top: the details block below replaces them
   const L=text.split('\n'),fld=/(student'?s?\s*name|\bname\b|roll\s*no|\bstd\b|standard|\bdiv(ision)?\b|\bdate\b|\bschool\b|\bsection\b|\bclass\b)\s*\.?\s*[:\-–]?\s*(_{2,}|\.{3,}|\[[^\]]*\]|\(\s*[^)]*\)\s*$|$)/i;
   const ph=/^\s*\**\s*[\(\[]\s*(student'?s?\s*)?(name|roll|class|date)[^\)\]]*[\)\]]\s*\**\s*$/i;
   text=L.filter((l,i)=>!(i>0&&i<10&&l.length<160&&!/^\s*\d+[.)]/.test(l)&&(ph.test(l)||fld.test(l)&&/(_{2,}|\.{3,}|\[|\(|:\s*$|:\s*\**\s*$)/.test(l)))).join('\n')}
  let body=md(text);
  if(paper){const mk=(head.match(/(\d+)\s*marks/i)||[])[1]||'',tm=(head.match(/(\d+\s*(?:minutes|mins?|hours?|hrs?))/i)||[])[1]||'';
   let sc='';try{sc=localStorage.getItem('vv2-school')||''}catch(e){}
   const f=(l,v,w)=>`<span class="f" style="flex:${w}"><b>${l}:</b> <i>${v?esc(v):''}</i></span>`;
   const det=`<div class="sd"><div class="r">${f('School',sc,1)}</div><div class="r">${f('Name','',3)}${f('Roll No.','',1.2)}</div><div class="r">${f('Std.','',1)}${f('Div.','',1)}${f('Date','',1.4)}</div><div class="r">${f('Subject','',2)}${f('Time',tm,1.3)}${f('Marks',mk?'      / '+mk:'',1.3)}</div></div>`;
   body=body.replace(/<\/p>/,'</p>'+det)}
  P.innerHTML=`<div class="pd">${body}</div><p class="ft">Prepared with Vina, the Vidyavana AI · vidyavanagurukul.in · ${new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</p>`;
  if(/\\\(|\\\[/.test(text)){try{await katexLoad();window.renderMathInElement(P,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false})}catch(e){}}
  document.body.classList.add('vvprinting');const done=()=>{document.body.classList.remove('vvprinting');removeEventListener('afterprint',done)};addEventListener('afterprint',done);
  setTimeout(()=>{try{window.print()}catch(e){}setTimeout(()=>{if(!matchMedia('print').matches)done()},1500)},150)}
 function draw(){const L=inn.querySelector('#vmL');if(!L)return;if(!store.get('vv2-sectip')&&hist.some(m=>m.role==='assistant'&&!m.err&&!m.live&&m.content)){store.set('vv2-sectip',1);setTimeout(()=>toast('Tip: tap any part of an answer to ask about it, copy it or hear it.'),900)}const mzk=e=>{const b=e.closest('[data-i]');return (b?b.dataset.i:'')+'|'+e.dataset.eq},mzOld=new Map();L.querySelectorAll('.mpz[data-on]').forEach(e=>mzOld.set(mzk(e),e));
  L.innerHTML=bubbles();L.querySelectorAll('.mpz[data-eq]').forEach(e=>{const o=mzOld.get(mzk(e));if(o)e.replaceWith(o)});if(window.VVMatch)VVMatch.mountAll(L);pin(L);sendBtn();
  L.querySelectorAll('.vmm.a[data-i]').forEach(maths);
  L.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const i=+b.dataset.r,a=hist[i],u=hist[i-1];
   const body=`Please tell us what was wrong with this answer:\n\n\n---\nQuestion: ${u?u.content:''}\n\n${NM}'s answer: ${a.content}`.slice(0,1800);
   location.href='mailto:'+(CFG.contactEmail||'contact@vidyavanagurukul.in')+'?subject='+encodeURIComponent(NM+' answer report')+'&body='+encodeURIComponent(body)});
  if(VP){sh.classList.toggle('vx-first',!hist.length);L.querySelectorAll('[data-vxq]').forEach(b=>b.onclick=()=>{if(b.dataset.vxq==='📷'){inn.querySelector('#vmCam').click();return}const q=inn.querySelector('#vmQ');q.value=b.dataset.vxq;q.dispatchEvent(new Event('input'));q.focus();q.setSelectionRange(q.value.length,q.value.length)})}
  const scb=L.querySelector('#vmSc');if(scb)scb.onclick=()=>{let v='';try{v=localStorage.getItem('vv2-school')||''}catch(e){}const n=prompt('School name to print on question papers (leave empty to remove):',v);if(n===null)return;try{n.trim()?localStorage.setItem('vv2-school',n.trim().slice(0,80)):localStorage.removeItem('vv2-school')}catch(e){}chat()};
  L.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>{const p=svgParts(hist[+b.dataset.dl].content).filter(Boolean)[0];if(!p)return;
   const im=new Image();im.onload=()=>{const W=1600,vb=(p.match(/viewBox="([^"]+)"/)||[])[1]||'0 0 800 600',[, ,vw,vh]=vb.split(/[\s,]+/).map(Number),H=Math.round(W*(vh||600)/(vw||800)),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,0,0,W,H);
    cv.toBlob(bl=>{const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='Vina picture.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')};
   im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(p)});
  L.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>printOut(hist[+b.dataset.pr].content));
  L.querySelectorAll('.vmtbl').forEach(w=>{if(w.scrollWidth>w.clientWidth+4&&!(w.nextElementSibling&&w.nextElementSibling.classList.contains('vmsw'))){const n=document.createElement('p');n.className='vmsw';n.textContent='Swipe the table sideways to see all columns →';w.after(n)}});
  L.querySelectorAll('[data-xl]').forEach(b=>b.onclick=()=>{const el=b.closest('.vmm');if(el)saveXlsx(el,docTitle(hist[+b.dataset.xl].content))});
  L.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>saveWord(hist[+b.dataset.wd].content));
  L.querySelectorAll('[data-pq]').forEach(b=>b.onclick=()=>{const t=docOnly(hist[+b.dataset.pq].content),k=t.search(/^\s*(\*\*)?\s*(answer key|answers?\s*:)/im);printOut(k>0?t.slice(0,k).trim():t)});
  L.querySelectorAll('.vmgcb').forEach(b=>b.onclick=()=>signIn());
  L.querySelectorAll('[data-ls]').forEach(b=>b.onclick=()=>listen(+b.dataset.ls));
  L.querySelectorAll('[data-ub]').forEach(b=>b.onclick=()=>{ansPick='best';const N=inn.querySelector('#vmN');if(N)drawPick(N);const q=inn.querySelector('#vmQ');if(q&&q.value.trim()&&!busy){const t=q.value;q.value='';ask(t)}});
  L.querySelectorAll('[data-si]').forEach(b=>b.onclick=()=>signIn());
  L.querySelectorAll('[data-be]').forEach(b=>b.onclick=()=>{const i=+b.dataset.be,u=hist[i-1];if(busy||!u||u.role!=='user')return;lsStop();hist.splice(i-1,2);save();ansPick='best';if(u.q){quote=u.q;ask(u.qt)}else ask(u.content)});
  L.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rg,u=hist[i-1];if(busy||!u||u.role!=='user')return;lsStop();hist.splice(i-1,2);save();if(u.q){quote=u.q;ask(u.qt)}else ask(u.content)});
  L.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ed,u=hist[i-1];if(busy||!u||u.role!=='user')return;lsStop();hist.splice(i-1,2);save();draw();
   if(u.q){quote=u.q;drawQuote()}const q=inn.querySelector('#vmQ');if(q){q.value=u.q?(u.qt||''):u.content;q.dispatchEvent(new Event('input'));q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}});
  L.querySelectorAll('[data-sh]').forEach(b=>b.onclick=async()=>{const raw=String(docOnly(hist[+b.dataset.sh].content)||hist[+b.dataset.sh].content);
   let t=raw.replace(/(?:^|\n)[ \t]*<<<SVG[\s\S]*?(SVG>>>|$)/g,'\n[picture]\n').replace(/<<<(DOC|MATCH[^>]*)>>>|<<<DOC|DOC>>>/g,'').replace(/\*\*([^*]+)\*\*/g,'*$1*').replace(/^\s*\|?[-:| ]+\|?\s*$/gm,'').replace(/\\[()\[\]]/g,'').replace(/<br\s*\/?>/gi,' ').replace(/\n{3,}/g,'\n\n').trim();
   if(t.length>1800)t=t.slice(0,1800).replace(/\s+\S*$/,'')+'…';
   vvShare({text:t+'\n\n— '+NM+' AI, free on Vidyavana:',url:'https://vidyavanagurukul.in/vina-ai/',title:'From '+NM+' AI',words:1})});
  L.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{const c=b.parentNode.querySelector('code');(navigator.clipboard?navigator.clipboard.writeText(c?c.innerText:''):Promise.reject()).then(()=>{b.textContent='Copied ✓';setTimeout(()=>b.textContent='Copy code',1500)},()=>{})});
  L.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{const t=docOnly(hist[+b.dataset.cp].content);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='Copied ✓';setTimeout(()=>b.textContent='Copy',1500)},()=>{})});
  const C=inn.querySelector('#vmC');if(C){const last=hist[hist.length-1],ok=last&&last.role==='assistant'&&!last.err,l=busy||(!cloudMode&&gxToday())?[]:!hist.length?(VP?[]:START()):(ok?(last.next&&last.next.length?last.next:teachOn()?NEXT_T:askOn()?(/<<<DOC/.test(last.content)?NEXT_A:NEXT_Q):NEXT):[]);
   // once, after the first answer: one tap tells Vina how to pitch its answers (no age or personal details asked)
   const lv=!busy&&ok&&!teachOn()&&!last.th&&!store.get('vv2-lvl')&&hist.filter(m=>m.role==='assistant'&&!m.err).length===1;
   const thb=!busy&&ok&&last.th&&!teachOn()?`<button type="button" data-th="1" class="vmth">🧑‍🏫 I am a teacher: use Teacher mode</button>`:'';
   const lat=lv&&(last.content.match(/[\u0900-\u0DFF]/g)||[]).length<last.content.length*.2;
   C.innerHTML=thb+(lv&&lat?(lvOpen?`<div class="vmlv"><span>Explain things to me like I am:</span>${LVL.map(([k,t])=>`<button type="button" data-lv="${k}">${t}</button>`).join('')}</div>`:`<button type="button" data-lvo="1" class="vmlvo">🎚️ My level</button>`):'')+l.map(t=>`<button type="button">${esc(t)}</button>`).join('');
   C.querySelectorAll('[data-lvo]').forEach(b=>b.onclick=()=>{lvOpen=true;draw()});
   C.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{if(!cloudMode){toast('Sign in free to use Teacher mode: papers with your school name, answer keys and more.');close();window.VV_ACCOUNT&&VV_ACCOUNT.open();return}
    if(grpNow()!=='a'){toast('Teacher mode is for adults. Tap Change at the top and ask as yourself.');window.VV_ACCOUNT&&VV_ACCOUNT.open();return}
    mode='teach';try{localStorage.setItem('vv2-vm-mode',mode)}catch(e){}hist.forEach(m=>delete m.th);save();toast('Teacher mode is on.');chat()});
   C.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{store.set('vv2-lvl',b.dataset.lv);toast('Got it! '+NM+' will explain things that way from now on.');draw()});
   C.querySelectorAll('button:not([data-lv]):not([data-th]):not([data-lvo])').forEach(b=>b.onclick=()=>{if(/^📷/.test(b.textContent)){inn.querySelector('#vmCam').click();return}ask(b.textContent)})}
  const N=inn.querySelector('#vmN');if(N)drawPick(N);
  const S=inn.querySelector('#vmS');if(S)S.disabled=!busy&&left===0&&!(cloudMode&&PL&&PL.bestLeft>0)}
 // stream: update only the answer being written, so the page does not flicker
 // keep the newest answer readable: short answers sit at the bottom, a long one stays pinned at its first line
 function pin(L){if(VP&&!hist.length){L.scrollTop=0;return}const a=L.querySelectorAll('.vmm.a'),el=a[a.length-1],last=hist[hist.length-1];if(!el||!last||last.role!=='assistant'||el.offsetHeight<L.clientHeight-48){L.scrollTop=L.scrollHeight;return}
  L.scrollTop=Math.max(0,L.scrollTop+el.getBoundingClientRect().top-L.getBoundingClientRect().top-10)}
 const GO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',STOP='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>';
 function sendBtn(){const b=inn.querySelector('#vmS');if(!b)return;const st=busy?'stop':'go';if(b.dataset.st===st)return;b.dataset.st=st;b.innerHTML=busy?STOP:GO;b.setAttribute('aria-label',busy?'Stop answering':'Send')}
 let ttsOff=false,lsI=-1,lsLoad=false,lsA=null;const lsC=new Map();
 function lsStop(){if(lsA){try{lsA.pause()}catch(e){}lsA=null}lsI=-1;lsLoad=false}
 async function listen(i,part){const id=part?'p'+i+':'+part.length+':'+part.slice(0,24):i;
  if(lsI===id){lsStop();draw();return}
  lsStop();const m=hist[i];if(!m)return;
  const a=new Audio();a.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';try{const pp=a.play();if(pp&&pp.catch)pp.catch(()=>{})}catch(e){}lsA=a;
  const t=part||String(m.content).replace(/(?:^|\n)[ \t]*<<<SVG[\s\S]*?(SVG>>>|$)/g,'\n').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\\[()\[\]]/g,'').replace(/<br\s*\/?>/gi,' ');
  lsI=id;lsLoad=true;draw();
  try{let u=lsC.get(t);
   if(!u){const r=await fetch(AI.url.replace(/\/+$/,'')+'/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t})});
    if(!r.ok){let e={};try{e=await r.json()}catch(x){}if(e.code==='off')ttsOff=true;throw new Error(e.error||'Could not play the voice just now.')}
    u=URL.createObjectURL(await r.blob());lsC.set(t,u)}
   if(lsI!==id)return;
   lsLoad=false;a.onended=()=>{if(lsA===a){lsStop();draw()}};a.src=u;await a.play();draw();try{vvStat('listen')}catch(e){}
  }catch(e){if(lsI===id){lsStop();draw()}if(ttsOff)draw();toast(e.message||'Could not play the voice just now.')}
 }
 // ---------- Quick, Careful and Best answers: the person chooses, or leaves it on Auto (the server keeps the real count) ----------
 const LV={auto:'Auto',quick:'Quick',careful:'Careful',best:'Best'};let ansPick='auto',pickOpen=false;
 const bestTxt=()=>PL&&typeof PL.bestLeft==='number'?`${PL.bestLeft} of ${PL.best} left ${PL.bestPer==='day'?'today':'this month'}`:'5 a month';
 function kindLine(m,i){const u=hist[i-1],again=i===hist.length-1&&!busy&&u&&u.role==='user'&&!u.ph,why={month:'Your best answers for this month are used.',today:'You have had today’s best answers.',day:'Everyone’s best answers for today are used.',net:'Best answers on this internet connection are used for today.',guest:'Best answers need a free sign-in.'}[m.why];
  return `<p class="vmkind"><b>${LV[m.kind]} answer</b>${why?' · '+why:''}${again&&m.kind!=='best'&&!why?(!cloudMode?'<br><button type="button" data-si="1">Sign in free for best answers</button>':PL&&PL.bestLeft>0?`<br><button type="button" data-be="${i}">Ask again for the best answer</button>`:''):''}</p>`}
 function pickMenu(){const out=left===0,g=!cloudMode;
  return `<div class="vmlvp" role="menu" aria-label="Kind of answer">${[['auto','Auto',NM+' chooses what your question needs'],['quick','Quick',g?'For everyday questions':'For everyday questions. Uses 1 of today’s '+((PL&&PL.daily)||10)],['careful','Careful',g?'Sums and science. Sign in free to choose this':'For sums, science and step-by-step work. Uses 2 of today’s '+((PL&&PL.daily)||10)],['best','Best',g?'The strongest AI. Sign in free for 5 a month':'The strongest AI, for hard problems, photos, papers and drawings. '+bestTxt()]].map(([k,t,d])=>`<button type="button" role="menuitemradio" aria-checked="${ansPick===k}" data-an="${k}"${!g&&(k==='best'?PL&&PL.bestLeft===0:k!=='auto'&&out)?' disabled':''}><b>${t}</b><i aria-hidden="true">${ansPick===k?'✓':''}</i><small>${esc(d)}</small></button>`).join('')}<button type="button" class="vmabout" data-about="1">What ${esc(NM)} can do, and what is free</button></div>`}
 function drawPick(N){if(VP)sideFoot();const D=(PL&&PL.daily)||10,t=!cloudMode?(gxToday()||left===0?'':left===1?'1 free answer left today':'2 free answers a day'):left==null?'':left>0?`${left} of ${D} left today`:'No more today, except best answers',up=PL&&PL.pay&&!PL.plus;
  N.hidden=false;N.innerHTML=`<button type="button" class="vmans" data-l="${ansPick}" aria-haspopup="menu" aria-expanded="${pickOpen}"><span><span class="vx-a">Answer: </span>${LV[ansPick]}</span></button><span class="vx-t">${VP&&cloudMode&&left>0?'':esc(t)}</span>${up?'<button type="button" class="vmup" data-plus>Get Vina Plus</button>':''}${pickOpen?pickMenu():''}`;
  N.querySelector('.vmans').onclick=e=>{e.stopPropagation();pickOpen=!pickOpen;drawPick(N);if(pickOpen){const f=N.querySelector('[aria-checked=true]');f&&f.focus({preventScroll:true})}};
  N.querySelectorAll('[data-an]').forEach(b=>b.onclick=()=>{pickOpen=false;if(!cloudMode&&(b.dataset.an==='careful'||b.dataset.an==='best')){signIn();return}ansPick=b.dataset.an;drawPick(N);const q=inn.querySelector('#vmQ');if(q&&!matchMedia('(pointer:coarse)').matches)q.focus()});
  const a=N.querySelector('[data-about]');if(a)a.onclick=()=>{pickOpen=false;infoView()};const u=N.querySelector('[data-plus]');if(u)u.onclick=plusView}
 document.addEventListener('click',e=>{if(!pickOpen||(e.target.closest&&e.target.closest('.vmn')))return;pickOpen=false;const N=inn.querySelector('#vmN');if(N)drawPick(N)});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&pickOpen){e.stopPropagation();pickOpen=false;const N=inn.querySelector('#vmN');if(N){drawPick(N);N.querySelector('.vmans').focus()}}},true);
 function infoView(){if(busy)return;const D=(PL&&PL.daily)||10,B=(PL&&PL.best)||5;
  inn.innerHTML=head()+`<div class="vmplus vminfo"><h3>What ${esc(NM)} can do</h3><p>Homework in every subject, even from a photo. Letters, forms and plans. Question papers with answer keys. Drawings and maps. Answers in English, Hindi, Marathi, Konkani and many other languages.</p>
  <h4>Three kinds of answers</h4><div class="vmlvls"><div><b>Quick</b><p>Everyday questions, meanings, short letters, translations.</p><em>Uses 1 of your ${D} answers a day</em></div><div><b>Careful</b><p>Sums, science and step-by-step work. ${esc(NM)} thinks longer before writing.</p><em>Uses 2 of your ${D} answers a day</em></div><div class="bst"><b>Best</b><p>The strongest AI: hard problems, photos of difficult pages, long PDFs, question papers and drawings.</p><em>${B} a ${PL&&PL.bestPer==='day'?'day':'month'}${PL&&PL.bestDay===0?'':', at most 2 in one day'}</em></div></div>
  <p>On Auto, ${esc(NM)} chooses the right kind for you. All three can make mistakes, so check anything important.</p>
  <h4>What it costs you</h4><ul><li><b>Without signing in:</b> 2 answers a day, free</li><li><b>With a free sign-in:</b> 10 answers a day and 5 best answers a month, free</li><li><b>Vina Plus:</b> ${PL&&PL.pay?'more best answers every month':'more best answers every month, for families and teachers who need them. It is not open yet, and we will show the price here first'}</li></ul>
  <p>Every answer costs Vidyavana money, and a best answer costs about 20 times a quick one. That is why there are limits. On a very busy day ${esc(NM)} may rest until the next morning. Lessons, the library and exam practice stay free, without these limits.</p>
  ${!cloudMode?'<p><button type="button" class="vpgo" id="viSi">Sign in free</button></p>':''}<button type="button" class="vpback" id="vpBack">← Back to ${esc(NM)}</button></div>`;
  inn.querySelector('#vmX').onclick=close;inn.querySelector('#vpBack').onclick=()=>chat();const g=inn.querySelector('#viSi');if(g)g.onclick=()=>signIn();const v=inn.querySelector('.vminfo');if(v)v.scrollTop=0}
 const gxToday=()=>!cloudMode&&store.get('vv2-gx')===new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10);
 function gxCard(){const any=hist.some(m=>m.role==='assistant'&&!m.err);return `<div class="vmgc"><b>Enjoying ${esc(NM)}? 🪔</b><p>You have used today’s 2 free answers. Sign in free (a few seconds with Google) for 10 answers a day, 5 best answers a month, and to keep your chats.${any?' Your answers above stay here to read and copy.':''}</p><button type="button" class="vmgcb">Sign in free</button></div>`}
 function drawLive(){const L=inn.querySelector('#vmL'),i=hist.length-1,el=L&&L.querySelector(`.vmm.a[data-i="${i}"]`);if(!el){draw();return}
  el.innerHTML=hist[i].content.trim()?md(hist[i].content):hist[i].srch?'<p class="vmdraw">🔎 Searching the web…</p>':'<span class="vmdots"><i></i><i></i><i></i></span>';const near=L.scrollHeight-L.scrollTop-L.clientHeight<120;if(near)pin(L)}

 // ask about one part of an answer: select words in an answer, tap “Ask about this”
 function drawQuote(){const P=inn.querySelector('#vmP');if(!P)return;let c=inn.querySelector('#vmQt');if(!c){c=document.createElement('div');c.id='vmQt';c.className='vmqt';P.parentNode.insertBefore(c,P)}
  c.hidden=!quote;c.innerHTML=quote?`<span class="vmqi" aria-hidden="true">↩</span><span class="vmqx">Asking about: “${esc(quote.length>140?quote.slice(0,140)+'…':quote)}”</span><button type="button" aria-label="Cancel asking about this part">✕</button>`:'';
  if(quote)c.querySelector('button').onclick=()=>{quote='';drawQuote();const q=inn.querySelector('#vmQ');if(q)q.placeholder=q.dataset.ph||q.placeholder}}
 const selBtn=document.createElement('button');selBtn.type='button';selBtn.className='vmsel';selBtn.hidden=true;selBtn.textContent='↩ Ask about this';sh.appendChild(selBtn);
 const selText=()=>{const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return '';const n=s.getRangeAt(0).commonAncestorContainer,el=n.nodeType===1?n:n.parentElement;
  if(!el||!el.closest||!el.closest('#vmL .vmm.a')&&!(el.querySelector&&el.closest('#vmL')&&[...inn.querySelectorAll('#vmL .vmm.a')].some(b=>s.containsNode(b,true))))return '';return String(s).replace(/\s+/g,' ').trim()};
 let selT=null;document.addEventListener('selectionchange',()=>{clearTimeout(selT);selT=setTimeout(()=>{if(sh.hidden){selBtn.hidden=true;return}const t=selText();selBtn.hidden=!(t.length>=2)||busy},120)});
 function setQuote(t){t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return;quote=t.length>600?t.slice(0,600)+'…':t;drawQuote();const q=inn.querySelector('#vmQ');if(q){if(!q.dataset.ph)q.dataset.ph=q.placeholder;q.placeholder='What would you like to know about it?';q.focus()}}
 const takeSel=e=>{e.preventDefault();const t=selText();if(!t)return;try{getSelection().removeAllRanges()}catch(x){}selBtn.hidden=true;setQuote(t)};
 selBtn.addEventListener('pointerdown',takeSel);selBtn.addEventListener('click',takeSel);

 // tap any part of an answer (like a WhatsApp message): ask about it, copy it or hear it; swipe it right to reply
 const SECQ='p,li,h1,h2,h3,h4,blockquote,table,pre,.mpz';
 const secOf=t=>{if(!t||!t.closest)return null;if(t.closest('a,button,input,select,textarea,summary,audio,video,iframe,.vmt,.vmtag,.vmsrc,.vmsm,.vmmap,.vmcode button'))return null;
  const ans=t.closest('#vmL .vmm.a[data-i]');if(!ans||ans.querySelector('.vmdots'))return null;let b=t.closest(SECQ);if(!b||!ans.contains(b))return null;
  const up=b.parentElement&&b.parentElement.closest(SECQ);if(up&&ans.contains(up)&&/^(LI|BLOCKQUOTE)$/.test(up.tagName)&&b.tagName==='P')b=up;return b};
 const secText=b=>{const c=b.cloneNode(true);c.querySelectorAll('.vmsm,button,.vmcode-h').forEach(x=>x.remove());return (c.innerText||c.textContent||'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim()};
 function secClose(){inn.querySelectorAll('.vmsm').forEach(x=>x.remove());inn.querySelectorAll('.vmsec-on').forEach(x=>x.classList.remove('vmsec-on'))}
 function secOpen(b){const was=b.classList.contains('vmsec-on');secClose();if(was)return;const i=+b.closest('[data-i]').dataset.i,t=secText(b);if(!t)return;b.classList.add('vmsec-on');
  const m=document.createElement('div');m.className='vmsm';m.setAttribute('role','group');m.setAttribute('aria-label','This part of the answer');
  m.innerHTML=`<button type="button" data-a="q" aria-label="Ask about this part">↩ Ask</button><button type="button" data-a="c">📋 Copy</button>${ttsOff?'':'<button type="button" data-a="l">🔊 Listen</button>'}`;
  if(b.tagName==='LI')b.appendChild(m);else b.insertAdjacentElement('afterend',m);
  m.onclick=async e=>{const k=(e.target.closest('[data-a]')||{}).dataset;if(!k||!k.a)return;e.stopPropagation();
   if(k.a==='q'){secClose();setQuote(t)}
   else if(k.a==='c'){try{await navigator.clipboard.writeText(t);toast('Copied')}catch(x){toast('Could not copy on this phone.')}secClose()}
   else if(k.a==='l'){secClose();listen(i,t.slice(0,2900))}};
  setTimeout(()=>{const r=m.getBoundingClientRect(),L=inn.querySelector('#vmL');if(L&&r.bottom>L.getBoundingClientRect().bottom-8)m.scrollIntoView({block:'nearest',behavior:'smooth'})},30)}
 inn.addEventListener('click',e=>{if(e.target.closest('.vmsm'))return;const s=getSelection();if(s&&!s.isCollapsed&&String(s).trim().length>1)return;
  if(sw.moved){sw.moved=false;return}const b=secOf(e.target);if(b){secOpen(b)}else if(!e.target.closest('#vmQt'))secClose()});
 const sw={b:null,x:0,y:0,dx:0,moved:false,on:false};
 inn.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const b=secOf(e.target);if(!b||/^(TABLE|PRE)$/.test(b.tagName)||b.closest('table,pre'))return;Object.assign(sw,{b,x:e.clientX,y:e.clientY,dx:0,moved:false,on:false})},{passive:true});
 inn.addEventListener('pointermove',e=>{if(!sw.b)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.on){if(Math.abs(dy)>14){sw.b=null;return}if(dx>14&&Math.abs(dx)>Math.abs(dy)*1.5){sw.on=true;sw.b.classList.add('vmsw')}else return}
  sw.dx=Math.max(0,Math.min(90,dx));sw.b.style.transform=`translateX(${sw.dx}px)`;sw.b.classList.toggle('vmsw-go',sw.dx>=64)},{passive:true});
 const swEnd=()=>{const b=sw.b;sw.b=null;if(!b||!sw.on)return;sw.moved=true;setTimeout(()=>{sw.moved=false},400);b.style.transform='';b.classList.remove('vmsw','vmsw-go');if(sw.dx>=64){secClose();setQuote(secText(b));try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}}};
 inn.addEventListener('pointerup',swEnd);inn.addEventListener('pointercancel',swEnd);
 // tap a photo to see it full size; pinch or double-tap to zoom
 // full screen, for a photo that was sent (an address) or a drawing Vina made (an svg element: it stays sharp at every size)
 function zoomPhoto(src){if(!src)return;const pic=typeof src!=='string',back=document.activeElement,v=document.createElement('div');v.className='vmzoom';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label',pic?'Picture, full size':'Photo, full size');
  const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  v.innerHTML=`${pic?'<div class="vmzi"></div>':`<img src="${src}" alt="Your photo, full size" draggable="false">`}<button type="button" class="vmzx" aria-label="Close">✕</button><div class="vmzt"><button type="button" data-z="-" aria-label="Smaller">${ic('M5 12h14')}</button><button type="button" data-z="+" aria-label="Bigger">${ic('M12 5v14M5 12h14')}</button><button type="button" data-z="r" aria-label="Turn sideways">${ic('M19.5 12a7.5 7.5 0 1 1-2.6-5.7M17.5 2.8v4h-4')}</button></div>`;document.body.appendChild(v);
  const im=v.firstElementChild,MAX=pic?10:6;let s=1,x=0,y=0,rot=0,pts=new Map(),d0=0,s0=1,last=null,lt=0;
  let ratio=1.4;if(pic){im.appendChild(src.cloneNode(true));const b=(src.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number);if(b[2]>0&&b[3]>0)ratio=b[2]/b[3]}
  const fit=()=>{const W=innerWidth-16,H=innerHeight-16;if(pic){const w=rot%2?Math.min(H,W*ratio):Math.min(W,H*ratio);im.style.width=w+'px';im.style.height=w/ratio+'px'}else{im.style.maxWidth=(rot%2?H:W)+'px';im.style.maxHeight=(rot%2?W:H)+'px'}};
  const ap=()=>{im.style.transform=`translate(${x}px,${y}px) scale(${s}) rotate(${rot*90}deg)`},to=n=>{const o=s;s=Math.min(MAX,Math.max(1,n));if(s===1)x=y=0;else{x*=s/o;y*=s/o}ap()};
  fit();ap();
  const rs=()=>{fit();ap()},close=()=>{v.remove();document.removeEventListener('keydown',kd,true);removeEventListener('resize',rs);try{back&&back.focus({preventScroll:true})}catch(e){}},kd=e=>{if(e.key==='Escape'){e.stopPropagation();close()}else if(e.key==='+'||e.key==='='){to(s*1.4)}else if(e.key==='-')to(s/1.4)};document.addEventListener('keydown',kd,true);addEventListener('resize',rs);
  v.querySelector('.vmzx').onclick=close;v.addEventListener('click',e=>{if(e.target===v)close()});
  v.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const k=b.dataset.z;if(k==='r'){rot=(rot+1)%4;s=1;x=y=0;fit();ap()}else to(k==='+'?s*1.5:s/1.5)});
  v.addEventListener('wheel',e=>{e.preventDefault();to(s*(e.deltaY<0?1.15:1/1.15))},{passive:false});
  im.addEventListener('pointerdown',e=>{im.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [p,q]=[...pts.values()];d0=Math.hypot(p[0]-q[0],p[1]-q[1]);s0=s}last=[e.clientX,e.clientY];
   const now=Date.now();if(pts.size===1&&now-lt<300){to(s>1?1:2.5);lt=0}else lt=now});
  im.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [p,q]=[...pts.values()];to(s0*Math.hypot(p[0]-q[0],p[1]-q[1])/d0)}
   else if(s>1&&last){x+=e.clientX-last[0];y+=e.clientY-last[1];last=[e.clientX,e.clientY];ap()}});
  const up=e=>{pts.delete(e.pointerId);last=pts.size?[...pts.values()][0]:null};im.addEventListener('pointerup',up);im.addEventListener('pointercancel',up);
  setTimeout(()=>v.querySelector('.vmzx').focus(),0)}
 inn.addEventListener('click',e=>{const d=e.target.closest('[data-svgz]');if(!d)return;const g=d.querySelector('svg');if(g&&!g.closest('.vmsz')){e.preventDefault();e.stopPropagation();zoomPhoto(g)}},true);
 inn.addEventListener('click',e=>{const d=e.target.closest('[data-mapd],[data-mapask]');if(!d)return;e.preventDefault();const go=()=>{if(d.dataset.mapask!=null){let sp=null;try{sp=d.dataset.spec?JSON.parse(d.dataset.spec):null}catch(x){}window.VV_MAPDRAW.ask(d.dataset.mapask,sp)}else window.VV_MAPDRAW.open(d.dataset.mapd,d.dataset.in!=null?{within:d.dataset.in,mode:'loc'}:{})};if(window.VV_MAPDRAW)return go();const s=document.createElement('script');s.src='/js/mapdraw.js?v=6';s.onload=go;s.onerror=()=>toast('Could not open the map maker. Please check the internet.');document.head.appendChild(s)});
 inn.addEventListener('click',e=>{const z=e.target.closest('[data-zoom]');if(!z)return;e.preventDefault();const k=z.dataset.zoom;zoomPhoto(k==='p'?(photo&&(photo.full||photo.thumb)):(hist[+k]&&(hist[+k].full||hist[+k].img)))});
 function drawPhoto(){const P=inn.querySelector('#vmP');if(!P)return;P.hidden=!photo;P.innerHTML=photo?`${photo.pdf?`<span class="vmpdf">📄 ${esc(photo.pdf)}</span><span class="note">PDF added. Type what you need, for example “Summarise this” or “Make 10 questions from it”.</span>`:`<button type="button" class="vmzb" data-zoom="p" aria-label="Open the photo full size"><img src="${photo.thumb}" alt="Photo to send"></button><span class="note">Photo added. Type what you need help with, or just tap Ask.</span>`}<button type="button" id="vmPx">Remove</button>`:'';
  if(photo)P.querySelector('#vmPx').onclick=()=>{photo=null;drawPhoto()};drawQuote()}
 // shrink a photo on the phone before sending: faster, cheaper, and nothing is saved
 async function addPhoto(file){if(file.type==='application/pdf'||/\.pdf$/i.test(file.name||'')){if(file.size>3e6){toast('That PDF is too big. Please send one under 3 MB, or a photo of the page.');return}
   const data=await new Promise((ok,no)=>{const rd=new FileReader();rd.onload=()=>ok(String(rd.result).split(',')[1]);rd.onerror=no;rd.readAsDataURL(file)}).catch(()=>null);if(!data){toast('That PDF could not be read.');return}
   photo={pdf:String(file.name||'document.pdf').slice(0,60),data};drawPhoto();return}
  if(!/^image\//.test(file.type)){return}
  try{const bm=await createImageBitmap(file,{imageOrientation:'from-image'}).catch(()=>createImageBitmap(file));const sc=Math.min(1,1400/Math.max(bm.width,bm.height)),w=Math.round(bm.width*sc),h=Math.round(bm.height*sc);
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(bm,0,0,w,h);const full=cv.toDataURL('image/jpeg',.8);
   const ts=Math.min(1,320/Math.max(w,h)),tc=document.createElement('canvas');tc.width=Math.round(w*ts);tc.height=Math.round(h*ts);tc.getContext('2d').drawImage(cv,0,0,tc.width,tc.height);
   photo={data:full.split(',')[1],thumb:tc.toDataURL('image/jpeg',.7),full};drawPhoto();const q=inn.querySelector('#vmQ');if(q&&!matchMedia('(pointer:coarse)').matches)q.focus()}
  catch(e){toast&&toast('That photo could not be opened. Please try another.')}}
 function micStart(){if(!SR||rec)return;const q=inn.querySelector('#vmQ'),b=inn.querySelector('#vmMic');const r=new SR();rec=r;r.lang=/^(hi|mr|kok)/.test(navigator.language||'')?navigator.language:'en-IN';r.interimResults=true;r.continuous=false;
  const base=q.value?q.value.trim()+' ':'';r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;q.value=(base+t).slice(0,MAXQ);q.dispatchEvent(new Event('input'))};
  r.onend=()=>{rec=null;b&&b.classList.remove('on')};r.onerror=()=>{rec=null;b&&b.classList.remove('on')};
  try{r.start();b.classList.add('on')}catch(e){rec=null}}
 function micStop(){if(rec){try{rec.stop()}catch(e){}rec=null}}
 async function token(){let A=window.VV_ACCOUNT;if(!A||!A.token){window.VV_LOAD_CLOUD&&VV_LOAD_CLOUD();await new Promise(r=>{const t=setTimeout(r,15000);addEventListener('vv-account-ready',()=>{clearTimeout(t);r()},{once:true})});A=window.VV_ACCOUNT}
  return A&&A.token?A.token():null}
 const guestId=()=>{let g='';try{g=localStorage.getItem('vv2-gid')||'';if(!g){g=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));localStorage.setItem('vv2-gid',g)}}catch(e){g=''}return g};
 async function ask(text){text=String(text||'').trim();if(text.length>MAXQ){toast(`Only the first ${MAXQ.toLocaleString('en-IN')} characters were sent. For longer text, send it as a PDF.`);text=text.slice(0,MAXQ)}const pic=photo,qu=quote;if((!text&&!pic&&!qu)||busy)return;if(!text&&qu)text='Please explain this part in more detail, in simple words.';if(!text)text=pic&&pic.pdf?'Please read this PDF and tell me what it is about.':'Please help me with the question in this photo.';
  micStop();const q=inn.querySelector('#vmQ');if(q){q.value='';q.style.height='auto';if(q.dataset.ph)q.placeholder=q.dataset.ph}photo=null;quote='';drawPhoto();
  hist=hist.filter(m=>!m.err);const um={role:'user',content:qu?`About this part of your last answer: “${qu}”\n\n${text}`:text};if(qu){um.q=qu;um.qt=text}if(pic){um.ph=1;if(pic.pdf)um.pdf=pic.pdf;else{um.img=pic.thumb;um.full=pic.full}}hist.push(um);busy=true;draw();
  const msgs=hist.slice(-12).map(m=>({role:m.role,content:m.role==='user'&&m.ph&&m!==um?(m.pdf?'(I sent a PDF) ':'(I sent a photo) ')+m.content:m.content}));
  let am=null;
  try{const tk=cloudMode?await token():null;if(cloudMode&&!tk)throw {msg:'Please sign in again to ask '+NM+'.'};
   abortC=new AbortController();
   const r=await fetch(AI.url,{method:'POST',signal:abortC.signal,headers:tk?{'Content-Type':'application/json','Authorization':'Bearer '+tk}:{'Content-Type':'application/json','X-Guest':guestId()},
    body:JSON.stringify({messages:msgs,ctx:curMode()==='learn'?context():{},grp:grpNow(),cls:clsNow(),lvl:store.get('vv2-lvl')||'',mode:curMode(),ans:ansPick==='auto'?undefined:ansPick,image:pic&&!pic.pdf?{type:'image/jpeg',data:pic.data}:undefined,doc:pic&&pic.pdf?{type:'application/pdf',data:pic.data,name:pic.pdf}:undefined})});
   if(!r.ok){const j=await r.json().catch(()=>({}));if(typeof j.left==='number')left=j.left;if(j.code==='guest'&&!cloudMode){store.set('vv2-gx',new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10));throw {msg:j.error,gx:1}}throw {msg:j.error||NM+' could not answer just now. Please try again.'}}
   const lh=r.headers.get('X-Left');if(lh!=null&&lh!=='')left=+lh;const th=r.headers.get('X-Teach')==='1';if(PL&&r.headers.get('X-Plus')==='1')PL.plus=true;
   am={role:'assistant',content:'',live:1,md:curMode()};{const k=r.headers.get('X-Mode'),bl=r.headers.get('X-Best');if(LV[k]){am.kind=k;am.why=r.headers.get('X-Why')||''}if(PL&&bl!=null&&bl!=='')PL.bestLeft=+bl;if(ansPick==='best')ansPick='auto'}if(th&&!store.get('vv2-thno'))am.th=1;hist.push(am);draw();
   if(r.body&&r.body.getReader){const rd=r.body.getReader(),dec=new TextDecoder();let t=0;
    for(;;){const {done,value}=await rd.read();if(done)break;am.content+=dec.decode(value,{stream:true});if(am.content.includes('\u0001S\u0001')){am.content=am.content.split('\u0001S\u0001').join('');am.srch=1}const now=Date.now();if(now-t>60){t=now;drawLive()}}}
   else am.content=(await r.text()).split('\u0001S\u0001').join('');
   {const sr=am.content.match(/<<<SRC([\s\S]*?)>>>/);if(sr){am.src=sr[1].split(';;').map(z=>{const [t,u]=z.split('|');return {t:(t||'').trim().slice(0,90),u:(u||'').trim()}}).filter(z=>/^https:\/\//.test(z.u)).slice(0,5);am.content=am.content.replace(/\n?<<<SRC[\s\S]*?>>>/,'')}}
   {const mp=am.content.match(/<<<MAP\s+([^\n]*?)>>>/);if(mp){const g=k=>{const r=mp[1].match(new RegExp('(?:^|\\s)'+k+'=(.*?)(?=\\s+(?:to|from|q|draw|mark|in|find|label|outline)=|$)'));return r?r[1].trim().slice(0,400):''};const o={to:g('to'),from:g('from'),q:g('q'),draw:g('draw'),mark:g('mark'),in:g('in'),find:g('find'),label:g('label').slice(0,60),outline:g('outline')};if(o.to||o.q||o.draw||o.mark||o.find||o.outline)am.map=o}am.content=am.content.replace(/\n?<<<MAP[^\n]*?(>>>|$)/g,'').trimEnd()}
   {const nx=am.content.match(/<<<NEXT([^\n]*?)(>>>|$)/);if(nx){am.next=nx[1].split('|').map(z=>z.trim().replace(/^[-•\d.)\s]+/,'')).filter(z=>z&&z.length<=60).slice(0,3)}am.content=am.content.replace(/\n?<<<NEXT[\s\S]*$/,'').trimEnd()}
   {const cm=am.content.match(/<<<CLASS([^\n]*?)>>>/);am.content=am.content.replace(/\n?<<<CLASS[^\n]*?(>>>|$)/g,'').trimEnd();if(cm)autoClass(cm[1])}
   if(/<<<SVG(?![\s\S]*<\/svg>)/.test(am.content))am.content+='\n</svg>\nSVG>>>';
   if(!am.content.trim())throw {msg:NM+' could not answer just now. Please try again.'};
   delete am.live;if(!cloudMode&&left===0)store.set('vv2-gx',new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10))} // the last free answer: show the sign-in card under it
  catch(e){if(e&&e.name==='AbortError'){abortC=null;if(am&&am.content.trim()){am.content=am.content.replace(/\n?<<<(NEXT|SRC|CLASS)[\s\S]*$/,'').trimEnd();if(/<<<SVG(?![\s\S]*<\/svg>)/.test(am.content))am.content+='\n</svg>\nSVG>>>';am.stopped=1;delete am.live}else{if(am)hist.pop();hist.pop();const qq=inn.querySelector('#vmQ');if(qq&&!qq.value)qq.value=text}busy=false;save();draw();return}
   if(am)hist.pop();const msg=(e&&e.msg)||'Could not reach '+NM+'. Check your internet and try again.';
   if(!am||!am.content){hist.pop();if(pic)photo=pic}hist.push({role:'assistant',err:1,gx:e&&e.gx?1:0,content:msg});busy=false;draw();drawPhoto();
   const qq=inn.querySelector('#vmQ');if(qq&&!qq.value&&!/^Please help me with the question/.test(text))qq.value=text;return}
  abortC=null;busy=false;save();draw();keep()}
 async function open(){back=document.activeElement;sh.hidden=false;document.body.style.overflow='hidden';
  if(!cloudMode&&localStorage.getItem('vv-auth')&&window.VV_CLOUD_READY){inn.innerHTML=head()+'<div class="vmw"><p>Connecting…</p></div>';inn.querySelector('#vmX').onclick=close;try{await window.VV_CLOUD_READY}catch(e){}await new Promise(r=>setTimeout(r,300))}
  if(sh.hidden)return;
  chat();if(VP){sideDraw();sideLoad()}if(cloudMode&&!PL)await Promise.race([plusLoad(),new Promise(z=>setTimeout(z,2500))]);else plusLoad();pendGo()}
 function pendGo(){try{const p=JSON.parse(sessionStorage.getItem('vv2-vm-photo')||'null');sessionStorage.removeItem('vv2-vm-photo');if(p){photo=p.pdf?p:{data:p.full.split(',')[1],thumb:p.thumb,full:p.full};drawPhoto()}}catch(e){}
  let pend=null;try{pend=JSON.parse(sessionStorage.getItem('vv2-vm-pend'))}catch(e){}try{sessionStorage.removeItem('vv2-vm-pend')}catch(e){}
  if(pend&&pend.text){if(pend.text==='📷'){inn.querySelector('#vmCam').click()}else if(pend.send&&!busy)ask(pend.text);else{const q=inn.querySelector('#vmQ');q.value=pend.text;q.dispatchEvent(new Event('input'))}}}
 const MTAG={learn:'📚 Student mode',teach:'🧑‍🏫 Teacher mode',ask:'💬 General mode'};
 // first time: let each person choose how they want to use Vina (changeable any time from the switch at the top)
 function picker(done){const g=grpNow(),def=g==='a'?'ask':'learn';
  const C=[['learn','📚','Student','I am a student. Explain things to me step by step, with examples and practice questions.'],
   ...(g==='a'?[['teach','🧑‍🏫','Teacher','I am a teacher. Make worksheets, question papers with answer keys and lesson plans, ready to print.']]:[]),
   ['ask','💬','General','I want quick answers and help with tasks: letters, applications, explanations, plans and pictures.']];
  inn.innerHTML=head()+`<div class="vmpk"><h3>Who is using ${esc(NM)}?</h3><p class="note">Choose one. You can switch any time with the buttons at the top.</p>${C.map(([k,ic,t,d])=>`<button type="button" class="vmpc" data-pk="${k}"><span class="pi">${ic}</span><span><b>${t}${k===def?' <i>Suggested</i>':''}</b><small>${d}</small></span></button>`).join('')}</div>`;
  inn.querySelector('#vmX').onclick=close;
  inn.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const was=curMode();mode=b.dataset.pk;try{localStorage.setItem('vv2-vm-mode',mode);localStorage.setItem('vv2-vm-picked','1')}catch(e){}if(curMode()!==was){hist=[];newId();save()}done()});
  const f=inn.querySelector(`[data-pk="${def}"]`);f&&f.focus()}
 // open Vina from anywhere on the site: hero box, Meet Vina cards, menu button, or a link to #vidya
 function openWith(o){o=o||{};if(o.mode&&!busy){try{localStorage.setItem('vv2-vm-picked','1')}catch(e){}const was=curMode();mode=o.mode;if(curMode()!==was){hist=[];newId();save()}try{localStorage.setItem('vv2-vm-mode',mode)}catch(e){}}
  if(o.text){try{sessionStorage.setItem('vv2-vm-pend',JSON.stringify({text:o.text,send:!!o.send}))}catch(e){}}open()}
 // ---------- Vina Plus: paid upgrade through Razorpay. Hidden until CFG.plus is true AND the Worker has its Razorpay keys and prices ----------
 let PL=null,plAt=0;const API=p=>AI.url.replace(/\/+$/,'')+p;
 async function plusCall(p,b){const tk=await token();if(!tk)throw {msg:'Please sign in again.'};const r=await fetch(API(p),{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify(b||{})});const j=await r.json().catch(()=>({}));if(!r.ok)throw {msg:j.error||'Something went wrong. Please try again.'};return j}
 async function plusLoad(force){if(!cloudMode)return;if(!force&&PL&&Date.now()-plAt<3e5)return;try{PL=await plusCall('/me');plAt=Date.now();if(typeof PL.left==='number')left=PL.left;if(!sh.hidden&&inn.querySelector('#vmL'))draw()}catch(e){}}
 let rzLoad=null;const rzJs=()=>rzLoad||(rzLoad=new Promise((res,rej)=>{const a=document.createElement('script');a.src='https://checkout.razorpay.com/v1/checkout.js';a.onload=res;a.onerror=()=>{rzLoad=null;rej({msg:'The payment page could not load. Check your internet and try again.'})};document.head.appendChild(a)}));
 const inr=n=>'₹'+Number(n).toLocaleString('en-IN');const dmy=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
 function plusView(){if(busy)return;const P=(PL&&PL.plans)||{},m=P.m,y=P.y;
  inn.innerHTML=head()+`<div class="vmplus"><p class="vpk">⭐ Vina Plus</p><h3>${PL&&PL.plus?'You are on Vina Plus':'More of '+esc(NM)+', for the whole family'}</h3>
  ${PL&&PL.plus?`<p class="vpn">Active until <b>${esc(dmy(PL.until))}</b>. Thank you for supporting Vidyavana! 🙏</p>`:''}
  <ul><li><b>60 best answers a month</b>, instead of 5</li><li><b>40 quick answers a day</b>, instead of 10</li><li><b>Longer answers and longer PDFs</b> for notes, papers and projects</li><li>Learning on Vidyavana stays free for everyone. Plus helps keep it running.</li></ul>
  ${PL&&PL.pay?`<div class="vpb">${m?`<button type="button" data-pp="m"><b>${inr(m.rupees)}</b><span>for 1 month</span></button>`:''}${y?`<button type="button" data-pp="y"><b>${inr(y.rupees)}</b><span>for 1 year${m?` · save ${Math.max(0,Math.round(100-y.rupees/(m.rupees*12)*100))}%`:''}</span></button>`:''}</div>
  <p class="vpf">Prices include GST. One-time payment, no auto-renewal${PL&&PL.plus?': paying again adds to your current end date':''}. Paid securely through Razorpay to Brahmi Global Services, which runs Vidyavana. See our <a href="refund.html" target="_blank" rel="noopener">refund policy</a>.</p>`:'<p class="vpf">Vina Plus is opening soon.</p>'}
  <p class="vpe" id="vpE" role="alert" hidden></p><button type="button" class="vpback" id="vpBack">← Back to ${esc(NM)}</button></div>`;
  inn.querySelector('#vmX').onclick=close;inn.querySelector('#vpBack').onclick=()=>{chat();};
  inn.querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>plusBuy(b.dataset.pp,b))}
 async function plusBuy(plan,btn){const E=inn.querySelector('#vpE');const all=inn.querySelectorAll('[data-pp]');all.forEach(b=>b.disabled=true);E.hidden=true;
  const fail=e=>{all.forEach(b=>b.disabled=false);E.textContent=(e&&e.msg)||'Payment could not be completed. Please try again.';E.hidden=false};
  try{const [o]=await Promise.all([plusCall('/pay/order',{plan}),rzJs()]);
   const rz=new window.Razorpay({key:o.key,amount:o.amount,currency:'INR',order_id:o.order,name:'Vidyavana',description:o.name,image:location.origin+'/img/logo-192.png',theme:{color:'#0f2a22'},
    modal:{ondismiss:()=>all.forEach(b=>b.disabled=false)},
    handler:async x=>{try{E.textContent='Confirming your payment…';E.hidden=false;const v=await plusCall('/pay/verify',{order_id:x.razorpay_order_id,payment_id:x.razorpay_payment_id,signature:x.razorpay_signature});await plusLoad(true);if(PL){PL.plus=v.plus;PL.until=v.until}
     inn.innerHTML=head()+`<div class="vmplus"><p style="font-size:44px;margin:0">🎉</p><h3>Welcome to Vina Plus!</h3><p class="vpn">Active until <b>${esc(dmy(v.until))}</b>. A receipt is sent to you by Razorpay.</p><button type="button" class="vpgo" id="vpGo">Start asking ${esc(NM)}</button></div>`;
     inn.querySelector('#vmX').onclick=close;inn.querySelector('#vpGo').onclick=()=>chat()}catch(e){fail({msg:(e&&e.msg)||'We could not confirm the payment. If money was taken, it will be added within a few minutes, or write to contact@vidyavanagurukul.in.'})}}});
   rz.on('payment.failed',r=>fail({msg:'Payment failed'+(r&&r.error&&r.error.description?': '+r.error.description:'')+'. No money was taken, or it will be returned by your bank.'}));rz.open()}
  catch(e){fail(e)}}
 window.VV_PLUS=async()=>{await openWith();if(!cloudMode)return;await plusLoad(true);plusView()};
 window.VV_VIDYA={open:openWith};
 // the floating button is not needed while the home-page Ask box is on screen
 if('IntersectionObserver' in window){const seen=new Set();const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));document.body.classList.toggle('askinview',seen.size>0)});document.querySelectorAll('.heroask,.doors').forEach(f=>io.observe(f))}
 document.querySelectorAll('[data-vidya-only]').forEach(e=>e.hidden=false);
 document.querySelectorAll('[data-vidya-open]').forEach(b=>b.addEventListener('click',()=>toPage()));
 document.querySelectorAll('[data-vq]').forEach(b=>b.addEventListener('click',()=>b.dataset.vq==='📷'?camPage(b.dataset.vm):toPage({text:b.dataset.vq,mode:b.dataset.vm,send:true})));
 document.querySelectorAll('[data-vo]').forEach(b=>b.addEventListener('click',()=>toPage({mode:b.dataset.vo})));
 document.querySelectorAll('[data-vidya-form]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const q=f.querySelector('input'),t=q.value.trim();q.value='';toPage({text:t,send:!!t})}));
 document.querySelectorAll('[data-vidya-cam]').forEach(b=>b.addEventListener('click',()=>camPage()));
 const hashOpen=()=>{if(location.hash==='#vidya'||location.hash==='#vina'){if(!VP){location.replace('/vina-ai/');return}history.replaceState(null,'',location.pathname+location.search)}};addEventListener('hashchange',hashOpen);if(VP){sh.querySelector('#vxVeil').onclick=()=>sideOpen(false);document.addEventListener('keydown',e=>{if(e.key==='Escape')sideOpen(false)});sideDraw();open()}else setTimeout(hashOpen,600);
 // phones: keep the chat exactly the visible height, so the keyboard never hides the typing box
 if(window.visualViewport){const fit=()=>{if(sh.hidden||innerWidth>599){inn.style.height='';return}const v=visualViewport;inn.style.height=Math.round(v.height)+'px';sh.style.top=Math.round(v.offsetTop)+'px';sh.style.bottom='auto';sh.style.height=Math.round(v.height)+'px';const L=inn.querySelector('#vmL');if(L&&document.activeElement&&document.activeElement.id==='vmQ')L.scrollTop=L.scrollHeight};
  visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit);new MutationObserver(fit).observe(sh,{attributes:true,attributeFilter:['hidden']})}
 // the floating button leads to Vina's own page too. Only in the middle of an open lesson or test does the small box open, so nobody loses their place
 fab.onclick=()=>inLesson()?open():toPage();
 // keep the button clear of the phone toolbar except inside the full-screen readers
 const sync=()=>document.body.classList.toggle('rdopen',OV.some(([id])=>{const e=document.getElementById(id);return e&&!e.hidden}));
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']});sync();
}}

/* ---- Vidyavana app: install to the home screen (Android, iPhone, computer) and work offline ---- */

/* ---- updates reach the installed app by themselves ----
   When the app comes back to the screen (and every 30 minutes while open), it quietly checks for a newer version.
   If nothing is open it refreshes at once; if a lesson, chat or form is open it shows a small "Update" bar instead. */
{const APPV=142;const curV=[...document.scripts].some(x=>/\/app\.js\?v=\d+/.test(x.src))?APPV:0; // the version of this file itself, so an old copy beside a new page is noticed (tools/build_pages.py checks the number)
 let hidAt=0,lastChk=0,bar=null,newV=0;
 const busyNow=()=>!!document.querySelector('.sheet:not([hidden]),#reader:not([hidden]),.vmzoom,dialog[open]')||(()=>{const e=document.activeElement;return !!e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&!!e.value})();
 const reload=()=>{try{sessionStorage.setItem('vv2-upd',String(newV))}catch(e){}location.reload()};
 function showBar(){if(bar)return;bar=document.createElement('div');bar.className='updbar';bar.setAttribute('role','status');
  bar.innerHTML='<span>✨ New version ready</span><button type="button">Update</button><button type="button" class="updx" aria-label="Later">✕</button>';
  bar.children[1].onclick=reload;bar.children[2].onclick=()=>{bar.remove();bar=null};document.body.appendChild(bar)}
 async function check(away){if(!curV||Date.now()-lastChk<60000)return;lastChk=Date.now();
  try{const r=await fetch('/?upd='+Date.now(),{cache:'no-store'});if(!r.ok)return;const m=(await r.text()).match(/app\.js\?v=(\d+)/);if(!m)return;const v=+m[1];if(v<=curV)return;
   if(!(await (await fetch('/app.js?v='+v,{cache:'reload'})).text()).includes('APPV='+v+';')){lastChk=0;return} // the new code has not reached this server yet: try again later
   newV=v;
   let tried='';try{tried=sessionStorage.getItem('vv2-upd')||''}catch(e){}
   if(away&&!busyNow()&&tried!==String(v))reload();else showBar()}catch(e){}}
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')hidAt=Date.now();else check(hidAt&&Date.now()-hidAt>20000)});
 setInterval(()=>{if(document.visibilityState==='visible')check(false)},30*60000);
 setTimeout(()=>{check(false);setTimeout(()=>check(false),120000)},15000)}
{if('serviceWorker' in navigator&&/^https:/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 let deferred=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
 addEventListener('appinstalled',()=>{deferred=null;try{toast('Vidyavana app installed. Find it on your home screen.')}catch(e){}});
 const links=document.querySelectorAll('[data-getapp]');if(standalone())links.forEach(a=>a.hidden=true);
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 function help(){let s=document.getElementById('appSh');if(!s){s=document.createElement('div');s.id='appSh';s.className='sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label','Get the Vidyavana app');document.body.appendChild(s);
   s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-x]')){s.hidden=true;document.body.style.overflow=''}});s.addEventListener('keydown',e=>{if(e.key==='Escape'){s.hidden=true;document.body.style.overflow=''}})}
  const steps=ios?['Open this page in <b>Safari</b>.','Tap the <b>Share</b> button (the square with an arrow).','Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.']
   :/android/i.test(navigator.userAgent)?['Open this page in <b>Chrome</b>.','Tap the <b>⋮</b> menu at the top right.','Tap <b>Install app</b> or <b>Add to Home screen</b>, then <b>Install</b>.']
   :['Open this page in <b>Chrome</b> or <b>Edge</b>.','Click the <b>install</b> icon at the right end of the address bar, or open the <b>⋮</b> menu and choose <b>Install Vidyavana</b>.'];
  s.innerHTML=`<div class="sheetIn" style="text-align:center"><img src="img/logo-192.png" alt="" width="84" height="84" style="border-radius:50%"><h3 style="margin:10px 0 4px">Get the Vidyavana app</h3><p class="note" style="margin:0 0 14px">Free. Opens full screen from your home screen, starts fast and keeps the lessons you have opened for when you are offline. No app store download needed.</p><ol style="text-align:left;line-height:1.6;margin:0 0 16px;padding-left:22px">${steps.map(x=>`<li>${x}</li>`).join('')}</ol><button type="button" data-x>Got it</button></div>`;
  s.hidden=false;document.body.style.overflow='hidden';s.querySelector('[data-x]').focus()}
 async function get(e){e&&e.preventDefault();if(standalone()){toast('You are already using the Vidyavana app.');return}
  if(deferred){deferred.prompt();try{await deferred.userChoice}catch(x){}deferred=null;return}help()}
 links.forEach(a=>a.addEventListener('click',get));
 // a small, polite invitation to install: from the 2nd visit or after a minute, at most 3 times, never more than once in 10 days
 const NK='vv2-appnudge';let nst={n:0,t:0,v:0};try{nst=Object.assign(nst,JSON.parse(localStorage.getItem(NK)))}catch(e){}
 nst.v=(nst.v||0)+1;try{localStorage.setItem(NK,JSON.stringify(nst))}catch(e){}
 function nudge(){if(standalone()||nst.n>=3||Date.now()-nst.t<10*864e5||document.getElementById('appNudge'))return;
  if(!deferred&&!ios&&!/android/i.test(navigator.userAgent))return;
  const busy=()=>{const v=document.getElementById('vm'),a=document.getElementById('appSh'),ac=document.getElementById('acct');return (v&&!v.hidden)||(a&&!a.hidden)||(ac&&!ac.hidden)||document.body.classList.contains('typing')};
  if(busy()){setTimeout(nudge,15000);return}
  nst.n++;nst.t=Date.now();try{localStorage.setItem(NK,JSON.stringify(nst))}catch(e){}
  const b=document.createElement('div');b.id='appNudge';b.setAttribute('role','region');b.setAttribute('aria-label','Get the Vidyavana app');
  b.innerHTML=`<img src="img/logo-96.png" alt="" width="34" height="34"><div class="an-t"><b>Get the Vidyavana app</b><small>Free · one tap from your home screen</small></div><button type="button" class="an-go">Install</button><button type="button" class="an-x" aria-label="Not now">×</button>`;
  document.body.appendChild(b);requestAnimationFrame(()=>b.classList.add('in'));
  const bye=()=>{b.classList.remove('in');setTimeout(()=>b.remove(),300)};
  b.querySelector('.an-x').onclick=bye;b.querySelector('.an-go').onclick=()=>{bye();get()};setTimeout(()=>{if(b.isConnected)bye()},25000)}
 const st=document.createElement('style');st.textContent=`#appNudge{position:fixed;left:50%;top:calc(72px + env(safe-area-inset-top));z-index:30;width:min(560px,calc(100vw - 20px));display:flex;align-items:center;gap:10px;padding:8px 8px 8px 10px;background:#fffdf7;color:#13221c;border:1px solid #d6ae5c;border-radius:16px;box-shadow:0 12px 34px rgba(0,0,0,.25);transform:translate(-50%,-14px);opacity:0;transition:transform .3s,opacity .3s}
#appNudge.in{transform:translate(-50%,0);opacity:1}#appNudge img{border-radius:50%;flex:none}.an-t{flex:1;min-width:0}.an-t b{display:block;font-size:15px}.an-t small{display:block;font-size:12.5px;color:#5b6a62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#appNudge .an-go{flex:none;min-height:40px;padding:0 16px;border-radius:99px;background:#0f2a22;color:#f3c96b;border:0;font-weight:700;cursor:pointer}#appNudge .an-x{flex:none;width:36px;min-width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;background:none;border:0;color:#5b6a62;font-size:22px;cursor:pointer}
@media(min-width:761px){#appNudge{top:auto;bottom:24px;left:24px;transform:translateY(14px);width:400px}#appNudge.in{transform:none}}`;document.head.appendChild(st);
 if(!standalone()&&nst.n<3&&Date.now()-nst.t>=10*864e5)setTimeout(nudge,nst.v>=2?12000:60000);
}


/* ---------- Share: js/share.js opens the list of apps (WhatsApp first: how most Indian families pass things on) ---------- */
function vvShare(o){if(window.VVShare)return VVShare(o);const a=document.createElement('script');a.src='/js/share.js?v=2';a.onload=()=>VVShare(o);a.onerror=()=>window.open('https://wa.me/?text='+encodeURIComponent(o.text+(o.url?'\n'+o.url:'')),'_blank','noopener');document.head.appendChild(a)}
{const st=document.createElement('style');st.textContent=`.shrow{margin:12px 0 0}.shbtn{display:inline-flex;align-items:center;gap:7px;border:0;background:#d6ae5c;color:#13221c;border-radius:99px;padding:8px 18px;font:inherit;font-weight:600;font-size:15.5px;cursor:pointer;min-height:46px;box-shadow:0 1px 3px rgba(16,35,28,.25)}.shbtn svg{width:18px;height:18px}.shbtn:hover{background:#e3c179}.kact .shbtn,p .shbtn,div button.shbtn.shbtn{background:#d6ae5c;color:#13221c;border:0;min-height:46px;font-size:15.5px}button.shbtn.shbtn.shbtn svg{width:19px;height:19px;flex:none}.shbtn:active{background:#c79c45}`;document.head.appendChild(st);
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-share]');if(!b)return;e.preventDefault();e.stopPropagation();
  const [path,hash]=(b.dataset.su||'/').split('#');const url=location.origin+path+'?utm_source=share'+(hash?'#'+hash:''),text=b.dataset.st||'Vidyavana Online Gurukul';
  vvShare({text,url})},true)}
}

/* home-page festival countdown: a chip in the hero from 7 days before a festival to the day itself */
(function(){const el=document.getElementById('festChip');if(!el)return;
 const go=()=>fetch('/data/fest-next.json').then(r=>r.json()).then(L=>{
  const now=new Date(Date.now()+5.5*36e5),today=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate());
  const f=L.map(x=>Object.assign({},x,{n0:Math.round((Date.parse(x.d+'T00:00:00Z')-today)/864e5)})).find(x=>x.n0>=0);
  if(!f||f.n0>7)return;
  const when=f.n0===0?'Today is '+f.n:f.n0===1?f.n+' is tomorrow':f.n+' in '+f.n0+' days',sub=f.s==='makar-sankranti'?'Punya Kaal for your town · greetings':'Date, timings · greetings for WhatsApp';
  el.href='/festivals/'+f.s+'/';el.innerHTML='<span class="fci" aria-hidden="true">'+f.i+'</span><span>'+when+'<small>'+sub+'</small></span><span class="fcg" aria-hidden="true">›</span>';el.hidden=false}).catch(()=>{});
 ('requestIdleCallback' in window)?requestIdleCallback(go,{timeout:2500}):setTimeout(go,1200)})();

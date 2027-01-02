#!/usr/bin/env python3
"""Builds the public library pages (Gita, subjects, stories) from content/*.json
so search engines can read every lesson and story. Run from the repo root:
    python3 tools/build_pages.py
It rewrites /library, /gita, /subjects, /stories, /festivals, /exams, /practice and sitemap.xml.
(Festival dates come from data/festivals.json: run node tools/festdates.js first, once a year.)"""
import json, re, os, html, shutil, datetime
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
B = 'https://vidyavanagurukul.in/'
TODAY = datetime.date.today().isoformat()
E = lambda s: html.escape(str(s or ''), quote=True)

# ---- subjects, read from app.js so names stay in one place ----
app = open('app.js', encoding='utf-8').read()
S = {}
for m in re.finditer(r"^ (\w+):\{n:'([^']*)',d:'([^']*)',k:'(\w+)',p:'([^']*)'\}", app, re.M):
    S[m.group(1)] = dict(n=m.group(2).replace("\\'", "'"), d=m.group(3), k=m.group(4), p=m.group(5).replace("\\'", "'"))
assert len(S) == 20, len(S)

# hand-written titles and descriptions for each subject's main page (search results show these)
SEO = {
 'veda': ('Veda Path: Chanting & Memory | Vidyavana', 'Explore Vedic chanting, memory techniques and traditional ritual with 8 free video lessons, worked examples and a quiz in Veda Kula.'),
 'sanskrit': ('Sanskrit & Vyakarana Online | Vidyavana', 'Learn Sanskrit language, grammar and the sound of words with 8 free video lessons, key ideas and quizzes at Vidyavana Online Gurukul.'),
 'dharma': ('Dharma Shastra: Ethics & Duty | Vidyavana', 'Study duty, ethics, law and the stages of life in Dharma Shastra with 8 free video lessons and interactive quizzes in Veda Kula.'),
 'sangeeta': ('Sangeeta: Swara, Raga & Tala | Vidyavana', 'Discover classical Indian music rooted in the Samaveda (swara, raga and tala) through 8 free video lessons and quizzes in Kala Kula.'),
 'natya': ('Natya: Dance, Drama & Rasa | Vidyavana', 'Learn classical Indian dance, drama and the theory of rasa with 8 free video lessons, key concepts and quizzes at Vidyavana.'),
 'kavya': ('Kavya: Sanskrit & Indian Poetry | Vidyavana', 'Explore Indian poetry and literature from Valmiki to Kalidasa with 8 free video lessons, worked examples and quizzes in Kala Kula.'),
 'vastu': ('Vastu & Shilpa: Architecture & Craft | Vidyavana', 'Study traditional Indian architecture, sculpture, metalwork and crafts with 8 free video lessons and quizzes at Vidyavana Gurukul.'),
 'ganita': ('Vedic Ganita: Fast Mental Maths | Vidyavana', 'Master fast mental maths and number puzzles with 8 free Vedic Ganita video lessons, worked examples and quizzes in Ganita Kula.'),
 'jyotisha': ('Jyotisha: Ancient Indian Astronomy | Vidyavana', 'Explore the Sun, Moon and nakshatras in Jyotisha (ancient Indian astronomy) with 8 free video lessons and quizzes in Ganita Kula.'),
 'darshana': ('Darshana & Tarka: Philosophy & Logic | Vidyavana', 'Learn Indian philosophy, logic and the art of debate with 8 free video lessons, key ideas and quizzes in Darshana Kula.'),
 'itihasa': ('Itihasa: Indian Epics & Lessons | Vidyavana', "Discover India's great epics, their heroes and timeless lessons with 8 free video lessons and quizzes in Darshana Kula at Vidyavana."),
 'ayurveda': ('Ayurveda: Herbs, Doshas & Living | Vidyavana', 'Learn the traditional ideas of herbs, doshas and healthy living with 8 free Ayurveda video lessons and quizzes in Ayu Kula.'),
 'yoga': ('Yoga & Dhyana: Asana & Breath | Vidyavana', 'Explore asana, breathwork and stilling the mind with 8 free Yoga & Dhyana video lessons and quizzes in Ayu Kula at Vidyavana.'),
 'dhanurveda': ('Dhanurveda: Archery & Martial Arts | Vidyavana', 'Study traditional archery, martial arts and physical training with 8 free Dhanurveda video lessons and quizzes in Kshatra Kula.'),
 'chitrakala': ('Chitrakala: Indian Painting & Folk Art | Vidyavana', 'Learn Indian painting from Bhimbetka and Ajanta to Warli, Madhubani, miniatures and modern masters, in 8 free lessons with quizzes in Kala Kula.'),
 'rasashastra': ('Rasashastra: Early Indian Chemistry | Vidyavana', 'Explore India’s early chemistry: Kanada’s atom, attar distillation, natural dyes, glass, alloys and modern chemists, in 8 free lessons in Ganita Kula.'),
 'vrikshayurveda': ('Vrikshayurveda: Ancient Plant Science | Vidyavana', 'Discover Vrikshayurveda, the Ayurveda of trees: soil, seeds, water, natural plant food and healing plants, in 8 free lessons with quizzes in Ayu Kula.'),
 'pakashastra': ('Pakashastra: The Science of Indian Cooking | Vidyavana', 'Learn the science of Indian food: the six tastes, millets, spices, fermentation, eating by season and food safety, in 8 free lessons in Ayu Kula.'),
 'nauka': ('Nauka & Jala Vidya: Ships, Seas & Water | Vidyavana', 'Explore India’s seafaring and water wisdom: Lothal, stitched ships, monsoon sailing, ocean trade, navies and tanks, in 8 free lessons in Kshatra Kula.'),
 'artha': ('Arthashastra & Niti: Strategy & Ethics | Vidyavana', 'Learn classical Indian economics, statecraft and leadership with 8 free video lessons and quizzes in Kshatra Kula at Vidyavana.'),
}
assert set(SEO) == set(S), set(S) ^ set(SEO)
KN = {'veda': 'Veda Kula', 'kala': 'Kala Kula', 'ganita': 'Ganita Kula', 'darshana': 'Darshana Kula', 'ayu': 'Ayu Kula', 'kshatra': 'Kshatra Kula'}
vm = re.search(r'LESSON_VIDS=(\{.*?\});', app, re.S)
VIDS = json.loads(vm.group(1)) if vm else {}

def clip(t, n=155):
    t = re.sub(r'<[^>]+>', ' ', t).replace('&nbsp;', ' ')
    t = re.sub(r'\s+', ' ', t).strip()
    if len(t) <= n: return t
    c = t[:n + 12]; e = max(c.rfind(z) for z in ('. ', '। ', '? ', '! ')) # the last whole sentence, if it is long enough
    if e >= 70: return c[:e + 1]
    e = max(t[:n].rfind(z) for z in ('; ', ', ', ': ')); return t[:e] + '.' if e >= 90 else t[:n - 1].rsplit(' ', 1)[0].rstrip(',;:') + '…'

# ================= Vidyavana Exams: the site inside the site (/exams/ and /practice/) =================
XV = '31'  # version of css/exam.css and js/exam-app.js
XIC = {'my': '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>', 'all': '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', 'practice': '<path d="M4 20l1-4.5L16 4.5l3.5 3.5-11 11z"/>', 'report': '<path d="M5 20v-9M12 20V4M19 20v-6M3 20h18"/>', 'share': '<circle cx="18" cy="5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3"/>', 'find': '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'}
XW = {'te': ['నా పరీక్ష', 'అన్ని పరీక్షలు', 'సాధన', 'నివేదిక', 'వెతకండి', 'పరీక్షలు', 'నేరుగా పేజీకి వెళ్లండి', 'విద్యావన హోమ్', 'ఖాతా'], 'en': ['My exam', 'All exams', 'Practice', 'Report', 'Search', 'Exams', 'Skip to the page', 'Vidyavana home', 'Account'], 'hi': ['मेरी परीक्षा', 'सभी परीक्षाएँ', 'अभ्यास', 'रिपोर्ट', 'खोजें', 'परीक्षाएँ', 'सीधे पृष्ठ पर जाएँ', 'विद्यावन मुखपृष्ठ', 'खाता'], 'mr': ['माझी परीक्षा', 'सर्व परीक्षा', 'सराव', 'अहवाल', 'शोधा', 'परीक्षा', 'थेट पानावर जा', 'विद्यावन मुखपृष्ठ', 'खाते']}
EMO = re.compile('[\U0001F000-\U0001FAFF\u2600-\u2604\u2607-\u2712\u2714-\u2716\u2718-\u27BF\u23E9-\u23FA\uFE0F]+ ?')
XIC['acct'] = '<circle cx="12" cy="8.2" r="3.9"/><path d="M4.5 20c.7-4 3.7-6.2 7.5-6.2s6.8 2.2 7.5 6.2"/>'
XIC['home'] = '<path d="M4 11.2L12 4.5l8 6.7M6.2 9.6V19.5h11.6V9.6M10 19.5v-5h4v5"/>'
def xsvg(k): return f'<svg viewBox="0 0 24 24" aria-hidden="true">{XIC[k]}</svg>'
def exam_shell(doc, path, crumbs, up, lang):
    w = XW[lang]; pl = 'practice/' + ('' if lang == 'en' else lang + '/'); xl = 'exams/' + ('' if lang in ('en', 'te') else lang + '/'); full = path  # Telugu has one page so far
    if lang != 'en': path = path.replace(xl, 'exams/', 1); crumbs = [(n, u) if u != xl else (n, 'exams/') for n, u in crumbs]
    tab = 'my' if path == 'exams/' else 'all' if path == 'exams/all/' else 'practice' if path.startswith('practice/') else 'all'
    kind = 'exam' if path.startswith('exams/') and path not in ('exams/', 'exams/all/', 'exams/tet/') else 'notes' if path.count('/') > (1 if lang == 'en' else 2) and path.startswith('practice/') else 'page'
    link = [('my', xl, w[0]), ('all', xl + 'all/', w[1]), ('practice', pl, w[2]), ('report', pl + '#report', w[3]), ('acct', pl + '#save', w[8])]
    nav = lambda ic: ''.join(f'<a href="{up}{u}" data-bar="{k}"{" aria-current=page" if k == tab else ""}>{xsvg(k) if ic else ""}{n}</a>' for k, u, n in link)
    head = f'''<a class="skip" href="#main">{w[6]}</a><header class="xh"><div class="w"><a class="xb" href="{up}{xl}"><img src="{up}img/logo-96.png?v=3" alt="" width="34" height="34"><span>Vidyavana <i>Exams</i></span></a><nav class="xtab" aria-label="{w[5]}">{nav(0)}</nav><a class="xsb xhm" href="{up}" aria-label="{tr('Vidyavana home', lang)}">{xsvg('home')}<span>{tr('Vidyavana home', lang)}</span></a><button type="button" class="xsb xsh" data-vvs hidden aria-label="{NAVW.get(lang, {}).get('Share', 'Share')}">{xsvg('share')}<span>{NAVW.get(lang, {}).get('Share', 'Share')}</span></button><button type="button" class="xsb" data-search aria-label="{w[4]}">{xsvg('find')}<span>{w[4]}</span><kbd>/</kbd></button></div></header>'''
    doc = re.sub(r'<header class="top">.*?</header>', lambda m: head, doc, count=1, flags=re.S)
    cr = [(w[5], xl)] + ([(w[2], pl)] if path.startswith('practice/') and path != pl else []) + [c for c in crumbs if c[1] not in ('', 'exams/', pl)]
    if path == pl: cr = [(w[5], xl), (w[2], pl)]
    ch = '' if path == 'exams/' else '<nav class="crumbs" aria-label="Breadcrumb">' + ' <span aria-hidden="true">›</span> '.join(f'<a href="{up}{u}">{E(n)}</a>' if i < len(cr) - 1 else f'<span aria-current="page">{E(n)}</span>' for i, (n, u) in enumerate(cr)) + '</nav>'
    doc = re.sub(r'<nav class="crumbs".*?</nav>', lambda m: ch, doc, count=1, flags=re.S)
    a, b = doc.index('<main'), doc.index('</main>'); mid = EMO.sub('', doc[a:b]).replace(' →</', '</'); doc = doc[:a] + mid + doc[b:]
    doc = doc.replace('<main class="w">', '<main class="w" id="main">').replace('<body>', f'<body class="x" data-tab="{tab}" data-kind="{kind}"' + (' data-norec="1"' if path in ('exams/', 'exams/all/') else '') + '>', 1)
    doc = doc.replace('</footer>\n</body>', f'</footer>\n<nav class="xn" aria-label="{w[5]}">{nav(1)}</nav>\n<script src="{up}js/exam-app.js?v={XV}" defer></script>\n<script type="speculationrules">{{"prefetch":[{{"where":{{"and":[{{"href_matches":"/exams/*"}},{{"not":{{"href_matches":"/*\\\\?*"}}}}]}},"eagerness":"moderate"}}]}}</script>\n</body>')
    doc = doc.replace(f'<link rel="stylesheet" href="{up}css/watermark.css?v=1">', f'<link rel="stylesheet" href="{up}css/practice.css?v=20"><link rel="stylesheet" href="{up}css/exam.css?v={XV}">')
    doc = re.sub(r'<link rel="stylesheet" href="[./]*css/practice\.css\?v=7">', '', doc)
    doc = re.sub(r'<link rel="preconnect"[^\n]*\n<link rel="stylesheet" href="https://fonts[^\n]*\n(<style>.*?</style>\n)?', '', doc) if 0 else re.sub(r'<link rel="preconnect"[^\n]*\n<link rel="stylesheet" href="https://fonts[^\n]*\n', '', doc); doc = re.sub(r'<style>h1,h2,h3,\.brand\{[^<]*</style>\n', '', doc)
    doc = doc.replace('href="/manifest.webmanifest"', 'href="/exams.webmanifest"').replace(f'{up}img/apple-touch-icon.png?v=4"', '/img/icon-exam-180.png"><meta name="apple-mobile-web-app-title" content="Vidyavana Exams"').replace('<link rel="stylesheet" href="' + up + 'library/lib.css', f'<link rel="preload" href="{up}css/fonts/{"anek-latin" if lang == "en" else "mukta-devanagari-400"}.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="' + up + 'library/lib.css', 1)
    if full == 'exams/': doc = doc.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script>try{var l=localStorage["vv2-prac-lang"];if(l=="hi"||l=="mr")location.replace("/exams/"+l+"/")}catch(e){}</script>', 1)
    return doc.replace('</head>', '<script>try{if(localStorage["vv2-exam"]||(JSON.parse(localStorage["vv2-prac"]||"{}").plan||{}).x)document.documentElement.className="has-exam"}catch(e){}</script>\n</head>', 1)

def page(path, title, desc, crumbs, body, kind='Article', image='img/og-image.jpg?v=3', extra_ld=None, lang='en', alts=None):
    """Write one page. path like 'gita/chapter-2/' (directory, gets index.html)."""
    if len(title) > 65 and re.search(r' \| (Vidyavana|विद्यावन)( Exam Desk| परीक्षा| Exams)?$', title): title = title.rsplit(' | ', 1)[0]
    url = B + path
    depth = path.count('/')
    up = '../' * depth
    bl = {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": B + p} for i, (n, p) in enumerate(crumbs)]}
    main = {"@type": kind, "headline": title[:110], "name": title, "description": desc, "url": url, "inLanguage": lang,
            "image": B + image.split('?')[0], "dateModified": TODAY,
            "author": {"@type": "Organization", "name": "Vidyavana Online Gurukul", "url": B},
            "publisher": {"@type": "Organization", "name": "Vidyavana Online Gurukul", "url": B,
                          "logo": {"@type": "ImageObject", "url": B + "img/logo-512.png"}}}
    if kind == 'LearningResource':
        main["learningResourceType"] = "Lesson"; main["isAccessibleForFree"] = True
        main["audience"] = {"@type": "EducationalAudience", "educationalRole": "student"}
    graph = [bl, main] + (extra_ld or [])
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(',', ':'))
    cr = ' <span aria-hidden="true">›</span> '.join(
        (f'<a href="{up}{p}">{E(n)}</a>' if i < len(crumbs) - 1 else f'<span aria-current="page">{E(n)}</span>')
        for i, (n, p) in enumerate(crumbs))
    W = lambda w: NAVW.get(lang, {}).get(w, w)
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="{B}{a}">\n' for l, a in (alts or [])) + (f'<link rel="alternate" hreflang="x-default" href="{B}{alts[0][1]}">\n' if alts else '')
    tiro = {'hi': 'Tiro Devanagari Hindi', 'mr': 'Tiro Devanagari Marathi'}.get(lang)
    fam = f"&family={tiro.replace(' ', '+')}" if tiro else ''
    sty = f'<style>h1,h2,h3,.brand{{font-family:"{tiro}",Marcellus,serif}}</style>\n' if tiro else ''
    doc = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
{alt}<meta property="og:type" content="article"><meta property="og:site_name" content="Vidyavana Online Gurukul">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{B}{image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0f2a22">
<link rel="icon" type="image/png" sizes="32x32" href="{up}img/favicon-32.png?v=3"><link rel="apple-touch-icon" href="{up}img/apple-touch-icon.png?v=4">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Mukta:wght@400;500;600&family=Tiro+Devanagari+Sanskrit{fam}&display=swap">
<link rel="stylesheet" href="{up}library/lib.css?v=7">
{sty}<link rel="stylesheet" href="{up}css/watermark.css?v=1">
<link rel="manifest" href="/manifest.webmanifest">
<script src="{up}js/vc.js?v=5" defer></script>
<script src="{up}js/share.js?v=2" defer></script>
<script type="application/ld+json">{ld}</script>
</head>
<body>
<header class="top"><div class="w"><a class="brand" href="{up}"><img src="{up}img/logo-96.png?v=3" alt="" width="36" height="36">Vidyavana</a><button type="button" class="tsh" data-vvs hidden aria-label="{W("Share")}">{xsvg("share")}<span>{W("Share")}</span></button><nav aria-label="Main"><a href="{up}library/">{W("Library")}</a><a href="{up}gita/">{W("Gita")}</a><a href="{up}subjects/">{W("Gurukul")}</a><a href="{up}stories/">{W("Stories")}</a><a href="{up}festivals/">{W("Festivals")}</a><a href="{up}tithi/">{W("Tithis")}</a><a href="{up}exams/">{W("Exams")}</a><a href="{up}vina-ai/">{W("✨ Ask Vina")}</a><a class="app" href="{up}">{W("Open the app")}</a></nav></div></header>
<main class="w">
<nav class="crumbs" aria-label="Breadcrumb">{cr}</nav>
{body}
<p class="share"><b>{W("Share this page")}</b><a class="wa" href="https://wa.me/?text={quote(title.split(' | ')[0] + chr(10) + url + '?utm_source=share')}" target="_blank" rel="noopener">{W("Share on WhatsApp")}</a> <button type="button" class="vvs-b" data-vvs data-st="{E(title.split(' | ')[0])}" hidden>{xsvg("share")}{W("Other apps")}</button></p>
</main>
<footer><div class="w"><p class="fdv">विद्यावन गुरुकुलम्</p><p class="flinks"><span class="fn">Vidyavana Online Gurukul</span><i class="d"> · </i><a href="{up}">{W("Home")}</a><i class="d"> · </i><a href="{up}exams/{"" if lang == "en" else lang + "/"}">{W("Entrance and competitive exams")}</a><i class="d"> · </i><a href="{up}vina-ai/">{W("Vina AI")}</a><i class="d"> · </i><a href="{up}library/">{W("Library")}</a><i class="d"> · </i><a href="{up}about.html">{W("About us")}</a><i class="d"> · </i><a href="{up}institutions.html">{W("For schools")}</a><i class="d"> · </i><a href="{up}privacy.html">{W("Privacy notice")}</a><i class="d"> · </i><a href="{up}terms.html">{W("Terms of use")}</a><i class="d"> · </i><a href="{up}refund.html">{W("Refunds")}</a><i class="d"> · </i><a href="{up}contact.html">{W("Contact us")}</a></p><p class="small">{W("Operated by Brahmi Global Services, Margao, Goa. Lessons are for learning and are prepared carefully from traditional sources. Ayurveda and yoga content is not medical advice.")}</p></div></footer>
</body>
</html>
'''
    if path.startswith(('exams/', 'practice/')): doc = exam_shell(doc, path, crumbs, up, lang)
    os.makedirs(path, exist_ok=True)
    open(os.path.join(path, 'index.html'), 'w', encoding='utf-8').write(doc)
    URLS.append((path, '0.7' if depth > 1 else '0.8'))

def cta(href, text, sub=''):
    return f'<div class="cta"><a class="btn" href="{href}">{E(text)}</a>{f"<p>{E(sub)}</p>" if sub else ""}</div>'

def ideas_html(ideas):
    return '<div class="ideas">' + ''.join(f'<div><h3>{E(i["t"])}</h3><p>{E(i["b"])}</p></div>' for i in ideas) + '</div>'

NAVW = {'te': {'Entrance and competitive exams': 'ప్రవేశ, పోటీ పరీక్షలు', 'Vina AI': 'వీణా AI', 'Library': 'గ్రంథాలయం', 'Exams': 'పరీక్షలు', 'Practice': 'సాధన', 'Share on WhatsApp': 'WhatsAppలో పంపండి', 'Other apps': 'ఇతర యాప్‌లు', 'Share': 'పంచుకోండి', 'Share this page': 'ఈ పేజీని పంచుకోండి', 'Home': 'హోమ్', 'About us': 'మా గురించి', 'For schools': 'పాఠశాలల కోసం', 'Privacy notice': 'గోప్యతా ప్రకటన', 'Terms of use': 'వినియోగ నిబంధనలు', 'Refunds': 'డబ్బు వాపసు', 'Contact us': 'సంప్రదించండి'},
        'hi': {'Entrance and competitive exams': 'प्रवेश और प्रतियोगी परीक्षाएँ', 'Vina AI': 'वीणा AI', 'Library': 'पुस्तकालय', 'Gita': 'गीता', 'Gurukul': 'गुरुकुल', 'Subjects': 'विषय', 'Stories': 'कथाएँ', 'Festivals': 'त्योहार', 'Tithis': 'तिथि', 'Exams': 'परीक्षाएँ', 'Practice': 'अभ्यास', '✨ Ask Vina': '✨ वीणा से पूछें', 'Open the app': 'ऐप खोलें', 'Share on WhatsApp': 'WhatsApp पर भेजें', 'Other apps': 'दूसरे ऐप', 'Share': 'शेयर करें', 'Share this page': 'यह पेज शेयर करें', 'Home': 'मुखपृष्ठ', 'About us': 'हमारे बारे में', 'For schools': 'विद्यालयों के लिए', 'Privacy notice': 'निजता सूचना', 'Terms of use': 'उपयोग की शर्तें', 'Refunds': 'धन वापसी', 'Contact us': 'संपर्क करें', 'Operated by Brahmi Global Services, Margao, Goa. Lessons are for learning and are prepared carefully from traditional sources. Ayurveda and yoga content is not medical advice.': 'संचालक: ब्राह्मी ग्लोबल सर्विसेज़, मडगाँव, गोवा। पाठ सीखने के लिए हैं और पारंपरिक स्रोतों से ध्यान से तैयार किए गए हैं। आयुर्वेद और योग की सामग्री चिकित्सा सलाह नहीं है।'},
        'mr': {'Entrance and competitive exams': 'प्रवेश आणि स्पर्धा परीक्षा', 'Vina AI': 'वीणा AI', 'Library': 'ग्रंथालय', 'Gita': 'गीता', 'Gurukul': 'गुरुकुल', 'Subjects': 'विषय', 'Stories': 'कथा', 'Festivals': 'सण', 'Tithis': 'तिथी', 'Exams': 'परीक्षा', 'Practice': 'सराव', '✨ Ask Vina': '✨ वीणाला विचारा', 'Open the app': 'ॲप उघडा', 'Share on WhatsApp': 'WhatsApp वर पाठवा', 'Other apps': 'इतर ॲप', 'Share': 'शेअर करा', 'Share this page': 'हे पान शेअर करा', 'Home': 'मुखपृष्ठ', 'About us': 'आमच्याविषयी', 'For schools': 'शाळांसाठी', 'Privacy notice': 'गोपनीयता सूचना', 'Terms of use': 'वापराच्या अटी', 'Refunds': 'परतावा', 'Contact us': 'संपर्क', 'Operated by Brahmi Global Services, Margao, Goa. Lessons are for learning and are prepared carefully from traditional sources. Ayurveda and yoga content is not medical advice.': 'संचालक: ब्राह्मी ग्लोबल सर्व्हिसेस, मडगाव, गोवा. पाठ शिकण्यासाठी आहेत आणि पारंपरिक स्रोतांवरून काळजीपूर्वक तयार केले आहेत. आयुर्वेद आणि योगाचा मजकूर हा वैद्यकीय सल्ला नाही.'}}
URLS = []
for d in ['library', 'gita', 'subjects', 'stories', 'festivals', 'tithi', 'exams', 'practice']:
    if os.path.isdir(d):
        for x in os.listdir(d):
            p = os.path.join(d, x)
            if os.path.isdir(p): shutil.rmtree(p)
            elif x == 'index.html': os.remove(p)

# ================= Bhagavad Gita =================
CH = [json.load(open(f'content/gita/ch{n:02d}.json', encoding='utf-8')) for n in range(1, 19)]

# keep the Gita video ids in gita-data.js (used by the home slideshow) in step with content/gita/chNN.json
def _sync_gita_vids():
    gd = open('gita-data.js', encoding='utf-8').read()
    for c in CH:
        v = c.get('video') if re.fullmatch(r'[A-Za-z0-9_-]{11}', c.get('video') or '') else ''
        pat = re.compile(r'(\{"n":%d,"dv":[^{}]*?)(,"vid":"[^"]*")?\}' % c['n'])
        gd, k = pat.subn(lambda m: m.group(1) + (f',"vid":"{v}"' if v else '') + '}', gd, count=1)
        assert k == 1, c['n']
    open('gita-data.js', 'w', encoding='utf-8').write(gd)
_sync_gita_vids()
SHATKA = lambda n: 'Karma Shatka (chapters 1–6)' if n <= 6 else ('Bhakti Shatka (chapters 7–12)' if n <= 12 else 'Jnana Shatka (chapters 13–18)')
tiles = ''.join(f'<li><a href="chapter-{c["n"]}/"><b>Chapter {c["n"]}</b> · {E(c["en"])}<br><span class="dv" lang="sa">{E(c["yoga"])}</span> · {c["verses"]} shlokas</a></li>' for c in CH)
page('gita/', 'Bhagavad Gita for all ages: all 18 chapters explained | Vidyavana',
     'Learn the Shrimad Bhagavad Gita chapter by chapter: simple summaries, 79 key shlokas in Sanskrit with meaning, stories for children and deeper ideas for teens and adults.',
     [('Home', ''), ('Bhagavad Gita', 'gita/')],
     f'''<h1>Shrimad Bhagavad Gita <span class="dv" lang="sa">श्रीमद्भगवद्गीता</span></h1>
<p class="lead">The Bhagavad Gita is the song of the Divine: Shri Krishna’s teaching to Arjuna on the battlefield of Kurukshetra, told in 18 chapters and 700 shlokas. On Vidyavana every chapter has a short story, its key shlokas in Sanskrit with meanings, simple practices and a quiz, with one level for children and a deeper level for teens and adults.</p>
<p>The 18 chapters are traditionally grouped into three sets of six: the Karma Shatka on action (1–6), the Bhakti Shatka on devotion (7–12) and the Jnana Shatka on knowledge (13–18).</p>
{cta("../#gita", "Start the Gita Path in the app", "Free. Quizzes, badges, recitation practice and a certificate when you finish all 18 chapters.")}
<h2>All 18 chapters</h2><ol class="tiles">{tiles}</ol>''', kind='WebPage')

for c in CH:
    n = c['n']
    keys = ''.join(f'''<article class="shloka" id="v{k['v']}"><p class="ref">Gita {n}.{k['v']} · {E(k['sp'])}</p>
<p class="dv sl" lang="sa">{k['dv']}</p><p class="ia" lang="sa-Latn">{E(k['ia'])}</p>
<p><b>Meaning:</b> {E(k['m'])}</p>{f'<p class="kid"><b>For children:</b> {E(k["kid"])}</p>' if k.get('kid') else ''}</article>''' for k in c['keys'])
    bond = ''
    if c.get('bond'):
        bd = c['bond']
        bond = '<h2>Krishna and Arjuna: a sacred bond</h2><p class="tags">' + ' · '.join(E(t) for t in bd['tags']) + '</p>' + ''.join(f'<p>{E(p)}</p>' for p in bd['deep'])
    nav = '<nav class="pn">' + (f'<a href="../chapter-{n-1}/">← Chapter {n-1}</a>' if n > 1 else '<span></span>') + (f'<a href="../chapter-{n+1}/">Chapter {n+1} →</a>' if n < 18 else '<a href="../">All chapters →</a>') + '</nav>'
    t = c.get('try') or {}
    gvid = c.get('video') if re.fullmatch(r'[A-Za-z0-9_-]{11}', c.get('video') or '') else ''
    gv = f'<h2>Watch chapter {n}</h2><div class="vid"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/{gvid}" title="Bhagavad Gita chapter {n} video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>' if gvid else ''
    body = f'''<p class="eyebrow">Bhagavad Gita · Chapter {n} of 18 · {c['verses']} shlokas · {SHATKA(n)}</p>
<h1>Bhagavad Gita Chapter {n}: {E(c['en'])} <span class="dv" lang="sa">({E(c['yoga'])})</span></h1>
<p class="lead">{E(c['sum'])}</p>
{gv + chr(10) if gv else ''}{cta(f"../../#gita-{n}", f"Study chapter {n} in the app", "Quiz, badge and recitation practice. Free.")}
<h2>The story of chapter {n}</h2>{''.join(f'<p>{E(p)}</p>' for p in c['deep'])}
{bond}
<h2>Chapter {n} for children</h2>{''.join(f'<p>{E(p)}</p>' for p in c['kid'])}
<h2>Key shlokas of chapter {n} with meaning</h2>{keys}
<h2>Main ideas</h2>{ideas_html(c['ideas'])}
{f'<h2>Try it: {E(t.get("t"))}</h2><p>{E(t.get("b"))}</p>' if t else ''}
{cta(f"../../#gita-{n}", f"Take the chapter {n} quiz")}
{nav}'''
    page(f'gita/chapter-{n}/', f'Bhagavad Gita Chapter {n} Summary and Meaning: {c["en"]}',
         clip(f'Bhagavad Gita chapter {n}, {c["en"]}: {c["sum"]} Key shlokas in Sanskrit with meaning, a story for children and simple practices.'),
         [('Home', ''), ('Bhagavad Gita', 'gita/'), (f'Chapter {n}', f'gita/chapter-{n}/')], body, kind='LearningResource')

# ================= 20 subjects, 8 parts each =================
def part(sid, p):
    f = f'content/{sid}.json' if p == 1 else f'content/{sid}-{p}.json'
    return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else None

rows = ''
NEW5 = ('chitrakala', 'rasashastra', 'vrikshayurveda', 'pakashastra', 'nauka') # newest first, the same order as the cards (CARDS in app.js)
for sid, s in sorted(S.items(), key=lambda z: NEW5.index(z[0]) if z[0] in NEW5 else 9):
    rows += f'<li><a href="{sid}/"><b>{E(s["n"])}</b> <span class="dv" lang="sa">{E(s["d"])}</span><br>{E(s["p"])}</a></li>'
page('subjects/', 'Twenty subjects of Indian knowledge: free lessons for all ages | Vidyavana',
     'Free illustrated lessons in 20 traditional Indian subjects, from Vedas, Sanskrit, Yoga and Ayurveda to painting, early chemistry, plant science, cooking and seafaring.',
     [('Home', ''), ('Subjects', 'subjects/')],
     f'''<h1>Twenty subjects of the ashram</h1>
<p class="lead">Vidyavana teaches twenty traditional Indian subjects, each in eight parts with key ideas, a worked example and a short quiz. They are grouped into six kulas, the houses of the gurukul.</p>
{cta("../#subjects", "Open the subjects in the app")}<ul class="tiles">{rows}</ul>''', kind='WebPage')

for sid, s in S.items():
    parts = [(p, part(sid, p)) for p in range(1, 9)]
    parts = [(p, d) for p, d in parts if d]
    plist = ''.join(f'<li><a href="{"./" if p == 1 else f"part-{p}/"}"><b>Part {p}</b> · {E(d["title"] if p > 1 else "Introduction to " + s["n"])}</a></li>' for p, d in parts)
    for p, d in parts:
        here = f'subjects/{sid}/' if p == 1 else f'subjects/{sid}/part-{p}/'
        up_s = '' if p == 1 else '../'
        title_txt = f'{s["n"]}: an introduction' if p == 1 else d['title']
        ex = d.get('example') or {}
        exh = ''
        if ex:
            exh = f'<h2>Worked example: {E(ex.get("t"))}</h2>' + (f'<p class="dv sl" lang="sa">{E(ex["dv"])}</p>' if ex.get('dv') else '') + (f'<p class="ia">{E(ex["ro"])}</p>' if ex.get('ro') else '') + f'<p>{E(ex.get("b"))}</p>'
        t = d.get('try') or {}
        deeper = ''
        if d.get('deeper'):
            deeper = '<h2>Going deeper</h2>' + ideas_html(d['deeper'])
        vid = (VIDS.get(sid) or [None] * 8)[p - 1] if VIDS.get(sid) and len(VIDS[sid]) >= p else None
        vh = f'<div class="vid"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/{vid}" title="{E(s["n"])} part {p} video lesson" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>' if vid else ''
        app_link = f'{up_s}../../#learn-{sid}' + ('' if p == 1 else f'-{p}')
        nav = '<nav class="pn">'
        if p > 1:
            prev = '../' if p - 1 == 1 else f'../part-{p-1}/'
            nav += f'<a href="{prev}">← Part {p-1}</a>'
        else:
            nav += '<span></span>'
        if p < len(parts):
            nxt = f'part-{p+1}/' if p == 1 else f'../part-{p+1}/'
            nav += f'<a href="{nxt}">Part {p+1} →</a>'
        nav += '</nav>'
        intro = d.get('intro') or []
        body = f'''<p class="eyebrow">{E(s["n"])} · Part {p} of 8 · {E(KN.get(s["k"], ""))}</p>
<h1>{E(title_txt)} <span class="dv" lang="sa">{E(s["d"])}</span></h1>
{''.join(f'<p{" class=lead" if i == 0 else ""}>{E(x)}</p>' for i, x in enumerate(intro))}
{vh}
{cta(app_link, f"Study part {p} in the app", "Animated explainer, quiz, progress and certificate. Free.")}
<h2>Key ideas</h2>{ideas_html(d.get("ideas") or [])}
{exh}
{f'<h2>Try it: {E(t.get("t"))}</h2><p>{E(t.get("b"))}</p>' if t else ''}
{deeper}
{cta(app_link, f"Take the part {p} quiz")}
{nav}
<h2>All parts of {E(s["n"])}</h2><ol class="plist">{plist.replace('href="./"', f'href="{"./" if p == 1 else "../"}"').replace('href="part-', f'href="{"" if p == 1 else "../"}part-')}</ol>'''
        crumbs = [('Home', ''), ('Subjects', 'subjects/'), (s['n'], f'subjects/{sid}/')] + ([] if p == 1 else [(f'Part {p}', here)])
        desc = clip(f'{s["n"]} for children and beginners, part {p}: ' + ' '.join(intro))
        if p == 1: desc = SEO[sid][1]
        page(here, f'{title_txt} – {s["n"]} lesson for children | Vidyavana' if p > 1 else SEO[sid][0],
             desc, crumbs, body, kind='LearningResource')

# ================= Stories =================
SER = [json.load(open(f'content/{x}.json', encoding='utf-8')) for x in ('ramayana', 'mahabharata', 'panchatantra')]
SERDESC = {'ramayana': 'The story of Rama, Sita, Lakshmana and Hanuman, retold for children in 12 short episodes.',
           'mahabharata': 'The great epic of the Pandavas and Kauravas, retold for children in 24 short episodes.',
           'panchatantra': 'The ancient animal fables of wisdom and good sense, retold for children in 18 short stories.'}
srows = ''.join(f'<li><a href="{x["id"]}/"><b>{E(x["n"])}</b> <span class="dv" lang="sa">{E(x["dv"])}</span><br>{E(SERDESC[x["id"]])}</a></li>' for x in SER)
page('stories/', 'Ramayana, Mahabharata and Panchatantra stories for kids with videos | Vidyavana',
     'Read, watch and listen: the Ramayana in 12 episodes, the Mahabharata in 24 and 18 Panchatantra stories, retold simply for children, each with a short video and a question.',
     [('Home', ''), ('Stories', 'stories/')],
     f'''<h1>Stories of India for children</h1><p class="lead">Short illustrated episodes from the Ramayana, the Mahabharata and the Panchatantra. Each one takes about two minutes to read, has a short video and audio narration, and ends with a question.</p>
{cta("../#katha", "Watch the stories in the app")}<ul class="tiles">{srows}</ul>''', kind='WebPage')
for x in SER:
    sid = x['id']; eps = x['eps']; nm = x['n'].replace('The ', '')
    lst = ''.join(f'<li><a href="episode-{i+1}/">Episode {i+1}: {E(e["t"])}</a></li>' for i, e in enumerate(eps))
    page(f'stories/{sid}/', f'{x["n"]} for kids: {len(eps)} short story episodes with video | Vidyavana',
         clip(SERDESC[sid] + ' Read each episode free, watch the video and answer a question.'),
         [('Home', ''), ('Stories', 'stories/'), (x['n'], f'stories/{sid}/')],
         f'''<h1>{E(x["n"])} for children <span class="dv" lang="sa">{E(x["dv"])}</span></h1><p class="lead">{E(SERDESC[sid])}</p>
{cta(f"../../#katha-{sid}-01", "Watch from episode 1 in the app")}<ol class="plist">{lst}</ol>''', kind='WebPage')
    for i, e in enumerate(eps):
        n = i + 1; key = f'{sid}-{n:02d}'
        img = f'video/stories/{key}.jpg'
        has_img = os.path.exists(img)
        nav = '<nav class="pn">' + (f'<a href="../episode-{n-1}/">← Episode {n-1}</a>' if n > 1 else '<span></span>') + (f'<a href="../episode-{n+1}/">Episode {n+1} →</a>' if n < len(eps) else f'<a href="../">All episodes →</a>') + '</nav>'
        q = ''
        if e.get('q'):
            q = f'<h2>Think about it</h2><p><b>{E(e["q"])}</b></p><details><summary>Show the answer</summary><p>{E(e["o"][e["a"]])}</p></details>'
        body = f'''<p class="eyebrow">{E(x["n"])} · Episode {n} of {len(eps)}</p>
<h1>{E(e["t"])} <span class="sub">– {E(nm)} story for kids, episode {n}</span></h1>
{f'<a class="poster" href="../../../#katha-{key}"><img src="../../../{img}" alt="{E(e["t"])}, an illustration from the {E(nm)}" width="1280" height="720" loading="lazy"><span>▶ Watch the video</span></a>' if has_img else ''}
{''.join(f'<p>{E(p)}</p>' for p in e['b'])}
{f'<p class="next"><i>Next time: {E(e["cl"])}</i></p>' if e.get('cl') else ''}
{q}
{('<h2>About this episode</h2>' + ''.join(f'<h3>{E(k["t"])}</h3><p>{E(k["b"])}</p>' for k in e['km'])) if e.get('km') else ''}
{cta(f"../../../#katha-{key}", "Watch or listen to this episode", "Free video and audio narration in the app.")}
{nav}'''
        page(f'stories/{sid}/episode-{n}/', f'{e["t"]} – {nm} story for kids, episode {n} | Vidyavana',
             clip(f'{nm} for children, episode {n}: ' + ' '.join(e['b'])), [('Home', ''), ('Stories', 'stories/'), (x['n'], f'stories/{sid}/'), (f'Episode {n}', f'stories/{sid}/episode-{n}/')],
             body, image=(img if has_img else 'img/og-image.jpg?v=3'))

# ================= Library hub =================
page('library/', 'Free library of Indian knowledge for children: Gita, subjects and stories | Vidyavana',
     'Everything on Vidyavana in one place: the Bhagavad Gita in 18 chapters, 20 traditional subjects in 160 lessons, and Ramayana, Mahabharata and Panchatantra stories for children.',
     [('Home', ''), ('Library', 'library/')],
     f'''<h1>The Vidyavana library</h1><p class="lead">Vidyavana Online Gurukul shares India’s sacred, ancient knowledge with learners of every age, everywhere. Browse every lesson and story here, then open the app to take quizzes, earn badges and track your progress.</p>
<ul class="tiles big">
<li><a href="../gita/"><b>Bhagavad Gita</b> <span class="dv" lang="sa">श्रीमद्भगवद्गीता</span><br>18 chapters, 79 key shlokas with meaning, for children and adults.</a></li>
<li><a href="../subjects/"><b>Twenty subjects</b> <span class="dv" lang="sa">विद्या</span><br>Vedas, Sanskrit, Yoga, Ayurveda, Vedic maths, painting, cooking and more: 160 lessons.</a></li>
<li><a href="../stories/"><b>Stories</b> <span class="dv" lang="sa">कथा</span><br>Ramayana, Mahabharata and Panchatantra in 54 short episodes with video.</a></li>
</ul>
<h2>All subjects</h2><ul class="links">{''.join(f'<li><a href="../subjects/{sid}/">{E(s["n"])}</a></li>' for sid, s in S.items())}</ul>
<h2>Gita chapters</h2><ul class="links">{''.join(f'<li><a href="../gita/chapter-{c["n"]}/">Chapter {c["n"]}: {E(c["en"])}</a></li>' for c in CH)}</ul>
{cta("../", "Open the Vidyavana app")}''', kind='WebPage')

# ================= Festivals (dates from data/festivals.json, text from content/festivals.json) =================
FD = json.load(open('data/festivals.json', encoding='utf-8'))
FT = json.load(open('content/festivals.json', encoding='utf-8'))
# optional extra sections for a festival page (tools, lessons, kids' corner): content/fest-extra/<slug>.html
EXTRA = {f[:-5]: open('content/fest-extra/' + f, encoding='utf-8').read() for f in (os.listdir('content/fest-extra') if os.path.isdir('content/fest-extra') else []) if f.endswith('.html')}
assert set(FD) == set(FT), set(FD) ^ set(FT)
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
def ist(iso): return datetime.datetime.fromisoformat(iso.replace('Z', '+00:00')).astimezone(IST)
def tfmt(iso):
    x = ist(iso); return x.strftime('%I:%M %p').lstrip('0') + x.strftime(', %a %d %b').replace(' 0', ' ')
def dfmt(d, long=True):
    x = datetime.date.fromisoformat(d); return x.strftime('%A, %d %B %Y' if long else '%a %d %b %Y').replace(' 0', ' ')
RULE = {'rise': 'the day its tithi is running at sunrise',
        'noon': 'the day its tithi runs during madhyahna, the middle part of the day, when the puja is done',
        'aft': 'the day its tithi runs during aparahna, the afternoon',
        'eve': 'the day its tithi runs during pradosh, the time just after sunset',
        'night': 'the day its tithi runs at nishita, the time around midnight'}
def frow(x):
    sp = x.get('span')
    diff = '; '.join(f'{c}: {dfmt(d, False)}' for c, d in x['differs'])
    return (f'<tr><td><b>{dfmt(x["date"], False)}</b></td><td>{E(x["tithi"])}, {E(x["masa"])}</td>'
            f'<td>{E(tfmt(sp["start"]) + " to " + tfmt(sp["end"])) if sp else (E("Sun enters Makara: " + tfmt(x["sankranti"])) if x.get("sankranti") else "")}</td><td>{E(diff) if diff else "Same across India"}</td></tr>')
# Festival videos, by festival slug: (YouTube ID, title)
FEST_VIDS = {
 'makar-sankranti': ('GG4s_MLFEeA', 'Makar Sankranti & Haldi-Kumkum · The Festival of the Sun and Sweet Words'),
}

# the video sits at the top of the page: a picture with a play button; YouTube itself loads only after the tap, so the page stays fast
def fest_vid(k):
    if k not in FEST_VIDS: return ''
    i, ft = FEST_VIDS[k][0], E(FEST_VIDS[k][1])
    return f"""<figure class="fvid"><div class="vid"><button type="button" data-yt="{i}" data-t="{ft}" aria-label="Play the video: {ft}"><img src="https://i.ytimg.com/vi/{i}/maxresdefault.jpg" alt="" width="1280" height="720" fetchpriority="high"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></button></div><figcaption>{ft}</figcaption></figure>
"""
FVJS = """<script>document.querySelectorAll('.fvid [data-yt]').forEach(function(b){b.onclick=function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0&playsinline=1';f.title=b.dataset.t;f.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.replaceWith(f);f.focus()}})</script>"""

upcoming = sorted(((k, v) for k, v in FD.items() if v['dates']), key=lambda kv: kv[1]['dates'][0]['date'])
for i, (k, v) in enumerate(upcoming):
    t, nx = FT[k], v['dates'][0]
    yr = nx['date'][:4]
    sp = nx.get('span')
    title = f'{t["t"]} {yr}: ' + ('Date, Punya Kaal and Sankranti Time' if v['moment'] == 'sun' else 'Date and Tithi Timings') + ' | Vidyavana'
    desc = clip(f'{t["t"]} {yr} is on {dfmt(nx["date"])}.' + (f' {nx["tithi"]} runs from {tfmt(sp["start"])} to {tfmt(sp["end"])} (IST).' if sp else (f' The Sun enters Makara at {tfmt(nx["sankranti"])} (IST).' if nx.get('sankranti') else '')) + (' Punya Kaal for your town, ' if k in EXTRA else ' ') + ('meaning' if k in EXTRA else 'Meaning') + ', how it is celebrated and dates up to 2029.')
    rule = (f'{t["t"]} is kept on the day after Holika Dahan.' if v['after'] else
            f'{t["t"]} follows the Sun: it is kept on the day the Sun enters Makara (sidereal Capricorn). When that happens after sunset, as it often does, the festival moves to the next day.' if v['moment'] == 'sun' else
            f'{t["t"]} falls on {v["tithi"]} of {v["masa"]} (the lunar month named the amanta way, as in Goa, Maharashtra, Gujarat and the south). It is kept on {RULE[v["moment"]]}.')
    any_diff = any(x['differs'] for x in v['dates'])
    fvid = fest_vid(k)
    prevk, nextk = upcoming[i - 1][0], upcoming[(i + 1) % len(upcoming)][0]
    body = f"""<article class="lesson">
<p class="eyebrow">{'Solar festival · ' + E(nx['masa']) if v['moment'] == 'sun' else 'Festival · ' + E(v['masa'])}</p>
<h1>{E(v['icon'])} {E(t['t'])} {yr}</h1>
<p class="dv">{E(t['dv'])}</p>
{f'<p class="fday">{dfmt(nx["date"])}</p>' + fvid if fvid else ''}<div class="callout"><p><b>{E(t['t'])} {yr}: {dfmt(nx['date'])}</b></p>
{f"<p>{E(nx['tithi'])} runs from <b>{E(tfmt(sp['start']))}</b> to <b>{E(tfmt(sp['end']))}</b> (Indian time, the same moment everywhere in India).</p>" if sp else ""}{f"<p>The Sun enters Makara at <b>{E(tfmt(nx['sankranti']))}</b> (Indian time).</p>" if nx.get('sankranti') else ""}
<div class="rmb"><button type="button" class="btn" id="greetBtn" data-slug="{k}" data-name="{E(t['t'])}" data-icon="{E(v['icon'])}" data-date="{dfmt(nx['date'])}">🖼️ WhatsApp greeting</button><div id="remind" data-slug="{k}" data-name="{E(t['t'])}" data-icon="{E(v['icon'])}" data-date="{nx['date']}"></div></div>
{"<p>" + E('Date by city: ' + '; '.join(f'{c}: {dfmt(d, False)}' for c, d in nx['differs'])) + ". Other cities follow Panaji's date.</p>" if nx['differs'] else "<p>The date is the same in Delhi, Mumbai, Kolkata, Chennai, Bengaluru and Panaji.</p>"}</div>
<h2>What is {E(t['t'])}?</h2><p>{E(t['what'])}</p>
<h2>How it is celebrated</h2><p>{E(t['how'])}</p>
{f"<h2>In Goa</h2><p>{E(t['goa'])}</p>" if t['goa'] else ""}
<h2>{E(t['t'])} dates up to 2029</h2>
<div class="tw"><table><thead><tr><th>Date</th><th>Tithi and month</th><th>Tithi runs (IST)</th><th>Other cities</th></tr></thead><tbody>{''.join(frow(x) for x in v['dates'])}</tbody></table></div>
<h2>How the date is worked out</h2><p>{E(rule)}{f' <a href="../../tithi/{v["tithi"].split()[-1].lower()}/">What is {E(v["tithi"].split()[-1])}?</a>' if v['tithi'] else ''} Dates are worked out from the positions of the Sun and Moon for Panaji, Goa, and checked for Delhi, Mumbai, Kolkata, Chennai and Bengaluru{" (where a city differs, it is shown above)" if any_diff else ""}. Traditions and temples can differ, so for a vrat or ceremony please confirm with your family priest.</p>
{EXTRA.get(k, "")}
{cta("../../#panchang-calendar", "📅 See the full panchang calendar", "Every date, tithi, festival and fast, for your own town with 📍 Use my location. Free, and printable.")}
<p>Have a question about {E(t['t'])}? <a href="../../vina-ai/">Ask Vina AI ✨</a></p>
<script src="../../js/greet.js?v=5" defer></script><script src="../../js/remind.js?v=2" defer></script><script>document.addEventListener('DOMContentLoaded',function(){{var b=document.getElementById('greetBtn');if(b)b.onclick=function(){{VVGreet.share({{slug:b.dataset.slug,name:b.dataset.name,icon:b.dataset.icon,date:b.dataset.date}},b)}};VVRemind.mount(document.getElementById('remind'))}})</script>
{FVJS if fvid else ''}<p class="pn"><a href="../{prevk}/">← {E(FT[prevk]['t'])}</a> · <a href="../">All festivals</a> · <a href="../{nextk}/">{E(FT[nextk]['t'])} →</a></p>
</article>"""
    page(f'festivals/{k}/', title, desc, [('Home', ''), ('Festivals', 'festivals/'), (t['t'], f'festivals/{k}/')], body)
# a small list of coming festival days for the home-page countdown (app.js reads /data/fest-next.json)
_nx = sorted((x['date'], k) for k, v in FD.items() for x in v['dates'])
json.dump([{'s': k, 'n': FT[k]['t'], 'i': FD[k]['icon'], 'd': d} for d, k in _nx], open('data/fest-next.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# the festivals list, in the order they come next
rows = ''.join(f'<li><a href="{k}/"><b>{E(v["icon"])} {E(FT[k]["t"])}</b></a> <span class="note">{dfmt(v["dates"][0]["date"])}{" · ▶ Video" if k in FEST_VIDS else ""}</span></li>' for k, v in upcoming)
fvs = ''.join(fest_vid(k) for k, v in upcoming if k in FEST_VIDS)  # on the list page too, the coming festival first
page('festivals/', 'Hindu Festival Dates and Tithi Timings | Vidyavana',
     'Dates and tithi timings for Gudi Padwa, Ganesh Chaturthi, Navaratri, Diwali, Holi and more, worked out from the panchang for India, with meanings and how each is celebrated.',
     [('Home', ''), ('Festivals', 'festivals/')],
     f"""<article class="lesson"><h1>Festival dates</h1>{fvs}<p>The next date of each festival, worked out from the Sun and Moon the traditional way and checked for six big Indian cities. Tap a festival for its tithi timings, its meaning and how it is celebrated.</p>
<ul class="links">{rows}</ul>
{cta("../#panchang-calendar", "📅 Open the panchang calendar", "Month view with every festival, Purnima, Amavasya and Ekadashi. Print it for your wall.")}{FVJS if fvs else ""}</article>""", kind='CollectionPage')

# ================= Tithis (text from content/tithis.json, dates from data/tithis.json via tools/tithidates.js) =================
TT = json.load(open('content/tithis.json', encoding='utf-8'))
TD = json.load(open('data/tithis.json', encoding='utf-8'))
order = list(TT)
for n, (k, t) in enumerate(TT.items()):
    rows = ''.join(f'<tr><td><b>{dfmt(x["date"], False)}</b>{" <span class=note>(also " + dfmt(x["also"], False) + ")</span>" if x["also"] else ""}</td><td>{x["paksha"]} {E(t["t"])}, {E(x["masa"])}</td><td>{E(tfmt(x["span"][0]) + " to " + tfmt(x["span"][1]))}</td></tr>' for x in TD.get(k, []))
    fl = ''.join(f'<li><a href="../../festivals/{f}/">{E(FT[f]["t"])}</a>{" · " + dfmt(FD[f]["dates"][0]["date"]) if FD.get(f, {}).get("dates") else ""}</li>' for f in t['fest'] if f in FT)
    nx = (TD.get(k) or [None])[0]
    nth = lambda n: f'{n}{"th" if 10 <= n % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")}'
    num = 'the full moon' if t['i'] == 14 else 'the new moon' if t['i'] == 29 else f'the {nth(t["i"] + 1)} day of each half'
    title = f'{t["t"]} Tithi: Meaning, Deity and Next Dates | Vidyavana'
    desc = clip(f'What {t["t"]} ({t["dv"]}) means, its deity and what people observe on it.' + (f' Next {t["t"]}: {dfmt(nx["date"])}.' if nx else '') + ' Dates and timings for the coming months.')
    pv, nxk = order[n - 1], order[(n + 1) % len(order)]
    body = f"""<article class="lesson">
<p class="eyebrow">Tithi · {num}</p>
<h1>{E(t['t'])} <span class="dv" lang="sa">{E(t['dv'])}</span></h1>
{f'<p class="note">Also called {E(t["also"])}</p>' if t['also'] else ''}
{f'<div class="callout"><p><b>Next {E(t["t"])}: {dfmt(nx["date"])}</b> ({nx["paksha"]}, {E(nx["masa"])})</p><p>Runs from <b>{E(tfmt(nx["span"][0]))}</b> to <b>{E(tfmt(nx["span"][1]))}</b> (Indian time).</p></div>' if nx else ''}
<h2>What it means</h2><p>{E(t['mean'])}</p>
<div class="ideas"><div><h3>Traditional deity</h3><p>{E(t['lord'])}</p></div><div><h3>Nature of the day</h3><p>{E(t['kind'])}</p></div></div>
<h2>What people observe</h2><p>{E(t['obs'])}</p>
{f'<h2>Festivals on {E(t["t"])}</h2><ul class="links">{fl}</ul>' if fl else ''}
<h2>Coming {E(t['t'])} dates</h2>
<div class="tw"><table><thead><tr><th>Day kept</th><th>Tithi and month</th><th>Runs (IST)</th></tr></thead><tbody>{rows}</tbody></table></div>
<p class="note">The day kept is the one whose sunrise falls inside the tithi, the usual rule (worked out for Panaji, Goa; most of India is the same). Some tithis cover two sunrises and some none, so a date can repeat or be skipped. Fasts like Ekadashi, Sankashti and Pradosh have their own rules about the time of day, so please confirm with your family priest.</p>
{cta("../../#panchang-calendar", "📅 Open the panchang calendar", "See every tithi of the month for your own town, with festivals and fasts marked. Free and printable.")}
<p class="pn"><a href="../{pv}/">← {E(TT[pv]['t'])}</a> · <a href="../">All tithis</a> · <a href="../{nxk}/">{E(TT[nxk]['t'])} →</a></p>
</article>"""
    page(f'tithi/{k}/', title, desc, [('Home', ''), ('Tithis', 'tithi/'), (t['t'], f'tithi/{k}/')], body)
tl = ''.join(f'<li><a href="{k}/"><b>{E(t["t"])}</b> <span class="dv" lang="sa">{E(t["dv"])}</span></a> <span class="note">{E(t["lord"].split(",")[0].split(" (")[0])}</span></li>' for k, t in TT.items())
page('tithi/', 'What Is a Tithi? All 16 Tithis Explained | Vidyavana',
     'A tithi is a lunar day: the time the Moon takes to move 12 degrees ahead of the Sun. Learn the 15 tithis of each half of the month, Purnima and Amavasya, their deities and what people observe.',
     [('Home', ''), ('Tithis', 'tithi/')],
     f"""<article class="lesson"><h1>What is a tithi?</h1>
<p>A <b>tithi</b> is a lunar day. Every month the Moon travels once around the sky, moving ahead of the Sun. Each time it gains another 12 degrees on the Sun, one tithi ends and the next begins, so a month has 30 tithis.</p>
<p>The first 15 make the <b>Shukla paksha</b> (bright half), when the Moon grows from new to full and ends with <b>Purnima</b>. The next 15 make the <b>Krishna paksha</b> (dark half), when it shrinks again and ends with <b>Amavasya</b>. Because the Moon moves faster at some times than others, a tithi can last anywhere from about 19 to 26 hours, so it rarely matches our midnight-to-midnight day.</p>
<p>Traditionally, the tithi running at <b>sunrise</b> gives its name to the whole day. Festivals and fasts then use their own time of day: midday for Ganesh Chaturthi, the evening for Pradosh and Lakshmi Puja, midnight for Janmashtami.</p>
<h2>The tithis</h2><ul class="links">{tl}</ul>
{cta("../#panchang-calendar", "📅 See today’s tithi", "The panchang calendar shows the tithi of every day, with its start and end time, for your own town.")}
<p><a href="../festivals/">See all festival dates →</a></p></article>""", kind='CollectionPage')


# ================= Exam Desk (content/exams.json; dates from official calendars and notices) =================
EX = json.load(open('content/exams.json', encoding='utf-8'))
EXCHK = datetime.date.fromisoformat(EX['checked'])
def ev_days(e): return e.get('ds') or ([e['d']] if e.get('d') else [])
def ev_first(e): return (ev_days(e) or [e['m'] + '-01' if e.get('m') else ''])[0]  # '' = no date yet
def mfmt(m): x = datetime.date.fromisoformat(m + '-01'); return x.strftime('%B %Y')
def ev_when(e):
    ds = ev_days(e)
    if not ds: return 'Expected in ' + mfmt(e['m']) if e.get('m') else e['w']
    if len(ds) == 1: return dfmt(ds[0])
    a, b = datetime.date.fromisoformat(ds[0]), datetime.date.fromisoformat(ds[-1])
    span = (b - a).days + 1 == len(ds)
    if span and a.month == b.month: return f'{a.day} to {b.day} {b.strftime("%B %Y")}'
    if a.month == b.month: return ', '.join(str(datetime.date.fromisoformat(d).day) for d in ds[:-1]) + ' and ' + str(b.day) + ' ' + b.strftime('%B %Y')
    return f'{a.strftime("%d %b").lstrip("0")} to {b.strftime("%d %b %Y").lstrip("0")} ({len(ds)} days)'
# which free practice fits which exam: exam id -> (link, button, words)
PRAC = {'rrb-ntpc-ug': ('#mock=rrb', 'Take a mock in this exam’s pattern', '100 questions in 90 minutes, with a report of your weak topics.'), 'ssc-gd': ('#mock=sscgd', 'Take a mock in this exam’s pattern', '80 questions in 60 minutes, with a report of your weak topics.')}
for _x, _m, _n in (('ssc-cgl', 'ssctier', 60), ('ssc-chsl', 'ssctier', 60), ('sbi-clerk', 'bank', 60), ('ibps-clerk', 'bank', 60), ('rrb-group-d', 'groupd', 90)):
    PRAC[_x] = ('#mock=' + _m, 'Take a mock in this exam’s pattern', f'100 questions in {_n} minutes, with a report of your weak topics.')
for _x, _t in {'aissee': 'maths, reasoning, English and general knowledge', 'jnvst': 'maths, science, English and reasoning', 'ca-foundation': 'maths, reasoning and economics', 'cseet': 'English, economics and current affairs', 'mah-llb-cet': 'legal reasoning, reasoning, English and general knowledge', 'mah-bba-cet': 'English, reasoning, general knowledge and computers', 'mah-mca-cet': 'maths, reasoning, English and computers', 'mah-bed-cet': 'reasoning, general knowledge and teaching aptitude', 'nchm-jee': 'English, reasoning, maths and general knowledge', 'rrb-je': 'general knowledge, science, computers and environment', 'rrb-technician': 'science, maths and reasoning', 'agniveer-army': 'maths, science and general knowledge', 'gssc-group-c': 'maths, reasoning and English', 'ibps-rrb-oa': 'maths, reasoning and English', 'nabard-grade-a': 'maths, reasoning and English', 'rbi-grade-a': 'maths, reasoning and English', 'rbi-grade-b': 'maths, reasoning and English', 'afcat-1': 'maths, reasoning, English and general knowledge', 'mppsc-sse': 'maths, reasoning and general knowledge', 'uppsc-pcs': 'maths, reasoning and general knowledge', 'mpsc-rajyaseva': 'maths, reasoning and general knowledge', 'wbcs': 'maths, reasoning and general knowledge', 'tnpsc-group-1': 'maths, reasoning and general knowledge', 'tnpsc-group-4': 'maths, reasoning and general knowledge', 'rpsc-ras': 'maths, reasoning and general knowledge', 'kpsc-kas': 'maths, reasoning and general knowledge', 'gpsc-class-1-2': 'maths, reasoning and general knowledge', 'appsc-group-1': 'maths, reasoning and general knowledge', 'appsc-group-2': 'maths, reasoning and general knowledge', 'opsc-ocs': 'maths, reasoning and general knowledge', 'tgpsc-group-1': 'maths, reasoning and general knowledge', 'punjab-pcs': 'maths, reasoning and general knowledge', 'hpsc-hcs': 'maths, reasoning and general knowledge', 'hssc-group-d': 'maths, reasoning and general knowledge', 'jpsc-ccs': 'maths, reasoning and general knowledge', 'cgpsc-sse': 'maths, reasoning and general knowledge', 'apsc-cce': 'maths, reasoning and general knowledge', 'upsc-cse': 'the maths and reasoning of the CSAT paper, and basic general knowledge', 'nda-cds-1': 'English and general knowledge', 'nda-cds-2': 'English and general knowledge', 'cmat': 'maths, reasoning, English and general knowledge', 'capf-ac': 'maths, reasoning and general knowledge', 'ssc-mts': 'maths, reasoning, English and general knowledge', 'ssc-cpo': 'maths, reasoning, English and general knowledge', 'sbi-po': 'maths, reasoning and English', 'ibps-po': 'maths, reasoning and English', 'rrb-alp': 'maths, reasoning, science and general knowledge', 'cuet-ug': 'the general aptitude test', 'bpsc-72': 'general knowledge, maths and reasoning'}.items():
    PRAC[_x] = ('', 'Practise free', f'For the basics of {_t}. It does not cover the full syllabus of this exam.')
for _x, _k, _s in (('bpsc-72', 'bihar', 'Bihar'), ('appsc-group-1', 'andhra', 'Andhra Pradesh'), ('appsc-group-2', 'andhra', 'Andhra Pradesh'), ('mppsc-sse', 'mp', 'Madhya Pradesh'), ('hpsc-hcs', 'haryana', 'Haryana'), ('hssc-group-d', 'haryana', 'Haryana'), ('jpsc-ccs', 'jharkhand', 'Jharkhand'), ('cgpsc-sse', 'chhattisgarh', 'Chhattisgarh'), ('apsc-cce', 'assam', 'Assam'), ('kerala-psc', 'kerala', 'Keralam (Kerala)'), ('punjab-pcs', 'punjab', 'Punjab'), ('gssc-group-c', 'goa', 'Goa'), ('gssc-fso-va', 'goa', 'Goa'), ('mpsc-rajyaseva', 'maharashtra', 'Maharashtra'), ('uppsc-pcs', 'up', 'Uttar Pradesh'), ('upsssc-pet', 'up', 'Uttar Pradesh'), ('rpsc-ras', 'rajasthan', 'Rajasthan'), ('gpsc-class-1-2', 'gujarat', 'Gujarat'), ('kpsc-kas', 'karnataka', 'Karnataka'), ('tnpsc-group-1', 'tamilnadu', 'Tamil Nadu'), ('tnpsc-group-4', 'tamilnadu', 'Tamil Nadu'), ('wbcs', 'bengal', 'West Bengal'), ('opsc-ocs', 'odisha', 'Odisha'), ('tgpsc-group-1', 'telangana', 'Telangana'), ('hppsc-hpas', 'himachal', 'Himachal Pradesh'), ('hp-allied', 'himachal', 'Himachal Pradesh'), ('ukpsc-pcs', 'uttarakhand', 'Uttarakhand'), ('jkpsc-cce', 'jammukashmir', 'Jammu and Kashmir'), ('jkssb-ja', 'jammukashmir', 'Jammu and Kashmir'), ('up-police-constable', 'up', 'Uttar Pradesh'), ('up-police-si', 'up', 'Uttar Pradesh'), ('mpsc-group-c', 'maharashtra', 'Maharashtra'), ('raj-cet', 'rajasthan', 'Rajasthan'), ('ap-police', 'andhra', 'Andhra Pradesh'), ('jk-police', 'jammukashmir', 'Jammu and Kashmir'), ('wb-police-constable', 'bengal', 'West Bengal'), ('mp-police-constable', 'mp', 'Madhya Pradesh'), ('dsssb', 'delhi', 'Delhi'), ('appsc-arunachal', 'northeast', 'North-East India'), ('sikkim-spsc', 'northeast', 'North-East India'), ('meghalaya-mcs', 'northeast', 'North-East India'), ('nagaland-ncs', 'northeast', 'North-East India'), ('tripura-tcs', 'northeast', 'North-East India'), ('mizoram-mcs', 'northeast', 'North-East India'), ('manipur-mcs', 'northeast', 'North-East India')):
    PRAC[_x] = ('#topic=' + _k, f'Practise {_s} questions', f'{80 if _k in ("mp", "maharashtra", "up", "bihar", "rajasthan", "jharkhand", "chhattisgarh", "haryana", "karnataka", "goa", "gujarat", "telangana", "andhra", "tamilnadu", "bengal", "odisha", "assam", "kerala", "punjab", "himachal", "uttarakhand", "jammukashmir", "delhi", "northeast") else 40} questions on the history, rivers, people and culture of {_s}, each with a reason, in English, हिन्दी and मराठी. Maths, reasoning and general knowledge are there too. It does not cover the full syllabus of this exam.')
TETS = [x['id'] for x in EX['exams'] if x['cat'] == 'teach']
for q in TETS: PRAC[q] = ('#mock=tet1', 'Take the full Paper 1 mock', '150 questions in the common teacher test pattern, with reasons for every answer. English, Marathi and Hindi language papers are in it. If your language is another one, leave that part out.')
PRAC['bihar-stet'] = ('#mock=stet', 'Take the mock for the common part', '50 questions on teaching, general knowledge, environment, maths and reasoning. Both papers have this part. Your own subject is not here.'); PRAC['bpsc-tre-4'] = ('#mock=tre', 'Take a full Bihar TRE-4 mock test', '150 questions in 2½ hours for Classes 1 to 5, with choice E and the ⅓ cut. You get your marks for each subject. The questions are our own, not past papers.'); PRAC['kvs-nvs'] = ('#mock=kvs', 'Take a full Tier 1 mock test', '100 questions in 2 hours, with +3 and −1 marking. You get your marks for each part. The questions are our own, not past papers.'); PRAC['bihar-police-constable'] = ('#mock=bihpol', 'Take a full Bihar Police Constable mock test', '100 questions in 2 hours, with Hindi, science, social science and Bihar. You get your marks for each subject. The questions are our own, not past papers.'); PRAC['rajasthan-police-constable'] = ('#mock=rajpol', 'Take a full Rajasthan Police Constable mock test', '150 questions in 2 hours, with 45 on Rajasthan and 10 on laws for women and children. You get your marks for each part. The questions are our own, not past papers.'); PRAC2 = {'bpsc-72': PRAC['bpsc-72'], 'mppsc-sse': PRAC['mppsc-sse'], 'mpsc-group-c': PRAC['mpsc-group-c'], 'raj-cet': PRAC['raj-cet'], 'up-police-constable': PRAC['up-police-constable'], 'up-police-si': PRAC['up-police-si'], 'upsssc-pet': PRAC['upsssc-pet']}; PRAC['up-police-si'] = ('#mock=upsi', 'Take a full UP Police SI mock test', '160 questions in 2 hours: Hindi, basic law, maths and reasoning, 40 each. You get your marks for each subject. The questions are our own, not past papers.'); PRAC['upsssc-pet'] = ('#mock=uppet', 'Take a full UPSSSC PET mock test', '100 questions in 2 hours, with Hindi passages, graphs and tables as in the real paper. You get your marks for each subject. The questions are our own, not past papers.'); PRAC['up-police-constable'] = ('#mock=uppc', 'Take a full UP Police Constable mock test', '150 questions in 2 hours, with 37 of General Hindi, in the pattern of the 2026 notice. You get your marks for each subject. The questions are our own, not past papers.'); PRAC['mpsc-group-c'] = ('#mock=mpscc', 'Take a full MPSC Group C mock test', '100 questions in 60 minutes, with choice E and the ¼ mark cut, in English, हिन्दी and मराठी. You get your marks for each subject. The questions are our own, not past papers.'); PRAC['raj-cet'] = ('#mock=rjcet', 'Take a full Rajasthan CET mock test', '150 questions in 3 hours, with choice E and the ⅓ cut, in English, हिन्दी and मराठी. You get your marks for each subject. The questions are our own, not past papers.'); PRAC['mppsc-sse'] = ('#mock=mppsc', 'Take a full MPPSC Paper 1 mock test', '100 questions in 2 hours, with +3 and −1 marking from the 2027 exam plan, in English, हिन्दी and मराठी. You get your marks for each subject. The questions are our own, not past papers.'); PRAC4 = [('#topic=cddev', 'Child development'), ('#topic=cdlearn', 'How children learn'), ('#topic=cdeval', 'Curriculum and evaluation'), ('#topic=cdincl', 'Inclusive education'), ('#topic=pedlang', 'Teaching English'), ('#topic=pedmath', 'Teaching maths'), ('#topic=pedevs', 'Teaching EVS'), ('#topic=evsfacts', 'EVS facts'), ('#topic=readen', 'English passages'), ('#topic=readmr', 'Marathi passages'), ('#topic=readhi', 'Hindi passages'), ('#topic=edusci', 'Teaching science'), ('#topic=edusoc', 'Teaching social studies'), ('#mock=tet2m', 'Paper 2 mock: Maths and Science') , ('#mock=tet2s', 'Paper 2 mock: Social Studies')]; PRAC3 = {'bpsc-72': ('bihar-budget-schemes/', 'Read the Bihar budget and schemes', 'Budget 2026-27, the Economic Survey and the main state schemes, as questions with answers. The figures are from the Bihar government’s own papers.')}; PRAC['bpsc-72'] = ('#mock=bpsc', 'Take a full BPSC mock test', '150 questions in 2 hours, with choice E and the real marking, in English, हिन्दी and मराठी. You get your marks for each subject. The questions are our own, not past papers.')
KI = {k: '' for k in ('apply', 'exam', 'notice', 'admit', 'result')}
# compact copy for the reminder server and the pages' scripts
json.dump([{'id': x['id'], 'n': x['n'], **({'a': x['aka']} if x.get('aka') else {}), 'ev': [{k: e[k] for k in ('k', 't', 'd', 'ds', 'm') if k in e} for e in x['ev'] if not e.get('w')]} for x in EX['exams']],
          open('data/exams.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# daily plan for the practice page: dates from exams.json, topics and gaps from content/plan.json
PLN0 = json.load(open('content/plan.json', encoding='utf-8')); PLX = []
for x in EX['exams']:
    p = PLN0['exams'].get(x['id'])
    if not p: continue
    ee = [e for e in x['ev'] if e['k'] == 'exam' and (p.get('mains') or not re.search(r'mains|phase 2', e['t'], re.I))]
    PLX.append({k: v for k, v in {'i': x['id'], 'n': x['n'], 'd': sorted(ev_first(e) for e in ee if (e.get('d') or e.get('ds')) and not e.get('w')), 's': next((ev_days(e) for e in ee if len(ev_days(e)) > 1), []), 'p': p.get('p', '').split(), 'mk': p.get('mk'), 'pd': p.get('pd'), 'l2': p.get('l2', '').split(), 'm': next((e['m'] for e in ee if e.get('m')), ''), 't': p['t'].split(), 'k': p.get('k', ''), 'g': p['g'].split()}.items() if v or k in 'dg'})
assert len(PLX) == len(PLN0['exams']) and all(g in PLN0['gaps'] for x in PLX for g in x['g']), 'content/plan.json does not match exams.json'
assert all(sorted(x['pd'].values()) and set(x['pd'].values()) == set(x['d']) for x in PLX if x.get('pd')), 'paper days in plan.json differ from exams.json'
json.dump({'x': PLX, 'g': PLN0['gaps'], 'p': PLN0['papers']}, open('data/plan.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
PLI = {x['i'] for x in PLX}
EXJS = '<script src="../../js/exams.js?v=5" defer></script>'
PP0 = json.load(open('data/practice-pages.json', encoding='utf-8')); PPK = {t['k']: t for t in PP0}; EO = lambda o: re.sub(r'&lt;(/?su[bp])&gt;', r'<\1>', E(o)); ptab = lambda v: '<div class="tw"><table class="xt">' + ''.join('<tr>' + ''.join(f'<{"td" if i else "th"}>{E(c.strip())}</{"td" if i else "th"}>' for c in r.strip('|').split('|')) + '</tr>' for i, r in enumerate(v.split(chr(10)))) + '</table></div>'; PSN = {'maths': 'Maths', 'reasoning': 'Reasoning', 'english': 'English', 'gk': 'General knowledge', 'state': 'Your state', 'teach': 'Teaching', 'sci': 'Science and maths, Class 11–12', 'ent': 'UGC NET Paper 1 and CLAT', 'mba': 'MBA entrance: CAT, XAT, CMAT and CET', 'pg': 'GATE, IIT JAM, NEET PG and design entrance', 'multi': 'Questions with several right answers', 'hindi': 'General Hindi'}
TNAME = {'baslaw': 'Basic law and rights', 'womlaw': 'Laws for women and children', 'labour': 'Labour laws and social security', 'banking': 'Banking awareness', 'defgk': 'Defence: Army, Navy and Air Force', 'hivilom': 'Hindi: opposites', 'hiparya': 'Hindi: synonyms', 'himuh': 'Hindi: idioms and proverbs', 'hiek': 'Hindi: one word for many', 'hivyak': 'Hindi: grammar', 'hishudh': 'Hindi: correct words and sentences', 'ntteach': 'Teaching aptitude', 'ntres': 'Research aptitude', 'ntcomm': 'Communication', 'ntlog': 'Logic and Indian logic', 'ntict': 'Computers and the internet (ICT)', 'ntenv': 'People, development and environment', 'nthe': 'Higher education system', 'readnet': 'Reading: UGC NET', 'readlaw': 'Legal reasoning passages', 'readlog': 'Logical reasoning passages', 'phmech': 'Mechanics', 'phheat': 'Heat and waves', 'phelec': 'Electricity and magnetism', 'phmod': 'Optics and modern physics', 'bicell': 'Cell and biomolecules', 'biplant': 'Plants', 'bihum': 'Human body and animals', 'bigen': 'Genetics and evolution', 'bieco': 'Health, biotech and ecology', 'cddev': 'Child development', 'cdlearn': 'How children learn', 'cdeval': 'Curriculum and evaluation', 'cdincl': 'Inclusive education', 'pedlang': 'Teaching English', 'pedmath': 'Teaching maths', 'pedevs': 'Teaching EVS', 'evsfacts': 'EVS facts', 'edusci': 'Teaching science', 'edusoc': 'Teaching social studies', 'civic': 'Social and political life', 'readen': 'English passages', 'readmr': 'मराठी उतारे', 'pedmr': 'मराठी अध्यापन', 'readhi': 'हिन्दी गद्यांश', 'pedhi': 'हिन्दी शिक्षण', 'bihar': 'Bihar', 'biharnow': 'Bihar budget and schemes', 'andhra': 'Andhra Pradesh', 'mp': 'Madhya Pradesh', 'haryana': 'Haryana', 'jharkhand': 'Jharkhand', 'chhattisgarh': 'Chhattisgarh', 'assam': 'Assam', 'kerala': 'Keralam (Kerala)', 'punjab': 'Punjab', 'goa': 'Goa', 'maharashtra': 'Maharashtra', 'up': 'Uttar Pradesh', 'rajasthan': 'Rajasthan', 'gujarat': 'Gujarat', 'karnataka': 'Karnataka', 'tamilnadu': 'Tamil Nadu', 'bengal': 'West Bengal', 'odisha': 'Odisha', 'telangana': 'Telangana', 'himachal': 'Himachal Pradesh', 'uttarakhand': 'Uttarakhand', 'jammukashmir': 'Jammu and Kashmir', 'delhi': 'Delhi', 'northeast': 'North-East India', 'current': 'Current affairs', 'static': 'Firsts, world bodies and sport', 'polity': 'Constitution', 'science': 'General science'}
def tname(k): return TNAME.get(k) or PPK[k]['n']
NOTED = [l[3:].strip() for f in ('tet', 'sci') for l in open(f'content/{f}-notes.txt', encoding='utf-8') if l.startswith('== ')]
MOCKN = {'tgt1': ('Telangana pattern, Paper 1: mock test', '120 questions, 2 hours'), 'tgt2m': ('Telangana pattern, Paper 2 Maths and Science: mock test', '120 questions, 2 hours'), 'tgt2s': ('Telangana pattern, Paper 2 Social Studies: mock test', '120 questions, 2 hours'), 'ese': ('Paper 1, five of the ten subjects: mock test', '50 questions, 60 minutes'), 'ldce': ('Practice test without professional knowledge', '90 questions, 95 minutes'), 'cse': ('General Studies Paper 1: full mock', '100 questions, 2 hours'), 'capf': ('Paper 1: full mock', '125 questions, 2 hours'), 'ndag': ('NDA General Ability Test: full mock', '150 questions, 2½ hours'), 'ndam': ('NDA Mathematics: full mock', '120 questions, 2½ hours'), 'cdse': ('CDS English: full mock', '120 questions, 2 hours'), 'cdsg': ('CDS General Knowledge: full mock', '120 questions, 2 hours'), 'cdsm': ('CDS Mathematics: full mock', '100 questions, 2 hours'), 'afcat': ('Full mock in this exam’s pattern', '100 questions, 2 hours'), 'afsci': ('Science subjects: full mock', '70 questions, 60 minutes'), 'afoth': ('Other than science subjects: full mock', '50 questions, 45 minutes'), 'afboth': ('Both groups: full mock', '100 questions, 85 minutes'), 'navssr': ('Agniveer SSR (Class 12): full mock', '100 questions, 60 minutes'), 'navmr': ('Agniveer MR (Class 10): full mock', '50 questions, 30 minutes'), 'cggd': ('Navik (General Duty): full mock', '100 questions, 60 minutes'), 'cgdb': ('Navik (Domestic Branch): full mock', '100 questions, 60 minutes'), 'wbpol': ('New pattern: full mock', '90 questions, 60 minutes'), 'mppol': ('GD and Driver: full mock', '100 questions, 2 hours'), 'agni': ('General Duty (GD): full mock', '50 questions, 60 minutes'), 'agnt': ('Technical: full mock', '50 questions, 60 minutes'), 'ais6': ('Class 6 entrance: full mock', '125 questions, 2½ hours'), 'ais9': ('Class 9 entrance: full mock', '150 questions, 3 hours'), 'jnv9': ('Class 9 entrance: full mock', '100 questions, 2½ hours'), 'jnv11': ('Class 11 entrance: full mock', '100 questions, 2½ hours'), 'caf': ('Paper 3, maths and reasoning: mock test', '60 questions, 72 minutes'), 'llb5': ('5-year LLB: full mock', '120 questions, 2 hours'), 'llb3': ('3-year LLB: full mock', '120 questions, 2 hours'), 'bba': ('Full mock in this exam’s pattern', '100 questions, 90 minutes'), 'bedc': ('Full mock in this exam’s pattern', '100 questions, 90 minutes'), 'mca': ('Full mock in this exam’s pattern', '100 questions, 90 minutes'), 'nchm': ('Four of the five parts: mock test', '90 questions, 90 minutes'), 'srm': ('Full mock in this exam’s pattern', '125 questions, 2½ hours'), 'snap': ('Three of the four parts: mock test', '50 questions, 50 minutes'), 'nmat': ('Full mock in this exam’s pattern', '108 questions, 2 hours'), 'ailet': ('Full mock in this exam’s pattern', '150 questions, 2 hours'), 'slat': ('Full mock in this exam’s pattern', '60 questions, 60 minutes'), 'uppcs': ('Prelims Paper 1: full mock', '150 questions, 2 hours'), 'mpscr': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'wbcs': ('Prelims: full mock', '200 questions, 2½ hours'), 'tnp1': ('Prelims: full mock', '200 questions, 3 hours'), 'tnp4': ('Part B, General Studies and aptitude: mock test', '100 questions, 90 minutes'), 'ras': ('Prelims: full mock', '150 questions, 3 hours, choice E'), 'kas1': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'kas2': ('Prelims Paper 2: full mock', '100 questions, 2 hours'), 'gpsc': ('Prelims: full mock', '200 questions, 3 hours'), 'apg1': ('Paper 1: full mock', '120 questions, 2 hours'), 'apg1b': ('Paper 2: full mock', '120 questions, 2 hours'), 'apg2': ('Screening test: full mock', '150 questions, 2½ hours'), 'opsc': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'tgp1': ('Prelims: full mock', '150 questions, 2½ hours'), 'ppcs': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'hcs': ('Prelims Paper 1: full mock', '100 questions, 2 hours, choice E'), 'jpsc': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'jpsc2': ('Paper 2, Jharkhand: mock test', '80 questions, 96 minutes'), 'cgpsc': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'apsc': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'hpas': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'hpall': ('Prelims: full mock', '200 questions, 3 hours'), 'ukpcs': ('Prelims Paper 1: full mock', '150 questions, 2 hours'), 'jkas': ('Prelims Paper 1: full mock', '100 questions, 2 hours'), 'nepcs': ('General Studies paper: full mock', '100 questions, 2 hours'), 'tcs': ('Prelims: full mock', '200 questions, 2½ hours'), 'csat': ('CSAT, the aptitude paper: full mock', '80 questions, 2 hours'), 'kpsc': ('Full mock in this exam’s pattern', '100 questions, 75 minutes'), 'appol': ('Prelims: full mock', '200 questions, 3 hours'), 'dsssb': ('The common one-paper test: full mock', '200 questions, 2 hours'), 'hssd': ('Full mock in this exam’s pattern', '100 questions, 105 minutes'), 'jkja': ('Written test: full mock', '80 questions, 80 minutes'), 'jkpol': ('Constable: full mock', '100 questions, 2 hours'), 'jksi': ('Sub-Inspector: full mock', '100 questions, 2 hours'), 'sbipo': ('Prelims: full mock', '100 questions, 60 minutes'), 'ibpo': ('Prelims: full mock', '100 questions, 60 minutes'), 'rrboa': ('Prelims: full mock', '80 questions, 45 minutes'), 'rrbom': ('Mains practice: 195 of the 200 questions', '195 questions, 2 hours'), 'rbia': ('Paper 1: full mock', '170 questions, 135 minutes'), 'rbib': ('Phase 1: full mock', '200 questions, 2 hours'), 'nabard': ('Prelims, six of the eight parts: mock test', '120 questions, 72 minutes'), 'mts': ('Full mock in this exam’s pattern', '90 questions, 90 minutes'), 'cpo': ('Paper 1: full mock', '100 questions, 60 minutes'), 'alp': ('CBT-1: full mock', '75 questions, 60 minutes'), 'rtech': ('Grade 3: full mock', '100 questions, 90 minutes'), 'rje2': ('CBT-2, the common part: mock test', '50 questions, 40 minutes'), 'rje1': ('CBT-1: full mock', '100 questions, 90 minutes'), 'goa1': ('CBT-1: mock test without Konkani', '50 questions, 62 minutes'), 'goa2': ('CBT-2 for posts with Goa awareness: full mock', '60 questions, 75 minutes'), 'goa3': ('CBT-2 for MTS, Bailiff and Court Master: full mock', '60 questions, 75 minutes'), 'delpol': ('Full mock in this exam’s pattern', '100 questions, 90 minutes'), 'aao': ('Prelims: full mock', '100 questions, 60 minutes'), 'ibso': ('Prelims, the common parts: mock test', '75 questions, 60 minutes'), 'epfo': ('Full mock in this exam’s pattern', '120 questions, 2 hours'), 'csira': ('Part A: full mock', '20 questions, 30 minutes'), 'stet': ('The common part: mock test', '50 questions, 50 minutes'), 'tre': ('Full mock for Classes 1 to 5', '150 questions, 2½ hours, choice E'), 'kvs': ('Tier 1 full mock', '100 questions, 2 hours'), 'iat': ('Full mock in this exam’s pattern', '60 questions, 3 hours'), 'nest': ('Full mock in this exam’s pattern', '80 questions, 3 hours'), 'cusat': ('Full mock in this exam’s pattern', '225 questions, 3 hours'), 'nata': ('Part B practice test', '50 questions, 90 minutes'), 'rpf': ('Full mock in this exam’s pattern', '120 questions, 90 minutes'), 'steno': ('Full mock in this exam’s pattern', '200 questions, 2 hours'), 'sscje': ('Paper 1, the common parts: mock test', '100 questions, 60 minutes'), 'bihpol': ('Full mock in this exam’s pattern', '100 questions, 2 hours'), 'rajpol': ('Full mock in this exam’s pattern', '150 questions, 2 hours'), 'nif': ('GAT Section A: full mock', '100 questions, 2 hours'), 'nifb': ('GAT Section B for B.F.Tech', '50 questions, 60 minutes'), 'gat': ('General Aptitude: full section', '10 questions, 20 minutes'), 'jadv': ('JEE Advanced style paper', '42 questions, 3 hours'), 'cupg': ('General Paper: full mock', '75 questions, 90 minutes'), 'jmm': ('Mathematics paper', '60 questions, 3 hours'), 'jmp': ('Physics paper', '60 questions, 3 hours'), 'jmc': ('Chemistry paper', '60 questions, 3 hours'), 'npg': ('One full section', '36 questions, 42 minutes'), 'ucd': ('Part A: full mock', '57 questions, 2 hours'), 'cat': ('Full mock in this exam’s pattern', '68 questions, 2 hours'), 'xat': ('Full mock in this exam’s pattern', '95 questions, 3 hours'), 'cmt': ('Full mock in this exam’s pattern', '100 questions, 3 hours'), 'mba': ('Full mock in this exam’s pattern', '150 questions, 2 hours'), 'ipm': ('Full mock in this exam’s pattern', '90 questions, 2 hours'), 'tet1': ('Paper 1 full mock', '150 questions, 2½ hours, Classes 1 to 5'), 'tet2m': ('Paper 2 full mock: Maths and Science', '150 questions, 2½ hours, Classes 6 to 8'), 'tet2s': ('Paper 2 full mock: Social Studies', '150 questions, 2½ hours, Classes 6 to 8'), 'tetcdp': ('Child Development mock', '30 questions, 30 minutes'), 'rrb': ('Full mock in this exam’s pattern', '100 questions, 90 minutes'), 'rrbgk': ('GK mock', '40 questions, 20 minutes'), 'sscgd': ('Full mock in this exam’s pattern', '80 questions, 60 minutes'), 'ssctier': ('Full mock in this exam’s pattern', '100 questions, 60 minutes'), 'bank': ('Full mock in this exam’s pattern', '100 questions, 60 minutes'), 'groupd': ('Full mock in this exam’s pattern', '100 questions, 90 minutes'), 'bpsc': ('Full mock in this exam’s pattern', '150 questions, 2 hours, with choice E'), 'mppsc': ('Paper 1: full mock', '100 questions, 2 hours, +3 and −1'), 'mpscc': ('Full mock in this exam’s pattern', '100 questions, 60 minutes, with choice E'), 'uppc': ('Full mock in this exam’s pattern', '150 questions, 2 hours, no marks cut'), 'upsi': ('Full mock in this exam’s pattern', '160 questions, 2 hours, no marks cut'), 'uppet': ('Full mock in this exam’s pattern', '100 questions, 2 hours, with graphs and tables'), 'rjcet': ('Full mock in this exam’s pattern', '150 questions, 3 hours, with choice E'), 'neet': ('Full mock in this exam’s pattern', '180 questions, 3 hours'), 'jee': ('Full mock in this exam’s pattern', '75 questions, 3 hours'), 'cetm': ('PCM group: full mock', '150 questions, 3 hours'), 'cetb': ('PCB group: full mock', '200 questions, 3 hours'), 'eapcet': ('Full mock in this exam’s pattern', '160 questions, 3 hours'), 'comedk': ('Full mock in this exam’s pattern', '180 questions, 3 hours'), 'bitsat': ('Full mock in this exam’s pattern', '130 questions, 3 hours'), 'sphy': ('Physics paper', '60 questions, 80 minutes'), 'sche': ('Chemistry paper', '60 questions, 80 minutes'), 'smat': ('Maths paper', '60 questions, 80 minutes'), 'sbio': ('Biology paper', '60 questions, 80 minutes'), 'cuet': ('General Test: full mock', '50 questions, 60 minutes'), 'cphy': ('Physics paper', '50 questions, 60 minutes'), 'cche': ('Chemistry paper', '50 questions, 60 minutes'), 'cmat': ('Maths paper', '50 questions, 60 minutes'), 'cbio': ('Biology paper', '50 questions, 60 minutes'), 'net': ('Paper 1 full mock', '50 questions, 60 minutes'), 'law': ('Legal reasoning paper', '30 questions, 35 minutes'), 'clat': ('Full mock in this exam’s pattern', '120 questions, 2 hours')}
# mocks for the entrance exams: the exam's own pattern where we have it, else one paper for each subject
EMOCK = {'upsc-ese': 'ese', 'bsf-si-ldce': 'ldce', 'upsc-cse': 'cse csat', 'upsc-geo': 'cse', 'capf-ac': 'capf', 'nda-cds-1': 'ndag ndam cdse cdsg cdsm', 'nda-cds-2': 'ndag ndam cdse cdsg cdsm', 'afcat-1': 'afcat', 'agniveer-army': 'agni agnt', 'agniveer-vayu': 'afsci afoth afboth', 'agniveer-navy': 'navssr navmr', 'coast-guard-cgept': 'cggd cgdb', 'wb-police-constable': 'wbpol', 'mp-police-constable': 'mppol', 'aissee': 'ais6 ais9', 'jnvst': 'jnv9 jnv11', 'ca-foundation': 'caf', 'mah-llb-cet': 'llb5 llb3', 'mah-bba-cet': 'bba', 'mah-bed-cet': 'bedc', 'mah-mca-cet': 'mca', 'nchm-jee': 'nchm', 'srmjeee': 'srm sbio', 'snap': 'snap', 'nmat': 'nmat', 'ailet': 'ailet', 'slat': 'slat', 'uppsc-pcs': 'uppcs csat', 'mpsc-rajyaseva': 'mpscr csat', 'wbcs': 'wbcs', 'tnpsc-group-1': 'tnp1', 'tnpsc-group-4': 'tnp4', 'rpsc-ras': 'ras', 'kpsc-kas': 'kas1 kas2', 'gpsc-class-1-2': 'gpsc', 'appsc-group-1': 'apg1 apg1b', 'appsc-group-2': 'apg2', 'opsc-ocs': 'opsc csat', 'tgpsc-group-1': 'tgp1', 'punjab-pcs': 'ppcs csat', 'hpsc-hcs': 'hcs csat', 'jpsc-ccs': 'jpsc jpsc2', 'cgpsc-sse': 'cgpsc csat', 'apsc-cce': 'apsc csat', 'hppsc-hpas': 'hpas csat', 'hp-allied': 'hpall', 'ukpsc-pcs': 'ukpcs csat', 'jkpsc-cce': 'jkas csat', 'appsc-arunachal': 'nepcs csat', 'sikkim-spsc': 'nepcs csat', 'meghalaya-mcs': 'nepcs csat', 'nagaland-ncs': 'nepcs', 'mizoram-mcs': 'nepcs csat', 'manipur-mcs': 'nepcs csat', 'tripura-tcs': 'tcs', 'kerala-psc': 'kpsc', 'ap-police': 'appol', 'dsssb': 'dsssb', 'hssc-group-d': 'hssd', 'jkssb-ja': 'jkja', 'jk-police': 'jkpol jksi', 'rbi-assistant': 'bank', 'sbi-po': 'sbipo', 'ibps-po': 'ibpo', 'ibps-rrb-oa': 'rrboa rrbom', 'rbi-grade-a': 'rbia', 'rbi-grade-b': 'rbib', 'nabard-grade-a': 'nabard', 'ssc-mts': 'mts', 'ssc-cpo': 'cpo', 'rrb-alp': 'alp', 'rrb-technician': 'rtech', 'rrb-je': 'rje2 rje1', 'gssc-group-c': 'goa1 goa2 goa3', 'gssc-fso-va': 'goa1', 'delhi-police-constable': 'delpol', 'lic-aao': 'aao', 'ibps-so': 'ibso', 'upsc-epfo': 'epfo', 'csir-net': 'csira', 'bihar-stet': 'stet', 'bpsc-tre-4': 'tre', 'kvs-nvs': 'kvs', 'iiser-iat': 'iat', 'nest': 'nest', 'cusat-cat': 'cusat', 'nata': 'nata', 'rpf': 'rpf', 'ssc-stenographer': 'steno', 'ssc-je': 'sscje', 'bihar-police-constable': 'bihpol', 'rajasthan-police-constable': 'rajpol', 'nift': 'nif nifb', 'jee-main': 'jee sphy sche smat', 'jee-advanced': 'jadv jee sphy sche smat', 'neet-ug': 'neet sbio sphy sche', 'mht-cet': 'cetm cetb', 'kcet': 'sphy sche smat sbio', 'hpcet': 'sphy sche smat', 'jkcet': 'sphy sche smat', 'comedk': 'comedk', 'bitsat': 'bitsat', 'ap-eapcet': 'eapcet', 'tg-eapcet': 'eapcet', 'viteee': 'sphy sche smat', 'gujcet': 'sphy sche smat sbio', 'wbjee': 'smat sphy sche', 'keam': 'smat sphy sche', 'cuet-ug': 'cuet cphy cche cmat cbio', 'ugc-net': 'net', 'clat': 'clat law', 'cat': 'cat', 'xat': 'xat', 'cmat': 'cmt', 'mah-mba-cet': 'mba', 'ipmat': 'ipm', 'cuet-pg': 'cupg', 'iit-jam': 'jmm jmp jmc', 'neet-pg': 'npg', 'uceed-ceed': 'ucd', 'gate': 'gat'}
def ex_mocks(i):
    if i in EMOCK: return [(k, *MOCKN[k]) for k in EMOCK[i].split()]
    q = next((z for z in PLX if z['i'] == i), None)
    ks = [(q.get('mk') or {}).get(z) or PLN0['papers'][z]['k'] for z in q['p']] + ['tetcdp'] if q and q.get('p') else [PRAC[i][0][6:]] if i in PRAC and PRAC[i][0].startswith('#mock=') else []
    return [(k, *MOCKN[k]) for k in ks]
MSH = {'tgt1': ('Paper 1', '120 questions, 2 hours'), 'tgt2m': ('Paper 2: Maths and Science', '120 questions, 2 hours'), 'tgt2s': ('Paper 2: Social Studies', '120 questions, 2 hours'), 'tet1': ('Paper 1', 'Classes 1 to 5, 2½ hours'), 'tet2m': ('Paper 2: Maths and Science', 'Classes 6 to 8, 2½ hours'), 'tet2s': ('Paper 2: Social Studies', 'Classes 6 to 8, 2½ hours'), 'tetcdp': ('Child Development', '30 questions, 30 minutes')}
NTIX = json.load(open('data/sets/index.json')) # how many numbered tests each mock has (tools/mock-sets.js)
def ntl(k, pl, T): n = NTIX.get(k, 0); return '' if n < 2 else f'<p class="ntl"><i>{T("Tests")}</i>' + ''.join(f'<a href="{pl}#mock={k}.{j}" data-nt="{k}.{j}" aria-label="{T("Test {n}", j)}">{j}</a>' for j in range(1, n + 1)) + '</p>'
def ex_mocks_s(i): return [(k, *MSH[k]) if k in MSH else (k, 'Full mock test' if n.startswith('Full mock in this') else n, d) for k, n, d in ex_mocks(i)] # short names, for the mock box at the top of an exam's page and of "My exam"
def ex_topics(i):
    q = next((z for z in PLX if z['i'] == i), None)
    if not q: return []
    t = sum((PLN0['papers'][z]['t'].split() for z in q['p']), []) + sum((['read' + l, 'ped' + l] for l in q.get('l2', []) if l != 'no'), []) if q.get('p') else q['t']
    G = {}
    for z in t:
        z = z.split('*')[0]; l = [k for k in PPK if PPK[k]['sec'] == z and k not in ('textile', 'baslaw', 'womlaw', 'labour', 'banking', 'defgk')] if z in ('maths', 'reasoning', 'english', 'gk', 'hindi') else [z]
        for k in l:
            g = 'state' if k == 'biharnow' else 'gk' if k == 'current' else PPK[k]['sec']; G.setdefault(g, []); k in G[g] or G[g].append(k)
    if G.get('teach') == ['readhi']: del G['teach']; G.setdefault('hindi', []).append('readhi')
    if G.get('teach') == ['readen']: del G['teach']; G.setdefault('english', []).append('readen')  # only the passages: that is English, not teaching
    return sorted(G.items(), key=lambda z: ('teach', 'mba', 'pg', 'multi', 'ent', 'sci', 'state', 'gk', 'maths', 'reasoning', 'english', 'hindi').index(z[0]))
CHEV = '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'; XI2 = {'clock': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 'list': '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 1.8-2M4 12l1 1 1.8-2M4 18l1 1 1.8-2"/>', 'book': '<path d="M12 6.4C9.8 4.9 6.8 4.6 3.5 5.2v13.2c3.3-.6 6.3-.3 8.5 1.2 2.2-1.5 5.2-1.8 8.5-1.2V5.2c-3.3-.6-6.3-.3-8.5 1.2zM12 6.4v13.2"/>', 'cal': XIC['all'], 'chat': '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/>'}
SMP = json.load(open('data/exam-samples.json', encoding='utf-8')); PSG = json.load(open('data/passages.json', encoding='utf-8'))
def like(x, n=6): # the next ones in the same group, so every exam page is linked from others
    l = [z for z in EX['exams'] if z['cat'] == x['cat']]; k = l.index(x); o = [l[(k + j) % len(l)] for j in range(1, min(len(l), n + 1))]
    if len(o) < 4: m = EX['exams'].index(x); o += [z for z in (EX['exams'][(m + j) % len(EX['exams'])] for j in range(1, 12)) if z['cat'] != x['cat'] and ex_topics(z['id'])][:4 - len(o)]
    return o
def ex_samples(i, L, T, more): # five questions with answers, readable without any script; made by tools/exam-samples.js
    if i not in SMP: return ''
    Q, h = SMP[i][L], ''
    for j, e in enumerate(Q):
        k = e.get('p'); z = PSG.get(k) if k and (not j or Q[j - 1].get('p') != k) else None
        if z: h += f'<div class="ppass" lang="{z["l"]}"><div><b>{E(z["n"])}</b>' + ''.join(ptab(v) if v[0] == '|' else '<p>' + E(v).replace(chr(10), '<br>') + '</p>' for v in z['x'].split('\n\n')) + '</div></div>'
        en = L != 'en' and (e['sec'] in ('english', 'mba', 'pg', 'multi') or bool(k)); la = ' lang="en"' if en else ''
        h += f'<div class="pq"><div class="pqh"><span>{T("Question")} {j + 1}</span></div><div class="pqt"{la}>{e["q"]}</div><ol type="A"{la}>{"".join(f"<li>{EO(o)}</li>" for o in e["o"])}</ol><details class="prv"><summary>{T("Show the answer")}</summary><p>{T("Answer")}: <b{la}>{"; ".join("ABCD"[n] + ". " + EO(e["o"][n]) for n in (e.get("r") or [e["a"]]))}</b></p>{"".join(f"<p>{y}</p>" for y in e["s"])}</details></div>'
    md = any(e['sec'] == 'pg' and e['t'].startswith('md') for e in Q)
    return f'<section id="samples"><h2>{T("Five sample questions")}</h2><p>{T("Written by Vidyavana in the style of this exam, as a warm-up. The real paper also has harder ones.")}{(" " + T("Some questions are in English, as in the exam.")) if L != "en" and any(e["sec"] in ("mba", "pg", "multi", "english") or e.get("p") for e in Q) else ""}</p>{h}{("<p class=note>" + T("For exam practice only, not medical advice.") + "</p>") if md else ""}<p>{more}</p></section>'
def nm2(n):
    m = re.match(r'(.*) \(([^()]+)\)$', n); return (m[1], m[2]) if m else (n, '')
PASTP = json.load(open('content/past-papers.json', encoding='utf-8'))['x']  # past papers: links to the official websites only, never a copy
def pprows(i, T): return ''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">{XI2["book"]}</svg><span><b>{E(T("Past papers, {n}", n) if n else T("Past papers"))} ↗</b><small>{E(T("Real papers on the official website. Choose your exam there.") if k == "pick" else T("Real papers on the official website"))}</small></span>{CHEV}</a></li>' for u, k, n in PASTP.get(i, []))
def xrow(href, ic, b, sm=''): return f'<li><a href="{href}"><svg viewBox="0 0 24 24" aria-hidden="true">{XI2[ic]}</svg><span><b>{E(b)}</b>{f"<small>{E(sm)}</small>" if sm else ""}</span>{CHEV}</a></li>'
# words for the Hindi and Marathi exam pages and scripts: content/exam-lang.txt, blocks of three lines (English, Hindi, Marathi)
XLD, XMISS = {}, set()
for _b in open('content/exam-lang.txt', encoding='utf-8').read().split('\n\n'):
    _b = [z for z in _b.split('\n') if z and not z.startswith('#')]
    if _b: assert len(_b) == 3, _b; XLD[_b[0]] = _b[1:]
for _g in PLN0['gaps'].values(): XLD[_g[0]] = _g[1:]
XTR = json.load(open('data/practice-names.json', encoding='utf-8')); XTR = {l: XTR[l] for l in ('hi', 'mr')}
def tr(s, L, n=None):
    if s and L != 'en':
        if s in XLD: s = XLD[s][L == 'mr']
        else: XMISS.add(s)
    return s if n is None else s.replace('{n}', str(n))
MONL = {L: tr(' '.join(datetime.date(2027, m, 1).strftime('%B') for m in range(1, 13)), L).split() for L in ('en', 'hi', 'mr')}
WDL = {L: tr('Sunday Monday Tuesday Wednesday Thursday Friday Saturday', L).split() for L in ('en', 'hi', 'mr')}
def dl(d, L, wd=False): x = datetime.date.fromisoformat(str(d)); return (WDL[L][x.isoweekday() % 7] + ', ' if wd else '') + f'{x.day} {MONL[L][x.month - 1]} {x.year}'
def when(e, L):
    if L == 'en': return ev_when(e)
    ds = ev_days(e)
    if not ds: return tr('Expected in {n}', L, MONL[L][int(e['m'][5:]) - 1] + ' ' + e['m'][:4]) if e.get('m') else tr(e['w'], L)
    if len(ds) == 1: return dl(ds[0], L, True)
    a, b = datetime.date.fromisoformat(ds[0]), datetime.date.fromisoformat(ds[-1]); span = (b - a).days + 1 == len(ds); mo = lambda x: f'{MONL[L][x.month - 1]}'
    if span and a.month == b.month: return tr('{a} to {b}', L).replace('{a}', str(a.day)).replace('{b}', dl(ds[-1], L))
    if a.month == b.month: return ', '.join(str(datetime.date.fromisoformat(d).day) for d in ds[:-1]) + tr(' and ', L) + dl(ds[-1], L)
    return tr('{a} to {b}', L).replace('{a}', f'{a.day} {mo(a)}').replace('{b}', dl(ds[-1], L)) + ' (' + tr('{n} days', L, len(ds)) + ')'
def xb(L): return 'exams/' + ('' if L == 'en' else L + '/')
def nxt(x): return min(ev_first(e) or '9998' for e in x['ev'])
def dated(x): return any(not e.get('w') for e in x['ev'])
def head(x): return next((e for e in x['ev'] if not e.get('w')), x['ev'][0])
STCODE = {'Goa': 'GA', 'Madhya Pradesh': 'MP', 'Telangana': 'TG', 'Odisha': 'OD', 'Gujarat': 'GJ', 'Uttar Pradesh': 'UP', 'Maharashtra': 'MH', 'Bihar': 'BR', 'West Bengal': 'WB', 'Tamil Nadu': 'TN', 'Rajasthan': 'RJ', 'Karnataka': 'KA', 'Andhra Pradesh': 'AP', 'Keralam (Kerala)': 'KL', 'Punjab': 'PB', 'Haryana': 'HR', 'Jharkhand': 'JH', 'Chhattisgarh': 'CG', 'Assam': 'AS', 'Himachal Pradesh': 'HP', 'Uttarakhand': 'UK', 'Jammu and Kashmir': 'JK', 'Delhi': 'DL', 'Arunachal Pradesh': 'AR', 'Sikkim': 'SK', 'Meghalaya': 'ML', 'Nagaland': 'NL', 'Tripura': 'TR', 'Mizoram': 'MZ', 'Manipur': 'MN'}
SXS = sorted(EX['exams'], key=nxt); CORD = ['teach', 'ssc', 'bank', 'rail', 'state', 'civil', 'defence', 'engg', 'med', 'mba', 'entrance', 'school']; assert set(CORD) == set(EX['cats'])
SOON = [x for x in SXS if any(e['k'] == 'apply' and ev_first(e) >= str(TODAY) for e in x['ev'])][:5]
NOMR = set()  # notes that are not in Marathi yet (none now)
def lnav(L, up, tail): return '<nav class="plangs xl" aria-label="Language">' + ''.join(f'<a href="{up}{xb(q)}{tail}" lang="{q}" hreflang="{q}"{" aria-current=true" if q == L else ""}>{n}</a>' for q, n in (('en', 'English'), ('hi', 'हिन्दी'), ('mr', 'मराठी'))) + '</nav>'
def lalts(tail): return [(q, xb(q) + tail) for q in ('en', 'hi', 'mr')]
PREP = json.load(open('content/prep.json', encoding='utf-8')); PREPU = {p['id']: p for p in PREP}
def exam_pages(L):
    T = lambda s, n=None: tr(s, L, n); ET = lambda s, n=None: E(T(s, n)); up = '../' * (2 if L == 'en' else 3); pl = up + 'practice/' + ('' if L == 'en' else L + '/'); X = xb(L)
    tn_ = lambda k: tname(k) if L == 'en' else XTR[L][k]
    note = lambda k: (up + 'practice/' if L == 'mr' and k in NOMR else pl) + PPK[k]['slug'] + '/#notes'
    exjs = ('' if L == 'en' else f'<script src="{up}js/exam-{L}.js?v={XV}" defer></script>') + f'<script src="{up}js/exams.js?v=5" defer></script>'
    chp = lambda ks: '<ul class="tps">' + ''.join(f'<li><a href="{pl}#{"current" if k == "current" else "topic=" + k}" data-lv="{k}"><i></i>{tn_(k)}</a></li>' for k in ks) + '</ul>'
    long = lambda x: T(nm2(x['n'])[1]) if nm2(x['n'])[1] else ''
    def more_hubs(x): # its type, its state and the months of its exams
        h = ([(HCAT[x['cat']][0], T(HCAT[x['cat']][1]))] if x['cat'] in HCAT else []) + ([(hslug(x['st']), T('{n} exams 2027').replace('{n}', T(x['st'])))] if x.get('st') else []) + [(mslug(m), T('Exams in {n}').replace('{n}', MONL[L][int(m[5:]) - 1] + ' ' + m[:4])) for m in HMON if any(e['k'] == 'exam' and any(d[:7] == m for d in ev_days(e)) for e in x['ev'])][:3]
        return f'<h3>{T("See also")}</h3><ul class="tps">' + ''.join(f'<li><a href="../{u}/">{E(n)}</a></li>' for u, n in h) + f'<li><a href="{pl}current-affairs/">{T("Current affairs with answers")}</a></li></ul>'
    for x in EX['exams']:
        rows = ''.join(f'<tr data-k="{e["k"]}" data-d="{ev_first(e)}" data-last="{(ev_days(e) or [ev_first(e)])[-1]}"{"" if ev_days(e) else " data-exp=1"}><td>{ET(e["t"])}</td><td><b>{E(when(e, L))}</b><span class="xleft"></span></td></tr>' for e in x['ev'])
        first = head(x); P = x.get('pat'); i = x['id']; pq = next((z for z in PLX if z['i'] == i), None)
        patt = '' if not P else f'''<section id="pattern"><h2>{T('Pattern')}</h2><p class="lead">{ET(P['h'])}</p>
<div class="tw"><table class="xt"><thead><tr><th>{T('Part')}</th><th>{T('Questions')}</th><th>{T('Marks')}</th></tr></thead><tbody>{''.join(f'<tr><td>{ET(r[0])}</td><td>{r[1]}</td><td>{r[2]}</td></tr>' for r in P['r'])}{f"<tr><td><b>{T('Total')}</b></td><td><b>{sum(r[1] for r in P['r'])}</b></td><td><b>{sum(r[2] for r in P['r'])}</b></td></tr>" if len(P['r']) > 1 else ''}</tbody></table></div>
<p><b>{T('Time:')}</b> {ET(P['t'])}. <b>{T('Cut for wrong answers:')}</b> {ET(P['neg'])}.{(' ' + ET(P['x'])) if P.get('x') else ''}</p>
<p class="note">{T('Read in the official {n}', E(P['src'])) if P['ok'] else T('As reported by coaching sites, so please confirm')}. {T('The next notice can change it.')}</p></section>'''
        mk, tp = ex_mocks(i), ex_topics(i); sh, lg = nm2(x['n'])
        if mk or tp: # the words people type: "… free mock test", "… exam date", "… pattern"
            dts = '; '.join(f'{T(e["t"].replace(" (expected)", "") if L == "en" and ev_when(e).startswith("Expected") else e["t"])} {when(e, L) if L != "en" else ev_when(e)}' for e in x['ev'][:2])
            title = T('{n}: free mock test, exam date and pattern' if mk and P else '{n}: free mock test and exam date' if mk else '{n}: free practice and exam date', sh + (f' ({x["aka"][0]})' if x["cat"] in ("teach", "engg") and x.get("aka") else '')) + ' | ' + T('Vidyavana')
            desc = clip((T('Free {n} mock test online, no sign-in needed.', sh) if mk else T('Free practice for {n}, no sign-in needed.', sh)) + ' ' + T('Every answer is explained.') + ' ' + (T(lg)[0].upper() + T(lg)[1:] + '. ' if lg else '') + dts + '.')
        elif L == 'en':
            title = f'{x["n"]}: Exam Dates and Last Date to Apply | Vidyavana Exam Desk'; desc = clip(f'{x["n"]} dates: ' + '; '.join(f'{e["t"]} {ev_when(e)}' for e in x['ev'][:3]) + f'. {x["for"]}')
        else: title = T('{n}: exam dates and last date to apply', nm2(x['n'])[0]) + ' | ' + T('Vidyavana Exams'); desc = clip(nm2(x['n'])[0] + ': ' + '; '.join(f'{T(e["t"])} {when(e, L)}' for e in x['ev'][:3]) + '. ' + T(x['for']))
        nts = [k for g, l in tp for k in l if k in NOTED]
        mbox = '' if not mk else f'<section id="mocks" class="mkb"><h2>{T("Mock tests")}</h2><ul>' + ''.join(f'<li><a href="{pl}#mock={k}" data-mk="{k}"><span><b>{T(n)}</b><small>{T(d)}</small></span><em>{T("Start")}</em></a>{ntl(k, pl, T)}</li>' for k, n, d in ex_mocks_s(i)) + (f'<li><a href="{up}practice/te/#mock=tgt2s" lang="te"><span><b>పేపర్ 2: సాంఘిక శాస్త్రం, తెలుగులో</b><small>120 ప్రశ్నలు, 2 గంటలు</small></span><em>{T("Start")}</em></a></li>' if i == 'tgtet' else f'<li><a href="{up}exams/te/{"telangana" if x["st"] == "Telangana" else "andhra-pradesh"}/" lang="te"><span><b>తెలుగులో: జనరల్ స్టడీస్ మాక్ టెస్ట్</b><small>75 ప్రశ్నలు, 60 నిమిషాలు</small></span><em>తెరవండి</em></a></li>' if i in ('appsc-group-1', 'appsc-group-2', 'tgpsc-group-1', 'ap-police') else '') + '</ul></section>'
        prac = f'<section id="practise"><h2>{T("Practise")}</h2>' + ('<ul class="xr">' + (xrow(f'{PREPU[i]["slug"]}/', 'book', T('How to prepare'), (T(PREPU[i]['row']) if PREPU[i].get('row') else T('A plan for {n} weeks, the run and the form', len(PREPU[i]['weeks'])))) if i in PREPU else '') + (xrow(f'{pl}#plan={i}', 'list', T('Today’s list'), T('A short list for each day, from the days left and your weak topics')) if pq else xrow(f'{pl}#daily', 'list', T('Today’s 10'), T('Ten mixed questions, about 8 minutes'))) + (xrow(f'{pl}bihar-budget-schemes/', 'book', T('Read the Bihar budget and schemes'), T('Budget 2026-27 and the Economic Survey')) if i == 'bpsc-72' else '') + '</ul>' if pq or mk else f'<p>{T("We do not have practice in this exam’s own subjects yet.")}</p><ul class="xr">{xrow(pl, "list", T("Practise maths, reasoning, English and general knowledge"), T("Useful for most exams"))}</ul>')
        prac = prac.replace('</ul>', pprows(i, T) + '</ul>', 1)
        if tp:
            prac += f'<h3>{T("Topics")}</h3><p class="key"><span class="tps"><i class="strong"></i> {T("strong")}</span><span class="tps"><i class="fair"></i> {T("getting there")}</span><span class="tps"><i class="weak"></i> {T("needs work")}</span><span class="tps"><i></i> {T("not tried yet")}</span></p>'
            prac += ''.join(chp(l) if len(tp) == 1 else f'<details class="psecd"{" open" if n == 0 else ""}><summary>{T(PSN[g])}<span>{T("{n} topics", len(l)) if len(l) != 1 else str(T("{n} topics", 1)).replace("1 topics", "1 topic")}</span></summary><div class="ptopics2">{chp(l)}</div></details>' for n, (g, l) in enumerate(tp))
        if nts: prac += f'<h3>{T("Short notes")}</h3><ul class="tps">' + ''.join(f'<li><a href="{note(k)}">{tn_(k)}</a></li>' for k in nts) + '</ul>'
        if pq and pq['g']: prac += f'<h3>{T("Not covered here")}</h3><ul>' + ''.join(f'<li>{ET(PLN0["gaps"][g][0])}</li>' for g in pq['g']) + f'</ul><p class="note">{T("Use your books and the official syllabus for these.")}</p>'
        prac += '</section>'
        smp = ex_samples(i, L, T, f'<a class="btn" href="{pl}#mock={mk[0][0]}">{T("Take the full mock test")}</a>' if mk else f'<a class="btn" href="{pl}{"#plan=" + i if pq else ""}">{T("More free practice")}</a>')
        body = f"""{lnav(L, up, i + '/')}<article class="lesson exam">
<div class="tk"><h1 class="tkn" data-t="{E(x['n'])}">{E(nm2(x['n'])[0])}</h1>{f'<p class="tkf">{E(long(x))}</p>' if long(x) else ''}<p class="tkp">{ET(EX['cats'][x['cat']])}{(', ' + ET(x['st'])) if x.get('st') else ''}. <a href="{E(x['url'])}" target="_blank" rel="noopener">{T('Official website')} ↗</a></p>
<p class="xnext" data-id="{i}"><b>{ET(first['t'])}: {E(when(first, L))}</b></p>
<div class="act"><a class="btn gd" href="../" data-make="{i}"{' data-plan="1"' if pq else ''}>{T('Make this my exam')}</a></div></div>
<nav class="xsec" aria-label="{T('On this page')}">{f'<a href="#mocks">{T("Mock tests")}</a>' if mk else ''}<a href="#practise">{T('Practise')}</a><a href="#dates">{T('Dates')}</a>{f'<a href="#pattern">{T("Pattern")}</a>' if P else ''}<a href="#about">{T('About')}</a></nav>
{mbox}{prac}
<section id="dates"><h2>{T('Dates')}</h2>
<div class="tw"><table class="xt"><thead><tr><th>{T('What')}</th><th>{T('When')}</th></tr></thead><tbody>{rows}</tbody></table></div>
<div class="rmb"><div id="xremind" data-id="{i}" data-name="{E(x['n'])}"></div></div>
{f'<p>{ET(x["note"])}</p>' if x.get('note') else ''}
<p class="note">{ET(EMO.sub('', x['chk']).strip()) if x.get('chk') else T('Seen on the official website') if x['v'] else T('Reported by news and coaching sites; we have not yet seen it on the official website')} ({T('checked {n}', dl(x.get('ck', EXCHK), L))}). {T('Source:')} {E(x['src'])}. {T('Exam bodies sometimes change dates, so always confirm before you apply or travel:')} <a href="{E(x['url'])}" target="_blank" rel="noopener">{T('official website')}</a></p></section>
{smp}
{patt}
<section id="about"><h2>{T('About')}</h2>{f'<p>{T("Also called: {n}", E(", ".join(x["aka"])))}</p>' if x.get('aka') else ''}<p>{ET(x['for'])}</p><p>{ET('Conducted by {n}.').replace('{n}', ET(x['by']))}</p><ul class="xr">{xrow(up + 'vina-ai/', 'chat', T('Ask Vina about this exam'), T('She plans, explains and solves doubts, also from a photo'))}{xrow('../tet/', 'book', T('Everything for teacher tests'), T('All papers, notes and mocks in one place')) if i in TETS else ''}{xrow('../mock-tests/', 'clock', T('All free mock tests'), T('Every mock test in one list'))}{xrow('../all/', 'cal', T('All exams'), T('Dates for every exam we follow'))}</ul>
<h3>{T('Exams like this one')}</h3><ul class="tps">{''.join(f'<li><a href="../{z["id"]}/">{E(nm2(z["n"])[0])}</a></li>' for z in like(x))}</ul>{more_hubs(x)}</section>
</article>{exjs}"""
        hu, hn = home_hub(x); page(f'{X}{i}/', title, desc, [('Home', ''), ('Exam Desk', X)] + ([(T(hn) if hn else T('{n} exams 2027').replace('{n}', T(x['st'])), f'{X}{hu}/')] if hu else []) + [(nm2(x['n'])[0], f'{X}{i}/')], body, lang=L, alts=lalts(i + '/'))
    # the list, soonest first
    chips2 = f'<button type="button" data-c="" aria-pressed="true">{T("All")}</button>' + ''.join(f'<button type="button" data-c="{k}" aria-pressed="false">{ET(v)}</button>' for k, v in EX['cats'].items())
    def lrow(x, a, pick=0):
        h = head(x); return f'<li><a href="{a}{x["id"]}/"{f""" data-ex="{x["id"]}" """ if pick else ""}><svg viewBox="0 0 24 24" aria-hidden="true">{XI2["cal"]}</svg><span><b>{E(nm2(x["n"])[0])}</b><small>{E(long(x)) + "<br>" if long(x) else ""}{ET(h["t"])}: {E(when(h, L))}</small></span>{CHEV}</a></li>'
    fam = ''.join(f'<details><summary>{ET(EX["cats"][c])}<span>{T("{n} exams", sum(x["cat"] == c for x in SXS))}</span></summary><ul class="xr">{"".join(lrow(x, "", 1) for x in SXS if x["cat"] == c)}</ul></details>' for c in CORD)
    u1 = '../' * (1 if L == 'en' else 2); lj = '' if L == 'en' else f'<script src="{u1}js/exam-{L}.js?v={XV}" defer></script>'
    page(X, 'Entrance and Competitive Exams: Free Mock Tests, Practice and Dates | Vidyavana' if L == 'en' else T('Vidyavana Exams: free practice, mock tests and dates') + ' | ' + T('Vidyavana'),
         'Free mock tests, practice, notes and dates for 130+ entrance and competitive exams in India: JEE, NEET, SSC, bank, railway, UPSC, state and teacher exams.' if L == 'en' else clip(T('Choose your exam and see what to do today: days left, a daily list, full mock tests, notes and official dates for teaching, SSC, bank, railway, state, UPSC and entrance exams. Free, no sign-in.')),
         [('Home', ''), (T('Vidyavana Exams'), X)],
         f"""{lnav(L, u1, '')}<article class="lesson exam"><div id="xhome" class="xgrid if-ex"></div>
<div class="pick no-ex"><h1>{T('Entrance and competitive exams: which one is yours?')}</h1><p class="lead">{T('Choose once. After that, this page shows only your exam: the days left, what to do today, mock tests, notes and dates.')}</p>
<label class="xf">{xsvg('find')}<input id="xpick" type="search" autocomplete="off" spellcheck="false" placeholder="{T('Type a name: UPTET, SSC, BPSC')}" aria-label="{T('Type the name of your exam')}"></label><div id="xpickres" aria-live="polite"></div>
<div class="fams">{fam}</div>
<p>{T('Not sure yet?')} <a href="{u1}practice/{'' if L == 'en' else L + '/'}">{T('Just start practising')}</a></p><p class="xcf">{T('Cannot find your exam?')} <a href="#request">{T('Request it')}</a></p></div>
<div id="xapp" hidden></div>
<h2>{T('Last dates to apply')}</h2><div id="xsoon"><ul class="xr">{''.join(lrow(x, '') for x in SOON)}</ul></div>
<p><a href="all/">{T('See the dates of all {n} exams', len(EX['exams']))}</a></p><p><a href="mock-tests/">{T('All free mock tests')}</a></p>{hub_links(L, u1)}</article>{lj}""", kind='CollectionPage', lang=L, alts=lalts(''))
    page(X + 'all/', 'Exam Calendar 2027: Last Dates and Exam Dates for UPSC, JEE, NEET, GATE, Banks, Railways | Vidyavana' if L == 'en' else T('Exam calendar 2027: last dates to apply and exam dates') + ' | ' + T('Vidyavana'),
         clip(T('Free exam calendar for 2027 with last dates to apply and exam dates for UPSC, JEE Main, NEET, GATE, CUET, banking, railways, defence, SSC and state exams, with official links and phone reminders.')),
         [('Home', ''), (T('Vidyavana Exams'), X), (T('All exams'), X + 'all/')],
         f"""{lnav(L, up, 'all/')}<article class="lesson exam"><h1>{T('All exams')}</h1>
<p class="lead">{T('Last dates to apply and exam dates, soonest first. “Please confirm” means that a date is reported by news sites and we have not yet seen it on the official website.')}</p>
<label class="xf">{xsvg('find')}<input id="xq" type="search" autocomplete="off" spellcheck="false" placeholder="{T('Exam or state')}" aria-label="{T('Find an exam or a state')}"></label>
<div class="xchips" role="group" aria-label="{T('Show')}">{chips2}</div>
<section id="xst" hidden></section>
<div id="xall"><ul class="xr">{''.join(lrow(x, '../') for x in SXS)}</ul></div>
<p class="note">{T('Checked on {n}.', dl(EXCHK, L))} {T('Dates can change, so always confirm on the official website before you apply or travel.')}</p>
<div class="xask"><h2>{T('Cannot find your exam?')}</h2><p>{T('Request it. We add the most requested exams first.')}</p><a class="btn gd" href="#request">{T('Request an exam')}</a></div></article>{lj.replace(u1, up)}""", kind='CollectionPage', lang=L, alts=lalts('all/'))
def prep_page(L, P): # "How to prepare": a plan week by week, what the body needs, the papers for the form (content/prep.json)
    T = lambda s, n=None: tr(s, L, n); ET = lambda s: E(T(s)); up = '../' * (3 if L == 'en' else 4); pl = up + 'practice/' + ('' if L == 'en' else L + '/'); X = xb(L); i = P['id']; x = next(z for z in EX['exams'] if z['id'] == i); tail = f'{i}/{P["slug"]}/'
    tn_ = lambda k: tname(k) if L == 'en' else XTR[L][k]
    ul = lambda l: '<ul>' + ''.join(f'<li>{ET(z)}</li>' for z in l) + '</ul>'
    cell = lambda c: f'<td>{ET(c) if re.search("[A-Za-z]", c) else c}</td>'
    tab = lambda h, r: '<div class="tw"><table class="xt"><thead><tr>' + ''.join(f'<th>{ET(z)}</th>' for z in h) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(cell(c) for c in z) + '</tr>' for z in r) + '</tbody></table></div>'
    mk = {k: (n, d) for k, n, d in ex_mocks_s(i)}; only = lambda g: f' data-g="{g}"' if g else ''
    dd = lambda d: f'{d.day} {MONL[L][d.month - 1]}'; W = ''
    WD = {'en': 'Mon Tue Wed Thu Fri Sat Sun', 'hi': 'सोम मंगल बुध गुरु शुक्र शनि रवि', 'mr': 'सोम मंगळ बुध गुरू शुक्र शनि रवि'}[L].split()
    sp = lambda l: [(a, b.replace(',', ' ')) for a, _, b in (z.partition(':') for z in l.split())]  # "history:soc" = only for that paper
    gn = dict(P['groups'])
    def day(t, w): # one day of a day-by-day plan, with a box to tick
        ln = (f'<p>{ET(w["c"])}</p>' if w.get('c') else '')
        seen = {}
        for g in gn:
            if w.get(g): seen.setdefault(w[g], []).append(g)
        ln += ''.join(f'<p data-g="{" ".join(gs)}"><b>{", ".join(ET(gn[g]) for g in gs)}:</b> {ET(x)}</p>' for x, gs in seen.items())
        ms = ''.join(f'<li{only(g)}><a href="{pl}#mock={k}" data-mk="{k}"><span><b>{ET(mk[k][0])}</b><small>{ET(mk[k][1])}</small></span><em>{T("Start")}</em></a></li>' for k, g in sp(w.get('mk', '')))
        tps = ''.join(f'<li{only(g)}><a href="{pl}#topic={k}" data-lv="{k}"><i></i>{tn_(k)}</a></li>' for k, g in sp(w.get('k', '')))
        return f'<li data-d="{t}"><label><input type="checkbox"><b>{WD[t.weekday()]}, {dd(t)}</b><span class="wkn" hidden>{T("Today")}</span></label>{ln}' + (f'<div class="mkb"><ul>{ms}</ul></div>' if ms else '') + (f'<ul class="tps">{tps}</ul>' if tps else '') + '</li>'
    for n, w in enumerate(P['weeks']):
        t0 = datetime.date.fromisoformat(P['start']) + datetime.timedelta(7 * n) if P['start'] else None
        rng = '<small>' + T('{a} to {b}').replace('{a}', dd(t0)).replace('{b}', dd(t0 + datetime.timedelta(6))) + '</small>' if t0 else ''
        ln = ''.join(f'<p{only(g)}><b>{ET(nm)}:</b> {ET(w[k])}</p>' for k, nm, g in P.get('lines', []) if w.get(k))
        ms = ''.join(f'<li{only({"afsci": "sci", "afoth": "oth"}.get(k))}><a href="{pl}#mock={k}" data-mk="{k}"><span><b>{ET(mk[k][0])}</b><small>{ET(mk[k][1])}</small></span><em>{T("Start")}</em></a></li>' for k in w.get('mk', '').split())
        kg = lambda k: '' if not P['groups'] or PPK.get(k, {}).get('sec') == 'english' or k == 'readen' else 'sci' if re.match('(ph|np|hm)', k) else 'oth'
        tps = ''.join(f'<li{only(kg(k))}><a href="{pl}#{"current" if k == "current" else "topic=" + k}" data-lv="{k}"><i></i>{tn_(k)}</a></li>' for k in w.get('k', '').split())
        dy = '<ol class="wkd">' + ''.join(day(t0 + datetime.timedelta(j), z) for j, z in enumerate(w['days'])) + '</ol>' if w.get('days') else ''
        W += f'<details class="psecd wk"{" open" if n == 0 else ""}><summary><em>{n + 1}</em><b>{ET(w["t"])}{rng}</b><span class="wkn" hidden>{T("This week")}</span></summary><div class="wkb">' + (f'<p>{ET(w["d"])}</p>' if w.get('d') else '') + ln + (f'<div class="mkb"><ul>{ms}</ul></div>' if ms else '') + (f'<ul class="tps">{tps}</ul>' if tps else '') + dy + '</div></details>'
    grp = '' if not P['groups'] else f'<p>{ET(P.get("gq", "Which group do you want to see?"))}</p><div class="xchips wrap" role="group" aria-label="{T("Show")}"><button type="button" data-pg="" aria-pressed="true">{ET(P.get("gall", "Both groups"))}</button>' + ''.join(f'<button type="button" data-pg="{k}" aria-pressed="false">{ET(n)}</button>' for k, n in P['groups']) + '</div>'
    sb = '' if P['start'] else f'<p><button type="button" class="btn" id="wkgo" data-first="{T("Start this plan today")}" data-again="{T("Begin again")}">{T("Start this plan today")}</button> <span class="note" hidden>{T("Your plan is running. The week you are in is open below.")}</span></p>'
    TB = P.get('tables', []); dayly = any(w.get('days') for w in P['weeks']); ph = 'Day by day' if dayly else 'Week by week'
    sec = [('first', 'First'), ('plan', ph)] + [(t['id'], t['b']) for t in TB] + [('time', 'Time')] + ([('body', 'Run')] if P.get('fith') else []) + [('form', 'Form' if P.get('fith') else 'Papers'), ('day', P['dayn'])]
    tbs = ''.join(f'<section id="{t["id"]}"><h2>{ET(t["h"])}</h2>' + (f'<p>{ET(t["p"])}</p>' if t.get('p') else '') + tab(t['head'], t['rows']) + '</section>\n' for t in TB)
    fitb = f'''<section id="body"><h2>{ET(P['fith'])}</h2><p>{ET(P['fitp'])}</p>{tab(P['fith2'], P['fit'])}<p>{ET(P['fitx'])}</p><p>{ET(P['fitn'])}</p></section>\n''' if P.get('fith') else ''
    tick = f'<p class="wkt" data-t="{ET(P["tick"])}" role="status"></p>' if P.get('tick') else ''
    body = f"""{lnav(L, up, tail)}<article class="lesson exam"><h1>{ET(P['h'])}</h1><p class="lead">{ET(P['lead'])}</p>
<nav class="xsec" aria-label="{T('On this page')}">{''.join(f'<a href="#{a}">{ET(b)}</a>' for a, b in sec)}</nav>
<section id="first"><h2>{T('Know this first')}</h2>{ul(P['know'])}</section>
<section id="plan"><h2>{T(ph)}</h2>{grp}{sb}{tick}<p class="note">{T('Tap a topic to practise it. The dot beside it turns green when you are strong in it.')}</p><div id="weeks" data-id="{i}" data-start="{P['start']}" data-pa='{json.dumps(P.get("gpa", {}))}'>{W}</div>{f'<p class="note">{ET(P["plann"])}</p>' if P.get('plann') else ''}</section>
{tbs}
<section id="time"><h2>{T('How fast you have to be')}</h2>{tab(P['timeh'], P['time'])}</section>
{fitb}<section id="form"><h2>{ET(P['formh'])}</h2>{ul(P['form'])}<p>{ET(P['formn'])}</p></section>
<section id="day"><h2>{ET(P['dayh'])}</h2>{ul(P['day'])}</section>
<ul class="xr">{xrow('../#dates', 'cal', T('Dates and reminders'), T('All dates of this exam, and alerts on your phone'))}{xrow('../#mocks', 'clock', T('Mock tests'), T('All mock tests for this exam'))}{xrow(up + 'vina-ai/', 'chat', T('Ask Vina about this exam'), T('She plans, explains and solves doubts, also from a photo'))}</ul>
<p class="note">{T('Source:')} {ET(P['src'])} {T('The next notice can change it.')} <a href="{E(x['url'])}" target="_blank" rel="noopener">{T('Official website')} ↗</a></p></article>{'' if L == 'en' else f'<script src="{up}js/exam-{L}.js?v={XV}" defer></script>'}<script src="{up}js/prep.js?v=2" defer></script>"""
    page(X + tail, T(P['title']), T(P['desc']), [('Home', ''), ('Exam Desk', X), (nm2(x['n'])[0], f'{X}{i}/'), (T('How to prepare'), X + tail)], body, lang=L, alts=lalts(tail))
def mock_page(L): # every mock test on one page that can be read without any script
    T = lambda s, n=None: tr(s, L, n); up = '../' * (2 if L == 'en' else 3); pl = up + 'practice/' + ('' if L == 'en' else L + '/'); X = xb(L); h = ''; seen = set()
    for c in CORD:
        rows = ''
        for x in SXS:
            if x['cat'] != c or not ex_mocks(x['id']): continue
            ms = ex_mocks(x['id']); seen |= {k for k, _, _ in ms}
            rows += f'<li class="mk"><h3><a href="../{x["id"]}/">{E(nm2(x["n"])[0])}</a></h3><ul class="xr">' + ''.join(xrow(f'{pl}#mock={k}', 'clock', T(n), T(d)) for k, n, d in ms) + '</ul></li>'
        if rows: h += f'<section><h2>{E(T(EX["cats"][c]))}</h2><ul class="mks">{rows}</ul></section>'
    page(X + 'mock-tests/', T('Free online mock tests 2027: SSC, railway, bank, JEE, NEET, TET, CAT') + ' | ' + T('Vidyavana'), clip(T('{n} mock tests, free and without sign-in. Marks at once, every answer explained, and a report of your weak topics. Most are also in Hindi and Marathi.', len(seen))),
         [('Home', ''), (T('Vidyavana Exams'), X), (T('Free mock tests'), X + 'mock-tests/')],
         f'''{lnav(L, up, 'mock-tests/')}<article class="lesson exam"><h1>{T('Free mock tests')}</h1><p class="lead">{T('{n} mock tests, free and without sign-in. Marks at once, every answer explained, and a report of your weak topics. Most are also in Hindi and Marathi.', len(seen))}</p>
{h}<p class="note">{T('The questions are written by Vidyavana and are not past papers. Some exams share a mock test because they ask the same subjects.')}</p></article>''', kind='CollectionPage', lang=L, alts=lalts('mock-tests/'))
# ---------- pages for what people search: "SSC exams 2027", "exams in January 2027", "Uttar Pradesh exams 2027" ----------
HCAT = {'ssc': ('ssc-exams', 'SSC exams'), 'bank': ('bank-exams', 'Bank exams'), 'rail': ('railway-exams', 'Railway (RRB) exams'), 'civil': ('upsc-exams', 'UPSC exams'), 'defence': ('defence-police-exams', 'Defence and police exams'), 'engg': ('engineering-entrance-exams', 'Engineering entrance exams'), 'mba': ('mba-entrance-exams', 'MBA entrance exams'), 'entrance': ('college-entrance-exams', 'College entrance exams'), 'state': ('state-psc-exams', 'State PSC and state exams')}
HST = {}
for _x in EX['exams']:
    if _x.get('st'): HST.setdefault(_x['st'], []).append(_x)
hslug = lambda st: re.sub(r'^.* \((.*)\)$', r'\1', st).lower().replace(' ', '-') + '-exams'
NEAST = {'Arunachal Pradesh', 'Sikkim', 'Meghalaya', 'Nagaland', 'Tripura', 'Mizoram', 'Manipur'}
HGK = {t['n'].replace(' general knowledge', ''): t for t in PP0 if t['sec'] == 'state'}
def gk_of(st): return HGK['North-East India'] if st in NEAST else HGK.get(st)
HMON = sorted({e_[:7] for x in EX['exams'] for e in x['ev'] for e_ in [ev_first(e) or ''] if e_[:4] == '2027' and e_[:7] >= str(TODAY)[:7]}); HMON = [m for m in HMON if sum(1 for x in EX['exams'] for e in x['ev'] if ev_days(e) and any(d[:7] == m for d in ev_days(e))) >= 6]
def mslug(m): return datetime.date.fromisoformat(m + '-01').strftime('%B-%Y').lower()
def home_hub(x): return (hslug(x['st']), None) if x['cat'] == 'state' and x.get('st') else (HCAT[x['cat']][0], HCAT[x['cat']][1]) if x['cat'] in HCAT else (None, None)
def hub_links(L, up, skip=''): # every hub links to every other hub, so that people and search engines find them all
    T = lambda s, n=None: tr(s, L, n); X = xb(L); li = lambda u, n: '' if u == skip else f'<li><a href="{up}{X}{u}/">{E(n)}</a></li>'
    return (f'<section class="hubs"><h2>{T("Find exams another way")}</h2><h3>{T("By month")}</h3><ul class="tps">' + ''.join(li(mslug(m), MONL[L][int(m[5:]) - 1] + ' ' + m[:4]) for m in HMON) + f'</ul><h3>{T("By type")}</h3><ul class="tps">' + ''.join(li(u, T(n)) for u, n in HCAT.values()) + f'<li><a href="{up}{X}tet/">{T("Teacher tests (TET)")}</a></li>' + f'</ul><h3>{T("By state")}</h3><ul class="tps">' + ''.join(li(hslug(z), T(z)) for z in sorted(HST)) + '</ul></section>')
def hnames(xs): return '#' + '|'.join(nm2(x['n'])[0] for x in xs)
def hdesc(d): # as many exam names as fit
    a, b = d.split(' #'); o = ''
    for n in b.split('|'):
        if len(a) + len(o) + len(n) < 152: o += (', ' if o else ' ') + n
    return a + (o + '.' if o else '')
def hub_page(L, slug, h1, title, desc, lead, xs, ev=None, gk=None):
    T = lambda s, n=None: tr(s, L, n); ET = lambda s, n=None: E(T(s, n)); up = '../' * (2 if L == 'en' else 3); pl = up + 'practice/' + ('' if L == 'en' else L + '/'); X = xb(L); nm = lambda x: nm2(x['n'])[0]
    evs = ev if ev is not None else sorted(((ev_first(e), x, e) for x in xs for e in x['ev'] if ev_first(e) and (ev_days(e) or [ev_first(e)])[-1] >= str(TODAY)), key=lambda z: (z[0], nm(z[1]))) + [('', x, next(e for e in x['ev'] if e.get('w'))) for x in xs if any(e.get('w') for e in x['ev']) and not any(e['k'] == 'exam' and not e.get('w') for e in x['ev'])]
    tab = f'<section id="dates"><h2>{T("Dates")}</h2><div class="tw"><table class="xt"><thead><tr><th>{T("Exam")}</th><th>{T("When")}</th></tr></thead><tbody>' + ''.join(f'<tr data-k="{e["k"]}"><td><a href="../{x["id"]}/">{E(nm(x))}</a><br><small>{ET(e["t"])}</small></td><td><b>{E(when(e, L))}</b></td></tr>' for _, x, e in evs) + f'</tbody></table></div><p class="note">{T("Some dates are reported by news sites and not yet seen on the official website. The page of each exam says which.")} {T("Checked on {n}.", dl(max(str(x.get("ck", EXCHK)) for x in xs), L))}</p></section>' if evs else ''
    def card(x):
        mk = ex_mocks(x['id']); lt = ''.join(xrow(f'{pl}#mock={k}', 'clock', T('Free mock test') if len(mk) == 1 else T(n), T(d)) for k, n, d in mk) or xrow(f'../{x["id"]}/#practise', 'list', T('Free practice'), '')
        return f'<li class="mk"><h3><a href="../{x["id"]}/">{E(nm(x))}</a></h3><p>{ET(x["for"])}</p><ul class="xr">{lt}</ul></li>'
    g = ''
    if gk:
        z = gk if L == 'en' else gk['tr'][L]; nq = sum(q['t'] == gk['k'] for q in json.load(open('data/practice-bank.json', encoding='utf-8')))
        g = f'<section id="gk"><h2>{E(z["n"])}</h2><p>{T("{n} questions with reasons, and short notes to revise. Try these five first.", nq)}</p>' + ''.join(f'<details class="prv"><summary>{e["q"]}</summary><div><p>{T("Answer")}: <b>{E(e["o"][e["a"]])}</b></p>{"".join(f"<p>{y}</p>" for y in e["s"])}</div></details>' for e in z['ex'][-5:]) + f'<ul class="xr">{xrow(pl + gk["slug"] + "/", "book", T("Read the notes and examples"), "")}{xrow(pl + "#topic=" + gk["k"], "list", T("Practise all the questions"), "")}</ul></section>'
    page(f'{X}{slug}/', title + ' | ' + T('Vidyavana'), hdesc(desc), [('Home', ''), (T('Vidyavana Exams'), X), (h1, f'{X}{slug}/')],
         f"""{lnav(L, up, slug + '/')}<article class="lesson exam"><h1>{E(h1)}</h1><p class="lead">{lead}</p>
{tab}
<section id="tests"><h2>{T('Free mock tests and practice')}</h2><ul class="mks">{''.join(card(x) for x in xs)}</ul></section>
{g}<ul class="xr">{xrow(pl + 'current-affairs/', 'list', T('Current affairs with answers'), T('For every exam that asks general knowledge'))}{xrow('../all/', 'cal', T('All exam dates'), '')}</ul>
{hub_links(L, up, slug)}</article>""", kind='CollectionPage', lang=L, alts=lalts(slug + '/'))
def hub_pages(L):
    T = lambda s, n=None: tr(s, L, n)
    for c, (u, n) in HCAT.items():
        xs = [x for x in SXS if x['cat'] == c]; nx = [x for x in xs if ev_first(head(x)) and dated(x)][:3]
        hub_page(L, u, f'{T(n)} 2027', T('{n} 2027: dates, free mock tests and practice').replace('{n}', T(n)), T('{n} 2027 on one page: exam dates, last dates to apply, free mock tests and notes. No sign-in.').replace('{n}', T(n)) + ' ' + hnames(xs), E(T('{n} exams on one page: the dates, the last dates to apply, free mock tests and notes. Everything is free, and you do not need to sign in.', len(xs))), xs)
    for st, xs in HST.items():
        n = T(st); code = STCODE[st]; xs = sorted(xs, key=nxt)
        hub_page(L, hslug(st), T('{n} exams 2027').replace('{n}', n), T('{n} exams 2027: dates, free mock tests and GK').replace('{n}', n + (f' ({code})' if code in ('UP', 'MP', 'HP', 'AP') else '')), T('{n} exams 2027: exam dates, last dates to apply, free mock tests and state GK questions with answers.').replace('{n}', n) + ' ' + hnames(xs), E(T('State exams of {n}: the dates, free practice and mock tests, and general knowledge of the state with notes.').replace('{n}', n) + (' ' + T('The official name of the state is Keralam since 25 August 2026.') if st.startswith('Keralam') else '')), xs, gk=gk_of(st))
    for m in HMON:
        ev = sorted(((next(d for d in ev_days(e) if d[:7] == m), x, e) for x in EX['exams'] for e in x['ev'] if ev_days(e) and any(d[:7] == m for d in ev_days(e))), key=lambda z: (z[0], z[1]['n'])); xs = []
        for _, x, e in ev:
            if e['k'] == 'exam' and x not in xs: xs.append(x)
        n = MONL[L][int(m[5:]) - 1] + ' ' + m[:4]
        hub_page(L, mslug(m), T('Exams in {n}').replace('{n}', n), T('Exams in {n}: government and entrance exam dates').replace('{n}', n), T('All major exams in {n}: exam dates, last dates to apply and admit cards, with free mock tests.').replace('{n}', n) + ' ' + hnames(xs), E(T('{n} dates to remember this month: exams, last dates to apply, admit cards and results, day by day.', len(ev))), xs or [z[1] for z in ev][:12], ev=ev)
for L in ('en', 'hi', 'mr'): exam_pages(L); mock_page(L); hub_pages(L); [prep_page(L, p) for p in PREP]
MOCK_TOTAL = len({k for x in EX['exams'] for k, _, _ in ex_mocks(x['id'])})
# the index behind the search box and the exam home
_kw = {'teach': 'teacher shikshak tet', 'ssc': 'staff selection', 'bank': 'banking', 'rail': 'railway', 'state': 'psc state', 'civil': 'ias upsc', 'defence': 'army navy air force police', 'entrance': 'college admission', 'engg': 'btech engineering college admission', 'med': 'medical doctor mbbs college admission', 'mba': 'management college admission', 'school': 'sainik navodaya school admission children'}
def sr(kind, en, url, kw='', ic='', hi='', mr=''): return [kind, en, hi, mr, url, kw] + ([ic] if ic else [])
SI = [sr('page', 'How to prepare: ' + p['n'], f'/exams/{p["id"]}/{p["slug"]}/', 'plan study timetable strategy tips ' + p.get('kw', 'run physical') + ' ' + p['id'].replace('-', ' '), 'list', *(tr('How to prepare', l) + ': ' + tr(p['n'], l) for l in ('hi', 'mr'))) for p in PREP] + [sr('page', 'My exam', '/exams/', 'home countdown days left', 'tgt', 'मेरी परीक्षा', 'माझी परीक्षा'), sr('page', 'All exam dates', '/exams/all/', 'calendar last date apply admit card', 'cal', 'सभी परीक्षाओं की तारीखें', 'सर्व परीक्षांच्या तारखा'), sr('page', 'Request an exam', '/exams/#request', 'ask add missing not found new exam', 'plus', 'परीक्षा का अनुरोध करें', 'परीक्षेची मागणी करा'), sr('page', 'Today’s 10', '/practice/#daily', 'daily quiz', 'list', 'आज के 10', 'आजचे 10'), sr('page', 'My mistakes', '/practice/#mist', 'wrong answers revise again', 'back', 'मेरी गलतियाँ', 'माझ्या चुका'), sr('page', 'My report', '/practice/#report', 'score marks progress strong weak topics', 'chart', 'मेरी रिपोर्ट', 'माझा अहवाल'), sr('page', 'Current affairs', '/practice/#current', 'news samachar', 'news', 'करेंट अफ़ेयर्स', 'चालू घडामोडी'), sr('page', 'Today’s list', '/practice/#plan', 'study plan timetable what should i do', '', 'आज की सूची', 'आजची यादी'), sr('page', 'Challenge a friend', '/practice/#vs', 'whatsapp compete', '', 'मित्र को चुनौती दें', 'मित्राला आव्हान द्या'), sr('page', 'Question paper maker', '/practice/paper/', 'teacher school class test print worksheet answer key OMR set A set B', '', 'प्रश्नपत्र बनाएँ', 'प्रश्नपत्रिका तयार करा'), sr('page', 'All mock tests', '/exams/mock-tests/', 'full test paper free online', '', 'सभी मॉक टेस्ट', 'सर्व मॉक टेस्ट'), sr('page', 'Teacher tests (TET)', '/exams/tet/', 'ctet gtet uptet shikshak', '', 'शिक्षक पात्रता परीक्षा (TET)', 'शिक्षक पात्रता परीक्षा (TET)'), sr('page', 'Vidyavana home', '/', 'main site gita subjects stories', 'home', 'विद्यावन मुखपृष्ठ', 'विद्यावन मुखपृष्ठ'), sr('page', 'Vina AI', '/vina-ai/', 'ai doubt help question', '', 'वीणा से पूछें', 'वीणाला विचारा')]
MKN = {'afsci': ('IAF अग्निवीरवायु: विज्ञान विषय मॉक टेस्ट', 'IAF अग्निवीरवायु: विज्ञान विषय मॉक टेस्ट'), 'afoth': ('IAF अग्निवीरवायु: विज्ञान के अलावा मॉक टेस्ट', 'IAF अग्निवीरवायु: विज्ञान सोडून इतर मॉक टेस्ट'), 'afboth': ('IAF अग्निवीरवायु: दोनों समूह मॉक टेस्ट', 'IAF अग्निवीरवायु: दोन्ही गट मॉक टेस्ट'), 'navssr': ('नौसेना अग्निवीर SSR मॉक टेस्ट', 'नौदल अग्निवीर SSR मॉक टेस्ट'), 'navmr': ('नौसेना अग्निवीर MR मॉक टेस्ट', 'नौदल अग्निवीर MR मॉक टेस्ट'), 'cggd': ('तटरक्षक नाविक GD मॉक टेस्ट', 'तटरक्षक नाविक GD मॉक टेस्ट'), 'cgdb': ('तटरक्षक नाविक DB मॉक टेस्ट', 'तटरक्षक नाविक DB मॉक टेस्ट'), 'wbpol': ('पश्चिम बंगाल पुलिस कांस्टेबल मॉक टेस्ट', 'पश्चिम बंगाल पोलिस कॉन्स्टेबल मॉक टेस्ट'), 'mppol': ('MP पुलिस कांस्टेबल मॉक टेस्ट', 'MP पोलिस कॉन्स्टेबल मॉक टेस्ट'), 'tgt1': ('TG TET पेपर 1 मॉक टेस्ट', 'TG TET पेपर 1 मॉक टेस्ट'), 'tgt2m': ('TG TET पेपर 2: गणित और विज्ञान मॉक टेस्ट', 'TG TET पेपर 2: गणित आणि विज्ञान मॉक टेस्ट'), 'tgt2s': ('TG TET पेपर 2: सामाजिक अध्ययन मॉक टेस्ट', 'TG TET पेपर 2: सामाजिक अभ्यास मॉक टेस्ट'), 'ese': ('UPSC ESE पेपर 1 मॉक टेस्ट', 'UPSC ESE पेपर 1 मॉक टेस्ट'), 'ldce': ('CAPF सब-इंस्पेक्टर LDCE मॉक टेस्ट', 'CAPF सब-इन्स्पेक्टर LDCE मॉक टेस्ट'), 'cse': ('UPSC प्रारंभिक GS पेपर 1 मॉक टेस्ट', 'UPSC पूर्व परीक्षा GS पेपर 1 मॉक टेस्ट'), 'capf': ('CAPF AC पेपर 1 मॉक टेस्ट', 'CAPF AC पेपर 1 मॉक टेस्ट'), 'ndag': ('NDA सामान्य योग्यता परीक्षा मॉक टेस्ट', 'NDA सामान्य क्षमता चाचणी मॉक टेस्ट'), 'ndam': ('NDA गणित मॉक टेस्ट', 'NDA गणित मॉक टेस्ट'), 'cdse': ('CDS अंग्रेज़ी मॉक टेस्ट', 'CDS इंग्रजी मॉक टेस्ट'), 'cdsg': ('CDS सामान्य ज्ञान मॉक टेस्ट', 'CDS सामान्य ज्ञान मॉक टेस्ट'), 'cdsm': ('CDS गणित मॉक टेस्ट', 'CDS गणित मॉक टेस्ट'), 'afcat': ('AFCAT मॉक टेस्ट', 'AFCAT मॉक टेस्ट'), 'agni': ('अग्निवीर थल सेना GD मॉक टेस्ट', 'अग्निवीर लष्कर GD मॉक टेस्ट'), 'agnt': ('अग्निवीर थल सेना टेक्निकल मॉक टेस्ट', 'अग्निवीर लष्कर टेक्निकल मॉक टेस्ट'), 'ais6': ('सैनिक स्कूल कक्षा 6 मॉक टेस्ट', 'सैनिक स्कूल इयत्ता 6 मॉक टेस्ट'), 'ais9': ('सैनिक स्कूल कक्षा 9 मॉक टेस्ट', 'सैनिक स्कूल इयत्ता 9 मॉक टेस्ट'), 'jnv9': ('नवोदय कक्षा 9 मॉक टेस्ट', 'नवोदय इयत्ता 9 मॉक टेस्ट'), 'jnv11': ('नवोदय कक्षा 11 मॉक टेस्ट', 'नवोदय इयत्ता 11 मॉक टेस्ट'), 'caf': ('CA फ़ाउंडेशन पेपर 3 मॉक टेस्ट', 'CA फाउंडेशन पेपर 3 मॉक टेस्ट'), 'llb5': ('MAH LLB CET, 5 वर्ष का कोर्स मॉक टेस्ट', 'MAH LLB CET, 5 वर्षांचा अभ्यासक्रम मॉक टेस्ट'), 'llb3': ('MAH LLB CET, 3 वर्ष का कोर्स मॉक टेस्ट', 'MAH LLB CET, 3 वर्षांचा अभ्यासक्रम मॉक टेस्ट'), 'bba': ('MAH BBA और BCA CET मॉक टेस्ट', 'MAH BBA आणि BCA CET मॉक टेस्ट'), 'bedc': ('MAH B.Ed CET मॉक टेस्ट', 'MAH B.Ed CET मॉक टेस्ट'), 'mca': ('MAH MCA CET मॉक टेस्ट', 'MAH MCA CET मॉक टेस्ट'), 'nchm': ('NCHM JEE मॉक टेस्ट', 'NCHM JEE मॉक टेस्ट'), 'srm': ('SRMJEEE मॉक टेस्ट', 'SRMJEEE मॉक टेस्ट'), 'snap': ('SNAP मॉक टेस्ट', 'SNAP मॉक टेस्ट'), 'nmat': ('NMAT मॉक टेस्ट', 'NMAT मॉक टेस्ट'), 'ailet': ('AILET मॉक टेस्ट', 'AILET मॉक टेस्ट'), 'slat': ('SLAT मॉक टेस्ट', 'SLAT मॉक टेस्ट'), 'uppcs': ('UPPSC PCS प्रारंभिक मॉक टेस्ट', 'UPPSC PCS पूर्व परीक्षा मॉक टेस्ट'), 'mpscr': ('MPSC राज्यसेवा प्रारंभिक मॉक टेस्ट', 'MPSC राज्यसेवा पूर्व परीक्षा मॉक टेस्ट'), 'wbcs': ('WBCS प्रारंभिक मॉक टेस्ट', 'WBCS पूर्व परीक्षा मॉक टेस्ट'), 'tnp1': ('TNPSC ग्रुप 1 प्रारंभिक मॉक टेस्ट', 'TNPSC ग्रुप 1 पूर्व परीक्षा मॉक टेस्ट'), 'tnp4': ('TNPSC ग्रुप 4 मॉक टेस्ट', 'TNPSC ग्रुप 4 मॉक टेस्ट'), 'ras': ('RPSC RAS प्रारंभिक मॉक टेस्ट', 'RPSC RAS पूर्व परीक्षा मॉक टेस्ट'), 'kas1': ('KPSC KAS प्रारंभिक मॉक टेस्ट', 'KPSC KAS पूर्व परीक्षा मॉक टेस्ट'), 'kas2': ('KPSC KAS प्रारंभिक पेपर 2 मॉक टेस्ट', 'KPSC KAS पूर्व परीक्षा पेपर 2 मॉक टेस्ट'), 'gpsc': ('GPSC वर्ग 1 और 2 प्रारंभिक मॉक टेस्ट', 'GPSC वर्ग 1 आणि 2 पूर्व परीक्षा मॉक टेस्ट'), 'apg1': ('APPSC ग्रुप 1 मॉक टेस्ट', 'APPSC ग्रुप 1 मॉक टेस्ट'), 'apg1b': ('APPSC ग्रुप 1 पेपर 2 मॉक टेस्ट', 'APPSC ग्रुप 1 पेपर 2 मॉक टेस्ट'), 'apg2': ('APPSC ग्रुप 2 मॉक टेस्ट', 'APPSC ग्रुप 2 मॉक टेस्ट'), 'opsc': ('OPSC OCS प्रारंभिक मॉक टेस्ट', 'OPSC OCS पूर्व परीक्षा मॉक टेस्ट'), 'tgp1': ('TGPSC ग्रुप 1 प्रारंभिक मॉक टेस्ट', 'TGPSC ग्रुप 1 पूर्व परीक्षा मॉक टेस्ट'), 'ppcs': ('पंजाब PCS प्रारंभिक मॉक टेस्ट', 'पंजाब PCS पूर्व परीक्षा मॉक टेस्ट'), 'hcs': ('हरियाणा HCS प्रारंभिक मॉक टेस्ट', 'हरियाणा HCS पूर्व परीक्षा मॉक टेस्ट'), 'jpsc': ('JPSC प्रारंभिक मॉक टेस्ट', 'JPSC पूर्व परीक्षा मॉक टेस्ट'), 'jpsc2': ('JPSC पेपर 2: झारखंड मॉक टेस्ट', 'JPSC पेपर 2: झारखंड मॉक टेस्ट'), 'cgpsc': ('CGPSC प्रारंभिक मॉक टेस्ट', 'CGPSC पूर्व परीक्षा मॉक टेस्ट'), 'apsc': ('APSC CCE प्रारंभिक मॉक टेस्ट', 'APSC CCE पूर्व परीक्षा मॉक टेस्ट'), 'hpas': ('HPAS प्रारंभिक मॉक टेस्ट', 'HPAS पूर्व परीक्षा मॉक टेस्ट'), 'hpall': ('HP अलाइड सर्विसेज़ प्रारंभिक मॉक टेस्ट', 'HP अलाइड सर्व्हिसेस पूर्व परीक्षा मॉक टेस्ट'), 'ukpcs': ('UKPSC अपर PCS प्रारंभिक मॉक टेस्ट', 'UKPSC अपर PCS पूर्व परीक्षा मॉक टेस्ट'), 'jkas': ('JKPSC KAS प्रारंभिक मॉक टेस्ट', 'JKPSC KAS पूर्व परीक्षा मॉक टेस्ट'), 'nepcs': ('पूर्वोत्तर सिविल सेवा मॉक टेस्ट', 'ईशान्य नागरी सेवा मॉक टेस्ट'), 'tcs': ('त्रिपुरा TCS और TPS प्रारंभिक मॉक टेस्ट', 'त्रिपुरा TCS आणि TPS पूर्व परीक्षा मॉक टेस्ट'), 'csat': ('CSAT मॉक टेस्ट', 'CSAT मॉक टेस्ट'), 'kpsc': ('केरल PSC मॉक टेस्ट', 'केरळ PSC मॉक टेस्ट'), 'appol': ('AP पुलिस कांस्टेबल मॉक टेस्ट', 'AP पोलिस कॉन्स्टेबल मॉक टेस्ट'), 'dsssb': ('DSSSB मॉक टेस्ट', 'DSSSB मॉक टेस्ट'), 'hssd': ('हरियाणा CET ग्रुप D मॉक टेस्ट', 'हरियाणा CET ग्रुप D मॉक टेस्ट'), 'jkja': ('JKSSB जूनियर असिस्टेंट मॉक टेस्ट', 'JKSSB ज्युनिअर असिस्टंट मॉक टेस्ट'), 'jkpol': ('JK पुलिस कांस्टेबल मॉक टेस्ट', 'JK पोलिस कॉन्स्टेबल मॉक टेस्ट'), 'jksi': ('JK पुलिस सब-इंस्पेक्टर मॉक टेस्ट', 'JK पोलिस सब-इन्स्पेक्टर मॉक टेस्ट'), 'sbipo': ('SBI PO प्रारंभिक मॉक टेस्ट', 'SBI PO पूर्व परीक्षा मॉक टेस्ट'), 'ibpo': ('IBPS PO प्रारंभिक मॉक टेस्ट', 'IBPS PO पूर्व परीक्षा मॉक टेस्ट'), 'rrboa': ('IBPS RRB ऑफ़िस असिस्टेंट मॉक टेस्ट', 'IBPS RRB ऑफिस असिस्टंट मॉक टेस्ट'), 'rrbom': ('IBPS RRB ऑफ़िस असिस्टेंट मुख्य परीक्षा मॉक टेस्ट', 'IBPS RRB ऑफिस असिस्टंट मुख्य परीक्षा मॉक टेस्ट'), 'rbia': ('RBI ग्रेड A मॉक टेस्ट', 'RBI ग्रेड A मॉक टेस्ट'), 'rbib': ('RBI ग्रेड B चरण 1 मॉक टेस्ट', 'RBI ग्रेड B टप्पा 1 मॉक टेस्ट'), 'nabard': ('NABARD ग्रेड A मॉक टेस्ट', 'NABARD ग्रेड A मॉक टेस्ट'), 'mts': ('SSC MTS मॉक टेस्ट', 'SSC MTS मॉक टेस्ट'), 'cpo': ('SSC CPO मॉक टेस्ट', 'SSC CPO मॉक टेस्ट'), 'alp': ('RRB ALP CBT-1 मॉक टेस्ट', 'RRB ALP CBT-1 मॉक टेस्ट'), 'rtech': ('RRB तकनीशियन ग्रेड 3 मॉक टेस्ट', 'RRB तंत्रज्ञ ग्रेड 3 मॉक टेस्ट'), 'rje2': ('RRB JE CBT-2 मॉक टेस्ट', 'RRB JE CBT-2 मॉक टेस्ट'), 'rje1': ('RRB JE CBT-1 मॉक टेस्ट', 'RRB JE CBT-1 मॉक टेस्ट'), 'goa1': ('गोवा SSC CBT-1 मॉक टेस्ट', 'गोवा SSC CBT-1 मॉक टेस्ट'), 'goa2': ('गोवा SSC CBT-2: गोवा मॉक टेस्ट', 'गोवा SSC CBT-2: गोवा मॉक टेस्ट'), 'goa3': ('गोवा SSC CBT-2: MTS मॉक टेस्ट', 'गोवा SSC CBT-2: MTS मॉक टेस्ट'), 'delpol': ('दिल्ली पुलिस कांस्टेबल मॉक टेस्ट', 'दिल्ली पोलिस कॉन्स्टेबल मॉक टेस्ट'), 'aao': ('LIC AAO प्रारंभिक मॉक टेस्ट', 'LIC AAO पूर्व परीक्षा मॉक टेस्ट'), 'ibso': ('IBPS SO प्रारंभिक मॉक टेस्ट', 'IBPS SO पूर्व परीक्षा मॉक टेस्ट'), 'epfo': ('EPFO APFC मॉक टेस्ट', 'EPFO APFC मॉक टेस्ट'), 'csira': ('CSIR NET भाग A मॉक टेस्ट', 'CSIR NET भाग A मॉक टेस्ट'), 'stet': ('बिहार STET मॉक टेस्ट', 'बिहार STET मॉक टेस्ट'), 'tre': ('बिहार TRE-4 शिक्षक मॉक टेस्ट', 'बिहार TRE-4 शिक्षक मॉक टेस्ट'), 'kvs': ('KVS और NVS टियर 1 मॉक टेस्ट', 'KVS आणि NVS टियर 1 मॉक टेस्ट'), 'iat': ('IISER IAT मॉक टेस्ट', 'IISER IAT मॉक टेस्ट'), 'nest': ('NEST मॉक टेस्ट', 'NEST मॉक टेस्ट'), 'cusat': ('CUSAT CAT मॉक टेस्ट', 'CUSAT CAT मॉक टेस्ट'), 'nata': ('NATA मॉक टेस्ट', 'NATA मॉक टेस्ट'), 'rpf': ('RPF कांस्टेबल और SI मॉक टेस्ट', 'RPF कॉन्स्टेबल आणि SI मॉक टेस्ट'), 'steno': ('SSC स्टेनोग्राफ़र मॉक टेस्ट', 'SSC स्टेनोग्राफर मॉक टेस्ट'), 'sscje': ('SSC JE पेपर 1 मॉक टेस्ट', 'SSC JE पेपर 1 मॉक टेस्ट'), 'bihpol': ('बिहार पुलिस कांस्टेबल मॉक टेस्ट', 'बिहार पोलिस कॉन्स्टेबल मॉक टेस्ट'), 'rajpol': ('राजस्थान पुलिस कांस्टेबल मॉक टेस्ट', 'राजस्थान पोलिस कॉन्स्टेबल मॉक टेस्ट'), 'nif': ('NIFT मॉक टेस्ट: सेक्शन A', 'NIFT मॉक टेस्ट: विभाग A'), 'nifb': ('NIFT मॉक टेस्ट: सेक्शन B', 'NIFT मॉक टेस्ट: विभाग B'), 'gat': ('GATE जनरल एप्टीट्यूड मॉक टेस्ट', 'GATE जनरल ॲप्टिट्यूड मॉक टेस्ट'), 'jadv': ('JEE Advanced मॉक टेस्ट', 'JEE Advanced मॉक टेस्ट'), 'cupg': ('CUET PG मॉक टेस्ट', 'CUET PG मॉक टेस्ट'), 'jmm': ('IIT JAM गणित मॉक टेस्ट', 'IIT JAM गणित मॉक टेस्ट'), 'jmp': ('IIT JAM भौतिकी मॉक टेस्ट', 'IIT JAM भौतिकशास्त्र मॉक टेस्ट'), 'jmc': ('IIT JAM रसायन मॉक टेस्ट', 'IIT JAM रसायनशास्त्र मॉक टेस्ट'), 'npg': ('NEET PG मॉक टेस्ट', 'NEET PG मॉक टेस्ट'), 'ucd': ('UCEED मॉक टेस्ट', 'UCEED मॉक टेस्ट'), 'cat': ('CAT मॉक टेस्ट', 'CAT मॉक टेस्ट'), 'xat': ('XAT मॉक टेस्ट', 'XAT मॉक टेस्ट'), 'cmt': ('CMAT मॉक टेस्ट', 'CMAT मॉक टेस्ट'), 'mba': ('MAH MBA CET मॉक टेस्ट', 'MAH MBA CET मॉक टेस्ट'), 'ipm': ('IPMAT इंदौर मॉक टेस्ट', 'IPMAT इंदूर मॉक टेस्ट'), 'clat': ('CLAT UG मॉक टेस्ट', 'CLAT UG मॉक टेस्ट'), 'cuet': ('CUET सामान्य परीक्षा मॉक टेस्ट', 'CUET सामान्य चाचणी मॉक टेस्ट'), 'cphy': ('CUET भौतिकी मॉक टेस्ट', 'CUET भौतिकशास्त्र मॉक टेस्ट'), 'cche': ('CUET रसायन मॉक टेस्ट', 'CUET रसायनशास्त्र मॉक टेस्ट'), 'cmat': ('CUET गणित मॉक टेस्ट', 'CUET गणित मॉक टेस्ट'), 'cbio': ('CUET जीव विज्ञान मॉक टेस्ट', 'CUET जीवशास्त्र मॉक टेस्ट'), 'net': ('UGC NET पेपर 1 मॉक टेस्ट', 'UGC NET पेपर 1 मॉक टेस्ट'), 'law': ('CLAT कानूनी तर्क मॉक टेस्ट', 'CLAT कायदेविषयक तर्क मॉक टेस्ट'), 'neet': ('NEET मॉक टेस्ट', 'NEET मॉक टेस्ट'), 'jee': ('JEE Main मॉक टेस्ट', 'JEE Main मॉक टेस्ट'), 'cetm': ('MHT CET PCM मॉक टेस्ट', 'MHT CET PCM मॉक टेस्ट'), 'cetb': ('MHT CET PCB मॉक टेस्ट', 'MHT CET PCB मॉक टेस्ट'), 'eapcet': ('EAPCET मॉक टेस्ट', 'EAPCET मॉक टेस्ट'), 'comedk': ('COMEDK मॉक टेस्ट', 'COMEDK मॉक टेस्ट'), 'bitsat': ('BITSAT मॉक टेस्ट', 'BITSAT मॉक टेस्ट'), 'sphy': ('भौतिकी मॉक टेस्ट', 'भौतिकशास्त्र मॉक टेस्ट'), 'sche': ('रसायन मॉक टेस्ट', 'रसायनशास्त्र मॉक टेस्ट'), 'smat': ('गणित (कक्षा 11–12) मॉक टेस्ट', 'गणित (इयत्ता 11–12) मॉक टेस्ट'), 'sbio': ('जीव विज्ञान मॉक टेस्ट', 'जीवशास्त्र मॉक टेस्ट'), 'tet1': ('TET पेपर 1 मॉक टेस्ट', 'TET पेपर 1 मॉक टेस्ट'), 'tet2m': ('TET पेपर 2 मॉक टेस्ट: गणित और विज्ञान', 'TET पेपर 2 मॉक टेस्ट: गणित आणि विज्ञान'), 'tet2s': ('TET पेपर 2 मॉक टेस्ट: सामाजिक अध्ययन', 'TET पेपर 2 मॉक टेस्ट: सामाजिक शास्त्रे'), 'tetcdp': ('TET बाल विकास मॉक टेस्ट', 'TET बालविकास मॉक टेस्ट'), 'rrb': ('RRB NTPC मॉक टेस्ट', 'RRB NTPC मॉक टेस्ट'), 'rrbgk': ('रेलवे GK मॉक टेस्ट', 'रेल्वे GK मॉक टेस्ट'), 'ssctier': ('SSC CGL और CHSL मॉक टेस्ट', 'SSC CGL आणि CHSL मॉक टेस्ट'), 'sscgd': ('SSC GD मॉक टेस्ट', 'SSC GD मॉक टेस्ट'), 'groupd': ('RRB ग्रुप D मॉक टेस्ट', 'RRB ग्रुप D मॉक टेस्ट'), 'bank': ('बैंक क्लर्क प्रारंभिक मॉक टेस्ट', 'बँक क्लार्क पूर्व परीक्षा मॉक टेस्ट'), 'bpsc': ('BPSC प्रारंभिक मॉक टेस्ट', 'BPSC पूर्व परीक्षा मॉक टेस्ट'), 'mpscc': ('MPSC ग्रुप C मॉक टेस्ट', 'MPSC गट क मॉक टेस्ट'), 'uppc': ('UP पुलिस कांस्टेबल मॉक टेस्ट', 'UP पोलिस कॉन्स्टेबल मॉक टेस्ट'), 'upsi': ('UP पुलिस दरोगा (SI) मॉक टेस्ट', 'UP पोलिस SI मॉक टेस्ट'), 'uppet': ('UPSSSC PET मॉक टेस्ट', 'UPSSSC PET मॉक टेस्ट'), 'rjcet': ('राजस्थान CET मॉक टेस्ट', 'राजस्थान CET मॉक टेस्ट'), 'mppsc': ('MPPSC प्रारंभिक मॉक टेस्ट', 'MPPSC पूर्व परीक्षा मॉक टेस्ट'), 'quick': ('छोटा मॉक टेस्ट', 'छोटा मॉक टेस्ट'), 'calm': ('मिला-जुला मॉक टेस्ट, ग़लत उत्तर पर कटौती नहीं', 'मिश्र मॉक टेस्ट, चुकीच्या उत्तराला कपात नाही')}
_kwd = {'teach': 'शिक्षक टीईटी टेट', 'ssc': 'एसएससी', 'bank': 'बैंक बँक', 'rail': 'रेलवे रेल्वे आरआरबी', 'state': 'राज्य लोक सेवा आयोग लोकसेवा पीएससी', 'civil': 'यूपीएससी सिविल सेवा नागरी', 'defence': 'सेना पुलिस पोलीस रक्षा', 'entrance': 'प्रवेश कॉलेज', 'engg': 'इंजीनियरिंग अभियांत्रिकी जेईई प्रवेश', 'med': 'मेडिकल वैद्यकीय नीट डॉक्टर', 'mba': 'एमबीए मैनेजमेंट प्रवेश', 'school': 'सैनिक स्कूल नवोदय विद्यालय शाळा प्रवेश'}
SI += [sr('exam', x['n'], f'/exams/{x["id"]}/', ' '.join(x.get('aka', []) + [x['id'].replace('-', ' '), x.get('st', ''), x['by'], EX['cats'][x['cat']], _kw[x['cat']], _kwd[x['cat']]] + [tr(z, l) for l in ('hi', 'mr') for z in (x.get('st'), nm2(x['n'])[1]) if z])) for x in EX['exams']]
SI += [sr('mock', {'afsci': 'Agniveervayu: science subjects', 'afoth': 'Agniveervayu: other than science', 'afboth': 'Agniveervayu: both groups', 'navssr': 'Navy Agniveer SSR', 'navmr': 'Navy Agniveer MR', 'cggd': 'Coast Guard Navik GD', 'cgdb': 'Coast Guard Navik DB', 'wbpol': 'West Bengal Police Constable', 'mppol': 'MP Police Constable', 'tgt1': 'TG TET Paper 1', 'tgt2m': 'TG TET Paper 2: Maths and Science', 'tgt2s': 'TG TET Paper 2: Social Studies', 'ese': 'UPSC ESE Paper 1', 'ldce': 'CAPF Sub-Inspector LDCE', 'cse': 'UPSC Prelims GS Paper 1', 'capf': 'CAPF AC Paper 1', 'ndag': 'NDA General Ability Test', 'ndam': 'NDA Mathematics', 'cdse': 'CDS English', 'cdsg': 'CDS General Knowledge', 'cdsm': 'CDS Mathematics', 'afcat': 'AFCAT', 'agni': 'Agniveer Army GD', 'agnt': 'Agniveer Army Technical', 'ais6': 'Sainik School Class 6', 'ais9': 'Sainik School Class 9', 'jnv9': 'Navodaya Class 9', 'jnv11': 'Navodaya Class 11', 'caf': 'CA Foundation Paper 3', 'llb5': 'MAH LLB CET, 5-year course', 'llb3': 'MAH LLB CET, 3-year course', 'bba': 'MAH BBA and BCA CET', 'bedc': 'MAH B.Ed CET', 'mca': 'MAH MCA CET', 'nchm': 'NCHM JEE', 'srm': 'SRMJEEE', 'snap': 'SNAP', 'nmat': 'NMAT', 'ailet': 'AILET', 'slat': 'SLAT', 'uppcs': 'UPPSC PCS prelims', 'mpscr': 'MPSC Rajyaseva prelims', 'wbcs': 'WBCS prelims', 'tnp1': 'TNPSC Group 1 prelims', 'tnp4': 'TNPSC Group 4', 'ras': 'RPSC RAS prelims', 'kas1': 'KPSC KAS prelims', 'kas2': 'KPSC KAS prelims Paper 2', 'gpsc': 'GPSC Class 1 and 2 prelims', 'apg1': 'APPSC Group 1', 'apg1b': 'APPSC Group 1 Paper 2', 'apg2': 'APPSC Group 2', 'opsc': 'OPSC OCS prelims', 'tgp1': 'TGPSC Group 1 prelims', 'ppcs': 'Punjab PCS prelims', 'hcs': 'Haryana HCS prelims', 'jpsc': 'JPSC prelims', 'jpsc2': 'JPSC Paper 2: Jharkhand', 'cgpsc': 'CGPSC prelims', 'apsc': 'APSC CCE prelims', 'hpas': 'HPAS prelims', 'hpall': 'HP Allied Services prelims', 'ukpcs': 'UKPSC Upper PCS prelims', 'jkas': 'JKPSC KAS prelims', 'nepcs': 'North-East civil services', 'tcs': 'Tripura TCS and TPS prelims', 'csat': 'CSAT', 'kpsc': 'Kerala PSC', 'appol': 'AP Police Constable', 'dsssb': 'DSSSB', 'hssd': 'Haryana CET Group D', 'jkja': 'JKSSB Junior Assistant', 'jkpol': 'JK Police Constable', 'jksi': 'JK Police Sub-Inspector', 'sbipo': 'SBI PO prelims', 'ibpo': 'IBPS PO prelims', 'rrboa': 'IBPS RRB Office Assistant', 'rrbom': 'IBPS RRB Office Assistant mains', 'rbia': 'RBI Grade A', 'rbib': 'RBI Grade B Phase 1', 'nabard': 'NABARD Grade A', 'mts': 'SSC MTS', 'cpo': 'SSC CPO', 'alp': 'RRB ALP CBT-1', 'rtech': 'RRB Technician Grade 3', 'rje2': 'RRB JE CBT-2', 'rje1': 'RRB JE CBT-1', 'goa1': 'Goa SSC CBT-1', 'goa2': 'Goa SSC CBT-2: Goa', 'goa3': 'Goa SSC CBT-2: MTS', 'delpol': 'Delhi Police Constable', 'aao': 'LIC AAO prelims', 'ibso': 'IBPS SO prelims', 'epfo': 'EPFO APFC', 'csira': 'CSIR NET Part A', 'stet': 'Bihar STET', 'tre': 'Bihar TRE-4 teacher', 'kvs': 'KVS and NVS Tier 1', 'iat': 'IISER IAT', 'nest': 'NEST', 'cusat': 'CUSAT CAT', 'nata': 'NATA', 'rpf': 'RPF Constable and SI', 'steno': 'SSC Stenographer', 'sscje': 'SSC JE Paper 1', 'bihpol': 'Bihar Police Constable', 'rajpol': 'Rajasthan Police Constable', 'tet1': 'TET Paper 1', 'tet2m': 'TET Paper 2 Maths and Science', 'tet2s': 'TET Paper 2 Social Studies', 'tetcdp': 'TET Child Development', 'rrb': 'RRB NTPC', 'rrbgk': 'Railway GK', 'ssctier': 'SSC CGL and CHSL', 'sscgd': 'SSC GD', 'groupd': 'RRB Group D', 'bank': 'Bank clerk prelims', 'bpsc': 'BPSC prelims', 'mppsc': 'MPPSC prelims Paper 1', 'mpscc': 'MPSC Group C prelims', 'uppc': 'UP Police Constable', 'upsi': 'UP Police SI Daroga', 'uppet': 'UPSSSC PET', 'rjcet': 'Rajasthan CET graduation level', 'neet': 'NEET', 'jee': 'JEE Main', 'cetm': 'MHT CET PCM', 'cetb': 'MHT CET PCB', 'eapcet': 'EAPCET engineering', 'comedk': 'COMEDK', 'bitsat': 'BITSAT', 'sphy': 'Physics', 'sche': 'Chemistry', 'smat': 'Maths (Class 11–12)', 'sbio': 'Biology', 'cuet': 'CUET General Test', 'cphy': 'CUET Physics', 'cche': 'CUET Chemistry', 'cmat': 'CUET Maths', 'cbio': 'CUET Biology', 'net': 'UGC NET Paper 1', 'law': 'CLAT legal reasoning', 'clat': 'CLAT UG', 'cat': 'CAT', 'xat': 'XAT', 'cmt': 'CMAT', 'mba': 'MAH MBA CET', 'ipm': 'IPMAT Indore', 'cupg': 'CUET PG General Paper', 'jmm': 'IIT JAM Mathematics', 'jmp': 'IIT JAM Physics', 'jmc': 'IIT JAM Chemistry', 'npg': 'NEET PG', 'ucd': 'UCEED Part A', 'jadv': 'JEE Advanced', 'gat': 'GATE General Aptitude', 'nif': 'NIFT GAT Section A', 'nifb': 'NIFT GAT Section B', 'quick': 'Quick', 'calm': 'Mixed, no negative marking'}[k] + ' mock test', f'/practice/#mock={k}', 'full test paper practice set', '', *MKN[k]) for k in ('tgt1', 'tgt2m', 'tgt2s', 'ese', 'ldce', 'cse', 'capf', 'ndag', 'ndam', 'cdse', 'cdsg', 'cdsm', 'afcat', 'agni', 'agnt', 'ais6', 'ais9', 'jnv9', 'jnv11', 'caf', 'llb5', 'llb3', 'bba', 'bedc', 'mca', 'nchm', 'srm', 'snap', 'nmat', 'ailet', 'slat', 'uppcs', 'mpscr', 'wbcs', 'tnp1', 'tnp4', 'ras', 'kas1', 'kas2', 'gpsc', 'apg1', 'apg1b', 'apg2', 'opsc', 'tgp1', 'ppcs', 'hcs', 'jpsc', 'jpsc2', 'cgpsc', 'apsc', 'hpas', 'hpall', 'ukpcs', 'jkas', 'nepcs', 'tcs', 'csat', 'kpsc', 'appol', 'dsssb', 'hssd', 'jkja', 'jkpol', 'jksi', 'afsci', 'afoth', 'afboth', 'navssr', 'navmr', 'cggd', 'cgdb', 'wbpol', 'mppol', 'sbipo', 'ibpo', 'rrboa', 'rrbom', 'rbia', 'rbib', 'nabard', 'mts', 'cpo', 'alp', 'rtech', 'rje2', 'rje1', 'goa1', 'goa2', 'goa3', 'delpol', 'aao', 'ibso', 'epfo', 'csira', 'stet', 'tre', 'kvs', 'iat', 'nest', 'cusat', 'nata', 'rpf', 'steno', 'sscje', 'bihpol', 'rajpol', 'tet1', 'tet2m', 'tet2s', 'tetcdp', 'rrb', 'rrbgk', 'ssctier', 'sscgd', 'groupd', 'bank', 'bpsc', 'mppsc', 'mpscc', 'uppc', 'upsi', 'uppet', 'rjcet', 'neet', 'jee', 'cetm', 'cetb', 'eapcet', 'comedk', 'bitsat', 'sphy', 'sche', 'smat', 'sbio', 'cuet', 'cphy', 'cche', 'cmat', 'cbio', 'net', 'clat', 'law', 'cat', 'xat', 'cmt', 'mba', 'ipm', 'cupg', 'jmm', 'jmp', 'jmc', 'npg', 'ucd', 'jadv', 'gat', 'nif', 'nifb', 'quick', 'calm')]
SI += [sr('page', 'Andhra Pradesh exams in Telugu', '/exams/te/andhra-pradesh/', 'telugu తెలుగు ఆంధ్రప్రదేశ్ పరీక్షలు పోలీస్ కానిస్టేబుల్ గ్రూప్ appsc ap police', 'list'), sr('page', 'Telangana exams in Telugu', '/exams/te/telangana/', 'telugu తెలుగు తెలంగాణ పరీక్షలు గ్రూప్ tgpsc tg tet', 'list'), sr('page', 'Practice in Telugu', '/practice/te/', 'telugu తెలుగు సాధన', 'list'), sr('mock', 'General studies mock in Telugu: Andhra Pradesh', '/practice/te/#mock=teap', 'telugu తెలుగు జనరల్ స్టడీస్ appsc police'), sr('mock', 'General studies mock in Telugu: Telangana', '/practice/te/#mock=tets', 'telugu తెలుగు జనరల్ స్టడీస్ tgpsc')]
SI += [sr('mock', 'TG TET Paper 2 Social Studies in Telugu', '/practice/te/#mock=tgt2s', 'telugu తెలుగు సాంఘిక శాస్త్రం tgtet ts tet telangana social medium')]
SI += [sr('topic', tname(k), f'/practice/#topic={k}', PSN[PPK[k]['sec']] + ' ' + PPK[k]['slug'].replace('-', ' '), '', XTR['hi'].get(k, ''), XTR['mr'].get(k, '')) for k in PPK]
_nt = {}
for l in list(open('content/tet-notes.txt', encoding='utf-8')) + list(open('content/sci-notes.txt', encoding='utf-8')):  # names and terms in the notes, so that “Piaget” or “scaffolding” finds the right page
    if l.startswith('== '): _nt[l[3:].strip()] = _c = set()
    elif not l.startswith('#'): _c.update(re.findall(r'\b[A-Z][a-zö]{4,}', l)); _c.update(w for b in re.findall(r'\*\*(.+?)\*\*', l) for w in re.findall(r'[A-Za-z]{5,}', b))
SI += [sr('notes', tname(k), f'/practice/{PPK[k]["slug"]}/', 'notes read learn examples ' + ' '.join(sorted(_nt.get(k, ()))) + ' ' + PPK[k]['slug'].replace('-', ' '), '', XTR['hi'].get(k, ''), XTR['mr'].get(k, '')) for k in PPK]
XEV = lambda x: [[e['k'], e['t'], ev_days(e), e.get('m', '')] for e in x['ev']]
json.dump({'st': STCODE, 'x': [{k: v for k, v in {'i': x['id'], 'n': x['n'], 's': x.get('st', ''), 'c': x['cat'], 'v': int(x['v']), 'e': XEV(x), 'p': int(any(z['i'] == x['id'] for z in PLX)), 'k': [[*m, NTIX.get(m[0], 0)] for m in ex_mocks_s(x['id'])], 'pp': next((z.get('p') for z in PLX if z['i'] == x['id']), None), 'pd': next((z.get('pd') for z in PLX if z['i'] == x['id']), None)}.items() if v or k in 'ev'} for x in EX['exams']], 'c': EX['cats'], 't': {k: tname(k) for k in list(PPK) + ['current', 'biharnow']}, 's': SI, 'nm': sorted(PPK[k]['slug'] for k in NOMR)}, open('data/exam-index.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


# ================= Exam practice (js/practice-gen.js, content/practice-bank.txt; run tools/practice-bank.js, tools/practice-lang.js and tools/practice-pages.js first) =================
PP = json.load(open('data/practice-pages.json', encoding='utf-8'))
def learn_data(): # content/learn.txt (idea cards for "Learn more") -> data/learn-<language>.json
    LC = [x for x in open('content/learn.txt', encoding='utf-8').read().split('\n#')[1:]] if os.path.exists('content/learn.txt') else []; q = {}; cards = {'en': [], 'hi': [], 'mr': []}
    for n, x in enumerate(LC):
        l = [z.strip() for z in x.strip().split('\n') if z.strip()]; ids = [i for i in re.split(r'[ ,]+', l[0].split(' ', 1)[1]) if i]; assert len(l) == 4, l[0]
        for i in ids: assert i not in q, i; q['b:' + i] = n
        LB = json.load(open('data/practice-bank.json', encoding='utf-8')); LT = {LB[int(i)]['t'] for i in ids}; assert len(LT) == 1 or not any(LB[int(i)]['s'] == 'state' for i in ids), (l[0][:20], LT) # a state card must hold one state only
        for y, z in zip(('en', 'hi', 'mr'), l[1:]):
            p = [v.strip() for v in z.split('||')]; assert 4 <= len(p) <= 8 and p[-1].startswith('T:'), (l[0], y, len(p)); cards[y].append({'t': p[0], 'f': p[1:-1], 'm': p[-1][2:].strip()})
    for y in cards:
        for n, c in enumerate(cards[y]): assert len(c['f']) == len(cards['en'][n]['f']), (n, y); assert sorted(re.findall(r'\d+', ' '.join(c['f']))) == sorted(re.findall(r'\d+', ' '.join(cards['en'][n]['f']))), (cards['en'][n]['t'], y, 'numbers differ')
        json.dump({'cards': cards[y], 'q': q, 'slug': {t['k']: t['slug'] for t in PP}, 'tips': {t['k']: (t['tips'] if y == 'en' else t['tr'][y]['tips']) for t in PP if t.get('tips')}}, open(f'data/learn-{y}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('learn cards:', len(LC), 'questions with a card:', len(q))
learn_data()
PASS = json.load(open('data/passages.json', encoding='utf-8'))
def tet_notes(f, h):
    out, key, tab, ul = {}, None, [], []
    def flush():
        nonlocal tab, ul
        if tab: out[key] += '<div class="tw"><table class="xt"><thead><tr>' + ''.join(f'<th>{c}</th>' for c in tab[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in tab[1:]) + '</tbody></table></div>'
        if ul: out[key] += '<ul>' + ''.join(f'<li>{z}</li>' for z in ul) + '</ul>'
        tab, ul = [], []
    B2 = lambda z: re.sub(r'&lt;(/?su[bp])&gt;', r'<\1>', re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', E(z.strip())))
    for l in open(f, encoding='utf-8'):
        l = l.rstrip('\n')
        if l.startswith('#') and not l.startswith('## '): continue
        if l.startswith('== '): flush() if key else None; key = l[3:].strip(); out[key] = f'<h2 id="notes">{h}</h2>'
        elif l.startswith('## '): flush(); out[key] += f'<h3>{B2(l[3:])}</h3>'
        elif l.startswith('- '):
            if tab: flush()
            ul.append(B2(l[2:]))
        elif l.startswith('| '):
            if ul: flush()
            tab.append([B2(c) for c in l[1:].split(' | ')]); assert len(tab[-1]) == len(tab[0]), l
        elif l.strip(): raise ValueError(l)
    flush(); return out
TNOTE = tet_notes('content/tet-notes.txt', 'Short notes'); TNOTEH = tet_notes('content/tet-notes.hi.txt', 'छोटे नोट्स'); TNOTEM = tet_notes('content/tet-notes.mr.txt', 'छोट्या नोट्स'); assert list(TNOTE) == list(TNOTEH) == list(TNOTEM); TNL = {'en': TNOTE, 'hi': TNOTEH, 'mr': TNOTEM}
_sn = {'en': tet_notes('content/sci-notes.txt', 'Short notes')}  # science notes: Hindi and Marathi when their files are there, else English with a line saying so
for _l, _h, _w in (('hi', 'छोटे नोट्स', 'ये नोट्स और प्रश्न अभी अंग्रेज़ी में हैं।'), ('mr', 'छोट्या नोट्स', 'या नोट्स आणि प्रश्न सध्या इंग्रजीत आहेत.')):
    _own = tet_notes(f'content/sci-notes.{_l}.txt', _h) if os.path.exists(f'content/sci-notes.{_l}.txt') else {}; assert set(_own) <= set(_sn['en'])
    _sn[_l] = {k: _own.get(k) or v.replace('>Short notes</h2>', f'>{_h}</h2><p class="note">{_w}</p>', 1).replace('<h3>', '<h3 lang="en">').replace('<table class="xt">', '<table class="xt" lang="en">').replace('<ul>', '<ul lang="en">') for k, v in _sn['en'].items()}
for _l in TNL: TNL[_l].update(_sn[_l])
for _l, _h, _w in (('en', 'Short notes to revise', 'Remember it like this'), ('hi', 'दोहराने के लिए छोटे नोट्स', 'ऐसे याद रखें'), ('mr', 'उजळणीसाठी छोट्या नोट्स', 'असे लक्षात ठेवा')):  # state topics: the idea cards of "Learn more" are also the notes of the topic page
    _d = json.load(open(f'data/learn-{_l}.json', encoding='utf-8')); _bk = json.load(open('data/practice-bank.json', encoding='utf-8')); _by = {}
    for _i, _n in _d['q'].items():
        _q = _bk[int(_i[2:])]
        if (_q['s'] in ('state', 'hindi') or _q['t'] in ('baslaw', 'womlaw', 'labour', 'banking', 'defgk')) and _n not in _by.setdefault(_q['t'], []): _by[_q['t']].append(_n)
    for _k, _c in _by.items():
        if _k not in TNL[_l]: TNL[_l][_k] = f'<h2 id="notes">{_h}</h2>' + ''.join(f"<h3>{E(_d['cards'][n]['t'])}</h3><ul>" + ''.join(f'<li>{E(x)}</li>' for x in _d['cards'][n]['f']) + f"</ul><p class=\"note\"><b>{_w}:</b> {E(_d['cards'][n]['m'])}</p>" for n in sorted(_c))
NB = len(json.load(open('data/practice-bank.json', encoding='utf-8')))
# every practice page exists in English, Hindi and Marathi: practice/<topic>/, practice/hi/<topic>/, practice/mr/<topic>/
PW = {
 'en': {'sec': {'maths': 'Maths', 'reasoning': 'Reasoning', 'english': 'English', 'gk': 'General knowledge', 'state': 'State general knowledge', 'teach': 'Teaching (TET)', 'sci': 'Science and maths, Class 11–12', 'ent': 'UGC NET Paper 1 and CLAT', 'mba': 'MBA entrance: CAT, XAT, CMAT and CET', 'pg': 'GATE, IIT JAM, NEET PG and design entrance', 'multi': 'Questions with several right answers', 'hindi': 'General Hindi'}, 'crumb': 'Exam practice', 'home': 'Home', 'ex': 'Example', 'show': 'Show the answer', 'ans': 'Answer', 'rem': 'Remember', 'go': '✍️ Practise this topic', 'worked': 'Worked examples', 'try': '✍️ Now try it yourself',
   'sub1': 'Unlimited new questions. The ones you miss come back later, until you have them.', 'sub2': 'The ones you miss come back later, until you have them.', 'all': 'All practice',
   'tt': lambda n: f'{n}: Practice Questions with Steps | Vidyavana', 'td': lambda n, made: f"Free practice questions on {n if re.search("[A-Z]", n[1:]) or n.startswith(("Indian", "English")) else n.lower()} for competitive exams, with answers explained step by step. " + ('New numbers every time, so you never run out.' if made else 'Short, clear reasons for every answer.'),
   'title': 'Free Exam Practice Questions and Mock Tests: SSC, Bank, JEE, NEET, TET', 'desc': 'Free practice for SSC, railway, bank, TET, JEE, NEET, CAT and state exams. Unlimited maths and reasoning questions with worked steps, timed mock tests, a report of your weak topics, and mistakes that come back until you know them.',
   'eye': 'Exam practice · free, no sign-in', 'h1': 'Practise a little every day', 'lead': 'Maths, reasoning, English and general knowledge for SSC, railway, bank and state exams, full practice for teacher tests (TET), and mocks for JEE, NEET, CET, CUET, CLAT, CAT and other college entrance exams.', 'js': 'Practice needs JavaScript. You can still read the topics below.', 'learn': 'Learn a topic first', 'learnp': 'Short notes and worked examples.', 'how': 'How it works',
   'how1': f'Maths and reasoning questions are made fresh each time, and each answer is worked out by calculation, so you never run out. The {NB} English and general knowledge questions are written by us. The general knowledge topics follow what recent railway and SSC papers asked. Current affairs questions are checked against official pages or at least two sources, and taken out when they go out of date. There is also physics, chemistry, biology and maths for entrance exams such as JEE, NEET and CET. It covers the chapters asked most, not every chapter.',
   'how2': 'When you miss a question, it comes back after 1, 3, 7 and 21 days with new numbers. Testing yourself and spacing it out is one of the best-studied ways to remember.', 'dates': '📅 See exam dates and last dates →'},
 'hi': {'sec': {'maths': 'गणित', 'reasoning': 'तर्कशक्ति (रीज़निंग)', 'english': 'अंग्रेज़ी', 'gk': 'सामान्य ज्ञान', 'state': 'राज्य का सामान्य ज्ञान', 'teach': 'शिक्षण (TET)', 'sci': 'विज्ञान और गणित, कक्षा 11–12', 'ent': 'UGC NET पेपर 1 और CLAT', 'mba': 'MBA प्रवेश: CAT, XAT, CMAT और CET', 'pg': 'GATE, IIT JAM, NEET PG और डिज़ाइन प्रवेश', 'multi': 'कई सही उत्तर वाले प्रश्न', 'hindi': 'सामान्य हिन्दी'}, 'crumb': 'परीक्षा अभ्यास', 'home': 'मुखपृष्ठ', 'ex': 'उदाहरण', 'show': 'उत्तर देखें', 'ans': 'उत्तर', 'rem': 'याद रखें', 'go': '✍️ इस विषय का अभ्यास करें', 'worked': 'हल किए हुए उदाहरण', 'try': '✍️ अब खुद हल करें',
   'sub1': 'नए प्रश्न कभी खत्म नहीं होते। जो छूटते हैं, वे बाद में फिर आते हैं, जब तक आप सीख न लें।', 'sub2': 'जो प्रश्न छूटते हैं, वे बाद में फिर आते हैं, जब तक आप सीख न लें।', 'all': 'सारा अभ्यास',
   'tt': lambda n: f'{n}: प्रश्न और हल सहित उत्तर | विद्यावन', 'td': lambda n, made: f'प्रतियोगी परीक्षाओं के लिए {n} के मुफ़्त प्रश्न, चरण-दर-चरण हल के साथ। ' + ('हर बार नई संख्याएँ, इसलिए प्रश्न कभी खत्म नहीं होते।' if made else 'हर उत्तर का छोटा और साफ़ कारण।'),
   'title': 'मुफ़्त परीक्षा अभ्यास: गणित, रीज़निंग, अंग्रेज़ी, सामान्य ज्ञान और मॉक टेस्ट | विद्यावन', 'desc': 'SSC, रेलवे, बैंक, TET, JEE, NEET और राज्य परीक्षाओं के लिए हिन्दी में मुफ़्त अभ्यास। चरणों सहित हल, समयबद्ध मॉक टेस्ट, कमज़ोर विषयों की रिपोर्ट, और गलतियाँ जो सीखने तक लौटती रहती हैं।',
   'eye': 'परीक्षा अभ्यास · मुफ़्त, साइन-इन की ज़रूरत नहीं', 'h1': 'रोज़ थोड़ा-थोड़ा अभ्यास', 'lead': 'SSC, रेलवे, बैंक और राज्य परीक्षाओं के लिए गणित, रीज़निंग, अंग्रेज़ी और सामान्य ज्ञान, शिक्षक पात्रता परीक्षा (TET) का पूरा अभ्यास, और JEE, NEET, CET, CUET, CLAT, CAT और दूसरी कॉलेज प्रवेश परीक्षाओं के मॉक टेस्ट।', 'js': 'अभ्यास के लिए JavaScript चाहिए। नीचे दिए विषय आप फिर भी पढ़ सकते हैं।', 'learn': 'पहले विषय समझें', 'learnp': 'छोटे नोट्स और हल किए हुए उदाहरण।', 'how': 'यह कैसे काम करता है',
   'how1': f'गणित और रीज़निंग के प्रश्न हर बार नए बनते हैं और हर उत्तर गणना से निकलता है, इसलिए प्रश्न कभी खत्म नहीं होते। अंग्रेज़ी और सामान्य ज्ञान के {NB} प्रश्न हमने लिखे हैं। सामान्य ज्ञान के विषय हाल के रेलवे और SSC प्रश्नपत्रों के अनुसार चुने गए हैं। अंग्रेज़ी के प्रश्न अंग्रेज़ी में ही हैं, जैसे परीक्षा में होते हैं, पर कारण हिन्दी में है। करेंट अफ़ेयर्स का हर प्रश्न आधिकारिक पेज या कम से कम दो स्रोतों से जाँचा जाता है और पुराना होने पर हटा दिया जाता है। JEE, NEET और CET जैसी प्रवेश परीक्षाओं के लिए भौतिकी, रसायन, जीव विज्ञान और गणित का अभ्यास भी है। उसमें सबसे ज़्यादा पूछे जाने वाले अध्याय हैं, हर अध्याय नहीं।',
   'how2': 'जो प्रश्न छूटता है, वह 1, 3, 7 और 21 दिन बाद नई संख्याओं के साथ लौटता है। खुद को जाँचना और बीच-बीच में दोहराना याद रखने के सबसे परखे हुए तरीकों में से है।', 'dates': '📅 परीक्षा की तारीखें और अंतिम तिथियाँ देखें →'},
 'mr': {'sec': {'maths': 'गणित', 'reasoning': 'बुद्धिमत्ता चाचणी (रीझनिंग)', 'english': 'इंग्रजी', 'gk': 'सामान्य ज्ञान', 'state': 'राज्याचे सामान्य ज्ञान', 'teach': 'अध्यापन (TET)', 'sci': 'विज्ञान आणि गणित, इयत्ता 11–12', 'ent': 'UGC NET पेपर 1 आणि CLAT', 'mba': 'MBA प्रवेश: CAT, XAT, CMAT आणि CET', 'pg': 'GATE, IIT JAM, NEET PG आणि डिझाइन प्रवेश', 'multi': 'अनेक बरोबर उत्तरांचे प्रश्न', 'hindi': 'सामान्य हिंदी'}, 'crumb': 'परीक्षा सराव', 'home': 'मुखपृष्ठ', 'ex': 'उदाहरण', 'show': 'उत्तर पाहा', 'ans': 'उत्तर', 'rem': 'लक्षात ठेवा', 'go': '✍️ या विषयाचा सराव करा', 'worked': 'सोडवलेली उदाहरणे', 'try': '✍️ आता स्वतः सोडवा',
   'sub1': 'नवे प्रश्न कधीच संपत नाहीत. चुकलेले प्रश्न तुम्हाला येईपर्यंत पुन्हा येतात.', 'sub2': 'चुकलेले प्रश्न तुम्हाला येईपर्यंत पुन्हा येतात.', 'all': 'सर्व सराव',
   'tt': lambda n: f'{n}: सराव प्रश्न आणि स्पष्टीकरणासह उत्तरे | विद्यावन', 'td': lambda n, made: f'स्पर्धा परीक्षांसाठी मोफत सराव प्रश्न: {n}. प्रत्येक उत्तर पायरी-पायरीने समजावलेले. ' + ('दरवेळी नव्या संख्या, म्हणून प्रश्न कधीच संपत नाहीत.' if made else 'प्रत्येक उत्तराचे थोडक्यात, स्पष्ट कारण.'),
   'title': 'मोफत परीक्षा सराव: गणित, बुद्धिमत्ता, इंग्रजी, सामान्य ज्ञान आणि सराव परीक्षा | विद्यावन', 'desc': 'SSC, रेल्वे, बँक, TET, JEE, NEET आणि राज्य परीक्षांसाठी मराठीत मोफत सराव. पायऱ्यांसह उत्तरे, वेळ लावून सराव परीक्षा, कच्च्या विषयांचा अहवाल, आणि येईपर्यंत पुन्हा येणाऱ्या चुका.',
   'eye': 'परीक्षा सराव · मोफत, साइन-इनची गरज नाही', 'h1': 'रोज थोडा थोडा सराव', 'lead': 'SSC, रेल्वे, बँक आणि राज्य परीक्षांसाठी गणित, बुद्धिमत्ता, इंग्रजी आणि सामान्य ज्ञान, शिक्षक पात्रता परीक्षेचा (TET) पूर्ण सराव, आणि JEE, NEET, CET, CUET, CLAT, CAT आणि इतर महाविद्यालयीन प्रवेश परीक्षांच्या मॉक टेस्ट.', 'js': 'सरावासाठी JavaScript लागते. खालचे विषय तुम्ही तरीही वाचू शकता.', 'learn': 'आधी विषय समजून घ्या', 'learnp': 'छोट्या नोंदी आणि सोडवलेली उदाहरणे.', 'how': 'हे कसे चालते',
   'how1': f'गणित आणि बुद्धिमत्तेचे प्रश्न दरवेळी नवे तयार होतात आणि प्रत्येक उत्तर गणनेने काढले जाते, म्हणून प्रश्न कधीच संपत नाहीत. इंग्रजी आणि सामान्य ज्ञानाचे {NB} प्रश्न आम्ही लिहिले आहेत. सामान्य ज्ञानाचे विषय अलीकडच्या रेल्वे आणि SSC प्रश्नपत्रिकांनुसार निवडले आहेत. इंग्रजीचे प्रश्न परीक्षेप्रमाणे इंग्रजीतच आहेत, पण कारण मराठीत आहे. चालू घडामोडींचा प्रत्येक प्रश्न अधिकृत पानावर किंवा किमान दोन स्रोतांत तपासला जातो आणि जुना झाला की काढला जातो. JEE, NEET आणि CET सारख्या प्रवेश परीक्षांसाठी भौतिकशास्त्र, रसायनशास्त्र, जीवशास्त्र आणि गणिताचा सरावही आहे. त्यात सर्वाधिक विचारले जाणारे धडे आहेत, प्रत्येक धडा नाही.',
   'how2': 'चुकलेला प्रश्न 1, 3, 7 आणि 21 दिवसांनी नव्या संख्यांसह परत येतो. स्वतःला तपासणे आणि अंतराने उजळणी करणे ही लक्षात ठेवण्याची सर्वांत अभ्यासलेली पद्धत आहे.', 'dates': '📅 परीक्षांच्या तारखा आणि शेवटच्या तारखा पाहा →'},
}
PLN = {'en': 'English', 'hi': 'हिन्दी', 'mr': 'मराठी'}
def pbase(l): return 'practice/' if l == 'en' else f'practice/{l}/'
def plangs(l, up, tail=''):
    return '<nav class="plangs" aria-label="Language">' + ''.join(f'<a href="{up}{pbase(x)}{tail}" lang="{x}" hreflang="{x}"{" aria-current=true" if x == l else ""}>{n}</a>' for x, n in PLN.items()) + '</nav>'
# current affairs to read, by month (content/current-affairs.txt; run tools/current-affairs.js first)
PQ = json.load(open('content/paper.json', encoding='utf-8')) # the question paper maker's words
CA = json.load(open('data/current.json', encoding='utf-8')); CAQ = sorted((q for q in CA['q'] if q['u'] >= str(TODAY)), key=lambda q: q['m'], reverse=True)
CAD = datetime.date.fromisoformat(CA['checked'])
CAM = {'en': 'January February March April May June July August September October November December'.split(),
       'hi': 'जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(),
       'mr': 'जानेवारी फेब्रुवारी मार्च एप्रिल मे जून जुलै ऑगस्ट सप्टेंबर ऑक्टोबर नोव्हेंबर डिसेंबर'.split()}
CAJ = """<script>(function(){var t=new Date().toISOString().slice(0,10);document.querySelectorAll('[data-u]').forEach(function(e){if(e.dataset.u<t)e.remove()})})()</script>"""
def cam(l, m): return CAM[l][int(m[5:]) - 1] + ' ' + m[:4]
CAW = {'en': {'h1': 'Current affairs with answers', 'title': 'Current Affairs Quiz {y}: Questions with Answers for SSC, Railway and Bank Exams | Vidyavana', 'desc': '{n} current affairs questions up to {m}, with answers and short reasons, for SSC, railway, bank and state exams. Free, in English, Hindi and Marathi.',
              'lead': 'News that exams ask about, month by month. Try to answer first, then tap to check.', 'go': '✍️ Take the quiz', 'sub': '15 questions at a time. The ones you miss come back until you know them.',
              'note': 'Checked on {d}. Every fact was read on an official page or in at least two sources. When a post, a rate or a rank changes, we take the question out. Found a mistake? Write to', 'n': 'Current affairs'},
       'hi': {'h1': 'करेंट अफ़ेयर्स उत्तर सहित', 'title': 'करेंट अफ़ेयर्स {y}: SSC, रेलवे और बैंक परीक्षा के प्रश्न उत्तर सहित | विद्यावन', 'desc': 'SSC, रेलवे, बैंक और राज्य परीक्षाओं के लिए {m} तक के {n} करेंट अफ़ेयर्स प्रश्न, उत्तर और छोटे कारण सहित। हिन्दी में मुफ़्त।',
              'lead': 'परीक्षाओं में पूछी जाने वाली ख़बरें, महीने के अनुसार। पहले खुद उत्तर सोचें, फिर छूकर जाँचें।', 'go': '✍️ क्विज़ खेलें', 'sub': 'एक बार में 15 प्रश्न। जो छूटते हैं, वे याद होने तक लौटते हैं।',
              'note': '{d} को जाँचा गया। हर तथ्य आधिकारिक पेज पर या कम से कम दो स्रोतों में पढ़ा गया है। कोई पद, दर या स्थान बदलने पर हम वह प्रश्न हटा देते हैं। गलती दिखे तो लिखें:', 'n': 'करेंट अफ़ेयर्स'},
       'mr': {'h1': 'चालू घडामोडी उत्तरांसह', 'title': 'चालू घडामोडी {y}: SSC, रेल्वे आणि बँक परीक्षांचे प्रश्न उत्तरांसह | विद्यावन', 'desc': 'SSC, रेल्वे, बँक आणि राज्य परीक्षांसाठी {m} पर्यंतचे {n} चालू घडामोडी प्रश्न, उत्तर आणि थोडक्यात कारणासह. मराठीत मोफत.',
              'lead': 'परीक्षांमध्ये विचारल्या जाणाऱ्या बातम्या, महिन्यानुसार. आधी स्वतः उत्तर द्या, मग स्पर्श करून तपासा.', 'go': '✍️ प्रश्नमंजुषा सोडवा', 'sub': 'एका वेळी 15 प्रश्न. चुकलेले प्रश्न लक्षात राहीपर्यंत पुन्हा येतात.',
              'note': '{d} रोजी तपासले. प्रत्येक तथ्य अधिकृत पानावर किंवा किमान दोन स्रोतांत वाचले आहे. एखादे पद, दर किंवा क्रमांक बदलला की आम्ही तो प्रश्न काढून टाकतो. चूक दिसल्यास लिहा:', 'n': 'चालू घडामोडी'}}
for l, w in PW.items():
    c = CAW[l]; ms = sorted({q['m'] for q in CAQ}, reverse=True); dd = f'{CAD.day} {cam(l, str(CAD)[:7])}'; f = lambda t: t.replace('{y}', ms[0][:4]).replace('{n}', str(len(CAQ))).replace('{m}', cam(l, ms[0])).replace('{d}', dd)
    sec = ''.join(f'<h2>{cam(l, m)}</h2>' + ''.join(f'<details class="prv" data-u="{q["u"]}"><summary>{E(q[l][0])}</summary><div><p>{w["ans"]}: <b>{E(q[l][1])}</b></p><p>{E(q[l][5])}</p></div></details>' for q in CAQ if q['m'] == m) for m in ms)
    page(f'{pbase(l)}current-affairs/', f(c['title']), clip(f(c['desc'])), [(w['home'], ''), (w['crumb'], pbase(l)), (c['n'], f'{pbase(l)}current-affairs/')],
         f"""<link rel="stylesheet" href="{'../' * (2 if l == 'en' else 3)}css/practice.css?v=20"><article class="lesson"><p class="eyebrow">{w['crumb']}</p><h1>{c['h1']}</h1>
{plangs(l, '../' * (2 if l == 'en' else 3), 'current-affairs/')}
<p class="lead">{c['lead']}</p><div class="rmb"><a class="btn" href="../#current">{c['go']}</a></div>
{sec}
<p class="note">{f(c['note'])} <a href="mailto:contact@vidyavanagurukul.in">contact@vidyavanagurukul.in</a></p>
{cta('../#current', c['go'], c['sub'])}
<p class="pn"><a href="../">{w['all']}</a></p></article>
{CAJ}""", kind='LearningResource', lang=l, alts=[(q, f'{pbase(q)}current-affairs/') for q in PW])
# a state's budget, economic survey and schemes to read (content/state-now.txt)
STN = {'en': {'n': 'Bihar budget and schemes', 'h1': 'Bihar Budget 2026-27, Economic Survey and schemes', 'title': 'Bihar Budget 2026-27 and Economic Survey: Questions with Answers for BPSC | Vidyavana', 'desc': '{n} questions with answers on the Bihar Budget 2026-27, the Economic Survey 2025-26 and state schemes, for BPSC and other Bihar exams. Free, in English, Hindi and Marathi.',
              'lead': 'The figures exams ask about, in one place. Try to answer first, then tap to check.', 'go': '✍️ Practise these questions', 'sub': 'The ones you miss come back until you know them.', 'b': 'Budget 2026-27', 's': 'Economic Survey 2025-26', 'y': 'Projects and schemes', 'mock': '⏱ Take the full BPSC mock test', 'gk': 'Bihar general knowledge',
              'none': 'These questions have ended, because a new Bihar budget is due. New ones will come once we have read it.', 'note': 'Checked on {d}. The figures are from the finance minister’s budget speech, the budget highlights book and the Economic Survey, on the Bihar government’s website. We take these questions out when a new budget comes. Found a mistake? Write to'},
       'hi': {'n': 'बिहार का बजट और योजनाएँ', 'h1': 'बिहार बजट 2026-27, आर्थिक सर्वेक्षण और योजनाएँ', 'title': 'बिहार बजट 2026-27 और आर्थिक सर्वेक्षण: BPSC के लिए प्रश्न उत्तर सहित | विद्यावन', 'desc': 'BPSC और बिहार की दूसरी परीक्षाओं के लिए बिहार बजट 2026-27, आर्थिक सर्वेक्षण 2025-26 और राज्य की योजनाओं पर {n} प्रश्न, उत्तर और छोटे कारण सहित। हिन्दी में मुफ़्त।',
              'lead': 'परीक्षा में पूछे जाने वाले आँकड़े एक जगह। पहले खुद उत्तर सोचें, फिर छूकर जाँचें।', 'go': '✍️ इन प्रश्नों का अभ्यास करें', 'sub': 'जो छूटते हैं, वे याद होने तक लौटते हैं।', 'b': 'बजट 2026-27', 's': 'आर्थिक सर्वेक्षण 2025-26', 'y': 'परियोजनाएँ और योजनाएँ', 'mock': '⏱ पूरा BPSC मॉक टेस्ट दें', 'gk': 'बिहार सामान्य ज्ञान',
              'none': 'नया बिहार बजट आने वाला है, इसलिए ये प्रश्न हटा दिए गए हैं। नया बजट पढ़ने के बाद नए प्रश्न आएँगे।', 'note': '{d} को जाँचा गया। आँकड़े बिहार सरकार की वेबसाइट पर वित्त मंत्री के बजट भाषण, बजट की मुख्य बातों की पुस्तिका और आर्थिक सर्वेक्षण से हैं। नया बजट आने पर हम ये प्रश्न हटा देते हैं। गलती दिखे तो लिखें:'},
       'mr': {'n': 'बिहारचे बजेट आणि योजना', 'h1': 'बिहार अर्थसंकल्प 2026-27, आर्थिक सर्वेक्षण आणि योजना', 'title': 'बिहार अर्थसंकल्प 2026-27 आणि आर्थिक सर्वेक्षण: BPSC साठी प्रश्न उत्तरांसह | विद्यावन', 'desc': 'BPSC आणि बिहारच्या इतर परीक्षांसाठी बिहार अर्थसंकल्प 2026-27, आर्थिक सर्वेक्षण 2025-26 आणि राज्याच्या योजनांवर {n} प्रश्न, उत्तर आणि थोडक्यात कारणासह. मराठीत मोफत.',
              'lead': 'परीक्षेत विचारले जाणारे आकडे एकाच ठिकाणी. आधी स्वतः उत्तर द्या, मग स्पर्श करून तपासा.', 'go': '✍️ या प्रश्नांचा सराव करा', 'sub': 'चुकलेले प्रश्न लक्षात राहीपर्यंत पुन्हा येतात.', 'b': 'अर्थसंकल्प 2026-27', 's': 'आर्थिक सर्वेक्षण 2025-26', 'y': 'प्रकल्प आणि योजना', 'mock': '⏱ पूर्ण BPSC मॉक टेस्ट द्या', 'gk': 'बिहार सामान्य ज्ञान',
              'none': 'बिहारचा नवा अर्थसंकल्प येणार आहे, म्हणून हे प्रश्न काढले आहेत. तो वाचल्यावर नवे प्रश्न येतील.', 'note': '{d} रोजी तपासले. आकडे बिहार सरकारच्या संकेतस्थळावरील अर्थमंत्र्यांचे अर्थसंकल्पीय भाषण, अर्थसंकल्पाची ठळक वैशिष्ट्ये आणि आर्थिक सर्वेक्षण यांतून घेतले आहेत. नवा अर्थसंकल्प आला की आम्ही हे प्रश्न काढून टाकतो. चूक दिसल्यास लिहा:'}}
STQ = [q for q in CA['st'] if q['t'] == 'biharnow' and q['u'] >= str(TODAY)]
def stpart(q): return 'b' if int(q['i']) <= 9007 else 's' if int(q['i']) <= 9012 else 'y'  # 9001-9007 budget, 9008-9012 survey, then projects and schemes
for l, w in PW.items():
    c = STN[l]; dd = f'{CAD.day} {cam(l, str(CAD)[:7])}'; n2 = '../' * (2 if l == 'en' else 3); slug = 'bihar-budget-schemes/'
    sec = ''.join(f'<section data-g><h2>{c[g]}</h2>' + ''.join(f'<details class="prv" data-u="{q["u"]}"><summary>{E(q[l][0])}</summary><div><p>{w["ans"]}: <b>{E(q[l][1])}</b></p><p>{E(q[l][5])}</p></div></details>' for q in STQ if stpart(q) == g) + '</section>' for g in 'bsy' if any(stpart(q) == g for q in STQ))
    page(f'{pbase(l)}{slug}', c['title'], clip(c['desc'].replace('{n}', str(len(STQ)))), [(w['home'], ''), (w['crumb'], pbase(l)), (c['n'], f'{pbase(l)}{slug}')],
         f"""<link rel="stylesheet" href="{n2}css/practice.css?v=20"><article class="lesson"><p class="eyebrow">{w['crumb']} · {w['sec']['state']}</p><h1>{c['h1']}</h1>
{plangs(l, n2, slug)}
<p class="lead">{c['lead']}</p><div class="rmb"><a class="btn" href="../#topic=biharnow">{c['go']}</a></div>
{sec}
<p id="none" class="callout"{' hidden' if STQ else ''}>{c['none']}</p>
<p class="note">{c['note'].replace('{d}', dd)} <a href="mailto:contact@vidyavanagurukul.in">contact@vidyavanagurukul.in</a></p>
{cta('../#mock=bpsc', c['mock'], c['sub'])}
<p class="pn"><a href="../bihar-gk/">← {c['gk']}</a> · <a href="../">{w['all']}</a></p></article>
{CAJ.replace('})()</script>', ";document.querySelectorAll('[data-g]').forEach(function(e){if(!e.querySelector('[data-u]'))e.remove()});if(!document.querySelector('[data-u]'))document.getElementById('none').hidden=false})()</script>")}""", kind='LearningResource', lang=l, alts=[(q, f'{pbase(q)}{slug}') for q in PW])
_ek = {x['id']: {k for g, ks in ex_topics(x['id']) for k in ks} for x in EX['exams']}
def asked(k, l, up): # up to eight exams that have this topic; a different set on each page
    e = [x for x in EX['exams'] if k in _ek[x['id']]]
    if not e: return ''
    n = sum(map(ord, k)) % len(e); e = (e[n:] + e[:n])[:8]
    return f'<h2>{tr("Exams that ask this", l)}</h2><ul class="tps">' + ''.join(f'<li><a href="{up}{xb(l)}{x["id"]}/">{E(nm2(x["n"])[0])}</a></li>' for x in e) + '</ul>'
def st_hub(t, l, up):
    st = [z for z in HST if gk_of(z) is not None and gk_of(z)['k'] == t['k']] if t['sec'] == 'state' else []
    return f'<h2>{tr("See also", l)}</h2><ul class="tps">' + ''.join(f'<li><a href="{up}{xb(l)}{hslug(z)}/">{E(tr("{n} exams 2027", l).replace("{n}", tr(z, l)))}</a></li>' for z in st) + '</ul>' if st else ''
def quiz_ld(l, n, ex): # Google's "Education Q&A": plain questions whose answer can be read on the page
    pt = lambda z: html.unescape(re.sub(r'<[^>]+>', '', z)).strip(); q = [e for e in ex if not re.search(r'<(svg|table|sup|sub|ul|br)', e['q']) and not e.get('p') and not e.get('r')]
    return [{'@type': 'Quiz', 'name': n, 'inLanguage': l, 'about': {'@type': 'Thing', 'name': n}, 'educationalLevel': 'intermediate', 'hasPart': [{'@type': 'Question', 'eduQuestionType': 'Flashcard', 'text': pt(e['q']), 'acceptedAnswer': {'@type': 'Answer', 'text': pt(e['o'][e['a']]) + '. ' + pt(' '.join(e['s']))}} for e in q]}] if len(q) > 2 else None
for l, w in PW.items():
    up = '../' * (2 if l == 'en' else 3); css = 'css/practice.css?v=20'
    def tx(t): return t if l == 'en' else t['tr'][l]
    QP = PP
    for i, t in enumerate(QP):
        made = t['sec'] in ('maths', 'reasoning'); x = tx(t); n = x['n']
        def pas(j): # the reading passage goes in front of its first question
            e = x['ex'][j]; k = e.get('p'); z = PASS.get(k) if k and (not j or x['ex'][j - 1].get('p') != k) else None
            return '' if not z else f'<div class="ppass" lang="{z["l"]}"><div{" class=poem" if z["k"] == "poem" else ""}><b>{E(z["n"])}</b>' + ''.join(ptab(v) if v[0] == '|' else '<p>' + E(v).replace(chr(10), '<br>') + '</p>' for v in z['x'].split('\n\n')) + '</div></div>'
        exs = ''.join(f"""{pas(j)}<div class="pq"><div class="pqh"><span>{w['ex']} {j + 1}</span></div><div class="pqt">{e['q']}</div><ol type="A">{''.join(f'<li>{EO(o)}</li>' for o in e['o'])}</ol><details class="prv"><summary>{w['show']}</summary><p>{w['ans']}: <b>{'; '.join('ABCD'[j] + '. ' + EO(e['o'][j]) for j in (e.get('r') or [e['a']]))}</b></p><ol>{''.join(f'<li>{z}</li>' for z in e['s'])}</ol></details></div>""" for j, e in enumerate(x['ex']))
        pv, nx2 = QP[i - 1], QP[(i + 1) % len(QP)]
        page(f"{pbase(l)}{t['slug']}/", w['tt'](n), clip(w['td'](n, made)),
             [(w['home'], ''), (w['crumb'], pbase(l)), (n, f"{pbase(l)}{t['slug']}/")],
             f"""<link rel="stylesheet" href="{up}{css}"><article class="lesson"><p class="eyebrow">{w['crumb']} · {w['sec'][t['sec']]}</p><h1>{E(n)}</h1>
{plangs(l, up, t['slug'] + '/')}
{f'<div class="callout"><p><b>{w["rem"]}</b></p><ul>' + ''.join(f'<li>{z}</li>' for z in x['tips']) + '</ul></div>' if x['tips'] else ''}
<div class="rmb"><a class="btn" href="../#topic={t['k']}">{w['go']}</a></div>
{TNL[l].get(t['k'], '')}
<h2>{w['worked']}</h2>{exs}
{cta(f"../#topic={t['k']}", w['try'], w['sub1'] if made else w['sub2'])}
{asked(t['k'], l, up)}
{st_hub(t, l, up)}
{f'<p class="note"><a href="../bihar-budget-schemes/">🏛 {STN[l]["h1"]} →</a></p>' if t['k'] == 'bihar' else ''}
<p class="pn"><a href="../{pv['slug']}/">← {E(tx(pv)['n'])}</a> · <a href="../">{w['all']}</a> · <a href="../{nx2['slug']}/">{E(tx(nx2)['n'])} →</a></p></article>""", kind='LearningResource', lang=l, alts=[(q, f"{pbase(q)}{t['slug']}/") for q in PW], extra_ld=quiz_ld(l, n, x['ex']))
    tl2 = '<div class="pfold">' + ''.join(f'<details class="psecd"><summary>{w["sec"][c]}</summary><div class="ptopics2"><ul class="links">' + ''.join(f'<li><a href="{t["slug"]}/">{E(tx(t)["n"])}</a></li>' for t in PP if t['sec'] == c) + '</ul></div></details>' for c in w['sec']) + '</div>'
    up = '../' * (1 if l == 'en' else 2)
    page(pbase(l), w['title'], clip(w['desc']), [(w['home'], ''), (w['crumb'], pbase(l))],
         f"""<link rel="stylesheet" href="{up}{css}"><article class="lesson"><div class="ptitle"><p class="eyebrow">{w['eye']}</p><h1>{w['h1']}</h1>
<p class="plead">{w['lead']}</p>{plangs(l, up)}</div>
<div id="pr" class="xp"><p class="note">{w['js']}</p></div>
<div class="pafter"><h2>{w['learn']}</h2><p>{w['learnp']}</p>{tl2}
<p class="note"><a href="current-affairs/">📰 {CAW[l]['h1']} →</a><br><a href="bihar-budget-schemes/">🏛 {STN[l]['h1']} →</a><br><a href="paper/">{PQ['page'][l]['h1']} →</a></p>
<h2>{w['how']}</h2><p>{w['how1']}</p>
<p>{w['how2']}</p>
<p><a href="{up}{xb(l)}all/">{w['dates']}</a></p></div></article>
<script src="{up}js/practice-gen.js?v=12" defer></script>{'' if l == 'en' else f'<script src="{up}js/practice-tr.js?v=7" defer></script><script src="{up}js/practice-{l}.js?v=88" defer></script>'}<script src="{up}js/practice.js?v=102" defer></script>""", kind='CollectionPage', lang=l, alts=[(q, pbase(q)) for q in PW])

# the Telugu edition: practice page and one exam page for each of the two states (questions: content/practice-bank.te.txt, screen words: content/practice-ui.te.txt)
_teb = {int(l.split(' ~ ')[0]): [z.strip() for z in l.split(' ~ ', 1)[1].split('|')] for l in open('content/practice-bank.te.txt', encoding='utf-8') if l[0].isdigit()}
TEMON = 'జనవరి ఫిబ్రవరి మార్చి ఏప్రిల్ మే జూన్ జూలై ఆగస్టు సెప్టెంబర్ అక్టోబర్ నవంబర్ డిసెంబర్'.split(); TEWD = 'సోమవారం మంగళవారం బుధవారం గురువారం శుక్రవారం శనివారం ఆదివారం'.split()
def ted(d): x = datetime.date.fromisoformat(d); return f'{TEWD[x.weekday()]}, {x.day} {TEMON[x.month - 1]} {x.year}'
TENOTE = 'తెలుగు అనువాదాన్ని తెలుగు ఉపాధ్యాయులు ఇంకా పరిశీలించలేదు. ఏదైనా పదం సరిగా లేకపోతే <a href="mailto:contact@vidyavanagurukul.in">contact@vidyavanagurukul.in</a>కు రాయండి. ప్రతి ప్రశ్నను ఇంగ్లిష్‌లో కూడా చూడవచ్చు.'
up = '../../'
page('practice/te/', 'తెలుగులో ఉచిత మాక్ టెస్టులు: ఆంధ్రప్రదేశ్, తెలంగాణ పరీక్షలు', clip(f'ఆంధ్రప్రదేశ్, తెలంగాణ పరీక్షలకు తెలుగులో ఉచిత మాక్ టెస్టులు, {len(_teb)} ప్రశ్నలు, ప్రతి జవాబుకూ వివరణ. లాగిన్ అవసరం లేదు.'),
     [('Vidyavana', ''), ('సాధన', 'practice/te/')],
     f"""<link rel="stylesheet" href="{up}css/practice.css?v=20"><article class="lesson"><div class="ptitle"><h1>తెలుగులో సాధన</h1>
<p class="plead">ఆంధ్రప్రదేశ్, తెలంగాణ, చరిత్ర, రాజ్యాంగం, భూగోళం, ఆర్థిక వ్యవస్థ, TET ప్రశ్నలు తెలుగులో, ప్రతి జవాబుకూ వివరణతో. ఉచితం, లాగిన్ అవసరం లేదు.</p></div>
<div id="pr" class="xp"><p class="note">ప్రశ్నలు చూడటానికి JavaScript అవసరం.</p></div>
<div class="pafter"><h2>మీ రాష్ట్ర పరీక్షలు</h2><ul><li><a href="{up}exams/te/andhra-pradesh/">ఆంధ్రప్రదేశ్ పరీక్షలు: తేదీలు, విధానం</a></li><li><a href="{up}exams/te/telangana/">తెలంగాణ పరీక్షలు: తేదీలు, విధానం</a></li></ul>
<h2>TG TET పేపర్ 2, సాంఘిక శాస్త్రం: విధానం</h2><ul><li>శిశు వికాసం, బోధనాశాస్త్రం: 30 ప్రశ్నలు</li><li>భాష 1: 30 ప్రశ్నలు (ఇక్కడ లేదు)</li><li>భాష 2, ఇంగ్లిష్: 30 ప్రశ్నలు (పరీక్షలో లాగే ఇంగ్లిష్‌లో)</li><li>సాంఘిక శాస్త్రం: 60 ప్రశ్నలు (విషయం 48, బోధనా పద్ధతులు 12)</li></ul>
<p>సమయం 2 గంటల 30 నిమిషాలు. తప్పు జవాబుకు మార్కులు తగ్గవు, కాబట్టి ప్రతి ప్రశ్నకూ జవాబు రాయండి.</p>
<p class="note">ఈ ప్రశ్నలు విద్యావన సొంతంగా తయారు చేసినవి, పాత ప్రశ్నపత్రాలు కావు. {TENOTE}</p></div></article>
<script src="{up}js/practice-gen.js?v=12" defer></script><script src="{up}js/practice-tr.js?v=7" defer></script><script src="{up}js/practice-te.js?v=4" defer></script><script src="{up}js/practice.js?v=102" defer></script>""", kind='CollectionPage', lang='te')
TESB = [q['t'] for q in json.load(open('data/practice-bank.json', encoding='utf-8'))]
GS = 'జనరల్ స్టడీస్ మాక్ టెస్ట్'
TES = {
 'andhra-pradesh': {'n': 'ఆంధ్రప్రదేశ్', 't': 'andhra', 'en': 'andhra-pradesh-exams', 'd': 'AP పోలీస్ కానిస్టేబుల్, APPSC గ్రూప్ I, గ్రూప్ II, AP TET, EAPCET',
  'm': [('teap', GS, '75 ప్రశ్నలు, 60 నిమిషాలు, తెలుగులో')],
  'x': [('appsc-group-1', 'APPSC గ్రూప్ I స్క్రీనింగ్ పరీక్ష', 0, ['రెండు పేపర్లు, ఒక్కొక్కటి 120 ప్రశ్నలు, 120 మార్కులు, 2 గంటలు.', 'తప్పు జవాబుకు మూడో వంతు (⅓) మార్కులు తగ్గుతాయి.']),
        ('appsc-group-2', 'APPSC గ్రూప్ II స్క్రీనింగ్ పరీక్ష', 0, ['జనరల్ స్టడీస్, మెంటల్ ఎబిలిటీ: 150 ప్రశ్నలు, 150 మార్కులు, 2 గంటల 30 నిమిషాలు.', 'తప్పు జవాబుకు ⅓ మార్కు తగ్గుతుంది.']),
        ('ap-police', 'AP పోలీస్ కానిస్టేబుల్ ప్రిలిమ్స్', 0, ['ఉదయం 10 నుంచి మధ్యాహ్నం 1 వరకు. 200 ప్రశ్నలు, 200 మార్కులు, 3 గంటలు.', 'ప్రశ్నపత్రం తెలుగు, ఇంగ్లిష్, ఉర్దూలలో వస్తుంది. ఇంగ్లిష్ భాగం ప్రశ్నలు మాత్రం ఇంగ్లిష్‌లోనే ఉంటాయి.', 'అర్హతకు కావలసిన మార్కులు: OC, EWS 40%, BC 35%, SC, ST 30%.', 'నీలం లేదా నలుపు బాల్‌పాయింట్ పెన్ తీసుకువెళ్లండి.']),
        ('ap-police', 'AP పోలీస్ SI ప్రిలిమ్స్', 1, ['ఒకే రోజు రెండు పేపర్లు: ఉదయం 10 నుంచి 1 వరకు, మధ్యాహ్నం 2.30 నుంచి 5.30 వరకు.']),
        ('ap-eapcet', 'AP EAPCET 2027', 0, ['అధికారిక తేదీ ఇంకా రాలేదు. ఇది గత ఏడాది ఆధారంగా మా అంచనా.']),
        ('ap-tet', 'AP TET', 1, [])],
  'ex': """<h2>కానిస్టేబుల్ శారీరక పరీక్షలు</h2><p>ప్రిలిమ్స్‌లో అర్హత పొందిన తరువాత ఇవి జరుగుతాయి. ఇవి జనరల్ అభ్యర్థులకు, అధికారిక నోటిఫికేషన్ నుంచి.</p><div class="tw"><table class="xt"><thead><tr><th>పరీక్ష</th><th>పురుషులు</th><th>మహిళలు</th></tr></thead><tbody><tr><td>1600 మీటర్ల పరుగు</td><td>8 నిమిషాలు</td><td>10 నిమిషాల 30 సెకన్లు</td></tr><tr><td>100 మీటర్ల పరుగు</td><td>15 సెకన్లు</td><td>18 సెకన్లు</td></tr><tr><td>లాంగ్ జంప్</td><td>3.80 మీటర్లు</td><td>2.75 మీటర్లు</td></tr><tr><td>కనీస ఎత్తు</td><td>167.6 సెం.మీ.</td><td>152.5 సెం.మీ.</td></tr></tbody></table></div><p>సివిల్ కానిస్టేబుల్, ఫైర్‌మన్, వార్డర్ పోస్టులకు 1600 మీటర్ల పరుగు తప్పనిసరి. 100 మీటర్ల పరుగు, లాంగ్ జంప్‌లలో ఒకటి చాలు. AR కానిస్టేబుల్‌కు మూడూ కావాలి. పురుషుల ఛాతీ 86.3 సెం.మీ., 5 సెం.మీ. విస్తరణతో ఉండాలి. మహిళల బరువు కనీసం 40 కిలోలు. కొన్ని ఏజెన్సీ ప్రాంతాల ST అభ్యర్థులకు సడలింపు ఉంది.</p>"""},
 'telangana': {'n': 'తెలంగాణ', 't': 'telangana', 'en': 'telangana-exams', 'd': 'TG TET, TGPSC గ్రూప్ I, గ్రూప్ II, EAPCET',
  'm': [('tets', GS, '75 ప్రశ్నలు, 60 నిమిషాలు, తెలుగులో'), ('tgt2s', 'TG TET పేపర్ 2: సాంఘిక శాస్త్రం', '120 ప్రశ్నలు, 2 గంటలు, తెలుగులో')],
  'x': [('tgtet', 'TG TET పేపర్ 1', 1, ['తెలుగు, ఇంగ్లిష్ మాధ్యమం. 1 నుంచి 5 తరగతులకు.']), ('tgtet', 'TG TET పేపర్ 2, సాంఘిక శాస్త్రం', 3, ['తెలుగు, ఇంగ్లిష్ మాధ్యమం. 6 నుంచి 8 తరగతులకు.']), ('tgtet', 'TG TET పేపర్ 2, గణితం, విజ్ఞానశాస్త్రం', 4, ['తెలుగు, ఇంగ్లిష్ మాధ్యమం. ఉదయం 9:00 నుంచి 11:30, మధ్యాహ్నం 2:00 నుంచి 4:30. మీ రోజు, సెషన్ మీ హాల్ టికెట్‌పై ఉంటాయి.']),
        ('tg-eapcet', 'TG EAPCET 2027', 0, ['అధికారిక తేదీ ఇంకా రాలేదు. ఇది గత ఏడాది ఆధారంగా మా అంచనా.']), ('tgpsc-group-1', 'TGPSC గ్రూప్ I, గ్రూప్ II', 0, ['గత గ్రూప్ I ప్రిలిమ్స్: జనరల్ స్టడీస్, మెంటల్ ఎబిలిటీ, 150 ప్రశ్నలు, 2 గంటల 30 నిమిషాలు.'])],
  'ex': ''}}
for sl, S in TES.items():
    up = '../../../'; ids = [i for i, t in enumerate(TESB) if t == S['t'] and i in _teb]; cards = ''
    for i, n, e, li in S['x']:
        v = next(z for z in EX['exams'] if z['id'] == i)['ev'][e]; ds = ev_days(v)
        if ds and ds[-1] < str(TODAY): continue
        w = ', '.join(ted(z) for z in ds) if ds else (f'{TEMON[int(v["m"][5:]) - 1]} {v["m"][:4]} (అంచనా)' if v.get('m') else 'తేదీ ఇంకా ప్రకటించలేదు')
        cards += f'<details class="psecd wk"><summary><b>{n}<small>{w}</small></b></summary><div class="wkb">' + ''.join(f'<p>{z}</p>' for z in li) + f'<p><a href="{up}exams/{i}/">పూర్తి వివరాలు (ఇంగ్లిష్)</a></p></div></details>'
    mb = ''.join(f'<li><a href="{up}practice/te/#mock={k}" data-mk="{k}"><span><b>{n}</b><small>{d}</small></span><em>ప్రారంభించండి</em></a></li>' for k, n, d in S['m'])
    exq = ''.join(f'<details class="prv"><summary>{E(_teb[i][0])}</summary><div><p>జవాబు: <b>{E(_teb[i][1])}</b></p><p>{E(_teb[i][5])}</p></div></details>' for i in ids[3:45:7])
    page(f'exams/te/{sl}/', f'{S["n"]} పరీక్షలు 2027: తేదీలు, తెలుగులో ఉచిత మాక్ టెస్ట్', clip(f'{S["d"]}: పరీక్ష తేదీలు, విధానం, తెలుగులో ఉచిత మాక్ టెస్ట్, {len(ids)} {S["n"]} ప్రశ్నలు వివరణలతో.'),
         [('Vidyavana', ''), ('పరీక్షలు', 'exams/'), (S['n'], f'exams/te/{sl}/')],
         f"""<article class="lesson exam"><h1>{S['n']} పరీక్షలు 2027</h1><p class="lead">పరీక్ష తేదీలు, విధానం, తెలుగులో ఉచిత మాక్ టెస్ట్, {S['n']} గురించి {len(ids)} ప్రశ్నలు. లాగిన్ అవసరం లేదు.</p>
<section id="mocks" class="mkb"><h2>మాక్ టెస్టులు</h2><ul>{mb}</ul></section>
<section id="dates"><h2>పరీక్ష తేదీలు</h2>{cards}</section>
{S['ex']}<section id="gk"><h2>{S['n']} ప్రశ్నలు</h2><p>ముందు ఇవి ప్రయత్నించండి. జవాబు కోసం ప్రశ్నను నొక్కండి.</p>{exq}<p><a class="btn" href="{up}practice/te/#topic={S['t']}">{len(ids)} ప్రశ్నలు సాధన చేయండి</a></p></section>
<p class="note">తేదీలు అధికారిక వెబ్‌సైట్లలో చూసినవి. అంచనా ఉన్న చోట అలా రాశాం. తర్వాతి నోటీసు వాటిని మార్చవచ్చు. {TENOTE}</p>
<p><a href="{up}exams/{S['en']}/">ఈ పేజీ ఇంగ్లిష్‌లో</a> · <a href="{up}exams/te/{'telangana' if sl != 'telangana' else 'andhra-pradesh'}/">{'తెలంగాణ' if sl != 'telangana' else 'ఆంధ్రప్రదేశ్'} పరీక్షలు</a></p></article>""", kind='CollectionPage', lang='te')

# ================= Teacher tests in one place: exams/tet/ =================
TX = [x for x in EX['exams'] if x['cat'] == 'teach']
_BK = json.load(open('data/practice-bank.json', encoding='utf-8')); NTQ = sum(1 for q in _BK if q['s'] == 'teach')
R1 = [('Child Development and Pedagogy', 30, 'cddev cdlearn cdeval cdincl', 'cddev cdlearn cdeval cdincl'), ('Two languages', '30 + 30', 'readen pedlang readmr pedmr readhi pedhi', 'pedlang'), ('Mathematics', 30, 'simplify numbers area data pedmath', 'pedmath'), ('Environmental Studies', 30, 'evsfacts pedevs', 'pedevs')]
R2 = [('Maths and Science', 60, 'algebra ratio area science pedmath edusci', 'pedmath edusci'), ('or Social Studies', 60, 'history geography polity civic edusoc', 'edusoc')]
FAQ = [('Which paper should I take?', 'Paper 1 is for teaching Classes 1 to 5. Paper 2 is for Classes 6 to 8. If you want to teach both, take both papers.'),
       ('Is there negative marking?', 'Not in CTET, GTET, TG TET, UPTET or Gujarat TET-I, whose official papers we read. So answer every question, even when you are not sure.'),
       ('What are the pass marks?', 'Usually 60%, which is 90 out of 150, in the general category. Reserved categories need less, and the figure differs from state to state. Your exam’s page here gives it where we have read it.'),
       ('How long is the certificate valid?', 'For life in CTET, GTET, TG TET and UPTET. Passing makes you eligible to apply for a teaching post. It is not a job offer.'),
       ('Are these past papers?', 'No. We wrote the questions, passages and poems ourselves, on the topics in the official syllabus. For past papers, use the link on your exam page if it is there, or look on the website of your exam board.')]
for L in ('en', 'hi', 'mr'):
    T = lambda s, n=None: tr(s, L, n); up = '../' * (2 if L == 'en' else 3); pl = up + 'practice/' + ('' if L == 'en' else L + '/'); tn_ = lambda k: tname(k) if L == 'en' else XTR[L][k]
    nt_ = lambda k: (up + 'practice/' if L == 'mr' and k in NOMR else pl) + PPK[k]['slug'] + '/#notes'
    ttab = lambda r: ''.join(f'<div class="pcard tcard"><b>{T(a)}</b> <small>{T("{n} questions", b)}</small><p class="tch">{"".join(f"""<a href="{pl}#topic={k}">{tn_(k)}</a>""" for k in c.split())}</p><p class="tch">{"".join(f"""<a class="nte" href="{nt_(k)}">{T("Notes:")} {tn_(k)}</a>""" for k in d.split())}</p></div>' for a, b, c, d in r)
    page(xb(L) + 'tet/', 'TET 2027: Free Mock Tests, Notes and Dates for CTET, GTET, UPTET and State Teacher Tests | Vidyavana' if L == 'en' else T('TET 2027: free mock tests, notes and dates') + ' | ' + T('Vidyavana'),
         clip(T('Free preparation for teacher eligibility tests: full Paper 1 and Paper 2 mocks, {n} questions with reasons, English, Marathi and Hindi passages, short notes, a daily plan and exam dates. No sign-in.', NTQ)),
         [('Home', ''), ('Exam Desk', xb(L)), (T('Teacher tests (TET)'), xb(L) + 'tet/')],
         f"""{lnav(L, up, 'tet/')}<article class="lesson exam"><h1>{T('Teacher tests (TET)')}</h1>
<p class="lead">{T('Dates, notes, practice, full mocks and a daily plan for teacher eligibility tests across India. Free, no sign-in.')}</p>
<h2>{T('Pick your exam')}</h2><div class="xlist" id="xlist">{''.join(f"""<a class="xc" href="../{x['id']}/" data-ev='{E(json.dumps([[e['k'], e['t'], ev_days(e) or [], e.get('m', '')] for e in x['ev']], ensure_ascii=False))}'><span class="xcat">{E(T(x.get('st') or 'All India'))}{', ' + T('date awaited') if not dated(x) else '' if x['v'] else ', ' + T('please confirm')}</span><b>{E(nm2(x['n'])[0])}</b><span class="xnx">{E(T(head(x)['t']))}: {E(when(head(x), L))}</span></a>""" for x in sorted(TX, key=nxt))}</div>
<p class="note">{T('Your state is not here? The papers of most states follow the same pattern, so the practice below still helps.')} <a href="{up}contact.html">{T('Tell us which one to add')}</a></p>
<h2>{T('Full mock tests')}</h2><ul class="xr">{''.join(xrow(f'{pl}#mock={k}', 'clock', T(MOCKN[k][0]), T(MOCKN[k][1])) for k in ('tet1', 'tet2m', 'tet2s', 'tetcdp'))}</ul>
<h2>{T('Paper 1, part by part')}</h2><p>{T('Tap a topic to practise.')}</p>{ttab(R1)}
<h2>{T('Paper 2, part by part')}</h2><p>{T('Child Development and the two languages are as in Paper 1. The rest is one of these two.')}</p>{ttab(R2)}
{cta(pl + '#plan', T('What should I do today?'), T('Choose your exam and paper, and get a short list for each day until the exam. Your weak topics come more often.'))}
<h2>{T('What we do not have yet')}</h2><ul>{''.join(f'<li>{T(z)}</li>' for z in ('Language papers in Konkani, Telugu, Odia, Gujarati, Urdu, Sanskrit and other languages.', 'State-specific parts, such as current trends in education in Gujarat.'))}</ul>
<h2>{T('Common questions')}</h2>{''.join(f'<details class="prv"><summary>{T(a)}</summary><p>{T(b)}</p></details>' for a, b in FAQ)}
<p class="note">{T('{n} teacher-test questions, all written by Vidyavana. Found a mistake? Write to', NTQ)} <a href="mailto:contact@vidyavanagurukul.in">contact@vidyavanagurukul.in</a></p></article>{'' if L == 'en' else f'<script src="{up}js/exam-{L}.js?v={XV}" defer></script>'}<script src="{up}js/exams.js?v=5" defer></script>""", kind='CollectionPage', lang=L, alts=lalts('tet/'))
# the words the scripts need in Hindi and Marathi
_js = open('js/exam-app.js', encoding='utf-8').read() + open('js/exams.js', encoding='utf-8').read(); _w = {}
for m in re.finditer(r"\b_\('((?:[^'\\]|\\.)*)'", _js): _w[m[1]] = 1
for m in ('Classes 1 to 5',): _w[m] = 1
for x in EX['exams']: _w.update({e['t']: 1 for e in x['ev']}); _w.update({z: 1 for z in (nm2(x['n'])[1], x.get('st'), EX['cats'][x['cat']]) if z}); _w.update({z: 1 for k, a, b in ex_mocks_s(x['id']) for z in (a, b)})
for L in ('hi', 'mr'):
    d = {k: tr(k, L) for k in _w}; d.update({tname(k): v for k, v in XTR[L].items()})
    open(f'js/exam-{L}.js', 'w', encoding='utf-8').write('window.XL=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n')
if XMISS: print('NOT TRANSLATED:', len(XMISS)); json.dump(sorted(XMISS), open('/tmp/xmiss.json', 'w'), ensure_ascii=False)

# question paper maker (content/paper.json, js/paper.js): every topic with four-choice questions that stand alone; passages and several-answer questions stay out
def j(x): return json.dumps(x, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
_bt = {q['t'] for q in json.load(open('data/practice-bank.json', encoding='utf-8'))}; PSEC = [k for k in PW['en']['sec'] if k != 'multi']
PQT = [{'k': t['k'], 's': t['sec'], 'm': 0 if t['k'] in _bt else 1, 'n': {'en': t['n'], 'hi': t['tr']['hi']['n'], 'mr': t['tr']['mr']['n']}} for t in PP if t['sec'] in PSEC and not t['k'].startswith('read')]
PQT.insert(next(i for i, t in enumerate(PQT) if t['s'] == 'state'), {'k': 'current', 's': 'gk', 'm': 0, 'n': {l: CAW[l]['n'] for l in PW}}); PQT.append({'k': 'biharnow', 's': 'state', 'm': 0, 'n': {l: STN[l]['n'] for l in PW}})
assert all(k in {t['k'] for t in PQT} for q in PQ['quick'] for k in q) and all(set(PQ['w'][l]) == set(PQ['w']['en']) and len(PQ['w'][l]['quick']) == len(PQ['quick']) for l in PW)
for l in PW: PQ['w'][l]['sec'] = {k: PW[l]['sec'][k] for k in PSEC}
for l, w in PW.items():
    c = PQ['page'][l]; n2 = '../' * (2 if l == 'en' else 3)
    page(f'{pbase(l)}paper/', c['title'], clip(c['desc']), [(w['home'], ''), (w['crumb'], pbase(l)), (c['n'], f'{pbase(l)}paper/')],
         f"""<link rel="stylesheet" href="{n2}css/paper.css?v=2"><article class="lesson"><h1>{c['h1']}</h1>
<p class="lead">{c['lead']}</p>{plangs(l, n2, 'paper/')}
<div id="pm"><p class="note">{c['js']}</p></div>
<h2>{c['h']}</h2><ul>{''.join(f'<li>{E(x)}</li>' for x in c['p'])}</ul>
<p class="pn"><a href="../">{w['all']}</a></p></article>
<script>window.VVP={j({'t': PQT, 'quick': PQ['quick'], 'w': PQ['w'], 'tr': '/js/practice-tr.js?v=7', 'lang': {x: f'/js/practice-{x}.js?v=88' for x in ('hi', 'mr')}})}</script>
<script src="{n2}js/practice-gen.js?v=12" defer></script><script src="{n2}js/paper.js?v=42" defer></script>""", kind='WebApplication', lang=l, alts=[(q, f'{pbase(q)}paper/') for q in PW])
# what Vina can do and what is free (the same numbers as worker/vidya-mitra.js; checked below)
VW = json.load(open('content/vina-page.json', encoding='utf-8')); _w = open('worker/vidya-mitra.js', encoding='utf-8').read(); _wn = lambda k: int(re.search(r'const ' + k + r' = (\d+);', _w)[1])
VN = {'g': _wn('GUEST_DAILY'), 'd': _wn('DAILY'), 'b': _wn('BEST_MONTH'), 'm': _wn('BEST_A_DAY')}; assert VN == {'g': 2, 'd': 10, 'b': 5, 'm': 2}, 'Vina limits changed: change app.js and content/vina-page.json too'
for l, v in VW.items():
    u2 = '../../'; vb = lambda x: 'vina-ai/about/' if x == 'en' else f'vina-ai/{x}/'
    f = lambda t: E(t).replace('{g}', str(VN['g'])).replace('{d}', str(VN['d'])).replace('{b}', str(VN['b'])).replace('{m}', str(VN['m']))
    tb = lambda rows: '<div class="vk">' + ''.join(f'<section{" class=bst" if i == 3 and rows is v["kt"] else ""}><h3>{f(r[0])}</h3><p>{f(r[1])}</p><p class="u">{f(r[2])}</p></section>' for i, r in enumerate(rows) if i) + '</div>'
    page(vb(l), v['title'], clip(f(v['desc'])), [(v['home'], ''), ('Vina AI', vb(l))], f"""<style>.vk{{display:grid;gap:12px;margin:12px 0 16px}}.vk section{{border:1px solid rgba(140,120,70,.35);border-radius:16px;padding:14px 18px;background:var(--card,#fff)}}.vk .bst{{border:2px solid #d6ae5c}}.vk h3{{margin:0 0 4px}}.vk p{{margin:0}}.vk .u{{font-weight:600;margin-top:6px}}.vlg a{{display:inline-flex;align-items:center;min-height:44px;margin-right:18px}}.vlg [aria-current]{{font-weight:700;text-decoration:none}}@media(min-width:760px){{.vk{{grid-template-columns:repeat(3,1fr)}}}}</style><article class="lesson"><h1>{f(v['h1'])}</h1><p class="lead">{f(v['lead'])}</p>
<nav class="vlg" aria-label="Language">{''.join(f'<a href="{u2}{vb(x)}" lang="{x}" hreflang="{x}"{" aria-current=true" if x == l else ""}>{n}</a>' for x, n in PLN.items())}</nav>
<p><a class="btn" href="{u2}vina-ai/">{f(v['ask'])}</a></p>
<h2>{f(v['can'])}</h2><ul>{''.join(f'<li>{f(x)}</li>' for x in v['cans'])}</ul>
<h2>{f(v['kinds'])}</h2>{tb(v['kt'])}<p>{f(v['auto'])}</p>
<h2>{f(v['cost'])}</h2>{tb(v['ct'])}<p>{f(v['why'])}</p>
<h2>{f(v['care'])}</h2><ul>{''.join(f'<li>{f(x)}</li>' for x in v['cares'])}</ul></article>""", lang=l, alts=[(x, vb(x)) for x in VW])
# Vina's own page: the home page's file with only the chat showing (css/vina.css), so that both always have the same Vina
def vina_page():
    h = open('index.html', encoding='utf-8').read(); t, d = 'Vina AI: Advanced Free AI for Studies, Exams and Work in India | Vidyavana', 'Vina is an advanced AI that reasons step by step, reads photos and PDFs, sets question papers, draws, makes maps and searches the web. Free, in English, Hindi, Marathi and more.'
    def one(a, b, n=1):
        nonlocal h; h, c = re.subn(a, lambda m: b, h, count=n, flags=re.S); assert c == n, ('vina page', a[:50], c)
    one(r'<html lang="en">', '<html lang="en" class="vp">'); one(r'<head>', '<head><base href="/">'); one(r'<title>.*?</title>', f'<title>{t}</title>')
    one(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d}">'); one(r'<link rel="canonical" href="[^"]*"><meta property="og:url" content="[^"]*">', f'<link rel="canonical" href="{B}vina-ai/"><meta property="og:url" content="{B}vina-ai/">')
    one(r'<meta property="og:title" content="[^"]*"><meta property="og:description" content="[^"]*">', f'<meta property="og:title" content="Vina AI"><meta property="og:description" content="{d}">')
    one(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'WebApplication', 'name': 'Vina AI', 'url': B + 'vina-ai/', 'applicationCategory': 'EducationalApplication', 'operatingSystem': 'Any', 'description': d, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'INR'}, 'isPartOf': {'@id': B + '#website'}}, ensure_ascii=False) + '</script>')
    one(r'<link rel="icon" type="image/png" sizes="32x32" href="[^"]*"><link rel="icon" type="image/png" sizes="192x192" href="[^"]*"><link rel="apple-touch-icon" href="[^"]*">', '<link rel="icon" type="image/png" sizes="32x32" href="/img/vina-fav-32.png?v=4"><link rel="icon" type="image/png" sizes="192x192" href="/img/vina-any-192.png?v=4"><link rel="apple-touch-icon" href="/img/vina-touch-180.png?v=4">')
    one(r'<link rel="manifest" href="/manifest.webmanifest">', '<link rel="manifest" href="/vina.webmanifest">'); one(r'<meta name="apple-mobile-web-app-title" content="Vidyavana">', '<meta name="apple-mobile-web-app-title" content="Vina AI">')
    one(r'<header class="hero band" id="top">.*?</header>', '<header class="hero band" id="top"></header>'); one(r'<section class="vidyaband".*?</section>', '') # the slideshow and the home page's words are not needed here
    one(r'</head>', '<link rel="stylesheet" href="/css/vina.css?v=2"></head>'); one(r'(?<=<body>)', '<h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap">Vina AI: advanced free AI for studies, exams and work</h1><noscript><p style="padding:24px">Vina needs JavaScript. Please switch it on in your browser.</p></noscript>'); one(r'<script src="js/home\.js\?v=\d+" defer></script>\n', '')
    open('vina-ai/index.html', 'w', encoding='utf-8').write(h)
# challenge links open here first, so WhatsApp shows a proper card; then the practice page takes over (kept out of the sitemap)
for l, (t, d) in {'en': ('⚔️ Can you beat my score?', 'Same questions, both scores. Free exam practice, no sign-in.'), 'hi': ('⚔️ क्या आप मेरा स्कोर हरा सकते हैं?', 'वही प्रश्न, दोनों के अंक। मुफ़्त परीक्षा अभ्यास, साइन-इन की ज़रूरत नहीं।'), 'mr': ('⚔️ माझा स्कोअर मोडू शकाल का?', 'तेच प्रश्न, दोघांचे गुण. मोफत परीक्षा सराव, साइन-इनची गरज नाही.')}.items():
    p = pbase(l) + 'challenge/'; os.makedirs(p, exist_ok=True); im = f'{B}img/challenge-{l}.jpg'
    open(p + 'index.html', 'w', encoding='utf-8').write(f"""<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{t} | Vidyavana</title><meta name="description" content="{d}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Vidyavana"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{B}{p}"><meta property="og:image" content="{im}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script>location.replace('../'+(location.hash.length>1?'#vs='+location.hash.slice(1):'#vs'))</script></head>
<body style="font:18px system-ui,sans-serif;padding:24px;background:#faf7ef;color:#13221c"><p>{t}</p><p><a href="../">Vidyavana</a></p></body></html>
""")

# shown by sw.js when a page is opened without internet and is not kept on the phone (kept out of the sitemap)
_o = [('This page is not on this phone yet', 'You have no internet right now. These work without it:', 'en', ''), ('यह पृष्ठ अभी इस फ़ोन पर नहीं है', 'अभी इंटरनेट नहीं है। ये बिना इंटरनेट के चलते हैं:', 'hi', 'hi/'), ('हे पान अजून या फोनवर नाही', 'सध्या इंटरनेट नाही. हे इंटरनेटशिवाय चालते:', 'mr', 'mr/')]
page('exams/offline/', 'Not on this phone yet | Vidyavana Exams', 'You have no internet right now.', [('Home', ''), ('Vidyavana Exams', 'exams/'), ('No internet', 'exams/offline/')], '<article class="lesson exam">' + ''.join(f'<section lang="{l}"><{"h1" if l == "en" else "h2"}>{a}</{"h1" if l == "en" else "h2"}><p>{b}</p><ul class="xr">{xrow("/exams/" + u, "cal", XW[l][0])}{xrow("/practice/" + u, "list", XW[l][2])}{xrow("/practice/" + u + "#mocks", "clock", {"en": "Mock tests", "hi": "मॉक टेस्ट", "mr": "मॉक टेस्ट"}[l])}</ul></section>' for a, b, l, u in _o) + '</article>')
URLS.pop(); _p = 'exams/offline/index.html'; _d = open(_p, encoding='utf-8').read(); open(_p, 'w', encoding='utf-8').write(re.sub(r'<p class="share">.*?</p>', '', _d).replace('<meta charset="utf-8">', '<meta charset="utf-8"><base href="/exams/offline/"><meta name="robots" content="noindex">', 1).replace('data-kind="exam"', 'data-kind="page" data-norec="1"').replace('data-tab="all"', 'data-tab=""'))

# ================= sitemap =================
core = [('', '1.0'), ('vina-ai/', '0.9'), ('about.html', '0.8'), ('institutions.html', '0.7'), ('contact.html', '0.5'), ('privacy.html', '0.3'), ('terms.html', '0.3'), ('refund.html', '0.3')]
items = core + sorted(set(URLS), key=lambda u: u[0])
# the date in the sitemap changes only when the words on that page change, so Google can trust it
# exam names on the home page: big exams of the whole country, and the exams of each state. js/home.js shows the nearest ones, with the days left, and one of the visitor's own state.
HOMEX = {'rrb-ntpc-ug': 'RRB NTPC', 'xat': 'XAT', 'nift': 'NIFT', 'uceed-ceed': 'UCEED', 'rbi-grade-a': 'RBI Gr A', 'afcat-1': 'AFCAT', 'upsc-ese': 'UPSC ESE', 'gate': 'GATE', 'cmat': 'CMAT', 'iit-jam': 'IIT JAM', 'cuet-pg': 'CUET PG', 'nda-cds-1': 'NDA', 'nda-cds-2': 'NDA', 'ipmat': 'IPMAT', 'neet-ug': 'NEET', 'cuet-ug': 'CUET', 'upsc-cse': 'UPSC', 'ugc-net': 'UGC NET', 'capf-ac': 'CAPF', 'upsc-cms': 'UPSC CMS', 'cat': 'CAT', 'clat': 'CLAT'}
HOMEST = {'agniveer-vayu': 'AGNIVEERVAYU', 'agniveer-navy': 'NAVY SSR', 'coast-guard-cgept': 'COAST GUARD', 'wb-police-constable': 'WB POLICE', 'mp-police-constable': 'MP POLICE', 'gtet': 'GTET', 'tntet': 'TNTET', 'ap-tet': 'AP TET', 'kartet': 'KARTET', 'wb-tet': 'WB TET', 'delhi-police-constable': 'DELHI POLICE', 'bihar-stet': 'BIHAR STET', 'bpsc-tre-4': 'BIHAR TRE', 'reet': 'REET', 'mp-tet': 'MP TET', 'bihar-police-constable': 'BIHAR POLICE', 'rajasthan-police-constable': 'RAJ POLICE', 'cusat-cat': 'CUSAT', 'tripura-tet': 'T-TET', 'up-police-constable': 'UP Police', 'up-police-si': 'UP SI', 'mpsc-group-c': 'MPSC C', 'raj-cet': 'RAJ CET', 'ap-police': 'AP Police', 'dsssb': 'DSSSB', 'appsc-arunachal': 'APPSC', 'sikkim-spsc': 'SPSC', 'meghalaya-mcs': 'MCS', 'nagaland-ncs': 'NPSC', 'tripura-tcs': 'TPSC', 'mizoram-mcs': 'MCS', 'manipur-mcs': 'MCS', 'hppsc-hpas': 'HPAS', 'hp-allied': 'HP Allied', 'hptet': 'HP TET', 'hpcet': 'HPCET', 'ukpsc-pcs': 'UKPSC', 'utet': 'UTET', 'jkpsc-cce': 'JKPSC', 'jkssb-ja': 'JKSSB', 'jk-police': 'JK Police', 'jkcet': 'JKCET', 'mah-llb-cet': 'LLB CET', 'mah-bba-cet': 'BBA CET', 'mah-mca-cet': 'MCA CET', 'mah-bed-cet': 'B.Ed CET', 'upsssc-pet': 'UP PET', 'gssc-group-c': 'Goa SSC', 'gssc-fso-va': 'Goa SSC', 'mppsc-sse': 'MPPSC', 'tgtet': 'TG TET', 'tgpsc-group-1': 'TGPSC', 'tg-eapcet': 'TG EAPCET', 'otet': 'OTET', 'opsc-ocs': 'OPSC', 'gujarat-tet-1': 'Gujarat TET', 'gpsc-class-1-2': 'GPSC', 'gujcet': 'GUJCET', 'uptet': 'UPTET', 'uppsc-pcs': 'UPPSC', 'mahatet': 'MAHA TET', 'mpsc-rajyaseva': 'MPSC', 'mht-cet': 'MHT CET', 'mah-mba-cet': 'MBA CET', 'bpsc-72': 'BPSC', 'wbcs': 'WBCS', 'wbjee': 'WBJEE', 'tnpsc-group-1': 'TNPSC', 'tnpsc-group-4': 'TNPSC 4', 'rpsc-ras': 'RPSC', 'kpsc-kas': 'KPSC', 'kcet': 'KCET', 'comedk': 'COMEDK', 'appsc-group-1': 'APPSC', 'appsc-group-2': 'APPSC', 'ap-eapcet': 'AP EAPCET', 'keam': 'KEAM', 'kerala-psc': 'Kerala PSC', 'ktet': 'K-TET', 'punjab-pcs': 'PPSC', 'pstet': 'PSTET', 'hpsc-hcs': 'HCS', 'hssc-group-d': 'HSSC', 'htet': 'HTET', 'jpsc-ccs': 'JPSC', 'jtet': 'JTET', 'cgpsc-sse': 'CGPSC', 'cg-tet': 'CG TET', 'apsc-cce': 'APSC', 'assam-tet': 'Assam TET'}
def home_exams():
    B = {x['id']: x for x in EX['exams']}; miss = [i for i in list(HOMEX) + list(HOMEST) + ['jee-main', 'jee-advanced', 'ssc-cgl'] if i not in B]; assert not miss, ('home page exams', miss)
    # [first day, last day] of every exam date; a date with only a month stays a month (2027-05)
    D = lambda i: [[d[0], d[-1]] if d[0] != d[-1] else [d[0]] for e in B[i]['ev'] if e['k'] == 'exam' and not e.get('w') for d in [sorted(e.get('ds') or [e.get('d') or e['m']])]]
    X = [[i, n, D(i)] for i, n in HOMEX.items()]; J = [['jee-main', 'JEE', D('jee-main')], ['jee-advanced', 'JEE', D('jee-advanced')]]; now = TODAY
    key = lambda d: d[0] if len(d[0]) > 7 else d[0] + '-28'; MONS = 'January February March April May June July August September October November December'.split(); say = lambda d: (str(int(d[0][8:])) + ' ' if len(d[0]) > 7 else '') + MONS[int(d[0][5:7]) - 1][:3 if len(d[0]) > 7 else 9]
    up = lambda L: sorted((min(k), x) for x in L for k in [[(key(d), say(d)) for d in x[2] if key(d) >= now]] if k)
    a = lambda i, n, w: f'<a href="exams/{i}/"><b>{n}</b><small>{w}</small></a>'; N, Jn = up(X), up(J); assert len(N) >= 6, 'home page: fewer than 6 coming exams, add dates in content/exams.json'
    S = {}; new = [x['id'] for x in EX['exams'] if x.get('st') and (x['id'] not in HOMEST or x['st'] not in STCODE)]; assert not new, ('home page: add the short name (HOMEST) and state code (STCODE)', new)
    for x in EX['exams']:
        if x.get('st'): S.setdefault(STCODE[x['st']], []).append([x['id'], HOMEST[x['id']], D(x['id'])])
    ssc = sum(x['id'].startswith('ssc-') for x in EX['exams'])
    row = ''.join(a(x[0], x[1], k[1]) for k, x in N[:3]) + (a(Jn[0][1][0], 'JEE', Jn[0][0][1]) if Jn else a('jee-main', 'JEE', 'dates soon')) + f'<a href="exams/#find=SSC"><b>SSC</b><small>{ssc} exams</small></a><a href="exams/all/"><b>All</b><small><span data-n="exams">{len(EX["exams"])}</span> exams</small></a>'
    pick = '<label class="dst">Your state <select id="dxS"><option value="">Choose</option>' + ''.join(f'<option value="{c}">{n}</option>' for n, c in sorted(STCODE.items())) + '<option value="-">Another state</option></select></label>'
    out = '<!--dx--><p class="dch">' + row + '</p>' + pick + '<script type="application/json" id="dxD">' + json.dumps({'x': X, 'j': J, 's': S}, separators=(',', ':')) + '</script><!--/dx-->'
    h = open('index.html', encoding='utf-8').read(); n, c = re.subn(r'<!--dx-->.*?<!--/dx-->', lambda m: out, h, flags=re.S); assert c == 1
    if n != h: open('index.html', 'w', encoding='utf-8').write(n)
home_exams()
def site_numbers(): # counted from the site's own data, never typed by hand
    a = open('app.js', encoding='utf-8').read(); subj = len(re.findall(r'\w+:8', re.search(r'MAXP=\{([^}]*)\}', a).group(1)))
    v = re.search(r'LESSON_VIDS\s*=\s*(\{.*?\});', a, re.S) or re.search(r'LESSON_VIDS\s*=\s*(\{.*?\});', open('config.js', encoding='utf-8').read(), re.S)
    vids = len([k for k, l in re.findall(r'["\']?(\w+)["\']?\s*:\s*\[([^\]]*)\]', v.group(1)) if re.search(r'["\'][\w-]{11}["\']', l)])
    N = {'subjects': subj, 'vids': vids, 'exams': len(EX['exams']), 'mocks': MOCK_TOTAL, 'langs': 3}
    for f in ('index.html', 'institutions.html', 'about.html'):
        t = open(f, encoding='utf-8').read(); n = re.sub(r'(<(\w+) data-n="(\w+)">)[^<]*(</\2>)', lambda m: m[1] + str(N[m[3]]) + m[4], t)
        if n != t: open(f, 'w', encoding='utf-8').write(n)
    bad = []
    for f in ('index.html', 'institutions.html', 'about.html', 'llms.txt', 'subjects/index.html', 'library/index.html'):
        t = re.sub(r'(?:<[^>]+>|\s)+', ' ', re.sub(r'<(script|style)\b.*?</\1>', '', open(f, encoding='utf-8').read(), flags=re.S))
        bad += [(f, m[0]) for m in re.finditer(r'\b(\d+)(?: traditional| Indian)* subjects\b(?! have)', t) if int(m[1]) not in (subj,)]
        bad += [(f, m[0]) for m in re.finditer(r'\b(\d+)[ -]minute riddle', t) if m[1] != '14']
    assert re.search(r'APPV=(\d+);', a)[1] == re.search(r'app\.js\?v=(\d+)', open('index.html', encoding='utf-8').read())[1], 'app.js: APPV must equal the version in index.html'
    print('numbers', N, 'problems:', len(bad), bad[:6])
    assert not bad, 'a page shows a different number'
site_numbers()
vina_page()
LMF = 'content/lastmod.json'; LM = json.load(open(LMF, encoding='utf-8')) if os.path.exists(LMF) else {}
def lastmod(u):
    import hashlib
    f = u + ('index.html' if u == '' or u.endswith('/') else '')
    if not os.path.exists(f): return TODAY
    t = open(f, encoding='utf-8').read(); t = re.sub(r'<button[^>]*data-vvs.*?</button>', '', re.sub(r'<p class="share">.*?(<a.*?</a>).*?</p>', r'<p class="share">\1</p>', t, flags=re.S), flags=re.S); t = re.search(r'<title>.*?</title>', t, re.S).group(0) + re.sub(r'<(script|style|head)\b.*?</\1>', '', t, flags=re.S); t = ' '.join(re.sub(r'<[^>]+>', ' ', t).split()); h = hashlib.sha256(t.encode()).hexdigest()[:12]
    if LM.get(u, [''])[0] != h: LM[u] = [h, TODAY]
    if LM[u][1] != TODAY: z = open(f, encoding='utf-8').read(); open(f, 'w', encoding='utf-8').write(z.replace(f'"dateModified":"{TODAY}"', f'"dateModified":"{LM[u][1]}"'))
    return LM[u][1]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url><loc>{B}{u}</loc><lastmod>{lastmod(u)}</lastmod><priority>{p}</priority></url>\n' for u, p in items) + '</urlset>\n'
open('sitemap.xml', 'w', encoding='utf-8').write(sm); json.dump({k: LM[k] for k in sorted(LM)}, open(LMF, 'w', encoding='utf-8'), indent=0)
# what the exam pages keep on the phone (sw.js): c = always, a = every note and exam page of that language
import hashlib, gzip
def _ov(u):
    b = open(u.split('?')[0].lstrip('/') + ('index.html' if u.endswith('/') else ''), 'rb').read(); return [u, hashlib.md5(re.sub(rb'"dateModified":"[^"]*"', b'', b)).hexdigest()[:8]], len(b if u.endswith(('.woff2', '.png')) else gzip.compress(b, 6))
def _links(f): return ['/' + os.path.normpath(os.path.join(os.path.dirname(f), h.split('?')[0])).lstrip('/').replace('../', '') + ('?' + h.split('?')[1] if '?' in h else '') if not h.startswith('/') else h for h in re.findall(r'(?:src|href)="([^"#]+\.(?:js|css|png)(?:\?v=\d+)?)"', open(f, encoding='utf-8').read())]
OFF = {}
for L in ('en', 'hi', 'mr'):
    l = '' if L == 'en' else L + '/'; core = [f'/exams/{l}', f'/exams/{l}all/', f'/exams/{l}tet/', f'/practice/{l}', f'/practice/{l}current-affairs/', f'/practice/{l}paper/', '/exams/offline/', '/exams.webmanifest', '/data/sets/all.json', '/data/exam-index.json', '/js/learn.js?v=39', f'/data/learn-{L}.json?v=34'] + sorted(set(re.findall(r"fetch\('(/data/[^']+)'", open('js/practice.js', encoding='utf-8').read())))
    for f in (f'practice/{l}index.html', f'exams/{l}gtet/index.html', f'exams/{l}index.html'): core += [z for z in _links(f) if 'og-image' not in z]
    core += [f'/css/fonts/{z}' for z in sorted(os.listdir('css/fonts')) if 'latin' in z or L != 'en']; core = list(dict.fromkeys(core))
    al = sorted('/' + u for u, _ in set(URLS) if re.match(r'(exams|practice)/' + (l if l else r'(?!hi/|mr/)'), u) and '/' + u not in core)
    c, a = [_ov(u) for u in core], [_ov(u) for u in al]; OFF[L] = {'c': [z[0] for z in c], 'a': [z[0] for z in a]}; mb = max(.1, sum(z[1] for z in a) / 1e6)
    print('offline', L, len(c), 'files', round(sum(z[1] for z in c) / 1e3), 'KB; all', len(a), 'pages', round(mb, 2), 'MB'); p = f'exams/{l}index.html'; d = open(p, encoding='utf-8').read(); open(p, 'w', encoding='utf-8').write(d.replace('<body class="x"', f'<body class="x" data-mb="{mb:.1f}"', 1))
for L in OFF:  # the exam home changed just above
    for z in OFF[L]['c']:
        if z[0].startswith('/exams/') and z[0].count('/') < 4: z[1] = _ov(z[0])[0][1]
json.dump(OFF, open('data/offline.json', 'w', encoding='utf-8'), separators=(',', ':'))
print('pages:', len(URLS), 'sitemap urls:', len(items))

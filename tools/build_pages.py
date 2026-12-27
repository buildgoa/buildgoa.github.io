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
    return t if len(t) <= n else t[:n - 1].rsplit(' ', 1)[0].rstrip(',;:') + '…'

def page(path, title, desc, crumbs, body, kind='Article', image='img/og-image.jpg?v=3', extra_ld=None, lang='en', alts=None):
    """Write one page. path like 'gita/chapter-2/' (directory, gets index.html)."""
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
<link rel="stylesheet" href="{up}library/lib.css?v=5">
{sty}<link rel="stylesheet" href="{up}css/watermark.css?v=1">
<link rel="manifest" href="/manifest.webmanifest">
<script src="{up}js/vc.js?v=3" defer></script>
<script type="application/ld+json">{ld}</script>
</head>
<body>
<header class="top"><div class="w"><a class="brand" href="{up}"><img src="{up}img/logo-96.png?v=3" alt="" width="36" height="36">Vidyavana</a><nav aria-label="Main"><a href="{up}library/">{W("Library")}</a><a href="{up}gita/">{W("Gita")}</a><a href="{up}subjects/">{W("Subjects")}</a><a href="{up}stories/">{W("Stories")}</a><a href="{up}festivals/">{W("Festivals")}</a><a href="{up}tithi/">{W("Tithis")}</a><a href="{up}exams/">{W("Exams")}</a><a href="{up}practice/{"" if lang == "en" else lang + "/"}">{W("Practice")}</a><a href="{up}#vina">{W("✨ Ask Vina")}</a><a class="app" href="{up}">{W("Open the app")}</a></nav></div></header>
<main class="w">
<nav class="crumbs" aria-label="Breadcrumb">{cr}</nav>
{body}
<p class="share"><a class="wa" href="https://wa.me/?text={quote(title.split(' | ')[0] + chr(10) + url + '?utm_source=share')}" target="_blank" rel="noopener">{W("Share on WhatsApp")}</a></p>
</main>
<footer><div class="w"><p class="fdv">विद्यावन गुरुकुलम्</p><p class="flinks"><span class="fn">Vidyavana Online Gurukul</span><i class="d"> · </i><a href="{up}">{W("Home")}</a><i class="d"> · </i><a href="{up}library/">{W("Library")}</a><i class="d"> · </i><a href="{up}about.html">{W("About us")}</a><i class="d"> · </i><a href="{up}institutions.html">{W("For schools")}</a><i class="d"> · </i><a href="{up}privacy.html">{W("Privacy notice")}</a><i class="d"> · </i><a href="{up}terms.html">{W("Terms of use")}</a><i class="d"> · </i><a href="{up}refund.html">{W("Refunds")}</a><i class="d"> · </i><a href="{up}contact.html">{W("Contact us")}</a></p><p class="small">Operated by Brahmi Global Services, Margao, Goa. Lessons are for learning and are prepared carefully from traditional sources. Ayurveda and yoga content is not medical advice.</p></div></footer>
</body>
</html>
'''
    os.makedirs(path, exist_ok=True)
    open(os.path.join(path, 'index.html'), 'w', encoding='utf-8').write(doc)
    URLS.append((path, '0.7' if depth > 1 else '0.8'))

def cta(href, text, sub=''):
    return f'<div class="cta"><a class="btn" href="{href}">{E(text)}</a>{f"<p>{E(sub)}</p>" if sub else ""}</div>'

def ideas_html(ideas):
    return '<div class="ideas">' + ''.join(f'<div><h3>{E(i["t"])}</h3><p>{E(i["b"])}</p></div>' for i in ideas) + '</div>'

NAVW = {'hi': {'Library': 'पुस्तकालय', 'Gita': 'गीता', 'Subjects': 'विषय', 'Stories': 'कथाएँ', 'Festivals': 'त्योहार', 'Tithis': 'तिथि', 'Exams': 'परीक्षाएँ', 'Practice': 'अभ्यास', '✨ Ask Vina': '✨ वीणा से पूछें', 'Open the app': 'ऐप खोलें', 'Share on WhatsApp': 'WhatsApp पर भेजें', 'Home': 'मुखपृष्ठ', 'About us': 'हमारे बारे में', 'For schools': 'विद्यालयों के लिए', 'Privacy notice': 'निजता सूचना', 'Terms of use': 'उपयोग की शर्तें', 'Refunds': 'धन वापसी', 'Contact us': 'संपर्क करें'},
        'mr': {'Library': 'ग्रंथालय', 'Gita': 'गीता', 'Subjects': 'विषय', 'Stories': 'कथा', 'Festivals': 'सण', 'Tithis': 'तिथी', 'Exams': 'परीक्षा', 'Practice': 'सराव', '✨ Ask Vina': '✨ वीणाला विचारा', 'Open the app': 'ॲप उघडा', 'Share on WhatsApp': 'WhatsApp वर पाठवा', 'Home': 'मुखपृष्ठ', 'About us': 'आमच्याविषयी', 'For schools': 'शाळांसाठी', 'Privacy notice': 'गोपनीयता सूचना', 'Terms of use': 'वापराच्या अटी', 'Refunds': 'परतावा', 'Contact us': 'संपर्क'}}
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
    page(f'gita/chapter-{n}/', f'Bhagavad Gita Chapter {n}: {c["en"]} ({c["yoga"]}) – summary, shlokas and meaning',
         clip(f'Bhagavad Gita chapter {n}, {c["en"]}: {c["sum"]} Key shlokas in Sanskrit with meaning, a story for children and simple practices.'),
         [('Home', ''), ('Bhagavad Gita', 'gita/'), (f'Chapter {n}', f'gita/chapter-{n}/')], body, kind='LearningResource')

# ================= 20 subjects, 8 parts each =================
def part(sid, p):
    f = f'content/{sid}.json' if p == 1 else f'content/{sid}-{p}.json'
    return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else None

rows = ''
for sid, s in S.items():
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
    prevk, nextk = upcoming[i - 1][0], upcoming[(i + 1) % len(upcoming)][0]
    body = f"""<article class="lesson">
<p class="eyebrow">{'Solar festival · ' + E(nx['masa']) if v['moment'] == 'sun' else 'Festival · ' + E(v['masa'])}</p>
<h1>{E(v['icon'])} {E(t['t'])} {yr}</h1>
<p class="dv">{E(t['dv'])}</p>
<div class="callout"><p><b>{E(t['t'])} {yr}: {dfmt(nx['date'])}</b></p>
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
<p>Have a question about {E(t['t'])}? <a href="../../#vina">Ask Vina, the free Vidyavana AI ✨</a></p>
<script src="../../js/greet.js?v=5" defer></script><script src="../../js/remind.js?v=2" defer></script><script>document.addEventListener('DOMContentLoaded',function(){{var b=document.getElementById('greetBtn');if(b)b.onclick=function(){{VVGreet.share({{slug:b.dataset.slug,name:b.dataset.name,icon:b.dataset.icon,date:b.dataset.date}},b)}};VVRemind.mount(document.getElementById('remind'))}})</script>
<p class="pn"><a href="../{prevk}/">← {E(FT[prevk]['t'])}</a> · <a href="../">All festivals</a> · <a href="../{nextk}/">{E(FT[nextk]['t'])} →</a></p>
</article>"""
    page(f'festivals/{k}/', title, desc, [('Home', ''), ('Festivals', 'festivals/'), (t['t'], f'festivals/{k}/')], body)
# a small list of coming festival days for the home-page countdown (app.js reads /data/fest-next.json)
_nx = sorted((x['date'], k) for k, v in FD.items() for x in v['dates'])
json.dump([{'s': k, 'n': FT[k]['t'], 'i': FD[k]['icon'], 'd': d} for d, k in _nx], open('data/fest-next.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# the festivals list, in the order they come next
rows = ''.join(f'<li><a href="{k}/"><b>{E(v["icon"])} {E(FT[k]["t"])}</b></a> <span class="note">{dfmt(v["dates"][0]["date"])}</span></li>' for k, v in upcoming)
page('festivals/', 'Hindu Festival Dates and Tithi Timings | Vidyavana',
     'Dates and tithi timings for Gudi Padwa, Ganesh Chaturthi, Navaratri, Diwali, Holi and more, worked out from the panchang for India, with meanings and how each is celebrated.',
     [('Home', ''), ('Festivals', 'festivals/')],
     f"""<article class="lesson"><h1>Festival dates</h1><p>The next date of each festival, worked out from the Sun and Moon the traditional way and checked for six big Indian cities. Tap a festival for its tithi timings, its meaning and how it is celebrated.</p>
<ul class="links">{rows}</ul>
{cta("../#panchang-calendar", "📅 Open the panchang calendar", "Month view with every festival, Purnima, Amavasya and Ekadashi. Print it for your wall.")}</article>""", kind='CollectionPage')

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
for _x, _t in {'gssc-group-c': 'maths, reasoning and English', 'ibps-rrb-oa': 'maths, reasoning and English', 'nabard-grade-a': 'maths, reasoning and English', 'rbi-grade-a': 'maths, reasoning and English', 'rbi-grade-b': 'maths, reasoning and English', 'afcat-1': 'maths, reasoning, English and general knowledge', 'mppsc-sse': 'maths, reasoning and general knowledge', 'uppsc-pcs': 'maths, reasoning and general knowledge', 'mpsc-rajyaseva': 'maths, reasoning and general knowledge', 'wbcs': 'maths, reasoning and general knowledge', 'tnpsc-group-1': 'maths, reasoning and general knowledge', 'tnpsc-group-4': 'maths, reasoning and general knowledge', 'rpsc-ras': 'maths, reasoning and general knowledge', 'kpsc-kas': 'maths, reasoning and general knowledge', 'gpsc-class-1-2': 'maths, reasoning and general knowledge', 'appsc-group-1': 'maths, reasoning and general knowledge', 'appsc-group-2': 'maths, reasoning and general knowledge', 'opsc-ocs': 'maths, reasoning and general knowledge', 'tgpsc-group-1': 'maths, reasoning and general knowledge', 'upsc-cse': 'the maths and reasoning of the CSAT paper, and basic general knowledge', 'nda-cds-1': 'English and general knowledge', 'nda-cds-2': 'English and general knowledge', 'cmat': 'maths, reasoning, English and general knowledge', 'capf-ac': 'maths, reasoning and general knowledge', 'ssc-mts': 'maths, reasoning, English and general knowledge', 'ssc-cpo': 'maths, reasoning, English and general knowledge', 'sbi-po': 'maths, reasoning and English', 'ibps-po': 'maths, reasoning and English', 'rrb-alp': 'maths, reasoning, science and general knowledge', 'cuet-ug': 'the general aptitude test', 'bpsc-72': 'general knowledge, maths and reasoning'}.items():
    PRAC[_x] = ('', 'Practise free', f'For the basics of {_t}. It does not cover the full syllabus of this exam.')
for _x, _k, _s in (('bpsc-72', 'bihar', 'Bihar'), ('appsc-group-1', 'andhra', 'Andhra Pradesh'), ('appsc-group-2', 'andhra', 'Andhra Pradesh'), ('mppsc-sse', 'mp', 'Madhya Pradesh')):
    PRAC[_x] = ('#topic=' + _k, f'Practise {_s} questions', f'40 questions on the history, rivers, people and culture of {_s}, each with a reason, in English, हिन्दी and मराठी. Maths, reasoning and general knowledge are there too. It does not cover the full syllabus of this exam.')
TETS = [x['id'] for x in EX['exams'] if x['cat'] == 'teach']
for q in TETS: PRAC[q] = ('#mock=tet1', 'Take the full Paper 1 mock', '150 questions in the common teacher test pattern, with reasons for every answer. English, Marathi and Hindi language papers are in it. If your language is another one, leave that part out.')
PRAC2 = {'bpsc-72': PRAC['bpsc-72']}; PRAC4 = [('#topic=cddev', 'Child development'), ('#topic=cdlearn', 'How children learn'), ('#topic=cdeval', 'Curriculum and evaluation'), ('#topic=cdincl', 'Inclusive education'), ('#topic=pedlang', 'Teaching English'), ('#topic=pedmath', 'Teaching maths'), ('#topic=pedevs', 'Teaching EVS'), ('#topic=evsfacts', 'EVS facts'), ('#topic=readen', 'English passages'), ('#topic=readmr', 'Marathi passages'), ('#topic=readhi', 'Hindi passages'), ('#topic=edusci', 'Teaching science'), ('#topic=edusoc', 'Teaching social studies'), ('#mock=tet2m', 'Paper 2 mock: Maths and Science') , ('#mock=tet2s', 'Paper 2 mock: Social Studies')]; PRAC3 = {'bpsc-72': ('bihar-budget-schemes/', 'Read the Bihar budget and schemes', 'Budget 2026-27, the Economic Survey and the main state schemes, as questions with answers. The figures are from the Bihar government’s own papers.')}; PRAC['bpsc-72'] = ('#mock=bpsc', 'Take a full BPSC mock test', '150 questions in 2 hours, with choice E and the real marking, in English, हिन्दी and मराठी. You get your marks for each subject. The questions are our own, not past papers.')
KI = {'apply': '📝', 'exam': '✍️', 'notice': '📢', 'admit': '🎫', 'result': '🏁'}
# compact copy for the reminder server and the pages' scripts
json.dump([{'id': x['id'], 'n': x['n'], 'ev': [{k: e[k] for k in ('k', 't', 'd', 'ds', 'm') if k in e} for e in x['ev'] if not e.get('w')]} for x in EX['exams']],
          open('data/exams.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# daily plan for the practice page: dates from exams.json, topics and gaps from content/plan.json
PLN0 = json.load(open('content/plan.json', encoding='utf-8')); PLX = []
for x in EX['exams']:
    p = PLN0['exams'].get(x['id'])
    if not p: continue
    ee = [e for e in x['ev'] if e['k'] == 'exam' and (p.get('mains') or not re.search(r'mains|phase 2', e['t'], re.I))]
    PLX.append({k: v for k, v in {'i': x['id'], 'n': x['n'], 'd': sorted(ev_first(e) for e in ee if (e.get('d') or e.get('ds')) and not e.get('w')), 's': next((ev_days(e) for e in ee if len(ev_days(e)) > 1), []), 'p': p.get('p', '').split(), 'pd': p.get('pd'), 'l2': p.get('l2', '').split(), 'm': next((e['m'] for e in ee if e.get('m')), ''), 't': p['t'].split(), 'k': p.get('k', ''), 'g': p['g'].split()}.items() if v or k in 'dg'})
assert len(PLX) == len(PLN0['exams']) and all(g in PLN0['gaps'] for x in PLX for g in x['g']), 'content/plan.json does not match exams.json'
assert all(sorted(x['pd'].values()) and set(x['pd'].values()) == set(x['d']) for x in PLX if x.get('pd')), 'paper days in plan.json differ from exams.json'
json.dump({'x': PLX, 'g': PLN0['gaps'], 'p': PLN0['papers']}, open('data/plan.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
PLI = {x['i'] for x in PLX}
EXJS = '<script src="../../js/exams.js?v=2" defer></script>'
for x in EX['exams']:
    rows = ''.join(f'<tr data-d="{ev_first(e)}" data-last="{(ev_days(e) or [ev_first(e)])[-1]}"><td>{KI[e["k"]]} {E(e["t"])}</td><td><b>{E(ev_when(e))}</b><span class="xleft"></span></td></tr>' for e in x['ev'])
    first = next((e for e in x['ev'] if not e.get('w')), x['ev'][0]); P = x.get('pat')
    patt = '' if not P else f'''<h2>{E(P['h'])}</h2>
<div class="tw"><table style="width:100%;min-width:0;white-space:normal"><thead><tr><th>Part</th><th>Questions</th><th>Marks</th></tr></thead><tbody>{''.join(f'<tr><td style="white-space:normal">{E(r[0])}</td><td>{r[1]}</td><td>{r[2]}</td></tr>' for r in P['r'])}{f"<tr><td><b>Total</b></td><td><b>{sum(r[1] for r in P['r'])}</b></td><td><b>{sum(r[2] for r in P['r'])}</b></td></tr>" if len(P['r']) > 1 else ''}</tbody></table></div>
<p><b>Time:</b> {E(P['t'])}. <b>Cut for wrong answers:</b> {E(P['neg'])}.{(' ' + E(P['x'])) if P.get('x') else ''}</p>
<p class="note">{'✅ Read in the official ' + E(P['src']) if P['ok'] else '⚠️ As reported by coaching sites'}. The next notice can change it.</p>'''
    title = f'{x["n"]}: Exam Dates and Last Date to Apply | Vidyavana Exam Desk'
    desc = clip(f'{x["n"]} dates: ' + '; '.join(f'{e["t"]} {ev_when(e)}' for e in x['ev'][:3]) + f'. {x["for"]}')
    body = f"""<article class="lesson exam">
<p class="eyebrow">Exam Desk · {E(EX['cats'][x['cat']])}{(' · ' + E(x['st'])) if x.get('st') else ''}</p>
<h1>{E(x['n'])}</h1>
<p class="lead">{E(x['for'])}</p>
<div class="callout"><p class="xnext" data-id="{x['id']}"><b>{KI[first['k']]} {E(first['t'])}: {E(ev_when(first))}</b></p>
<div class="rmb"><a class="btn" href="{E(x['url'])}" target="_blank" rel="noopener">Official website ↗</a><div id="xremind" data-id="{x['id']}" data-name="{E(x['n'])}"></div></div></div>
<h2>Important dates</h2>
<div class="tw"><table class="xt"><thead><tr><th>What</th><th>When</th></tr></thead><tbody>{rows}</tbody></table></div>
{f'<p class="note">ℹ️ {E(x["note"])}</p>' if x.get('note') else ''}
<p class="note">{E(x['chk']) if x.get('chk') else '✅ Seen on the official website' if x['v'] else '⚠️ Reported by news and coaching sites; we have not yet seen it on the official website'} (checked {EXCHK.strftime('%d %B %Y').lstrip('0')}). Conducted by {E(x['by'])}. Source: {E(x['src'])}. Exam bodies sometimes change dates, so always confirm on the <a href="{E(x['url'])}" target="_blank" rel="noopener">official website</a> before you apply or travel.</p>
{patt}
{cta('../../practice/#plan=' + x['id'], '📅 What should I do today?', 'Get a short practice list for each day, based on the days left to this exam and your weak topics. It also tells you what we do not cover. Free, no sign-in.') if x['id'] in PLI else ''}
{cta('../../practice/' + PRAC[x['id']][0], '✍️ ' + PRAC[x['id']][1], PRAC[x['id']][2]) if x['id'] in PRAC else ''}
{'<p><b>More practice for this exam:</b> ' + ' · '.join(f'<a href="../../practice/{z[0]}">{E(z[1])}</a>' for z in (PRAC2.get(x['id']), PRAC3.get(x['id'])) if z) + '</p>' if x['id'] in PRAC2 else ''}
{'<p><b>Practise one part:</b> ' + ' · '.join(f'<a href="../../practice/{a}">{b}</a>' for a, b in PRAC4) + '</p><p><a href="../tet/">Everything for teacher tests in one place →</a></p>' if x['id'] in TETS else ''}
{cta("../../#vina", "✨ Make a study plan with Vina", "Tell Vina your exam and date: she makes a day-by-day plan to the exam, sets practice questions and explains any doubt, even from a photo of your book.")}
<p class="pn"><a href="../">← All exams</a></p>
</article>{EXJS}"""
    page(f'exams/{x["id"]}/', title, desc, [('Home', ''), ('Exam Desk', 'exams/'), (x['n'], f'exams/{x["id"]}/')], body)
# the list, soonest first
def nxt(x): return min(ev_first(e) or '9998' for e in x['ev'])
def dated(x): return any(not e.get('w') for e in x['ev'])
def head(x): return next((e for e in x['ev'] if not e.get('w')), x['ev'][0])
cards = ''.join(f"""<a class="xc" href="{x['id']}/" data-cat="{x['cat']}" data-ev='{E(json.dumps([[e['k'], e['t'], ev_days(e) or [], e.get('m', '')] for e in x['ev']], ensure_ascii=False))}'>
<span class="xcat">{E(EX['cats'][x['cat']])}{(' · ' + E(x['st'])) if x.get('st') else ''}{' · date awaited' if not dated(x) else ' · ✅' if x['v'] else ' · ⚠️ confirm'}</span><b>{E(x['n'])}</b><span class="xnx">{KI[head(x)['k']]} {E(head(x)['t'])}: {E(ev_when(head(x)))}</span></a>""" for x in sorted(EX['exams'], key=nxt))
chips = '<button type="button" data-c="" aria-pressed="true">All</button>' + ''.join(f'<button type="button" data-c="{k}" aria-pressed="false">{E(v)}</button>' for k, v in EX['cats'].items())
page('exams/', 'Exam Calendar 2027: Last Dates and Exam Dates for UPSC, JEE, NEET, GATE, Banks, Railways | Vidyavana',
     clip('Free exam calendar for 2027 with last dates to apply and exam dates for UPSC, JEE Main, NEET, GATE, CUET, banking, railways, defence, SSC and state exams, with official links and phone reminders.'),
     [('Home', ''), ('Exam Desk', 'exams/')],
     f"""<article class="lesson exam"><p class="eyebrow">Exam Desk · free</p><h1>Exam calendar 2027</h1>
<p class="lead">Last dates to apply and exam dates in one place. ✅ means we saw the dates on the official website; ⚠️ means they are reported, so please confirm. “Date awaited” means none is out yet. Tap an exam for every date and a reminder on your phone.</p>
<div class="xchips" role="group" aria-label="Show">{chips}</div>
<p><a href="tet/"><b>🍎 Teacher tests (TET): notes, mocks and dates in one place →</b></a></p>
<div class="xlist" id="xlist">{cards}</div>
<p class="note">Checked on {EXCHK.strftime('%d %B %Y').lstrip('0')}. Dates can change, so always confirm on the official website before you apply or travel. More state exams are being added. Want your state’s exams here? <a href="../contact.html">Tell us</a>.</p>
{cta("../practice/", "✍️ Free exam practice", "In English, हिन्दी and मराठी: maths, reasoning, English and general knowledge, with worked steps, mock tests and a report of your weak topics.")}
{cta("../#vina", "✨ Make a study plan with Vina", "Vina, the free Vidyavana AI, plans your days to the exam, sets practice questions and solves doubts from a photo.")}
</article>{EXJS.replace('../../', '../')}""", kind='CollectionPage')


# ================= Exam practice (js/practice-gen.js, content/practice-bank.txt; run tools/practice-bank.js, tools/practice-lang.js and tools/practice-pages.js first) =================
PP = json.load(open('data/practice-pages.json', encoding='utf-8'))
PASS = json.load(open('data/passages.json', encoding='utf-8'))
def tet_notes(f, h):
    out, key, tab, ul = {}, None, [], []
    def flush():
        nonlocal tab, ul
        if tab: out[key] += '<div class="tw"><table class="xt"><thead><tr>' + ''.join(f'<th>{c}</th>' for c in tab[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in tab[1:]) + '</tbody></table></div>'
        if ul: out[key] += '<ul>' + ''.join(f'<li>{z}</li>' for z in ul) + '</ul>'
        tab, ul = [], []
    B2 = lambda z: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', E(z.strip()))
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
            tab.append([B2(c) for c in l[2:].split('|')]); assert len(tab[-1]) == len(tab[0]), l
        elif l.strip(): raise ValueError(l)
    flush(); return out
TNOTE = tet_notes('content/tet-notes.txt', 'Short notes'); TNOTEH = tet_notes('content/tet-notes.hi.txt', 'छोटे नोट्स'); assert list(TNOTE) == list(TNOTEH)
NB = len(json.load(open('data/practice-bank.json', encoding='utf-8')))
# every practice page exists in English, Hindi and Marathi: practice/<topic>/, practice/hi/<topic>/, practice/mr/<topic>/
PW = {
 'en': {'sec': {'maths': 'Maths', 'reasoning': 'Reasoning', 'english': 'English', 'gk': 'General knowledge', 'state': 'State general knowledge', 'teach': 'Teaching (TET)'}, 'crumb': 'Exam practice', 'home': 'Home', 'ex': 'Example', 'show': 'Show the answer', 'ans': 'Answer', 'rem': 'Remember', 'go': '✍️ Practise this topic', 'worked': 'Worked examples', 'try': '✍️ Now try it yourself',
   'sub1': 'Unlimited new questions. The ones you miss come back later, until you have them.', 'sub2': 'The ones you miss come back later, until you have them.', 'all': 'All practice',
   'tt': lambda n: f'{n}: Practice Questions with Steps | Vidyavana', 'td': lambda n, made: f"Free {n.lower()} questions for competitive exams, with answers explained step by step. " + ('New numbers every time, so you never run out.' if made else 'Short, clear reasons for every answer.'),
   'title': 'Free Exam Practice: Maths, Reasoning, English and GK with Mock Tests | Vidyavana', 'desc': 'Free practice for SSC, railway, bank and state exams. Unlimited maths and reasoning questions with worked steps, timed mock tests, a report of your weak topics, and mistakes that come back until you know them.',
   'eye': 'Exam practice · free, no sign-in', 'h1': 'Practise a little every day', 'lead': 'Maths, reasoning, English and general knowledge for SSC, railway, bank and state exams, and full practice for teacher tests (TET).', 'js': 'Practice needs JavaScript. You can still read the topics below.', 'learn': 'Learn a topic first', 'learnp': 'Short notes and worked examples.', 'how': 'How it works',
   'how1': f'Maths and reasoning questions are made fresh each time, and each answer is worked out by calculation, so you never run out. The {NB} English and general knowledge questions are written by us. The general knowledge topics follow what recent railway and SSC papers asked. Current affairs questions are checked against official pages or at least two sources, and taken out when they go out of date. Full subject papers, such as JEE physics or NEET biology, are not covered yet.',
   'how2': 'When you miss a question, it comes back after 1, 3, 7 and 21 days with new numbers. Testing yourself and spacing it out is one of the best-studied ways to remember.', 'dates': '📅 See exam dates and last dates →'},
 'hi': {'sec': {'maths': 'गणित', 'reasoning': 'तर्कशक्ति (रीज़निंग)', 'english': 'अंग्रेज़ी', 'gk': 'सामान्य ज्ञान', 'state': 'राज्य का सामान्य ज्ञान', 'teach': 'शिक्षण (TET)'}, 'crumb': 'परीक्षा अभ्यास', 'home': 'मुखपृष्ठ', 'ex': 'उदाहरण', 'show': 'उत्तर देखें', 'ans': 'उत्तर', 'rem': 'याद रखें', 'go': '✍️ इस विषय का अभ्यास करें', 'worked': 'हल किए हुए उदाहरण', 'try': '✍️ अब खुद हल करें',
   'sub1': 'नए प्रश्न कभी खत्म नहीं होते। जो छूटते हैं, वे बाद में फिर आते हैं, जब तक आप सीख न लें।', 'sub2': 'जो प्रश्न छूटते हैं, वे बाद में फिर आते हैं, जब तक आप सीख न लें।', 'all': 'सारा अभ्यास',
   'tt': lambda n: f'{n}: प्रश्न और हल सहित उत्तर | विद्यावन', 'td': lambda n, made: f'प्रतियोगी परीक्षाओं के लिए {n} के मुफ़्त प्रश्न, चरण-दर-चरण हल के साथ। ' + ('हर बार नई संख्याएँ, इसलिए प्रश्न कभी खत्म नहीं होते।' if made else 'हर उत्तर का छोटा और साफ़ कारण।'),
   'title': 'मुफ़्त परीक्षा अभ्यास: गणित, रीज़निंग, अंग्रेज़ी, सामान्य ज्ञान और मॉक टेस्ट | विद्यावन', 'desc': 'SSC, रेलवे, बैंक और राज्य परीक्षाओं के लिए हिन्दी में मुफ़्त अभ्यास। चरणों सहित हल, समयबद्ध मॉक टेस्ट, कमज़ोर विषयों की रिपोर्ट, और गलतियाँ जो सीखने तक लौटती रहती हैं।',
   'eye': 'परीक्षा अभ्यास · मुफ़्त, साइन-इन की ज़रूरत नहीं', 'h1': 'रोज़ थोड़ा-थोड़ा अभ्यास', 'lead': 'SSC, रेलवे, बैंक और राज्य परीक्षाओं के लिए गणित, रीज़निंग, अंग्रेज़ी और सामान्य ज्ञान, और शिक्षक पात्रता परीक्षा (TET) का पूरा अभ्यास।', 'js': 'अभ्यास के लिए JavaScript चाहिए। नीचे दिए विषय आप फिर भी पढ़ सकते हैं।', 'learn': 'पहले विषय समझें', 'learnp': 'छोटे नोट्स और हल किए हुए उदाहरण।', 'how': 'यह कैसे काम करता है',
   'how1': f'गणित और रीज़निंग के प्रश्न हर बार नए बनते हैं और हर उत्तर गणना से निकलता है, इसलिए प्रश्न कभी खत्म नहीं होते। अंग्रेज़ी और सामान्य ज्ञान के {NB} प्रश्न हमने लिखे हैं। सामान्य ज्ञान के विषय हाल के रेलवे और SSC प्रश्नपत्रों के अनुसार चुने गए हैं। अंग्रेज़ी के प्रश्न अंग्रेज़ी में ही हैं, जैसे परीक्षा में होते हैं, पर कारण हिन्दी में है। करेंट अफ़ेयर्स का हर प्रश्न आधिकारिक पेज या कम से कम दो स्रोतों से जाँचा जाता है और पुराना होने पर हटा दिया जाता है। पूरे विषय के प्रश्नपत्र, जैसे JEE भौतिकी या NEET जीव विज्ञान, अभी शामिल नहीं हैं।',
   'how2': 'जो प्रश्न छूटता है, वह 1, 3, 7 और 21 दिन बाद नई संख्याओं के साथ लौटता है। खुद को जाँचना और बीच-बीच में दोहराना याद रखने के सबसे परखे हुए तरीकों में से है।', 'dates': '📅 परीक्षा की तारीखें और अंतिम तिथियाँ देखें (अंग्रेज़ी में) →'},
 'mr': {'sec': {'maths': 'गणित', 'reasoning': 'बुद्धिमत्ता चाचणी (रीझनिंग)', 'english': 'इंग्रजी', 'gk': 'सामान्य ज्ञान', 'state': 'राज्याचे सामान्य ज्ञान'}, 'crumb': 'परीक्षा सराव', 'home': 'मुखपृष्ठ', 'ex': 'उदाहरण', 'show': 'उत्तर पाहा', 'ans': 'उत्तर', 'rem': 'लक्षात ठेवा', 'go': '✍️ या विषयाचा सराव करा', 'worked': 'सोडवलेली उदाहरणे', 'try': '✍️ आता स्वतः सोडवा',
   'sub1': 'नवे प्रश्न कधीच संपत नाहीत. चुकलेले प्रश्न तुम्हाला येईपर्यंत पुन्हा येतात.', 'sub2': 'चुकलेले प्रश्न तुम्हाला येईपर्यंत पुन्हा येतात.', 'all': 'सर्व सराव',
   'tt': lambda n: f'{n}: सराव प्रश्न आणि स्पष्टीकरणासह उत्तरे | विद्यावन', 'td': lambda n, made: f'स्पर्धा परीक्षांसाठी मोफत सराव प्रश्न: {n}. प्रत्येक उत्तर पायरी-पायरीने समजावलेले. ' + ('दरवेळी नव्या संख्या, म्हणून प्रश्न कधीच संपत नाहीत.' if made else 'प्रत्येक उत्तराचे थोडक्यात, स्पष्ट कारण.'),
   'title': 'मोफत परीक्षा सराव: गणित, बुद्धिमत्ता, इंग्रजी, सामान्य ज्ञान आणि सराव परीक्षा | विद्यावन', 'desc': 'SSC, रेल्वे, बँक आणि राज्य परीक्षांसाठी मराठीत मोफत सराव. पायऱ्यांसह उत्तरे, वेळ लावून सराव परीक्षा, कच्च्या विषयांचा अहवाल, आणि येईपर्यंत पुन्हा येणाऱ्या चुका.',
   'eye': 'परीक्षा सराव · मोफत, साइन-इनची गरज नाही', 'h1': 'रोज थोडा थोडा सराव', 'lead': 'SSC, रेल्वे, बँक आणि राज्य परीक्षांसाठी गणित, बुद्धिमत्ता, इंग्रजी आणि सामान्य ज्ञान, आणि शिक्षक पात्रता परीक्षेचा (TET) पूर्ण सराव.', 'js': 'सरावासाठी JavaScript लागते. खालचे विषय तुम्ही तरीही वाचू शकता.', 'learn': 'आधी विषय समजून घ्या', 'learnp': 'छोट्या नोंदी आणि सोडवलेली उदाहरणे.', 'how': 'हे कसे चालते',
   'how1': f'गणित आणि बुद्धिमत्तेचे प्रश्न दरवेळी नवे तयार होतात आणि प्रत्येक उत्तर गणनेने काढले जाते, म्हणून प्रश्न कधीच संपत नाहीत. इंग्रजी आणि सामान्य ज्ञानाचे {NB} प्रश्न आम्ही लिहिले आहेत. सामान्य ज्ञानाचे विषय अलीकडच्या रेल्वे आणि SSC प्रश्नपत्रिकांनुसार निवडले आहेत. इंग्रजीचे प्रश्न परीक्षेप्रमाणे इंग्रजीतच आहेत, पण कारण मराठीत आहे. चालू घडामोडींचा प्रत्येक प्रश्न अधिकृत पानावर किंवा किमान दोन स्रोतांत तपासला जातो आणि जुना झाला की काढला जातो. संपूर्ण विषयाच्या प्रश्नपत्रिका, जसे JEE भौतिकशास्त्र किंवा NEET जीवशास्त्र, अजून यात नाहीत.',
   'how2': 'चुकलेला प्रश्न 1, 3, 7 आणि 21 दिवसांनी नव्या संख्यांसह परत येतो. स्वतःला तपासणे आणि अंतराने उजळणी करणे ही लक्षात ठेवण्याची सर्वांत अभ्यासलेली पद्धत आहे.', 'dates': '📅 परीक्षांच्या तारखा आणि शेवटच्या तारखा पाहा (इंग्रजीत) →'},
}
PLN = {'en': 'English', 'hi': 'हिन्दी', 'mr': 'मराठी'}
def pbase(l): return 'practice/' if l == 'en' else f'practice/{l}/'
def plangs(l, up, tail=''):
    return '<nav class="plangs" aria-label="Language">' + ''.join(f'<a href="{up}{pbase(x)}{tail}" lang="{x}" hreflang="{x}"{" aria-current=true" if x == l else ""}>{n}</a>' for x, n in PLN.items()) + '</nav>'
# current affairs to read, by month (content/current-affairs.txt; run tools/current-affairs.js first)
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
         f"""<link rel="stylesheet" href="{'../' * (2 if l == 'en' else 3)}css/practice.css?v=7"><article class="lesson"><p class="eyebrow">{w['crumb']}</p><h1>{c['h1']}</h1>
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
         f"""<link rel="stylesheet" href="{n2}css/practice.css?v=7"><article class="lesson"><p class="eyebrow">{w['crumb']} · {w['sec']['state']}</p><h1>{c['h1']}</h1>
{plangs(l, n2, slug)}
<p class="lead">{c['lead']}</p><div class="rmb"><a class="btn" href="../#topic=biharnow">{c['go']}</a></div>
{sec}
<p id="none" class="callout"{' hidden' if STQ else ''}>{c['none']}</p>
<p class="note">{c['note'].replace('{d}', dd)} <a href="mailto:contact@vidyavanagurukul.in">contact@vidyavanagurukul.in</a></p>
{cta('../#mock=bpsc', c['mock'], c['sub'])}
<p class="pn"><a href="../bihar-gk/">← {c['gk']}</a> · <a href="../">{w['all']}</a></p></article>
{CAJ.replace('})()</script>', ";document.querySelectorAll('[data-g]').forEach(function(e){if(!e.querySelector('[data-u]'))e.remove()});if(!document.querySelector('[data-u]'))document.getElementById('none').hidden=false})()</script>")}""", kind='LearningResource', lang=l, alts=[(q, f'{pbase(q)}{slug}') for q in PW])
for l, w in PW.items():
    up = '../' * (2 if l == 'en' else 3); css = 'css/practice.css?v=7'
    def tx(t): return t if l == 'en' else t['tr'][l]
    QP = PP if l != 'mr' else [t for t in PP if t['sec'] != 'teach']  # the teaching questions are not in Marathi yet
    for i, t in enumerate(QP):
        made = t['sec'] in ('maths', 'reasoning'); x = tx(t); n = x['n']
        def pas(j): # the reading passage goes in front of its first question
            e = x['ex'][j]; k = e.get('p'); z = PASS.get(k) if k and (not j or x['ex'][j - 1].get('p') != k) else None
            return '' if not z else f'<div class="ppass" lang="{z["l"]}"><div{" class=poem" if z["k"] == "poem" else ""}><b>{E(z["n"])}</b>' + ''.join('<p>' + E(v).replace(chr(10), '<br>') + '</p>' for v in z['x'].split('\n\n')) + '</div></div>'
        exs = ''.join(f"""{pas(j)}<div class="pq"><div class="pqh"><span>{w['ex']} {j + 1}</span></div><div class="pqt">{e['q']}</div><ol type="A">{''.join(f'<li>{E(o)}</li>' for o in e['o'])}</ol><details class="prv"><summary>{w['show']}</summary><p>{w['ans']}: <b>{'ABCD'[e['a']]}. {E(e['o'][e['a']])}</b></p><ol>{''.join(f'<li>{z}</li>' for z in e['s'])}</ol></details></div>""" for j, e in enumerate(x['ex']))
        pv, nx2 = QP[i - 1], QP[(i + 1) % len(QP)]
        page(f"{pbase(l)}{t['slug']}/", w['tt'](n), clip(w['td'](n, made)),
             [(w['home'], ''), (w['crumb'], pbase(l)), (n, f"{pbase(l)}{t['slug']}/")],
             f"""<link rel="stylesheet" href="{up}{css}"><article class="lesson"><p class="eyebrow">{w['crumb']} · {w['sec'][t['sec']]}</p><h1>{E(n)}</h1>
{plangs(l, up, t['slug'] + '/') if t['sec'] != 'teach' else re.sub(r'<a [^>]*lang="mr".*?</a>', '', plangs(l, up, t['slug'] + '/'))}
{f'<div class="callout"><p><b>{w["rem"]}</b></p><ul>' + ''.join(f'<li>{z}</li>' for z in x['tips']) + '</ul></div>' if x['tips'] else ''}
<div class="rmb"><a class="btn" href="../#topic={t['k']}">{w['go']}</a></div>
{(TNOTE if l == 'en' else TNOTEH).get(t['k'], '')}
<h2>{w['worked']}</h2>{exs}
{cta(f"../#topic={t['k']}", w['try'], w['sub1'] if made else w['sub2'])}
{f'<p class="note"><a href="../bihar-budget-schemes/">🏛 {STN[l]["h1"]} →</a></p>' if t['k'] == 'bihar' else ''}
<p class="pn"><a href="../{pv['slug']}/">← {E(tx(pv)['n'])}</a> · <a href="../">{w['all']}</a> · <a href="../{nx2['slug']}/">{E(tx(nx2)['n'])} →</a></p></article>""", kind='LearningResource', lang=l, alts=[(q, f"{pbase(q)}{t['slug']}/") for q in PW if t['sec'] != 'teach' or q != 'mr'])
    tl2 = ''.join(f'<h3>{w["sec"][c]}</h3><ul class="links">' + ''.join(f'<li><a href="{t["slug"]}/">{E(tx(t)["n"])}</a></li>' for t in PP if t['sec'] == c) + '</ul>' for c in w['sec'])
    up = '../' * (1 if l == 'en' else 2)
    page(pbase(l), w['title'], clip(w['desc']), [(w['home'], ''), (w['crumb'], pbase(l))],
         f"""<link rel="stylesheet" href="{up}{css}"><article class="lesson"><p class="eyebrow">{w['eye']}</p><h1>{w['h1']}</h1>
<p>{w['lead']}</p>{plangs(l, up)}
<div id="pr"><p class="note">{w['js']}</p></div>
<h2>{w['learn']}</h2><p>{w['learnp']}</p>{tl2}
<p class="note"><a href="current-affairs/">📰 {CAW[l]['h1']} →</a><br><a href="bihar-budget-schemes/">🏛 {STN[l]['h1']} →</a></p>
<h2>{w['how']}</h2><p>{w['how1']}</p>
<p>{w['how2']}</p>
<p><a href="{up}exams/">{w['dates']}</a></p></article>
<script src="{up}js/practice-gen.js?v=4" defer></script>{'' if l == 'en' else f'<script src="{up}js/practice-tr.js?v=3" defer></script><script src="{up}js/practice-{l}.js?v=13" defer></script>'}<script src="{up}js/practice.js?v=15" defer></script>""", kind='CollectionPage', lang=l, alts=[(q, pbase(q)) for q in PW])

# ================= Teacher tests in one place: exams/tet/ =================
TX = [x for x in EX['exams'] if x['cat'] == 'teach']
def tq(k): return sum(1 for q in json.load(open('data/practice-bank.json', encoding='utf-8')) if q['t'] == k)
TSL = {t['k']: t['slug'] for t in PP}
def tl(k, n): return f'<a href="../../practice/#topic={k}">{n}</a>'
def tn(*ks): return ''.join(f'<a class="nte" href="../../practice/{TSL[k]}/#notes">📖 {n}</a>' for k, n in ks)
CDPC = ('Child Development and Pedagogy', 30, [tl('cddev', 'Child development'), tl('cdlearn', 'How children learn'), tl('cdeval', 'Curriculum and evaluation'), tl('cdincl', 'Inclusive education')], tn(('cddev', 'Development'), ('cdlearn', 'Learning'), ('cdeval', 'Evaluation'), ('cdincl', 'Inclusion')))
LANC = ('Two languages', '30 + 30', [tl('readen', 'English passages'), tl('pedlang', 'Teaching English'), tl('readmr', 'मराठी उतारे'), tl('pedmr', 'मराठी अध्यापन'), tl('readhi', 'हिन्दी गद्यांश'), tl('pedhi', 'हिन्दी शिक्षण')], tn(('pedlang', 'Language teaching')))
r1 = [CDPC, LANC, ('Mathematics', 30, [tl('simplify', 'Simplification'), tl('numbers', 'Numbers'), tl('area', 'Area and volume'), tl('data', 'Data'), tl('pedmath', 'Teaching maths')], tn(('pedmath', 'Teaching maths'))), ('Environmental Studies', 30, [tl('evsfacts', 'EVS facts'), tl('pedevs', 'Teaching EVS')], tn(('pedevs', 'Teaching EVS')))]
r2 = [('Maths and Science', 60, [tl('algebra', 'Algebra'), tl('ratio', 'Ratio'), tl('area', 'Area and volume'), tl('science', 'General science'), tl('pedmath', 'Teaching maths'), tl('edusci', 'Teaching science')], tn(('pedmath', 'Teaching maths'), ('edusci', 'Teaching science'))), ('or Social Studies', 60, [tl('history', 'History'), tl('geography', 'Geography'), tl('polity', 'Constitution'), tl('civic', 'Social and political life'), tl('edusoc', 'Teaching social studies')], tn(('edusoc', 'Teaching social studies')))]
def ttab(r): return ''.join(f'<div class="pcard tcard"><b>{a}</b> <small>{b} questions</small><p class="tch">{"".join(c)}</p><p class="tch">{d}</p></div>' for a, b, c, d in r)
NTQ = sum(1 for q in json.load(open('data/practice-bank.json', encoding='utf-8')) if q['s'] == 'teach')
FAQ = [('Which paper should I take?', 'Paper 1 is for teaching Classes 1 to 5. Paper 2 is for Classes 6 to 8. If you want to teach both, take both papers.'),
       ('Is there negative marking?', 'Not in CTET, GTET, TG TET, UPTET or Gujarat TET-I, whose official papers we read. So answer every question, even when you are not sure.'),
       ('What are the pass marks?', 'Usually 60%, which is 90 out of 150, in the general category. Reserved categories need less, and the figure differs from state to state. Your exam’s page here gives it where we have read it.'),
       ('How long is the certificate valid?', 'For life in CTET, GTET, TG TET and UPTET. Passing makes you eligible to apply for a teaching post. It is not a job offer.'),
       ('Are these past papers?', 'No. We wrote the questions, passages and poems ourselves, on the topics in the official syllabus. For past papers, look on the website of your exam board.')]
page('exams/tet/', 'TET 2027: Free Mock Tests, Notes and Dates for CTET, GTET, UPTET and State Teacher Tests | Vidyavana',
     clip(f'Free preparation for teacher eligibility tests: full Paper 1 and Paper 2 mocks, {NTQ} questions with reasons, English, Marathi and Hindi passages, short notes, a daily plan and exam dates. No sign-in.'),
     [('Home', ''), ('Exam Desk', 'exams/'), ('Teacher tests (TET)', 'exams/tet/')],
     f"""<link rel="stylesheet" href="../../css/practice.css?v=7"><article class="lesson exam"><p class="eyebrow">Exam Desk · Teaching · free</p><h1>Teacher tests (TET)</h1>
<p class="lead">Dates, notes, practice, full mocks and a daily plan for teacher eligibility tests across India. Free, no sign-in.</p>
<p class="tch"><a href="../../practice/hi/" lang="hi">हिन्दी में अभ्यास करें</a><a href="../../practice/mr/" lang="mr">मराठीत सराव करा</a></p>
<h2>Pick your exam</h2><div class="xlist" id="xlist">{''.join(f"""<a class="xc" href="../{x['id']}/" data-ev='{E(json.dumps([[e['k'], e['t'], ev_days(e) or [], e.get('m', '')] for e in x['ev']], ensure_ascii=False))}'><span class="xcat">{E(x.get('st') or 'All India')}{' · date awaited' if not dated(x) else ' · ✅' if x['v'] else ' · ⚠️ confirm'}</span><b>{E(x['n'])}</b><span class="xnx">{KI[head(x)['k']]} {E(head(x)['t'])}: {E(ev_when(head(x)))}</span></a>""" for x in sorted(TX, key=nxt))}</div>
<p class="note">Your state is not here? The papers of most states follow the same pattern, so the practice below still helps. <a href="../../contact.html">Tell us which one to add</a>.</p>
<h2>Full mock tests</h2><div class="plist">{''.join(f'<a class="prow" style="text-decoration:none;display:flex;padding:10px 14px" href="../../practice/#mock={k}"><span><b>{n}</b><small>{d}</small></span><i>›</i></a>' for k, n, d in [('tet1', 'Paper 1: Classes 1 to 5', '150 questions · 2½ hours'), ('tet2m', 'Paper 2: Maths and Science', '150 questions · 2½ hours'), ('tet2s', 'Paper 2: Social Studies', '150 questions · 2½ hours'), ('tetcdp', 'Child Development only', '30 questions · 30 minutes')])}</div>
<h2>Paper 1, part by part</h2><p>Tap a topic to practise. 📖 opens the short notes.</p>{ttab(r1)}
<h2>Paper 2, part by part</h2><p>Child Development and the two languages are as in Paper 1. The rest is one of these two.</p>{ttab(r2)}
{cta('../../practice/#plan', '📅 What should I do today?', 'Choose your exam and paper, and get a short list for each day until the exam. Your weak topics come more often.')}
<h2>What we do not have yet</h2><ul><li>Language papers in Konkani, Telugu, Odia, Gujarati, Urdu, Sanskrit and other languages.</li><li>The Child Development and teaching questions in Marathi. They are in English and Hindi.</li><li>State-specific parts, such as current trends in education in Gujarat.</li></ul>
<h2>Common questions</h2>{''.join(f'<details class="prv"><summary>{a}</summary><p>{b}</p></details>' for a, b in FAQ)}
<p class="note">{NTQ} teacher-test questions, all written by Vidyavana. Found a mistake? Write to <a href="mailto:contact@vidyavanagurukul.in">contact@vidyavanagurukul.in</a>.</p>
<p class="pn"><a href="../">← All exams</a> · <a href="../../practice/">All practice</a></p></article><script src="../../js/exams.js?v=2" defer></script>""", kind='CollectionPage')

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

# ================= sitemap =================
core = [('', '1.0'), ('about.html', '0.8'), ('institutions.html', '0.7'), ('contact.html', '0.5'), ('privacy.html', '0.3'), ('terms.html', '0.3'), ('refund.html', '0.3')]
items = core + sorted(set(URLS), key=lambda u: u[0])
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url><loc>{B}{u}</loc><lastmod>{TODAY}</lastmod><priority>{p}</priority></url>\n' for u, p in items) + '</urlset>\n'
open('sitemap.xml', 'w', encoding='utf-8').write(sm)
print('pages:', len(URLS), 'sitemap urls:', len(items))

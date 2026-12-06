F='font-family="DejaVu Sans, Arial, sans-serif"'
def wrap(inner, bg1, bg2):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{bg1}"/><stop offset="1" stop-color="{bg2}"/></linearGradient></defs>
<rect width="800" height="600" fill="url(#bg)"/>{inner}</svg>'''
S={}
# 1 Telegram bot
b=''
b+='<rect x="270" y="50" width="260" height="500" rx="36" fill="#0f172a"/><rect x="284" y="64" width="232" height="472" rx="26" fill="#e2e8f0"/>'
b+=f'<rect x="284" y="64" width="232" height="60" rx="26" fill="#3b82f6"/><rect x="284" y="100" width="232" height="24" fill="#3b82f6"/><circle cx="318" cy="94" r="16" fill="#fff"/><text x="344" y="100" {F} font-size="16" font-weight="700" fill="#fff">Розклад-бот</text>'
msgs=[(300,150,150,'/розклад',False),(300,200,190,'Вівторок: алгебра,',True),(300,226,190,'фізика, інформатика',True),(370,280,130,'/дз фізика',False),(300,330,200,'§12, задачі 3–5',True),(300,356,200,'до четверга ✔',True),(390,410,110,'дякую!',False)]
for x,y,w,t,bot in msgs:
    if bot: b+=f'<rect x="{x}" y="{y-20}" width="{w}" height="30" rx="10" fill="#fff"/><text x="{x+10}" y="{y}" {F} font-size="14" fill="#0f172a">{t}</text>'
    else: b+=f'<rect x="{x}" y="{y-20}" width="{w}" height="30" rx="10" fill="#bfdbfe"/><text x="{x+10}" y="{y}" {F} font-size="14" fill="#1e3a8a">{t}</text>'
b+='<rect x="296" y="486" width="208" height="36" rx="18" fill="#fff"/><circle cx="486" cy="504" r="12" fill="#3b82f6"/>'
b+=f'<text x="60" y="120" {F} font-size="22" font-weight="700" fill="#fff">Python</text><text x="60" y="150" {F} font-size="16" fill="#dbeafe">aiogram · JSON</text>'
b+='<g fill="#fff" opacity=".15"><circle cx="680" cy="140" r="60"/><circle cx="120" cy="470" r="80"/></g>'
S['telegram-bot']=wrap(b,'#1d4ed8','#7c3aed')
# 2 neural leaves
b=''
def leaf(cx,cy,c,rot): return f'<g transform="translate({cx} {cy}) rotate({rot})"><path d="M0 -70 C45 -40 45 40 0 70 C-45 40 -45 -40 0 -70Z" fill="{c}"/><path d="M0 -60 V60" stroke="#064e3b" stroke-width="3"/></g>'
for i,(c,lab,p) in enumerate([('#22c55e','Клен',0.94),('#84cc16','Дуб',0.81),('#16a34a','Липа',0.67)]):
    x=140+i*260
    b+=f'<rect x="{x-100}" y="80" width="200" height="420" rx="20" fill="#0f172a" opacity=".55"/>'+leaf(x,200,c,15*(i-1))
    b+=f'<text x="{x}" y="320" text-anchor="middle" {F} font-size="22" font-weight="700" fill="#fff">{lab}</text>'
    b+=f'<rect x="{x-80}" y="350" width="160" height="14" rx="7" fill="#334155"/><rect x="{x-80}" y="350" width="{160*p:.0f}" height="14" rx="7" fill="#a3e635"/>'
    b+=f'<text x="{x}" y="400" text-anchor="middle" {F} font-size="18" fill="#d9f99d">{int(p*100)}% впевненості</text>'
    b+=f'<text x="{x}" y="460" text-anchor="middle" {F} font-size="13" fill="#94a3b8">Keras · CNN</text>'
S['neural-leaves']=wrap(b,'#064e3b','#1e3a8a')
# 3 platformer pixel
b='<rect y="420" width="800" height="180" fill="#7c2d12"/><rect y="420" width="800" height="24" fill="#16a34a"/>'
for x,y,w in [(120,330,140),(360,260,120),(560,320,160)]:
    b+=f'<rect x="{x}" y="{y}" width="{w}" height="24" fill="#a16207"/><rect x="{x}" y="{y}" width="{w}" height="8" fill="#22c55e"/>'
for x,y in [(160,300),(200,300),(400,230),(600,290),(650,290)]:
    b+=f'<circle cx="{x}" cy="{y}" r="10" fill="#facc15" stroke="#a16207" stroke-width="3"/>'
b+='<g transform="translate(250 360)"><rect width="36" height="44" fill="#ef4444"/><rect x="6" y="-20" width="24" height="22" fill="#fcd34d"/><rect x="20" y="-14" width="5" height="5" fill="#000"/><rect y="44" width="12" height="16" fill="#1e3a8a"/><rect x="24" y="44" width="12" height="16" fill="#1e3a8a"/></g>'
b+='<g transform="translate(470 392)"><rect width="40" height="28" rx="10" fill="#7e22ce"/><rect x="8" y="6" width="6" height="6" fill="#fff"/><rect x="26" y="6" width="6" height="6" fill="#fff"/></g>'
b+='<g fill="#fff" opacity=".9"><ellipse cx="150" cy="110" rx="60" ry="22"/><ellipse cx="560" cy="80" rx="80" ry="26"/></g>'
b+=f'<text x="30" y="50" {F} font-size="22" font-weight="700" fill="#fff">★ 1250   ♥♥♥</text><text x="770" y="50" text-anchor="end" {F} font-size="20" fill="#fff">Рівень 3</text>'
S['platformer']=wrap(b,'#38bdf8','#a5f3fc')
# 4 class site
b='<rect x="80" y="60" width="640" height="480" rx="18" fill="#fff"/><rect x="80" y="60" width="640" height="44" rx="18" fill="#e2e8f0"/><rect x="80" y="86" width="640" height="18" fill="#e2e8f0"/>'
b+='<g fill="#f87171"><circle cx="110" cy="82" r="7"/></g><circle cx="132" cy="82" r="7" fill="#fbbf24"/><circle cx="154" cy="82" r="7" fill="#34d399"/><rect x="190" y="72" width="420" height="20" rx="10" fill="#fff"/>'
b+=f'<text x="205" y="87" {F} font-size="12" fill="#64748b">8-b-class.netlify.app</text>'
b+='<rect x="80" y="104" width="640" height="150" fill="#6366f1"/>'
b+=f'<text x="120" y="170" {F} font-size="34" font-weight="700" fill="#fff">8-Б клас</text><text x="120" y="205" {F} font-size="16" fill="#e0e7ff">Новини · Розклад · Галерея</text>'
for i,c in enumerate(['#fde68a','#bbf7d0','#fbcfe8']):
    x=120+i*200
    b+=f'<rect x="{x}" y="285" width="170" height="110" rx="12" fill="{c}"/><rect x="{x}" y="410" width="150" height="12" rx="6" fill="#cbd5e1"/><rect x="{x}" y="432" width="110" height="12" rx="6" fill="#e2e8f0"/>'
b+='<rect x="120" y="475" width="140" height="36" rx="10" fill="#6366f1"/>'
S['class-site']=wrap(b,'#0ea5e9','#6366f1')
# 5 ai comic
b='<rect x="50" y="50" width="700" height="500" rx="10" fill="#fff"/>'
panels=[(70,70,320,220,'#fde68a'),(410,70,320,220,'#c7d2fe'),(70,310,660,220,'#fbcfe8')]
for x,y,w,h,c in panels: b+=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" stroke="#0f172a" stroke-width="5"/>'
b+='<circle cx="180" cy="200" r="50" fill="#fb923c"/><circle cx="165" cy="190" r="7" fill="#0f172a"/><circle cx="198" cy="190" r="7" fill="#0f172a"/><path d="M160 215q20 15 40 0" stroke="#0f172a" stroke-width="4" fill="none"/>'
b+=f'<path d="M250 95h120v50h-80l-20 20v-20h-20z" fill="#fff" stroke="#0f172a" stroke-width="3"/><text x="262" y="126" {F} font-size="16" font-weight="700" fill="#0f172a">Привіт, ШІ!</text>'
b+='<rect x="520" y="150" width="100" height="90" rx="14" fill="#64748b"/><circle cx="550" cy="190" r="10" fill="#38bdf8"/><circle cx="590" cy="190" r="10" fill="#38bdf8"/><rect x="565" y="125" width="10" height="25" fill="#64748b"/><circle cx="570" cy="122" r="8" fill="#f43f5e"/>'
b+=f'<path d="M430 95h150v50h-110l-20 20v-20h-20z" fill="#fff" stroke="#0f172a" stroke-width="3"/><text x="442" y="126" {F} font-size="15" font-weight="700" fill="#0f172a">Намалюємо?</text>'
b+='<g fill="#0f172a"><polygon points="300,500 360,380 420,500"/></g><circle cx="560" cy="400" r="40" fill="#facc15"/><g stroke="#facc15" stroke-width="6"><path d="M560 340v-16M620 400h16M600 360l12-12"/></g>'
b+=f'<text x="110" y="370" {F} font-size="26" font-weight="700" fill="#be185d">БУМ! Готово!</text>'
S['ai-comic']=wrap(b,'#f472b6','#a855f7')
# 6 app prototype
b='<g fill="#334155" opacity=".6">'+''.join(f'<circle cx="{x}" cy="{y}" r="1.5"/>' for x in range(20,800,30) for y in range(20,600,30))+'</g>'
for i,(x,c) in enumerate([(90,'#4f46e5'),(320,'#0d9488'),(550,'#db2777')]):
    b+=f'<rect x="{x}" y="90" width="170" height="340" rx="22" fill="#fff"/><rect x="{x}" y="90" width="170" height="90" rx="22" fill="{c}"/><rect x="{x}" y="150" width="170" height="30" fill="{c}"/>'
    b+=f'<rect x="{x+16}" y="200" width="138" height="50" rx="10" fill="#f1f5f9"/><rect x="{x+16}" y="262" width="138" height="50" rx="10" fill="#f1f5f9"/><rect x="{x+16}" y="372" width="138" height="38" rx="19" fill="{c}"/>'
    b+=f'<text x="{x}" y="75" {F} font-size="14" fill="#cbd5e1">Екран {i+1}</text>'
b+='<path d="M262 260h52M492 260h52" stroke="#38bdf8" stroke-width="3" marker-end="url(#a)"/><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="#38bdf8"/></marker></defs>'
b+=f'<text x="90" y="500" {F} font-size="22" font-weight="700" fill="#fff">Еко-трекер: прототип у Figma</text>'
S['app-prototype']=wrap(b,'#0f172a','#1e293b')
for k,v in S.items(): open(f'{k}.svg','w').write(v)

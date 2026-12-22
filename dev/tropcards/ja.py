import json,re,glob
base="/mnt/project-files/Moved chats/TropVerse website ideas-cc71e572/"
R={}; 
for f in glob.glob('/tmp/dict/_langle_ja/package/entries/*.json'):
    for k,v in json.load(open(f)).items():
        R.setdefault(k,[]).append(v)
SP={}
for f in glob.glob('/tmp/dict/_langle_ja/package/spellings/*.json'):
    SP.update(json.load(open(f)))
EN={}
for f in glob.glob('/tmp/dict/_langle_ja-en/package/dict-*.json'): EN.update(json.load(open(f)))
K={}
def add(row,ro):
    for a,b in zip(row,ro.split()): K[a]=b
add('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん','a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa o n')
add('がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ','ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po')
def romaji(s):
    s=''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s); o=''; i=0;gem=False
    small={'ゃ':'ya','ゅ':'yu','ょ':'yo','ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o'}
    while i<len(s):
        c=s[i]
        if c=='っ': gem=True;i+=1;continue
        if c=='ー': o+='-';i+=1;continue
        r=K.get(c,c)
        if i+1<len(s) and s[i+1] in small:
            v=small[s[i+1]]
            if v[0]=='y': r=(r[:-1]+(v[1:] if r in('shi','chi','ji') else v))
            else: r=r[:-1]+v
            i+=1
        if gem: r=('t' if r.startswith('ch') else r[0])+r; gem=False
        o+=r;i+=1
    return o
def n(s):
    s=s.lower().replace("'",'').replace(' ','').replace('…','')
    for a,b in {'ā':'a','ī':'i','ū':'u','ē':'e','ō':'o'}.items(): s=s.replace(a,b)
    return re.sub('[^a-z]','',s)
def nk(s):
    s=romaji(s).replace('-','')
    s=re.sub('ou|oo','o',s); s=s.replace('uu','u').replace('aa','a').replace('ee','e')
    return re.sub('[^a-z]','',s)
stop=set('to a an the of or be in on at for'.split())
def toks(s): return {w for w in re.findall('[a-z]+',s.lower()) if w not in stop}
import sys
m=0
for l in open(base+'cards/Japanese 500.txt',encoding='utf8'):
    l=l.strip()
    if not l: continue
    w,r,b=[x.strip() for x in l.split('|')]
    kana,ro=(r.split(' / ')+[None])[:2] if ' / ' in r else (w,r)
    if re.search('[一-龯]',kana): print('KANJI-NOKANA',l)
    a,bb=n(ro),nk(kana)
    if a!=bb and a.replace('oo','o')!=bb and a!=bb.replace('ha','wa') : print('ROMAJI',l,bb)
    # macron check
    w0=w.strip('〜？…')
    rd=[]
    x=R.get(w0) or ([SP[w0]] if w0 in SP else None)
    s=json.dumps(x,ensure_ascii=False) if x else ''
    if not x: print('NODICT',l); continue
    m+=1
    kh=kana.strip('…？')
    kat=''.join(chr(ord(c)+0x60) if 'ぁ'<=c<='ゖ' else c for c in kh)
    if kh!=w0 and '"'+kh+'"' not in s: print('READING',l,s[:200])
    e=json.dumps(EN.get(w0,''),ensure_ascii=False)
    if not toks(b)&toks(e): print('GLOSS',l,e[:220])
print(m)

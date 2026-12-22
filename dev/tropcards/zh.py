import json,re,unicodedata
base="/mnt/project-files/Moved chats/TropVerse website ideas-cc71e572/"
D={}
for e in json.load(open('/tmp/dict/cedict-json/package/cedict.json')): D.setdefault(e['simplified'],[]).append((e['pinyin'],e['english']))
T={'\u0304':'1','\u0301':'2','\u030c':'3','\u0300':'4'}
def flat(p):  # -> letters, tones sequence
    s=unicodedata.normalize('NFD',p.lower()); out='';t=''
    for ch in s:
        if ch in T: t+=T[ch]
        elif ch=='\u0308': out=out[:-1]+'v'
        elif ch.isalpha(): out+=ch
    return out,t
def cflat(p):
    p=p.lower().replace('u:','v'); return re.sub('[^a-z]','',p), re.sub('[^1-4]','',p), re.sub('[^1-5]','',p)
stop=set('to a an the of or be in on at for (in) sth sb one'.split())
def toks(s): return {w for w in re.findall('[a-z]+',s.lower()) if w not in stop}
for fn in ["cards/Mandarin 500.txt","Mandarin essentials.txt"]:
    print('##',fn); n=0
    for l in open(base+fn,encoding='utf8'):
        l=l.strip()
        if not l: continue
        w,r,b=[x.strip() for x in l.split('|')]
        if w not in D: print('NODICT',l); continue
        L,t=flat(r)
        c=[cflat(p) for p,_ in D[w]]
        ok=any(L==x and t==y for x,y,_ in c)
        if not ok: print('PINYIN',l,'=>',[p for p,_ in D[w]])
        g=set().union(*[toks(' '.join(e)) for p,e in D[w]])
        if not toks(b)&g: print('GLOSS',l,'=>',[e[:5] for p,e in D[w]])
        n+=1
    print(n,'in dict')

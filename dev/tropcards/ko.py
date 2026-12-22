import json,re,glob,csv
base="/mnt/project-files/Moved chats/TropVerse website ideas-cc71e572/"
EN={}
for f in glob.glob('/tmp/dict/_langle_ko-en/package/dict-*.json'): EN.update(json.load(open(f)))
KD={}
for row in csv.reader(open('/tmp/dict/kengdic.tsv',encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE):
    if len(row)>3: KD.setdefault(row[1],[]).append(row[3])
L='g kk n d tt r m b pp s ss  j jj ch k t p h'.split(' ')
V='a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' ')
T=' k k k n n n t l k m l l l p l m p p t t ng t t k t p t'.split(' ')
JT=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
link={'ㄱ':'g','ㄲ':'kk','ㄳ':'ks','ㄴ':'n','ㄵ':'nj','ㄶ':'n','ㄷ':'d','ㄹ':'r','ㄺ':'lg','ㄻ':'lm','ㄼ':'lb','ㅀ':'r','ㅁ':'m','ㅂ':'b','ㅄ':'ps','ㅅ':'s','ㅆ':'ss','ㅇ':'ng','ㅈ':'j','ㅊ':'ch','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':''}
def rom(w):
    S=[]
    for c in w:
        if '가'<=c<='힣':
            k=ord(c)-0xAC00; S.append([k//588,k%588//28,k%28])
        else: S.append(c)
    o=''
    for i,s in enumerate(S):
        if isinstance(s,str): o+=s; continue
        nx=S[i+1] if i+1<len(S) and not isinstance(S[i+1],str) else None
        pv=S[i-1] if i and not isinstance(S[i-1],str) else None
        ini=L[s[0]]
        if pv:
            pt=JT[pv[2]]; pr=T[pv[2]]
            if s[0]==11 and pt and pt!='ㅇ': ini='' # moved in coda
            if ini=='n' and pr=='l': ini='l'
            if ini=='r' and pr=='l': ini='l'
            if ini=='r' and pr in('m','ng'): ini='n'
            if ini=='r' and pr in('k','p','t'): ini='n'
            if ini in 'gdj' and ini and pt in('ㅎ','ㄶ','ㅀ'): ini={'g':'k','d':'t','j':'ch'}[ini]
            if ini=='h' and pr in('k','t','p') : ini=''
        o+=ini+V[s[1]]
        t=JT[s[2]]
        if t:
            c=T[s[2]]
            if nx:
                ni=nx[0]
                if ni==11: c=link[t]
                elif ni==18 and c in('k','p','t'): c={'k':'k','p':'p','t':'ch' if t in 'ㅈㄵ' else 't'}[c]
                elif ni in(2,6): c={'k':'ng','p':'m','t':'n'}.get(c,c)
                elif ni==5: c={'k':'ng','p':'m','t':'n','n':'l'}.get(c,c)
                elif t in('ㅎ','ㄶ','ㅀ') and ni in(0,3,12): c={'ㅎ':'','ㄶ':'n','ㅀ':'l'}[t]
                elif ni==2 and c=='l': c='l'
            o+=c
    return o
stop=set('to a an the of or be in on at for'.split())
def toks(s): return {w for w in re.findall('[a-z]+',s.lower()) if w not in stop}
nn=lambda s:re.sub('[^a-z]','',s.lower())
m=0
for l in open(base+'cards/Korean 500.txt',encoding='utf8'):
    l=l.strip()
    if not l: continue
    w,r,b=[x.strip() for x in l.split('|')]
    if nn(rom(w))!=nn(r): print('ROM',l,'=>',rom(w))
    w0=w.strip('?…')
    e=json.dumps(EN.get(w0,''),ensure_ascii=False)+' '.join(KD.get(w0,[]))
    if w0 not in EN and w0 not in KD: print('NODICT',l); continue
    m+=1
    if not toks(b)&toks(e): print('GLOSS',l,e[:200])
print(m)

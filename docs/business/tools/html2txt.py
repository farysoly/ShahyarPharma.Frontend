import sys,re
from bs4 import BeautifulSoup
html=open(sys.argv[1],encoding='utf8').read()
s=BeautifulSoup(html,'html.parser')
for t in s(['style','script','svg']): t.decompose()
root=s.find(id='flow') or s.body
out=[]
def txt(e): return re.sub(r'\s+',' ',e.get_text(' ',strip=True))
def walk(e):
    for c in e.children:
        if getattr(c,'name',None) is None: continue
        n=c.name; cl=' '.join(c.get('class',[]))
        if n=='table':
            hs=[txt(x) for x in c.find_all('th')]
            out.append('TABLE: '+' | '.join(hs))
            for tr in c.find('tbody').find_all('tr') if c.find('tbody') else []:
                out.append('  - '+' | '.join(txt(td) for td in tr.find_all('td')))
        elif n in('h1','h2','h3','h4'): out.append('\n'+'#'*int(n[1])+' '+txt(c))
        elif n=='p': out.append(txt(c))
        elif n=='ul': 
            for li in c.find_all('li'): out.append('* '+txt(li))
        elif 'stg' in cl or 'chx' in cl or 'prt' in cl or 'sp' in cl.split(): out.append('\n### '+txt(c))
        elif n=='div' and ('io' in cl.split() or 'ctls' in cl.split()):
            for d in c.find_all('div',recursive=False): out.append('   > '+txt(d))
        elif n=='div' and ('aside' in cl): out.append('NOTE: '+txt(c))
        elif n=='figure': out.append('FIG: '+txt(c))
        elif n in('div','section'): 
            if c.find(['table','p','h2','h3','h4','ul','div']) : walk(c)
            else: out.append(txt(c))
        else: out.append(txt(c))
walk(root)
open(sys.argv[2],'w').write('\n'.join(out))
print(len(out))

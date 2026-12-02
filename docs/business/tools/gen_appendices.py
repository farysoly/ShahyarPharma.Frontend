#!/usr/bin/env python3
"""Regenerates the machine-derived appendices of the Shahyar Pharma master spec.
Run:  python3 /workspace/shahyar-notes/tools/gen_appendices.py
Inputs : flowchart v4 (numbering.py, graph.py, content.py), URS html -> req.txt (html2txt.py)
Outputs: spec/A1-*.md  spec/A2-*.md  spec/A3-*.md  and spec/04b-process-flow-table.md
Facts only: nothing here is written by hand; edit the sources, then re-run."""
import sys, re, json, subprocess, os
FL='/workspace/shahyar-flowchart'
V=sys.argv[1] if len(sys.argv)>1 else 'v4'
sys.path.insert(0,f'{FL}/{V}')
from graph import NODES,EDGES,OUT,IN
from numbering import NUM,ORDER
import content as C
try:
    from numbering import NUM3
except Exception: NUM3={}
OUTD='/workspace/shahyar-notes/spec'
def tok(s): return re.sub(r'⟦(\w+)⟧',lambda m:f'#{NUM[m.group(1)]}',s or '')
def first(s,n=260):
    s=tok(s); parts=re.split(r'(?<=[.؟!])\s',s); out=''
    for p in parts:
        out=(out+' '+p).strip()
        if len(out)>=70: break
    return out if len(out)<=n else out[:n].rsplit(' ',1)[0]+'…'
# groups (v4 numbering) derived from the v3 report groups by node id
G=[('1','برنامه‌ریزی و محاسبهٔ نیاز مواد','f0','f1 b0 b1 b2'.split()),
   ('2','خرید و تأمین مواد','b3','c1 c2 c3 c4 c5 c6'.split()),
   ('3','بازرسی ورودی و تصمیم IPQC دربارهٔ مواد ردشده','c7','c8 IA c9 c10 pb qd c17 c18 c19 c20 c21'.split()),
   ('4','قرنطینه، نمونه‌برداری و آزمون QC مواد','c11','c12 c13 c14 c15 c16 c22 c23'.split()),
   ('5','انبار مواد اولیه و تحویل به تولید','b4','b5 r1 rq r2 rb r3 rx W b6 wl r4 b7 r5 b8 b9 b10 r6 r7'.split()),
   ('6','ساخت و کنترل حین تولید (IPC و IPQC)','b11','b12 b13 b14 IB rs rd b15 b16 b17 b18 b19 b20 b21 b22'.split()),
   ('7','آزمون QC محصول بالک و روال OOS','b23','b24 b25 b26 b27 IC b28 b29 b30 b31 b32'.split()),
   ('8','بسته‌بندی و تکمیل سوابق بچ','b33','b34 b35 b36'.split()),
   ('9','قرنطینهٔ محصول نهایی، QC نهایی، آزادسازی QA و گزارش‌های Yield/ضایعات','fg1','b37 b38 b40 b41 b41r b42 fg2 fy fw'.split()),
   ('10','خروج از انبار محصول نهایی، فروش و توزیع','fg3','fg4 fg4n fg5 fg6 s1'.split()),
   ('11','گزارش مدیریتی و بازخورد به دورهٔ بعد','s2',['pd'])]
GROUP={}
for gi,(g,t,a,rest) in enumerate(G):
    for c in [a]+rest: GROUP[c]=(g,t)
assert set(GROUP)==set(ORDER),(set(ORDER)-set(GROUP),set(GROUP)-set(ORDER))
# sanity: groups contiguous in numbering
cur=None;seen=[]
for c in ORDER:
    g=GROUP[c][0]
    if g!=cur: seen.append(g); cur=g
assert len(seen)==len(set(seen)),f'groups not contiguous {seen}'
def outs(c):
    return '؛ '.join((f'«{l}» ← ' if l else '')+f'#{NUM[b]}' for b,l in OUT[c]) or 'پایان شاخه'
# ---------- section-4 table
L=['# بخش ۴ب — جدول کامل مراحل فلوچارت (%s)'%V,'','> تولیدشده خودکار از فلوچارت %s توسط `tools/gen_appendices.py`؛ دست نخورد، منبع را عوض کنید و دوباره اجرا کنید. ستون «شرح یک‌خطی» اولین جمله‌های شرح مرحله است؛ متن کامل در پیوست A2.'%(V,),'> شمارهٔ هر مرحله همان شمارهٔ روی فلوچارت است و در این سند به شکل `#N` نوشته می‌شود.','']
cur=None
for c in ORDER:
    g,gt=GROUP[c]
    if g!=cur:
        nums=[NUM[x] for x in ORDER if GROUP[x][0]==g]
        L+=['',f'### گروه {g} — {gt}  (مراحل #{min(nums)} تا #{max(nums)})','',
            '| # | نام روی فلوچارت | نوع | واحد مسئول | خروجی(ها) → مرحلهٔ بعد | شرح یک‌خطی |','|---|---|---|---|---|---|']
        cur=g
    n=NODES[c]; name=n['main']+(f' — {n["sub"]}' if n['sub'] else '')
    typ='تصمیم' if n['dec'] else 'مرحله'
    L.append(f"| {n['n']} | {name} | {typ} | {C.S[c]['u']} | {outs(c)} | {first(C.S[c]['d'])} |".replace('\n',' '))
open(f'{OUTD}/04b-process-flow-table.md','w').write('\n'.join(L)+'\n')
# ---------- v3 -> v4 map
M=['# پیوست A4 — نگاشت شمارهٔ مراحل فلوچارت v3 ← v4','','> تولیدشده خودکار. v3 نسخهٔ تحویل‌شده به Farzad (۹۶ مرحله) و v4 نسخهٔ اصلاح‌شده با نظر تحلیلگر (۲۰۲۶-۱۱-۲۸) است. ردیف‌های «جدید»: صدور لیبل توزین، گزارش راندمان (Yield)، گزارش ضایعات.','','| شمارهٔ v4 | شمارهٔ v3 | شناسهٔ جعبه در drawio | نام |','|---|---|---|---|']
for c in ORDER:
    M.append(f"| {NUM[c]} | {NUM3.get(c,'— (جدید)')} | `{c}` | {NODES[c]['main']} |")
open(f'{OUTD}/A4-flow-v3-v4-map.md','w').write('\n'.join(M)+'\n')
# ---------- A2 flow detail
A=['# پیوست A2 — شرح کامل مرحله‌به‌مرحلهٔ فلوچارت (نسخهٔ %s)'%V,'',
   '> تولیدشده خودکار از `shahyar-flowchart/%s/content.py` و `graph.py`. «⟦…⟧» به شمارهٔ مرحله تبدیل شده است. این بخش متن گزارش شناخت فلوچارت است و مرجع هر مرحله است.'%V,
   '> قالب هر مرحله: واحد مسئول · شرح · ورودی · خروجی/سوابق · کنترل‌ها · مسیرهای بعدی.','']
for c in ORDER:
    n=NODES[c];s=C.S[c]
    A+=[f"## #{n['n']} — {n['main']}"+(f"  ({n['sub']})" if n['sub'] else ''),
        f"- **نوع:** {'تصمیم' if n['dec'] else 'مرحله'} · **شناسهٔ جعبه:** `{c}` · **گروه:** {GROUP[c][0]} — {GROUP[c][1]}",
        f"- **واحد مسئول:** {s['u']}",
        f"- **شرح:** {tok(s['d'])}",
        f"- **ورودی:** {tok(s['i'])}",
        f"- **خروجی/سوابق:** {tok(s['o'])}",
        f"- **کنترل‌ها:** {tok(s['k'])}",
        f"- **مسیر بعدی:** {outs(c)}",
        f"- **مراحل قبلی:** "+('، '.join((f'#{NUM[a]}'+(f' («{l}»)' if l else '')) for a,l in IN[c] if a in NUM) or '—'),'']
open(f'{OUTD}/A2-flow-step-detail.md','w').write('\n'.join(A))
# ---------- A1 requirements catalogue
R=json.load(open('/workspace/shahyar-notes/work/frs_u.json'))
mod={'MDM':'اطلاعات پایه','PLN':'پیش‌بینی و برنامهٔ تولید','MRP':'MRP','PUR':'خرید','RCV':'رسید','QC':'کنترل کیفیت','INV':'انبار مواد','DSP':'توزین','PRD':'دستور تولید و eBMR','IPC':'کنترل حین تولید','PKG':'بسته‌بندی','QA':'آزادسازی Batch','FGW':'انبار محصول نهایی','SAL':'فروش','DST':'توزیع','MNT':'تجهیزات و کالیبراسیون','FAC':'تأسیسات','QMS':'سیستم کیفیت','RPT':'گزارش و ردیابی','GEN':'عمومی','SEC':'امنیت','NFR':'غیرکارکردی','BR':'قواعد کسب‌وکار'}
from collections import OrderedDict
grp=OrderedDict()
for r in R:
    k=r['id'].split('-')[1] if not r['id'].startswith('BR') else 'BR'
    k=k if k in mod else k
    grp.setdefault(r['id'].split('-')[0]+('-'+r['id'].split('-')[1] if r['id'].split('-')[0] in('FR','SEC','NFR') else ''),[]).append(r)
Q=['# پیوست A1 — فهرست کامل نیازمندی‌های گزارش شناخت (URS v0.9.1)','',
   '> تولیدشده خودکار از `shahyar-pharma-requirements/requirements.html` (ساخته‌شده از `src/*.py`). شمار یکتا: **%d** (FR/SEC/NFR = %d، BR = %d).'%(len(R),sum(1 for r in R if not r['id'].startswith('BR')),sum(1 for r in R if r['id'].startswith('BR'))),
   '> ستون «مبدأ URS» شمارهٔ مرحله و قدم در **خود گزارش شناخت** است (الف/ب/ج و قدم ۱ تا ۱۵۶) و **نه** شمارهٔ فلوچارت. نگاشت نیازمندی ← شمارهٔ فلوچارت v4 هنوز ساخته نشده (سؤال باز Q-09).',
   '> اولویت: ضروری/مهم/مطلوب. فاز ۱ هسته، ۲ تکمیل، ۳ توسعه، «آینده» خارج از دامنه (فصل ۱۳ URS).','']
for k,rows in grp.items():
    code=k.split('-')[-1] if '-' in k else k
    FULL={'SEC-FRM':'گاوصندوق فرمول','SEC-ACC':'حساب و دسترسی','SEC-AUD':'Audit Trail','SEC-SIG':'امضای الکترونیک','SEC-DI':'یکپارچگی داده و زمان','SEC-BCK':'پشتیبان‌گیری','SEC-CYB':'امنیت سایبری','SEC-CSV':'صحه‌گذاری (CSV)','NFR-LOC':'بومی‌سازی (فارسی/RTL)','NFR-PRF':'کارایی','NFR-AVL':'دسترس‌پذیری','NFR-USE':'مرورگر و کاربری','NFR-MNT':'نگهداشت‌پذیری و معماری'}
    Q+=[f'## {k} — {FULL.get(k, mod.get(code,code))}  ({len(rows)})','','| شناسه | سیستم باید | اولویت و فاز | مبدأ URS |','|---|---|---|---|']
    for r in rows:
        org=(f"{r['stage']} · قدم {r['step']}" if r['stage'] and r['step'] else (r['stage'] or '—'))
        Q.append(f"| {r['id']} | {r['text'].replace('|','/')} | {r['pp']} | {org} |")
    Q.append('')
open(f'{OUTD}/A1-requirements-catalogue.md','w').write('\n'.join(Q))
# ---------- A3 URS step index
S=json.load(open('/workspace/shahyar-notes/work/ursteps.json'))
T=['# پیوست A3 — فهرست ۱۵۶ قدم گزارش شناخت (URS v0.9.1)','',
   '> تولیدشده خودکار. شمارهٔ قدم‌های این فهرست **غیر از** شمارهٔ فلوچارت (۱ تا ۹۹) است؛ فلوچارت v4 کلیدِ اتصال نیازمندی‌ها و صفحه‌هاست (اصل ۲-۴). ردیف‌هایی که «مسئول» ندارند، قدم‌های تفصیلی (عمیق) هستند که مسئولشان در متن گزارش آمده است.','']
for st,title,steps in S:
    T+=[f'## مرحلهٔ {st} — {title.split(" فاز ")[0].split(" داخل دامنه")[0].split(" بخشی")[0]}','','| قدم | عنوان | مسئول |','|---|---|---|']
    for a,b,c_ in steps:
        T.append(f"| {a} | {b} | {'' if c_=='deep' else c_} |")
    T.append('')
open(f'{OUTD}/A3-urs-step-index.md','w').write('\n'.join(T))
print('ok',len(ORDER),'steps; reqs',len(R))

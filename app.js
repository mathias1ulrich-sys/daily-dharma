
const COLS=[
 {k:'mn',n:'Majjhima Nikāya',s:'Mittlere Lehrreden',c:152,p:'Sutta Piṭaka, 2. Nikāya'},
 {k:'dn',n:'Dīgha Nikāya',s:'Lange Lehrreden',c:34,p:'Sutta Piṭaka, 1. Nikāya'},
 {k:'sn',n:'Saṃyutta Nikāya',s:'Nach Themen geordnete Lehrreden',c:1937,p:'Sutta Piṭaka, 3. Nikāya'},
 {k:'an',n:'Aṅguttara Nikāya',s:'Nach Zahlen geordnet, Einerreihe bis Elferreihe',c:2033,p:'Sutta Piṭaka, 4. Nikāya'},
 {k:'dhp',n:'Dhammapada',s:'Verse vom Pfad der Lehre, 423 Verse in Kapiteln',c:26,p:'Khuddaka Nikāya, Buch 2 von 15'},
 {k:'kp',n:'Khuddakapāṭha',s:'Kleine Lesung: Zuflucht, Regeln, Güte, Segen',c:9,p:'Khuddaka Nikāya, Buch 1 von 15'},
 {k:'snp',n:'Suttanipāta',s:'Verslehrreden, teils sehr alt',c:73,p:'Khuddaka Nikāya, Buch 5 von 15'},
 {k:'ud',n:'Udāna',s:'Innige Sprüche mit Rahmengeschichte',c:80,p:'Khuddaka Nikāya, Buch 3 von 15'},
 {k:'iti',n:'Itivuttaka',s:'So wurde es gesagt',c:112,p:'Khuddaka Nikāya, Buch 4 von 15'},
 {k:'thag',n:'Theragāthā',s:'Strophen der Mönche',c:264,p:'Khuddaka Nikāya, Buch 8 von 15'},
 {k:'thig',n:'Therīgāthā',s:'Strophen der Nonnen',c:73,p:'Khuddaka Nikāya, Buch 9 von 15'}
];
const TOTAL={texte:'4.793',woerter:'1,5 Millionen'};
const SECT=[{n:'Lehrreden',ks:['mn','dn','sn','an']},{n:'Verse und Kurztexte',ks:['dhp','kp','snp','ud','iti','thag','thig']}];
const PATHS=[
 {n:'Einstieg',d:'Zuflucht, erste Verse, Güte und die erste Lehrrede.',ids:['kp1','dhp1','an3.65','mn61','snp1.8','an8.54','an5.57','mn19','sn56.11']},
 {n:'Kernlehre',d:'Vier Edle Wahrheiten, abhängiges Entstehen, Nicht-Selbst.',ids:['sn56.11','mn9','sn12.1','sn12.2','sn12.20','sn12.15','sn22.59','sn22.95','sn35.28','mn38']},
 {n:'Meditation und Achtsamkeit',d:'Atem, Körper, Gedanken und der Pfeil des Schmerzes.',ids:['mn20','mn62','mn118','sn54.13','mn10','sn47.42','sn36.6','mn119','mn117']},
 {n:'Ethik und Alltag',d:'Für Laien: Rede, Beruf, Geld, Familie, Taten.',ids:['an5.198','an5.177','an4.62','an8.54','an5.41','an4.55','snp2.4','dn31','mn41','mn135']},
 {n:'Gleichnisse',d:'Kobra, Säge, Termitenhügel, Schaumklumpen und andere Bilder.',ids:['mn22','mn63','mn21','mn23','mn29','mn7','sn22.95','sn35.238','sn12.65','an3.100','ud6.4']},
 {n:'Trost und Tod',d:'Vergänglichkeit, Alter, Krankheit und Abschied.',ids:['an5.57','an6.19','snp3.8','dhp146','sn15.3','ud5.2','sn36.6','sn22.1','sn55.54','mn143','thag1.20']},
 {n:'Lebensgeschichte des Buddha',d:'Von der Geburt bis zum Erlöschen, in zeitlicher Folge. DN 16 ist sehr lang.',ids:['mn123','mn26','mn36','mn4','ud1.1','ud1.2','ud1.3','sn6.1','sn56.11','ud6.1','dn16']}
];
const byK=Object.fromEntries(COLS.map(c=>[c.k,c]));
let META={counts:{},names:{}};
const cache={};
const ID=/^[a-z]+[0-9][0-9.\-]*$/,DAY=/^\d{4}-\d{2}-\d{2}$/,isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x),str=(x,n)=>typeof x==='string'?x.slice(0,n):'';
function sane(d){
  const o={};if(!isO(d))return o;
  o.read={};if(isO(d.read))for(const k of Object.keys(d.read))if(ID.test(k)&&typeof d.read[k]==='string'&&DAY.test(d.read[k]))o.read[k]=d.read[k];
  o.min={};if(isO(d.min))for(const k of Object.keys(d.min))if(ID.test(k)&&Number.isFinite(d.min[k])&&d.min[k]>=0&&d.min[k]<1e4)o.min[k]=d.min[k];
  o.saved=(Array.isArray(d.saved)?d.saved:[]).filter(x=>isO(x)&&typeof x.key==='string'&&typeof x.id==='string'&&ID.test(x.id)&&Array.isArray(x.lines)&&x.lines.length&&x.lines.every(l=>typeof l==='string')).slice(0,2000).map(x=>({key:str(x.key,300),id:x.id,first:str(x.first,40),ref:str(x.ref,200),title:str(x.title,300),lines:x.lines.slice(0,300).map(l=>l.slice(0,2000)),note:str(x.note,5000),at:DAY.test(x.at)?x.at:''}));
  o.days=(Array.isArray(d.days)?d.days:[]).filter(x=>typeof x==='string'&&DAY.test(x)).slice(-5000);
  if(typeof d.size==='number'&&isFinite(d.size))o.size=Math.max(.8,Math.min(1.6,d.size));
  if(typeof d.cbg==='string'&&/^[a-z]{1,12}$/.test(d.cbg))o.cbg=d.cbg;
  if(typeof d.cfmt==='string'&&/^[a-z]{1,12}$/.test(d.cfmt))o.cfmt=d.cfmt;
  o.last=isO(d.last)&&typeof d.last.id==='string'&&ID.test(d.last.id)?{id:d.last.id,frac:Math.max(0,Math.min(1,+d.last.frac||0))}:null;
  if(typeof d.consent==='string'&&/^[0-9TZ:.+\- v]{1,40}$/.test(d.consent))o.consent=d.consent;
  if(Number.isFinite(d.ts))o.ts=d.ts;
  return o;
}
let S={read:{},min:{},saved:[],last:null,days:[],size:1};
try{const r=localStorage.getItem('dhammatag-v1');if(r){const j=JSON.parse(r);S=Object.assign(S,sane(j));if(typeof j.syncUid==='string'&&/^[0-9a-f-]{36}$/.test(j.syncUid))S.syncUid=j.syncUid}}catch(e){}
function saveLocal(){try{localStorage.setItem('dhammatag-v1',JSON.stringify(S))}catch(e){}}
function persist(){S.ts=Date.now();saveLocal();if(typeof schedPush==='function')schedPush()}
function persistQuiet(){saveLocal()}
const $=s=>document.querySelector(s);
const view=$('#view');
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',1800)}
async function col(k){
  if(cache[k])return cache[k];
  const r=await fetch(''+k+'.json');
  if(!r.ok)throw new Error('Laden fehlgeschlagen');
  const a=await r.json();
  const map=new Map(a.map((t,i)=>{t.i=i;return [t.id,t]}));
  return cache[k]={a,map};
}
const slug=id=>id.replace(/\./g,'-d-');
const unslug=s=>s.replace(/-d-/g,'.');
const kOf=id=>{const m=String(id).match(/^[a-z]+/);return m?m[0]:''};
const gl=g=>Array.isArray(g)?g:[g.h];
const keyOf2=(id,g)=>id+'#'+g[0].slice(0,40);
const mins=t=>Math.max(1,Math.round((t.w||0)/200));
function lowStart(g){const s=g.slice(1).map(x=>x.replace(/^[„‚“‘"'(…\s]+/,''));return s.filter(x=>/^\p{Ll}/u.test(x)).length/Math.max(1,s.length)}
function isLines(g,k){
  if(k==='dhp'||k==='thag'||k==='thig')return true;
  const avg=g.reduce((n,x)=>n+x.length,0)/g.length;
  if(g.length>=3){if(avg>=64)return false;return lowStart(g)>=(k==='snp'||k==='kp'?0.2:0.34)}
  if(g.length===2)return avg<80&&lowStart(g)>=0.5;
  return false;
}
function dhpStart(t){const m=t.l.match(/(\d+)/);return m?+m[1]:1}
function refOf(t,gi){
  if(kOf(t.id)==='dhp')return 'Dhp '+(dhpStart(t)+gi);
  const n=t.g.slice(0,gi+1).filter(x=>Array.isArray(x)).length;
  return t.l+', Abschnitt '+n;
}
function dayNo(){const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
function todayStr(){const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function streak(){
  const set=new Set(S.days);let n=0;const d=new Date();
  const f=x=>new Date(x.getTime()-x.getTimezoneOffset()*6e4).toISOString().slice(0,10);
  if(!set.has(f(d)))d.setDate(d.getDate()-1);
  while(set.has(f(d))){n++;d.setDate(d.getDate()-1)}
  return n;
}
function isSaved(key){return S.saved.some(x=>x.key===key)}
function toggleSave(item){
  const i=S.saved.findIndex(x=>x.key===item.key);
  if(i>=0){S.saved.splice(i,1);toast('Entfernt')}else{item.at=todayStr();item.note='';S.saved.unshift(item);toast('Gespeichert')}
  persist();
}
async function copyText(txt,ok){
  try{await navigator.clipboard.writeText(txt);toast(ok||'Kopiert')}catch(e){toast('Kopieren nicht möglich, bitte markieren')}
}
function shareText(lines,ref){return lines.join('\n')+'\n'+ref+' (Übers. Sabbamitta, SuttaCentral)'}
function markRead(t){
  S.read[t.id]=todayStr();S.min[t.id]=mins(t);
  if(!S.days.includes(todayStr()))S.days.push(todayStr());persist();
}
function unmarkRead(id){delete S.read[id];delete S.min[id];persist()}
function pctRead(k){
  const n=Object.keys(S.read).filter(id=>kOf(id)===k).length;
  const c=META.counts[k]||byK[k].c;
  return {n,c,p:Math.min(100,Math.round(n/c*100))};
}
const totalMin=()=>Object.values(S.min).reduce((a,b)=>a+(Number.isFinite(b)?b:0),0);

/* ---------- Heute ---------- */
const NAMEN=/Buddha|Brahman|Mönch|Nonne|Asket|Māra|Atula|Yama|Gotama|Erwachte|Vollendete/;
async function vHeute(){
  view.innerHTML='<div class="empty">Lädt …</div>';
  const {a}=await col('dhp');
  const pool=[];
  a.forEach(t=>t.g.forEach((g,gi)=>{
    const nr=dhpStart(t)+gi,txt=g.join(' '),w=txt.split(/\s+/).length;
    if(nr<383&&w>=12&&w<=45&&!NAMEN.test(txt))pool.push({t,gi,g});
  }));
  /* Kapitelweise Rotation: aufeinanderfolgende Tage liegen nie im selben Kapitel, ein Kapitel kehrt erst nach einem ganzen Durchlauf wieder */
  const chs=a.map(t=>pool.filter(x=>x.t===t)).filter(x=>x.length);
  const nC=chs.length,dn=dayNo(),gcd=(x,y)=>y?gcd(y,x%y):x;
  let kk=Math.max(2,Math.round(nC*.382));while(gcd(kk,nC)!==1)kk++;
  const chap=chs[(dn*kk)%nC],v=chap[Math.floor(dn/nC)%chap.length];
  const ref=refOf(v.t,v.gi),key=keyOf2(v.t.id,v.g);
  const stk=streak();
  let last='';
  if(S.last&&S.last.id){
    const lt=await col(kOf(S.last.id)).then(c=>c.map.get(S.last.id)).catch(()=>null);
    if(lt)last=`<button class="item card" data-open="${esc(lt.id)}"><div class="main"><div class="eyebrow">Weiterlesen</div><div class="name">${esc(lt.l)}, ${esc(lt.t.split(' · ').pop())}</div><div class="bar"><i style="width:${Math.round((S.last.frac||0)*100)}%"></i></div></div><span aria-hidden="true">→</span></button>`;
  }
  view.innerHTML=`<div class="stack">
   <div class="hd"><svg class="wheel" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="4" fill="currentColor"/><path d="M20 3v13M20 24v13M3 20h13M24 20h13M8 8l9 9M23 23l9 9M32 8l-9 9M17 23l-9 9"/></svg><div><div class="eyebrow">${new Date().toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</div><h1 class="title">Vers des Tages</h1></div></div>
   <div class="card verse-card"><div class="verse">${v.g.map(esc).join('<br>')}</div><div class="ref">${esc(ref)}, ${esc(v.t.t.split(' · ')[1]||'')}</div>
     <div class="vrow"><button class="heart" id="hv" aria-pressed="${isSaved(key)}" aria-label="Vers speichern">${isSaved(key)?'♥':'♡'}</button><button class="btn" id="cv">Kopieren</button><button class="btn" id="iv">Als Bild</button></div><button class="btn pri vread" data-open="${esc(v.t.id)}">Kapitel lesen</button></div>
   ${last}
   <button class="item card" data-go="bibliothek"><div class="main"><div class="name">Bibliothek</div><div class="sub">Vier große Sammlungen und sieben Khuddaka-Bücher, dazu Lesepfade</div></div><span aria-hidden="true">→</span></button>
   <button class="item card" data-go="einfuehrung"><div class="main"><div class="name">Woher stammen die Texte?</div><div class="sub">Die drei Körbe, die Sammlungen, die Zeitleiste</div></div><span aria-hidden="true">→</span></button>
   <div class="stats"><div class="stat"><b>${Object.keys(S.read).length}</b><span>Texte gelesen</span></div><div class="stat"><b>${totalMin()}</b><span>Minuten gelesen</span></div><div class="stat"><b>${stk}</b><span>Tage in Folge</span></div></div>
   <p class="note">Der Vers des Tages wechselt täglich und kommt jeden Tag aus einem anderen Kapitel des Dhammapada. Verse mit Eigennamen und das Brahmanen-Kapitel am Ende sind ausgenommen. Fortschritt und Lieblingsverse bleiben auf diesem Gerät gespeichert. Mit einem <a href="#gespeichert">Konto</a> stehen sie auch auf anderen Geräten bereit.</p>
   <p class="note"><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a></p>
  </div>`;
  $('#hv').onclick=e=>{toggleSave({key,id:v.t.id,first:v.g[0].slice(0,40),ref,lines:v.g,title:v.t.t});const on=isSaved(key);e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'♥':'♡'};
  $('#cv').onclick=()=>copyText(shareText(v.g,ref));
  $('#iv').onclick=()=>openCard(v.g,ref);
}

/* ---------- Bibliothek ---------- */
function vBib(){
  const row=c=>{const p=pctRead(c.k);return `<button class="item" data-col="${c.k}"><div class="main"><div class="name">${esc(c.n)}</div><div class="sub">${esc(c.s)} · ${p.c} ${c.k==='dhp'?'Kapitel':'Texte'}</div><div class="bar"><i style="width:${p.p}%"></i></div></div><div class="sub" style="text-align:right;font-variant-numeric:tabular-nums">${p.n}<br>gelesen</div></button>`};
  view.innerHTML=`<div class="stack"><div><div class="eyebrow">Deutsche Übersetzung von Anagarika Sabbamitta</div><h1 class="title">Bibliothek</h1></div>
  <div class="card verse-card lead"><p><b>Hier liegt der Sutta Piṭaka auf Deutsch.</b> Dīgha, Majjhima, Saṃyutta und Aṅguttara mit allen Gruppen, dazu sieben Bücher des Khuddaka Nikāya: ${TOTAL.texte} Texte mit rund ${TOTAL.woerter} Wörtern.</p><p>Nicht enthalten sind die Ordensregeln (Vinaya), die Systematik (Abhidhamma) und acht weitere Khuddaka-Bücher. Die Lesepfade weiter unten sind nur Wegweiser durch dieselben Sammlungen.</p><button class="btn" data-go="einfuehrung">Woher die Texte stammen →</button></div>
  ${SECT.map(sc=>`<div class="sect">${sc.n}</div><div class="list">${sc.ks.map(k=>row(byK[k])).join('')}</div>`).join('')}
  <div class="sect">Lesepfade</div>
  <div class="list">${PATHS.map((p,i)=>`<button class="item" data-pfad="${i}"><div class="main"><div class="name">${esc(p.n)}</div><div class="sub">${esc(p.d)}</div></div><div class="sub" style="text-align:right">${p.ids.length} Texte</div></button>`).join('')}</div>
  <p class="note" style="margin-top:-6px">Eine Auswahl, kein Lehrplan. Alles darin steht auch in den Sammlungen oben.</p>
  <p class="note">Quelle: SuttaCentral (bilara-data), Lizenz CC0. Die Übersetzung ist modern und frei formuliert, Fachbegriffe sind oft anders wiedergegeben als in wörtlichen Fassungen. Zum Beispiel steht in Dhp 1 "Absicht" für das Pāli mano, meist mit "Geist" übersetzt. Auf jeder Leseseite führt ein Link zum Pāli-Text und zu den Parallelen auf SuttaCentral.</p></div>`;
}
let colState={q:'',n:150};
async function vCol(k){
  const c=byK[k];
  view.innerHTML='<div class="empty">Lädt …</div>';
  let data;try{data=await col(k)}catch(e){view.innerHTML='<div class="empty">Die Texte konnten nicht geladen werden. Bitte Seite neu laden.</div>';return}
  const grouped=k==='sn'||k==='an';
  const draw=()=>{
    const q=colState.q.trim().toLowerCase();
    let arr=data.a;
    if(q)arr=arr.filter(t=>t.l.toLowerCase().includes(q)||t.t.toLowerCase().includes(q)||t.g.some(g=>gl(g).join(' ').toLowerCase().includes(q)));
    const shown=arr.slice(0,colState.n);
    let prev='',h='';
    shown.forEach(t=>{
      if(grouped&&!q&&t.grp!==prev){prev=t.grp;h+=`<div class="gh">${k==='sn'?'SN':'AN'} ${t.grp.replace(/\D/g,'')} · ${esc((META.names||{})[t.grp]||'')}</div>`}
      h+=`<button class="item" data-open="${esc(t.id)}"><span class="chk ${S.read[t.id]?'on':''}">${S.read[t.id]?'✓':''}</span><div class="main"><div class="name">${esc(t.l)}</div><div class="sub">${esc(t.t)} · ${mins(t)} Min.</div></div></button>`;
    });
    $('#clist').innerHTML=shown.length?h:'<div class="empty">Nichts gefunden.</div>';
    $('#cmore').style.display=arr.length>shown.length?'block':'none';
    $('#cmore').textContent=`Mehr anzeigen (${arr.length-shown.length} weitere)`;
  };
  const p=pctRead(k);
  view.innerHTML=`<div class="stack"><div><button class="btn" data-go="bibliothek" style="margin-bottom:12px">← Bibliothek</button><div class="eyebrow">${esc(c.p)}</div><h1 class="title">${esc(c.n)}</h1><p class="note" style="margin:10px 0 0">${esc(c.s)}. <a href="#einfuehrung">Woher stammt dieser Text?</a></p><div class="bar"><i style="width:${p.p}%"></i></div><div class="note" style="margin-top:6px">${p.n} von ${p.c} gelesen</div></div>
  <input type="search" id="cq" placeholder="Titel, Nummer oder Stichwort suchen" value="${esc(colState.q)}" aria-label="Suchen">
  <div class="list" id="clist"></div><button class="btn more" id="cmore"></button></div>`;
  $('#cq').oninput=e=>{colState.q=e.target.value;colState.n=150;draw()};
  $('#cmore').onclick=()=>{colState.n+=200;draw()};
  draw();
}


/* ---------- Einführung ---------- */
function vEinf(){
  const T=(t,on)=>`<span class="tag${on?' on':''}">${t}</span>`;
  const IN=T('In der App',1),OUT=T('Nicht in der App');
  const st=(n,d,tg)=>`<div class="st"><div class="sh"><div class="name">${n}</div>${tg?`<div class="tg">${tg}</div>`:''}</div><div class="sub">${d}</div></div>`;
  const ti=(w,tg,b)=>`<div class="ti"><div class="when">${w}</div><div>${T(tg)}</div><p>${b}</p></div>`;
  const kh=[
   ['Khuddakapāṭha','Kleine Lesung','spät',1],['Dhammapada','Verse vom Pfad','früh',1],['Udāna','Innige Sprüche','früh',1],['Itivuttaka','So wurde es gesagt','früh',1],
   ['Suttanipāta','Verslehrreden','früh',1],['Vimānavatthu','Geschichten von Himmelspalästen','spät',0],['Petavatthu','Geschichten von Hungergeistern','spät',0],
   ['Theragāthā','Strophen der Mönche','früh',1],['Therīgāthā','Strophen der Nonnen','früh',1],['Jātaka','Geburtsgeschichten','früh',0],['Niddesa','Auslegung zum Suttanipāta','spät',0],
   ['Paṭisambhidāmagga','Weg der Unterscheidungen','spät',0],['Apadāna','Lebensgeschichten von Heiligen','spät',0],['Buddhavaṃsa','Chronik der Buddhas','spät',0],['Cariyāpiṭaka','Korb des Wandels','spät',0]
  ];
  view.innerHTML=`<div class="stack einf">
  <div><button class="btn" data-go="bibliothek" style="margin-bottom:12px">← Bibliothek</button><div class="eyebrow">Einführung</div><h1 class="title">Woher die Texte stammen</h1></div>
  <div class="card verse-card lead"><p><b>Kurz gesagt.</b> Die Texte der App gehören zum Sutta Piṭaka, dem Korb der Lehrreden im Pāli-Kanon der Theravāda-Tradition. Nach der Überlieferung wurden sie nach dem Tod des Buddha mündlich weitergegeben und im 1. Jahrhundert v. Chr. auf Sri Lanka zum ersten Mal aufgeschrieben.</p><p>Wie viel davon auf den Buddha selbst zurückgeht, ist unter Fachleuten umstritten. Diese Seite trennt deshalb Überlieferung von Quellenlage.</p></div>

  <div class="sect">Die drei Körbe</div>
  <div class="list">
   ${st('Vinaya Piṭaka','Ordensregeln für Mönche und Nonnen, jeweils mit der Geschichte, warum der Buddha die Regel gab. Drei Teile: Suttavibhaṅga, Khandhaka, Parivāra.',OUT)}
   ${st('Sutta Piṭaka','Die Lehrreden und Verse. Der größte Korb, in fünf Sammlungen (Nikāyas) gegliedert.',IN)}
   ${st('Abhidhamma Piṭaka','Systematische Erklärung der Lehre, vor allem des Geistes. Sieben Bücher. Nach K. R. Norman jünger als der übrige Kanon.',OUT)}
  </div>

  <div class="sect">Der Sutta Piṭaka</div>
  <div class="list">
   ${st('Dīgha Nikāya','34 lange Lehrreden',IN)}
   ${st('Majjhima Nikāya','152 mittlere Lehrreden',IN)}
   ${st('Saṃyutta Nikāya','Nach Themen und Personen geordnet, 56 Gruppen',IN)}
   ${st('Aṅguttara Nikāya','Nach Zahlen geordnet, von der Einerreihe bis zur Elferreihe',IN)}
   ${st('Khuddaka Nikāya','Die „kleine Sammlung“: Prosa und Verse unterschiedlichen Alters. 15 Bücher in der thailändischen und sri-lankischen Ausgabe, 18 in der birmanischen. Sieben davon stehen in der App.',T('Teilweise',1))}
  </div>

  <div class="sect">Die Bücher des Khuddaka</div>
  <p class="note" style="margin:-4px 0 0">„Früh“ und „spät“ folgt der Zweiteilung von Oliver Abeynayake. Sie ist grob und gilt für ganze Bücher, nicht für jeden einzelnen Text darin.</p>
  <div class="list">
   ${kh.map(k=>st(k[0],k[1],T(k[2])+(k[3]?IN:OUT))).join('')}
   ${st('Nettipakaraṇa, Peṭakopadesa, Milindapañha','Nur in der birmanischen Ausgabe als Khuddaka-Bücher gezählt, sonst nachkanonisch.',OUT)}
  </div>
  <p class="note">Dhammapada und Suttanipāta gelten vielen als Teil der ältesten Schicht des Kanons, enthalten aber wenig ausdrücklich Lehrmäßiges. Auch das Suttanipāta ist nicht einheitlich alt.</p>

  <div class="sect">Zeitleiste</div>
  <div class="tl">
   ${ti('5. Jh. v. Chr.','Überlieferung','Der Buddha lehrt im Gangesraum. Die Theravāda-Tradition rechnet die mündliche Weitergabe der Lehre ab dieser Zeit. Sein genaues Datum ist umstritten.')}
   ${ti('Kurz nach seinem Tod','Überlieferung','Erstes Konzil in Rājagaha, drei Monate nach dem Parinibbāna. Ānanda trägt die Lehrreden vor, Upāli die Ordensregeln. Ob es so stattfand, lässt sich nicht belegen.')}
   ${ti('4. und 3. Jh. v. Chr.','Forschung','Die Gemeinschaft spaltet sich in Schulen. Material, das mehrere Schulen teilen, stammt nach Ansicht vieler Forschender aus der Zeit davor. König Aśoka (304 bis 232 v. Chr.) nennt in einer Inschrift Texte, die damals offenbar schon feststanden. Der Abhidhamma beginnt um 300 v. Chr.')}
   ${ti('1. Jh. v. Chr.','Überlieferung','Niederschrift auf Sri Lanka, nach der Tradition unter König Vaṭṭagāmaṇī am Alu Vihāra, frühestens 29 bis 17 v. Chr. Das Datum beruht auf einer kurzen Stelle in Dīpavaṃsa und Mahāvaṃsa. Das Aufschreiben geschah wohl schrittweise, mündliche Überlieferung lief weiter.')}
   ${ti('4. bis 6. Jh. n. Chr.','Quellenlage','Buddhaghosa und andere verfassen Kommentare (Aṭṭhakathā) zu fast dem ganzen Kanon. Sein Visuddhimagga fasst die Theravāda-Auslegung zusammen. Der sri-lankische Kanon wird im 5. oder 6. Jh. stark überarbeitet.')}
   ${ti('Danach','Quellenlage','Subkommentare (Ṭīkā) folgen. Die ältesten Pāli-Handschriften des Kanons stammen aus dem späten 15. Jh., dazu ein Fragment aus Nepal (8. oder 9. Jh.) und Blätter aus Burma (5. bis 6. Jh.).')}
  </div>

  <div class="sect">Wie sicher ist das?</div>
  <div class="list">
   ${st('Vorsektiererischer Kern','Viele Forschende ordnen das Material, das mehrere frühe Schulen teilen, der Zeit vor der Spaltung im 4. oder 3. Jh. v. Chr. zu.')}
   ${st('Nah am Buddha','Richard Gombrich hält die Hauptlehren für so stimmig, dass eine Person dahinterstehen dürfte. Bhikkhu Sujato und Bhikkhu Brahmali sehen große Teile schon zu seinen Lebzeiten entstanden. Beide sind Mönche und Verfechter der Echtheit, ihre Position ist nicht Konsens.')}
   ${st('Skeptisch','Ronald Davidson zweifelt, dass viel vom überlieferten Wortlaut vom historischen Buddha stammt. Gregory Schopen sieht sichere Belege für den Inhalt des Kanons erst im 5. und 6. Jh. n. Chr.')}
  </div>
  <p class="note">Die App bezieht dazu keine Position. Sie zeigt die Texte so, wie die Theravāda-Tradition sie überliefert.</p>

  <div class="sect">Außerhalb des Pāli-Kanons</div>
  <div class="list">
   ${st('Chinesische Āgamas','Parallelen zu den Nikāyas, aus anderen Schulen überliefert. Das Saṃyukta-āgama wurde 435 bis 436 n. Chr. ins Chinesische übersetzt (Analayo).',OUT)}
   ${st('Mahāyāna-Sūtras','Gehören zu einer späteren Textschicht mit eigener Überlieferung.',OUT)}
  </div>

  <div class="sect">Text und Übersetzung</div>
  <p class="note" style="margin:-4px 0 0">Pāli-Text: Mahāsaṅgīti-Ausgabe (Burmesische Sechste Synode). Deutsche Übersetzung: Anagarika Sabbamitta, veröffentlicht auf SuttaCentral unter CC0. Die Übersetzung ist modern formuliert und weicht bei Fachbegriffen von wörtlichen Fassungen ab. Auf jeder Leseseite führt ein Link zum Pāli-Text.</p>

  <div class="sect">Quellen dieser Seite</div>
  <ul class="srcl note">
   <li><a href="https://en.wikipedia.org/wiki/Pali_canon" target="_blank" rel="noopener">Pāli Canon, Wikipedia</a> (Körbe, Konzil, Niederschrift, Forschungspositionen, Kommentare)</li>
   <li><a href="https://en.wikipedia.org/wiki/Khuddaka_Nik%C4%81ya" target="_blank" rel="noopener">Khuddaka Nikāya, Wikipedia</a> (15 und 18 Bücher, Abeynayake)</li>
   <li><a href="https://en.wikipedia.org/wiki/Sutta_Nipata" target="_blank" rel="noopener">Sutta Nipāta, Wikipedia</a></li>
   <li><a href="https://sc-voice.github.io/sc-voice/en/500-intro-de" target="_blank" rel="noopener">Anagarika Sabbamitta, Einführung zur deutschen Übersetzung</a></li>
   <li><a href="https://www.buddhismuskunde.uni-hamburg.de/pdf/5-personen/analayo/atembetrachtung.pdf" target="_blank" rel="noopener">Analayo, Saṃyukta-āgama (Universität Hamburg)</a></li>
  </ul>
  </div>`;
}

/* ---------- Pfade ---------- */
async function vPfad(i){
  const p=PATHS[i];if(!p){location.hash='bibliothek';return}
  view.innerHTML='<div class="empty">Lädt …</div>';
  const ks=[...new Set(p.ids.map(kOf))];
  let ds;try{ds=await Promise.all(ks.map(col))}catch(e){view.innerHTML='<div class="empty">Die Texte konnten nicht geladen werden.</div>';return}
  const m=Object.fromEntries(ks.map((k,j)=>[k,ds[j]]));
  const items=p.ids.map(id=>m[kOf(id)].map.get(id)).filter(Boolean);
  const tot=items.reduce((a,t)=>a+mins(t),0);
  const done=items.filter(t=>S.read[t.id]).length;
  view.innerHTML=`<div class="stack"><div><button class="btn" data-go="bibliothek" style="margin-bottom:12px">← Bibliothek</button><div class="eyebrow">Lesepfad</div><h1 class="title">${esc(p.n)}</h1><p class="note" style="margin:8px 0 0">${esc(p.d)} Etwa ${tot} Minuten, ${done} von ${items.length} gelesen.</p></div>
  <div class="list">${items.map((t,j)=>`<button class="item" data-open="${esc(t.id)}" data-path="${i}:${j}"><span class="chk ${S.read[t.id]?'on':''}">${S.read[t.id]?'✓':''}</span><div class="main"><div class="name">${esc(t.l)}</div><div class="sub">${esc(t.t.split(' · ').pop())} · ${mins(t)} Min.</div></div></button>`).join('')}</div>
  <p class="note">Eine Auswahl, kein Lehrplan. Texte über Tod und Krankheit stehen im Pfad "Trost und Tod".</p></div>`;
}

/* ---------- Gespeichert ---------- */
function vSaved(){
  const tools=`<div id="acct" class="card"></div><div class="card"><div class="row" style="flex-wrap:wrap"><button class="btn" id="exp">Daten kopieren</button><button class="btn" id="imp">Daten einfügen</button></div><div id="impbox" style="display:none"><textarea id="impta" rows="4" placeholder="Kopierte Daten hier einfügen"></textarea><button class="btn pri" id="impgo" style="margin-top:10px">Übernehmen</button></div><p class="note" style="margin:10px 0 0">Ohne Konto liegt alles nur in diesem Browser. Mit „Daten kopieren“ holst du es auf ein anderes Gerät.</p></div>`;
  if(!S.saved.length){view.innerHTML=`<div class="stack"><h1 class="title">Gespeichert</h1><div class="empty">Noch keine Lieblingsverse.<br>Tippe beim Lesen auf das Herz neben einem Vers oder Abschnitt.</div>${tools}</div>`}
  else view.innerHTML=`<div class="stack"><div><div class="eyebrow">${S.saved.length} gespeichert</div><h1 class="title">Gespeichert</h1></div>${S.saved.map((s,i)=>`<div class="card"><div class="verse ${s.lines.length>6||s.lines.join('').length>260?'prose':''}">${s.lines.map(esc).join('<br>')}</div><div class="ref">${esc(s.ref)}, ${esc((s.title||'').split(' · ').pop())}</div><textarea data-note="${i}" rows="2" placeholder="Eigene Notiz" aria-label="Notiz">${esc(s.note||'')}</textarea><div class="row sp" style="margin-top:8px"><button class="btn" data-copy="${i}">Kopieren</button><button class="btn" data-card="${i}">Als Bild</button><button class="btn" data-open="${esc(s.id)}" data-first="${i}">Im Text lesen</button><button class="heart" data-unsave="${i}" aria-label="Entfernen" aria-pressed="true">♥</button></div></div>`).join('')}${tools}</div>`;
  refreshAcct();
  $('#exp').onclick=()=>copyText(JSON.stringify({v:1,read:S.read,min:S.min,saved:S.saved,days:S.days,size:S.size,cbg:S.cbg,cfmt:S.cfmt,last:S.last,consent:S.consent||null}),'Daten kopiert');
  $('#imp').onclick=()=>{const b=$('#impbox');b.style.display=b.style.display==='none'?'block':'none'};
  $('#impgo').onclick=()=>{
    try{
      const raw=JSON.parse($('#impta').value);
      if(!isO(raw)||!raw.saved||!raw.read)throw 0;const d=sane(raw);
      Object.assign(S.read,d.read);Object.assign(S.min,d.min||{});
      d.saved.forEach(x=>{if(x&&x.key&&!isSaved(x.key))S.saved.push(x)});
      (d.days||[]).forEach(x=>{if(!S.days.includes(x))S.days.push(x)});
      persist();toast('Daten übernommen');vSaved();
    }catch(e){toast('Die Daten sind nicht lesbar')}
  };
}

const KHUD=['dhp','kp','snp','ud','iti','thag','thig'];
function srcText(t,k){
  const c=COLS.find(x=>x.k===k);const uid=t.u||t.id;
  const nik=KHUD.includes(k)?'Khuddaka Nikāya':c.n;
  const url='suttacentral.net/'+uid+'/de/sabbamitta';
  const title=t.t.split(' · ').slice(-1)[0].replace(/^\d+\.\s*/,'');
  return esc(c.n+', '+t.l+', "'+title+'". Aus dem Sutta Piṭaka, '+nik+'. Pāli-Text: Mahāsaṅgīti-Ausgabe (Burmesische Sechste Synode). Deutsche Übersetzung: Anagarika Sabbamitta. Veröffentlicht auf SuttaCentral unter CC0.')+' <a class="ext" style="display:inline" href="https://'+url+'" target="_blank" rel="noopener">'+esc(url)+'</a>';
}
/* ---------- Leser ---------- */
let cur=null,pathCtx=null;
const rb=$('#rbody');
async function openText(id,first){
  const k=kOf(id);
  let data;try{data=await col(k)}catch(e){toast('Laden fehlgeschlagen');return}
  const t=data.map.get(id);if(!t)return;
  cur={t,k,data};
  $('#reader').classList.add('open');
  $('#rtitle').textContent=t.l+' '+t.t.split(' · ')[0];
  const poem=k==='dhp';
  const start=poem?dhpStart(t):0;
  rb.style.fontSize=(18*(S.size||1))+'px';
  const hasEll=t.g.some(g=>Array.isArray(g)&&g.includes('…'));
  let h=`<h2 class="title" style="font-size:24px">${esc(t.t.split(' · ').slice(-1)[0]||t.t)}</h2><div class="eyebrow" style="margin:4px 0 22px">${esc(t.l)} · etwa ${mins(t)} Min.</div>`;
  t.g.forEach((g,gi2)=>{
    if(!Array.isArray(g)){h+=`<h3 class="subh">${esc(g.h)}</h3>`;return}
    const key=keyOf2(id,g);const lines=isLines(g,k);
    h+=`<div class="para ${poem?'v':''}" id="p${gi2}">${poem?`<div class="n">${start+gi2}</div>`:''}<div class="t ${lines?'l':''}">${g.map(esc).join(lines?'<br>':' ')}</div><div class="acol"><button class="heart" data-save="${gi2}" aria-pressed="${isSaved(key)}" aria-label="Abschnitt speichern">${isSaved(key)?'♥':'♡'}</button><button class="imgb" data-img="${gi2}" aria-label="Als Bild teilen">${IMGICON}</button></div></div>`;
  });
  let next=data.a[t.i+1];
  let nextLabel=next?next.l:'';
  let nextData=data;
  if(pathCtx&&PATHS[pathCtx.p]&&PATHS[pathCtx.p].ids[pathCtx.i]===id){
    const nid=PATHS[pathCtx.p].ids[pathCtx.i+1];
    if(nid){try{const d2=await col(kOf(nid));next=d2.map.get(nid);nextLabel=next?next.l+' (nächster im Pfad)':''}catch(e){next=null}}else next=null;
  }
  h+=`<div class="stack" style="margin-top:28px"><button class="btn pri" id="rdone">${S.read[id]?'Gelesen ✓ (tippen zum Zurücknehmen)':'Als gelesen markieren'}</button>${next?`<button class="btn" id="rnext">Weiter: ${esc(nextLabel)}</button>`:''}<a class="ext" href="https://suttacentral.net/${esc(t.u||t.id)}" target="_blank" rel="noopener">Pāli-Text und Parallelen auf SuttaCentral</a><div class="note src"><b>Quelle</b><br>${srcText(t,k)}<br>Übersetzung frei und modern formuliert.${hasEll?' Ein "…" bedeutet, dass im Original hier eine Wiederholung gekürzt ist.':''}</div></div>`;
  rb.innerHTML=h;
  rb.scrollTop=0;
  const gi=first!=null?t.g.findIndex(g=>Array.isArray(g)&&g[0].slice(0,40)===first):-1;
  if(gi>=0){const el=$('#p'+gi);if(el){el.scrollIntoView({block:'center'});el.style.outline='2px solid var(--acc)';el.style.outlineOffset='4px'}}
  else if(S.last&&S.last.id===id&&S.last.frac>0.02&&S.last.frac<0.98){requestAnimationFrame(()=>{rb.scrollTop=S.last.frac*(rb.scrollHeight-rb.clientHeight)})}
  S.last={id,frac:S.last&&S.last.id===id?S.last.frac:0};persistQuiet();
  $('#rdone').onclick=()=>{
    if(S.read[id]){unmarkRead(id)}else{markRead(t);toast('Als gelesen markiert')}
    $('#rdone').textContent=S.read[id]?'Gelesen ✓ (tippen zum Zurücknehmen)':'Als gelesen markieren';
  };
  if(next)$('#rnext').onclick=()=>{
    if(!S.read[id])markRead(t);
    if(pathCtx&&PATHS[pathCtx.p]&&PATHS[pathCtx.p].ids[pathCtx.i]===id)pathCtx.i++;
    location.hash='lesen-'+slug(next.id);
  };
}
rb.addEventListener('scroll',()=>{
  if(!cur)return;
  const m=rb.scrollHeight-rb.clientHeight;if(m<=0)return;
  clearTimeout(rb.h);rb.h=setTimeout(()=>{S.last={id:cur.t.id,frac:Math.min(1,rb.scrollTop/m)};persistQuiet()},300);
});
rb.addEventListener('click',e=>{
  const im=e.target.closest('[data-img]');if(im&&cur){const gi=+im.dataset.img;openCard(cur.t.g[gi],refOf(cur.t,gi));return}
  const b=e.target.closest('[data-save]');if(!b||!cur)return;
  const gi=+b.dataset.save,t=cur.t,g=t.g[gi];
  const key=keyOf2(t.id,g);
  toggleSave({key,id:t.id,first:g[0].slice(0,40),ref:refOf(t,gi),lines:g,title:t.t});
  const on=isSaved(key);b.setAttribute('aria-pressed',on);b.textContent=on?'♥':'♡';
});
function closeReader(){$('#reader').classList.remove('open');cur=null}
$('#rback').onclick=()=>{if(history.length>1&&location.hash.startsWith('#lesen'))history.back();else location.hash='heute'};
function bumpSize(d){S.size=Math.max(.8,Math.min(1.6,Math.round(((S.size||1)+d)*10)/10));rb.style.fontSize=(18*S.size)+'px';persist()}
$('#rsmaller').onclick=()=>bumpSize(-.1);$('#rbigger').onclick=()=>bumpSize(.1);

/* ---------- Bildkarten ---------- */
const APPNAME='Daily Dharma';
const CBG=[
 {k:'kurkuma',n:'Kurkuma',a:'#f4bd3c',b:'#d58a00',ink:'#2b1411',acc:'#8e1b1b',orn:'rgba(142,27,26,.17)'},
 {k:'rot',n:'Mönchsrot',a:'#a32121',b:'#5c0e10',ink:'#fbeccb',acc:'#f0b429',orn:'rgba(240,180,41,.2)'},
 {k:'nacht',n:'Nacht',a:'#2d1511',b:'#150908',ink:'#f3e6d0',acc:'#f0b429',orn:'rgba(240,180,41,.17)'},
 {k:'papier',n:'Papier',a:'#f7ebc8',b:'#ecd9a2',ink:'#2b1411',acc:'#8e1b1b',orn:'rgba(142,27,26,.16)'}
];
const CFM=[{k:'hoch',n:'Hochformat 4:5',w:1080,h:1350},{k:'quad',n:'Quadrat',w:1080,h:1080},{k:'story',n:'Story 9:16',w:1080,h:1920}];
let cardData=null,cardBlob=null,cardUrl=null,cardBusy=0;
function cardLines(lines){const j=lines.join(' ');return(lines.length<=6&&j.length<=260)?lines.slice():[j]}
function wheelD(c,x,y,r,lw,col){
  c.save();c.strokeStyle=col;c.fillStyle=col;c.lineWidth=lw;c.lineCap='round';
  c.beginPath();c.arc(x,y,r,0,7);c.stroke();
  c.beginPath();c.arc(x,y,r*.8,0,7);c.stroke();
  c.beginPath();c.arc(x,y,r*.14,0,7);c.fill();
  for(let i=0;i<8;i++){const a=i*Math.PI/4,co=Math.cos(a),si=Math.sin(a);
    c.beginPath();c.moveTo(x+co*r*.14,y+si*r*.14);c.lineTo(x+co*r*.8,y+si*r*.8);c.stroke();
    c.beginPath();c.arc(x+co*r*.9,y+si*r*.9,Math.max(1.5,r*.035),0,7);c.fill()}
  c.restore()}
function lotusD(c,x,y,sz,col,lw){
  c.save();c.translate(x,y);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=lw;c.lineJoin='round';
  [-72,72,-36,36,0].forEach(a=>{c.save();c.rotate(a*Math.PI/180);c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(sz*.36,-sz*.45,0,-sz);c.quadraticCurveTo(-sz*.36,-sz*.45,0,0);c.globalAlpha=.35;c.fill();c.globalAlpha=1;c.stroke();c.restore()});
  c.restore()}
function ensoD(c,x,y,r,lw,col,alpha){
  const sz=Math.ceil(2*(r+lw)),t=document.createElement('canvas');t.width=t.height=sz;const q=t.getContext('2d');
  q.strokeStyle=col;q.lineCap='round';const m=sz/2;
  for(let i=0;i<14;i++){q.lineWidth=lw*(1-i*.055);q.beginPath();q.arc(m,m,r+(i%3-1)*1.5,-.45*Math.PI+i*.012,1.5*Math.PI-i*.03);q.stroke()}
  c.save();c.globalAlpha=alpha;c.drawImage(t,x-m,y-m);c.restore()}
function bgD(c,W,H,p){
  const g=c.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,p.a);g.addColorStop(1,p.b);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();
  if(p.k==='kurkuma')wheelD(c,W*.86,H*.9,W*.62,8,p.orn);
  else if(p.k==='rot')lotusD(c,W/2,H*1.02,W*.78,p.orn,6);
  else if(p.k==='nacht'){c.strokeStyle=p.orn;c.lineWidth=2;for(let i=1;i<=9;i++){c.beginPath();c.arc(W/2,H/2,i*W*.075,0,7);c.stroke()}
    c.fillStyle=p.orn;for(let i=0;i<24;i++){const a=i*Math.PI/12;c.beginPath();c.arc(W/2+Math.cos(a)*W*.675,H/2+Math.sin(a)*W*.675,5,0,7);c.fill()}}
  else ensoD(c,W*.5,H*.56,W*.5,34,'#8e1b1b',.1);
  c.restore();
  c.save();c.strokeStyle=p.acc;c.globalAlpha=.55;c.lineWidth=3;c.strokeRect(44,44,W-88,H-88);c.lineWidth=1;c.strokeRect(58,58,W-116,H-116);c.restore();
}
function wrapU(c,txt,maxW){const out=[];let cur='';for(const w of txt.split(' ')){const t=cur?cur+' '+w:w;if(c.measureText(t).width>maxW&&cur){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur);return out}
function fitText(c,units,maxW,maxH,maxFs){
  const fam='"Literata",Georgia,serif';
  for(let fs=maxFs;fs>=30;fs-=2){c.font=`600 ${fs}px ${fam}`;const lh=fs*1.4;let L=[];units.forEach(u=>L.push(...wrapU(c,u,maxW)));if(L.length*lh<=maxH)return{fs,lh,L,cut:false}}
  const fs=30,lh=42;c.font=`600 ${fs}px ${fam}`;let L=[];units.forEach(u=>L.push(...wrapU(c,u,maxW)));const n=Math.floor(maxH/lh);L=L.slice(0,n);L[n-1]=L[n-1].replace(/[ ,.;:!?]*$/,'')+' …';return{fs,lh,L,cut:true}}
let fontsP=null;
function cardFonts(){if(!fontsP)fontsP=Promise.race([Promise.all([document.fonts.load('600 40px Literata'),document.fonts.load('700 30px Figtree'),document.fonts.load('500 24px Figtree')]).catch(()=>0),new Promise(r=>setTimeout(r,1500))]);return fontsP}
async function drawCard(canvas,d,p,f){
  await cardFonts();
  const W=f.w,H=f.h;canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');
  bgD(c,W,H,p);
  const ey=f.k==='story'?250:170;
  wheelD(c,W/2,ey,46,4,p.acc);
  const top=ey+90,bot=H-250,maxW=W-2*150,maxH=bot-top;
  const r=fitText(c,cardLines(d.lines),maxW,maxH,f.k==='story'?66:60);
  c.fillStyle=p.ink;c.textAlign='center';c.textBaseline='middle';c.font=`600 ${r.fs}px "Literata",Georgia,serif`;
  const th=r.L.length*r.lh,y0=top+(maxH-th)/2+r.lh/2;
  r.L.forEach((l,i)=>c.fillText(l,W/2,y0+i*r.lh));
  c.fillStyle=p.acc;c.fillRect(W/2-40,H-218,80,3);
  c.fillStyle=p.acc;c.font='700 34px "Figtree",system-ui,sans-serif';c.fillText(d.ref,W/2,H-170);
  c.fillStyle=p.ink;c.globalAlpha=.7;c.font='500 26px "Figtree",system-ui,sans-serif';
  c.fillText('Übersetzung: Anagarika Sabbamitta, SuttaCentral, CC0',W/2,H-126);
  c.fillText(APPNAME,W/2,H-90);c.globalAlpha=1;
  return r.cut;
}
async function renderCard(){
  try{await renderCard0()}catch(e){console.error('RC '+e.message)}}
async function renderCard0(){
  if(!cardData)return;const my=++cardBusy;
  const p=CBG.find(x=>x.k===S.cbg)||CBG[0],f=CFM.find(x=>x.k===S.cfmt)||CFM[0];
  const cv=document.createElement('canvas');const cut=await drawCard(cv,cardData,p,f);
  if(my!==cardBusy)return;
  const du=cv.toDataURL('image/png');
  const bin=atob(du.split(',')[1]),u8=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);
  const blob=new Blob([u8],{type:'image/png'});
  if(cardUrl)URL.revokeObjectURL(cardUrl);cardBlob=blob;cardUrl=URL.createObjectURL(blob);$('#cimg').src=cardUrl;
  if(cut)toast('Text gekürzt, wähle einen kürzeren Abschnitt');
}
function chipRow(el,items,key){
  el.innerHTML=items.map(x=>`<button class="chip" data-v="${x.k}" aria-pressed="${S[key]===x.k||(!S[key]&&x===items[0])}">${esc(x.n)}</button>`).join('');
}
function openCard(lines,ref){
  cardData={lines,ref};
  chipRow($('#cbgs'),CBG,'cbg');chipRow($('#cfmts'),CFM,'cfmt');
  $('#cardov').classList.add('open');renderCard();
}
function closeCard(){$('#cardov').classList.remove('open');cardData=null}
$('#cclose').onclick=closeCard;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#cardov').classList.contains('open'))closeCard()});
$('#cbgs').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;S.cbg=b.dataset.v;persist();chipRow($('#cbgs'),CBG,'cbg');renderCard()});
$('#cfmts').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;S.cfmt=b.dataset.v;persist();chipRow($('#cfmts'),CFM,'cfmt');renderCard()});
function cardFile(){return new File([cardBlob],'dhamma-tag-'+(cardData.ref||'vers').replace(/[^A-Za-z0-9]+/g,'-')+'.png',{type:'image/png'})}
$('#cshare').onclick=async()=>{
  if(!cardBlob)return;const file=cardFile();
  try{
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:cardData.ref+' (Übers. Sabbamitta, SuttaCentral)'});return}
  }catch(e){if(e&&e.name==='AbortError')return}
  toast('Teilen geht hier nicht, bitte Bild lang drücken')
};
$('#csave').onclick=()=>{
  if(!cardBlob)return;
  try{const a=document.createElement('a');a.href=cardUrl;a.download=cardFile().name;document.body.appendChild(a);a.click();a.remove();toast('Bild wird gespeichert')}
  catch(e){toast('Bild lang drücken zum Speichern')}
};
const IMGICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3L15 13l5 4.5"/></svg>';


/* ---------- Konto (Supabase) ---------- */
const SB={url:'https://suyuahshwsesuvdyzmju.supabase.co',key:'sb_publishable_rc4grSr-YY79IY7U8ObC_A__5cMWwst',google:true,email:false};
let sb=null,sbUser=null,sbLoading=null,syncT=null,syncing=false,acctStep='idle',acctMail='',acctMsg='',lastSync=null;
function loadSB(){
  if(sb)return Promise.resolve(sb);if(sbLoading)return sbLoading;
  sbLoading=new Promise((res,rej)=>{
    const sc=document.createElement('script');sc.src='supabase.js';
    sc.onerror=()=>{sbLoading=null;rej(new Error('load'))};
    sc.onload=()=>{
      sb=window.supabase.createClient(SB.url,SB.key,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'dd-auth'}});
      sb.auth.onAuthStateChange((ev,ses)=>{
        sbUser=ses?ses.user:null;sbReady=true;
        if(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'){
          if(ses){try{const cc=sessionStorage.getItem('dd-cons');if(cc&&ev==='SIGNED_IN'){S.consent=cc;sessionStorage.removeItem('dd-cons');saveLocal()}}catch(e){}setTimeout(()=>{pullSync();if(ev==='SIGNED_IN'&&sessionStorage.getItem('dd-go')){sessionStorage.removeItem('dd-go');location.hash='gespeichert'}},0)}
        }
        refreshAcct();
      });
      res(sb);
    };
    document.head.appendChild(sc);
  });
  return sbLoading;
}
const hasSession=()=>{try{return !!localStorage.getItem('dd-auth')}catch(e){return false}};
function snap(){return {v:1,ts:S.ts||0,read:S.read,min:S.min,saved:S.saved,days:S.days,size:S.size,cbg:S.cbg,cfmt:S.cfmt,last:S.last,consent:S.consent||null}}
function applyRemote(d){d=sane(d);['read','min','saved','days','size','cbg','cfmt','last'].forEach(k=>{if(d[k]!==undefined)S[k]=d[k]});if(d.consent)S.consent=d.consent;S.ts=d.ts||0;saveLocal()}
function mergeInto(r){
  r=sane(r);
  Object.entries(r.read||{}).forEach(([id,dt])=>{if(!S.read[id]||dt>S.read[id])S.read[id]=dt});
  S.min=Object.assign({},r.min||{},S.min);
  (r.saved||[]).forEach(x=>{if(x&&x.key&&!isSaved(x.key))S.saved.push(x)});
  S.days=[...new Set([...(S.days||[]),...(r.days||[])])].sort();
  ['size','cbg','cfmt'].forEach(k=>{if(S[k]==null&&r[k]!=null)S[k]=r[k]});
  if(!S.last&&r.last)S.last=r.last;
}
async function pushNow(){
  if(!sb||!sbUser)return;
  const {error}=await sb.from('user_data').upsert({user_id:sbUser.id,data:snap(),updated_at:new Date().toISOString()},{onConflict:'user_id'});
  if(error)throw error;lastSync=new Date();
}
function schedPush(){if(!sb||!sbUser)return;clearTimeout(syncT);syncT=setTimeout(async()=>{if(syncing)return;try{await pushNow()}catch(e){console.error('push '+e.message)}refreshAcct()},4000)}
async function pullSync(){
  if(!sb||!sbUser||syncing)return;syncing=true;acctMsg='';
  try{
    const {data,error}=await sb.from('user_data').select('data').eq('user_id',sbUser.id).maybeSingle();
    if(error)throw error;
    const first=S.syncUid!==sbUser.id;
    if(first&&S.syncUid){S.read={};S.min={};S.saved=[];S.days=[];S.last=null;S.ts=0}
    if(!data){S.syncUid=sbUser.id;S.ts=S.ts||Date.now();saveLocal();await pushNow()}
    else{
      const r=data.data||{};
      if(first){mergeInto(r);S.syncUid=sbUser.id;S.ts=Date.now();saveLocal();await pushNow()}
      else if((r.ts||0)>(S.ts||0)){applyRemote(r);if(!location.hash.startsWith('#lesen'))route()}
      else if((r.ts||0)<(S.ts||0)){await pushNow()}
      else lastSync=new Date();
    }
    lastSync=new Date();
  }catch(e){acctMsg='Abgleich fehlgeschlagen: '+(e.message||e)}
  finally{syncing=false;refreshAcct()}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&sbUser)pullSync()});
let sbReady=false;
function acctInner(){
  if(!sbUser&&!sbReady&&hasSession())return '<div class="eyebrow">Konto</div><p style="margin:6px 0 0">Wird geladen …</p>';
  const dp='<a href="datenschutz.html">Datenschutzerklärung</a>';
  if(sbUser){
    const t=lastSync?lastSync.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):'noch nicht';
    return `<div class="eyebrow">Konto</div><div class="name" style="margin:4px 0 2px;overflow-wrap:anywhere">${esc(sbUser.email||'Angemeldet')}</div><p class="note" style="margin:0 0 12px">Fortschritt, gespeicherte Verse und Notizen werden abgeglichen. Letzter Abgleich: ${t}.${acctMsg?'<br><b>'+esc(acctMsg)+'</b>':''}</p><div class="row"><button class="btn" id="a-sync">Jetzt abgleichen</button><button class="btn" id="a-out">Abmelden</button></div><p class="note" style="margin:12px 0 0"><button class="linkb" id="a-del">Konto und Serverdaten löschen</button> Die Daten auf diesem Gerät bleiben erhalten.</p>`;
  }
  if(acctStep==='idle')return `<div class="eyebrow">Konto</div><p style="margin:6px 0 12px">Mit einem Konto steht dein Fortschritt auf allen Geräten bereit. Ohne Konto funktioniert die App wie bisher.</p><button class="btn pri" id="a-open">Anmelden oder Konto anlegen</button>`;
  if(acctStep==='code')return `<div class="eyebrow">Code eingeben</div><p style="margin:6px 0 10px">Wir haben einen Code an <b style="overflow-wrap:anywhere">${esc(acctMail)}</b> geschickt. Er gilt kurz. Prüfe auch den Spam-Ordner.</p><input type="text" id="a-code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Code aus der E-Mail" aria-label="Code"><div class="row" style="margin-top:10px"><button class="btn pri" id="a-verify">Bestätigen</button><button class="btn" id="a-back">Zurück</button></div>${acctMsg?'<p class="note" style="margin:10px 0 0"><b>'+esc(acctMsg)+'</b></p>':''}`;
  return `<div class="eyebrow">Anmelden</div>
   <label class="cons"><input type="checkbox" id="a-cons"><span>Ich willige ein, dass mein Lesefortschritt, meine gespeicherten Verse und Notizen auf einem Server in der EU gespeichert werden. Mir ist bewusst, dass daraus Rückschlüsse auf mein Interesse an Religion möglich sind. Ich kann die Einwilligung jederzeit widerrufen, indem ich mein Konto lösche. Mehr in der ${dp}.</span></label>
   ${SB.google?'<button class="btn" id="a-google" style="width:100%;margin-top:12px">Mit Google anmelden</button>':''}
   ${SB.email?`<div style="margin-top:12px"><input type="email" id="a-mail" autocomplete="email" placeholder="E-Mail-Adresse" aria-label="E-Mail-Adresse" value="${esc(acctMail)}"><button class="btn pri" id="a-send" style="width:100%;margin-top:10px">Code per E-Mail senden</button></div>`:''}
   <button class="linkb" id="a-back" style="margin-top:12px">Abbrechen</button>${acctMsg?'<p class="note" style="margin:10px 0 0"><b>'+esc(acctMsg)+'</b></p>':''}`;
}
function refreshAcct(){const el=$('#acct');if(!el)return;el.innerHTML=acctInner();bindAcct()}
function needConsent(){const c=$('#a-cons');if(c&&!c.checked){acctMsg='Bitte stimme zuerst zu.';refreshAcct();return false}try{sessionStorage.setItem('dd-cons',new Date().toISOString()+' v2026-12')}catch(e){}return true}
function bindAcct(){
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
  on('#a-open',()=>{acctStep='form';acctMsg='';refreshAcct()});
  on('#a-back',()=>{acctStep='idle';acctMsg='';refreshAcct()});
  on('#a-google',async()=>{
    if(!needConsent())return;
    try{await loadSB();sessionStorage.setItem('dd-go','1');const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)throw error}
    catch(e){acctMsg='Anmeldung mit Google nicht möglich: '+(e.message||e);refreshAcct()}
  });
  on('#a-send',async()=>{
    const m=($('#a-mail').value||'').trim();
    if(!/^\S+@\S+\.\S+$/.test(m)){acctMsg='Bitte gib eine gültige E-Mail-Adresse ein.';refreshAcct();return}
    if(!needConsent())return;
    acctMail=m;$('#a-send').disabled=true;$('#a-send').textContent='Sende …';
    try{await loadSB();const {error}=await sb.auth.signInWithOtp({email:m,options:{shouldCreateUser:true}});if(error)throw error;acctStep='code';acctMsg=''}
    catch(e){acctMsg='E-Mail konnte nicht gesendet werden: '+(e.message||e)}
    refreshAcct();
  });
  on('#a-verify',async()=>{
    const c=($('#a-code').value||'').replace(/\s/g,'');
    if(c.length<6){acctMsg='Bitte gib den ganzen Code ein.';refreshAcct();return}
    $('#a-verify').disabled=true;
    try{const {error}=await sb.auth.verifyOtp({email:acctMail,token:c,type:'email'});if(error)throw error;acctStep='idle';acctMsg='';toast('Angemeldet')}
    catch(e){acctMsg='Der Code ist falsch oder abgelaufen.'}
    refreshAcct();
  });
  on('#a-sync',()=>{pullSync().then(()=>toast('Abgeglichen'))});
  on('#a-out',async()=>{try{clearTimeout(syncT);await pushNow().catch(()=>0);await sb.auth.signOut({scope:'local'})}catch(e){}sbUser=null;acctStep='idle';refreshAcct();toast('Abgemeldet')});
  on('#a-del',async()=>{
    if(!confirm('Konto und alle Serverdaten endgültig löschen? Die Daten auf diesem Gerät bleiben erhalten.'))return;
    try{clearTimeout(syncT);const {error}=await sb.rpc('delete_my_account');if(error)throw error;await sb.auth.signOut({scope:'local'});sbUser=null;delete S.syncUid;saveLocal();acctStep='idle';toast('Konto gelöscht')}
    catch(e){acctMsg='Löschen fehlgeschlagen: '+(e.message||e)}
    refreshAcct();
  });
}
if(hasSession()||/[?&]code=/.test(location.search))loadSB().catch(()=>{});

/* ---------- Routing ---------- */
let pendingFirst=null;
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){location.hash=g.dataset.go;return}
  const c=e.target.closest('[data-col]');if(c){colState={q:'',n:150};location.hash='sammlung-'+c.dataset.col;return}
  const pf=e.target.closest('[data-pfad]');if(pf){location.hash='pfad-'+pf.dataset.pfad;return}
  const o=e.target.closest('#view [data-open]');if(o){
    const fi=o.dataset.first;pendingFirst=fi!=null?S.saved[+fi].first:null;
    if(o.dataset.path){const [p,i]=o.dataset.path.split(':').map(Number);pathCtx={p,i}}else pathCtx=null;
    location.hash='lesen-'+slug(o.dataset.open);return}
  const cd=e.target.closest('[data-card]');if(cd){const s=S.saved[+cd.dataset.card];openCard(s.lines,s.ref);return}
  const cp=e.target.closest('[data-copy]');if(cp){const s=S.saved[+cp.dataset.copy];copyText(shareText(s.lines,s.ref)+(s.note?'\nNotiz: '+s.note:''));return}
  const u=e.target.closest('[data-unsave]');if(u){S.saved.splice(+u.dataset.unsave,1);persist();vSaved();toast('Entfernt')}
});
document.addEventListener('change',e=>{
  const n=e.target.closest('[data-note]');if(n){S.saved[+n.dataset.note].note=n.value;persist();toast('Notiz gespeichert')}
});
function setTab(n){['heute','bibliothek','gespeichert'].forEach(x=>{const b=$('#tab-'+x);if(x===n)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
async function route(){
  const h=location.hash.replace(/^#/,'')||'heute';
  if(h.startsWith('lesen-')){const id=unslug(h.slice(6));if(!view.innerHTML.trim())await vHeute();await openText(id,pendingFirst);pendingFirst=null;return}
  closeReader();
  if(h.startsWith('sammlung-')){setTab('bibliothek');await vCol(h.slice(9));view.scrollTop=0;return}
  if(h.startsWith('pfad-')){setTab('bibliothek');await vPfad(+h.slice(5));view.scrollTop=0;return}
  if(h==='bibliothek'){setTab('bibliothek');vBib();view.scrollTop=0;return}
  if(h==='einfuehrung'){setTab('bibliothek');vEinf();view.scrollTop=0;return}
  if(h==='gespeichert'){setTab('gespeichert');vSaved();view.scrollTop=0;return}
  setTab('heute');await vHeute();view.scrollTop=0;
}
addEventListener('hashchange',route);
function setNav(){document.documentElement.style.setProperty('--nav',document.querySelector('nav.tabs').offsetHeight+'px')}
setNav();addEventListener('resize',setNav);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(setNav);
(async()=>{try{META=await (await fetch('meta.json')).json()}catch(e){}route()})();

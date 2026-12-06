async function loadData(){const r=await fetch('episodes.json',{cache:'no-store'});return r.json();}
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function setHeader(d){document.querySelectorAll('#title').forEach(e=>e.textContent=d.title);const t=document.getElementById('tagline');if(t)t.textContent=d.tagline||'';}
async function renderIndex(){
  const d=await loadData();setHeader(d);document.title=d.title;
  const eps=d.episodes;if(!eps.length){document.getElementById('latest').innerHTML='<p class="ex">첫 화를 준비하고 있어요.</p>';return;}
  const last=eps[eps.length-1];
  document.getElementById('latest').innerHTML=`<a href="read.html?n=${last.no}"><div class="label">최신화 · ${last.date}</div><div class="t">${last.no}화. ${esc(last.title)}</div><p class="ex">${esc(last.excerpt||'')}</p></a>`;
  document.getElementById('list').innerHTML=eps.slice().reverse().map(e=>`<li><a href="read.html?n=${e.no}"><span>${e.no}화. ${esc(e.title)}</span><span class="d">${e.date}</span></a></li>`).join('');
}
async function renderEpisode(){
  const d=await loadData();setHeader(d);
  const n=parseInt(new URLSearchParams(location.search).get('n')||'1',10);
  const i=d.episodes.findIndex(e=>e.no===n);if(i<0){document.getElementById('ep-title').textContent='회차를 찾을 수 없어요';return;}
  const e=d.episodes[i];document.title=`${e.no}화. ${e.title} · ${d.title}`;
  document.getElementById('meta').textContent=`${d.title} · ${e.no}화 · ${e.date}`;
  document.getElementById('ep-title').textContent=e.title;
  const txt=await (await fetch(`episodes/${String(e.no).padStart(3,'0')}.md`,{cache:'no-store'})).text();
  document.getElementById('body').innerHTML=txt.split(/\n\s*\n/).map(renderBlock).join('');
  const p=d.episodes[i-1],nx=d.episodes[i+1];
  if(p)document.getElementById('prev').href=`read.html?n=${p.no}`;
  if(nx)document.getElementById('next').href=`read.html?n=${nx.no}`;
}

function inline(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/\n/g,'<br>');}
function renderBlock(p){
  p=p.trim();
  if(p==='---')return '<hr>';
  const lines=p.split('\n');
  if(lines.every(l=>l.startsWith('>'))){
    const groups=[];let g=null;
    for(const raw of lines){const l=raw.replace(/^>\s?/,'').trim();if(!l)continue;
      const n=l.match(/^\*\*(.+?)\*\*\s*(.*)$/);
      if(n){g={who:n[1],time:n[2],msgs:[]};groups.push(g);continue;}
      if(!g){g={who:'',time:'',msgs:[]};groups.push(g);}
      g.msgs.push(l.replace(/^「|」$/g,''));}
    const other=(groups.find(x=>x.who&&x.who!=='만기')||groups[0]||{}).who||'';
    const body=groups.map(x=>{const me=x.who==='만기';
      const bubbles=x.msgs.map((m,i)=>{const last=i===x.msgs.length-1;
        return `<div class="krow">${me&&last&&x.time?`<span class="ktime">${esc(x.time)}</span>`:''}<span class="kb">${inline(m)}</span>${!me&&last&&x.time?`<span class="ktime">${esc(x.time)}</span>`:''}</div>`;}).join('');
      return me?`<div class="kmsg me">${bubbles}</div>`
        :`<div class="kmsg"><div class="kav">${esc(x.who.slice(0,1))}</div><div><div class="kname">${esc(x.who)}</div>${bubbles}</div></div>`;}).join('');
    return `<figure class="kakao"><div class="khead"><span>‹</span><b>${esc(other)}</b><span>≡</span></div><div class="kbody">${body}</div><div class="kinput"><span></span><i>전송</i></div></figure>`;
  }
  if(/^["“]/.test(p))return `<p class="say">${inline(p)}</p>`;
  if(/^['‘]/.test(p))return `<p class="think">${inline(p)}</p>`;
  return `<p>${inline(p)}</p>`;
}

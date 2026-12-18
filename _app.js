
const S = JSON.parse(document.getElementById('snap').textContent);
let FILES = S.files, SRC = 'snap', CUR = '', Q = '';

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function inline(s){
  return esc(s)
    .replace(/`([^`]+)`/g,'<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2" target="_blank" rel="noreferrer">$1</a>');
}
function md(text){
  const out=[]; let list=false;
  for(const raw of String(text).split('\n')){
    const t = raw.trim();
    const isItem = /^[-*+]\s+/.test(t);
    if(list && !isItem){ out.push('</ul>'); list=false; }
    if(!t) continue;
    if(/^---+$/.test(t)){ out.push('<hr>'); continue; }
    const m = t.match(/^(#{1,4})\s+(.*)/);
    if(m){ const n=m[1].length; out.push('<h'+n+'>'+inline(m[2])+'</h'+n+'>'); continue; }
    if(isItem){ if(!list){out.push('<ul>');list=true;} out.push('<li>'+inline(t.replace(/^[-*+]\s+/,''))+'</li>'); continue; }
    out.push('<p>'+inline(t)+'</p>');
  }
  if(list) out.push('</ul>');
  return out.join('\n');
}
function hi(node){
  if(!Q) return;
  const rx = new RegExp('('+Q.replace(/[.*+?^[\]()|\\]/g,'\\$&')+')','gi');
  const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const dead=[]; let n;
  while(n=w.nextNode()){ if(rx.test(n.nodeValue)) dead.push(n); }
  for(const t of dead){ t.parentNode.innerHTML = t.parentNode.innerHTML.replace(rx,'<mark>$1</mark>'); }
}
function nav(){
  const keys = Object.keys(FILES);
  const groups = [['vault',keys.filter(k=>!k.startsWith('projects/'))],['projects',keys.filter(k=>k.startsWith('projects/'))]];
  let h='';
  for(const g of groups){ if(!g[1].length) continue;
    h+='<b>'+g[0]+'</b>';
    for(const k of g[1]) h+='<a href="#" data-k="'+k+'" class="'+(k===CUR?'on':'')+'">'+k.replace(/^(projects\/)?|\.md$|\.json$/g,'')+'</a>';
  }
  document.getElementById('nav').innerHTML=h;
  document.getElementById('nav').querySelectorAll('a').forEach(a=>a.onclick=e=>{e.preventDefault();show(a.dataset.k);});
}
function show(k){
  CUR=k; nav();
  let body;
  if(k.startsWith('projects/') && k.endsWith('.json')){
    let p; try{ p=JSON.parse(FILES[k]); }catch(e){ p={title:'broken json',summary:String(e)}; }
    body = '<h2>'+esc(p.title||k)+'</h2>'
      + '<div class="kv"><div>status</div><div><span class="pill">'+esc(p.status||'?')+'</span></div>'
      + '<div>id</div><div>'+esc(p.id||'')+'</div><div>opened</div><div>'+esc(p.opened||'')+'</div>'
      + '<div>summary</div><div>'+esc(p.summary||'')+'</div></div>'
      + '<h2>design</h2>'+md(Object.entries(p.design||{}).map(a=>'- **'+a[0]+':** '+a[1]).join('\n')||'- —')
      + '<h2>next</h2>'+md((p.next||[]).map(x=>'- '+x).join('\n')||'- —')
      + '<h2>log</h2>'+md((p.log||[]).map(x=>'- **'+x.date+'** — '+x.note).join('\n')||'- —');
  } else {
    body = '<article>'+md(FILES[k]||'(empty)')+'</article>';
  }
  const v=document.getElementById('view'); v.innerHTML=body; hi(v);
}
function mode(){
  const live = SRC==='live';
  document.getElementById('mode').innerHTML = '<h2>data source</h2><div><span class="pill '+(live?'':'snap')+'">'+(live?'reading live files':'embedded snapshot')+'</span></div>'
    + '<p class="meta">'+(live
        ? 'Fetched from disk. Edits in the vault show up on reload.'
        : 'Browsers block fetch() on file:// pages, so this shows the snapshot baked in by vault_sync.py. Snapshot generated '+S.generated+'. For live reads run <code>python -m http.server</code> inside the vault folder and open <code>http://localhost:8000/mindview.html</code>.')+'</p>';
}
async function load(){
  if(SRC==='live'){
    try{
      const out={};
      for(const k of Object.keys(S.files)){ const r=await fetch(encodeURI(k),{cache:'no-store'}); out[k]= r.ok? await r.text() : (S.files[k]||''); }
      FILES=out;
    }catch(e){ document.getElementById('mode').innerHTML='<h2>data source</h2><p class="err">live read failed ('+e.message+'); showing snapshot.</p>'; }
  }
  mode(); nav(); show(CUR||Object.keys(FILES)[0]);
}
document.getElementById('rl').onclick=load;
document.getElementById('src').onchange=e=>{SRC=e.target.value;load();};
const qInput=document.getElementById('q');
const qClear=document.getElementById('q-clear');
qClear.onclick=()=>{qInput.value='';Q='';qClear.style.display='none';document.getElementById('search-results').classList.remove('active');document.getElementById('search-results').innerHTML='';document.getElementById('view').style.display='';document.getElementById('mode').style.display='';show(CUR);qInput.focus();};
qInput.oninput=e=>{
  Q=e.target.value.trim();
  qClear.style.display=Q?'block':'none';
  const sr=document.getElementById('search-results');
  const view=document.getElementById('view');
  const mode=document.getElementById('mode');
  
  if(!Q){
    // Restore default view
    sr.classList.remove('active');
    sr.innerHTML='';
    view.style.display='';
    mode.style.display='';
    show(CUR);
    return;
  }
  
  // Hide normal view, show search results
  view.style.display='none';
  mode.style.display='none';
  sr.classList.add('active');
  
  // Fuzzy search across all files
  const results=[];
  const qLower=Q.toLowerCase();
  
  for(const [fname,content] of Object.entries(FILES)){
    if(!content) continue;
    const lines=content.split('\n');
    const matchedLines=[];
    
    for(let i=0;i<lines.length;i++){
      const line=lines[i];
      const lower=line.toLowerCase();
      // Simple fuzzy: check if all chars of query appear in order (subsequence match)
      let qi=0;
      for(let li=0;li<lower.length&&qi<qLower.length;li++){
        if(lower[li]===qLower[qi]) qi++;
      }
      const isMatch=qi===qLower.length;
      
      // Also check exact substring match
      const exactMatch=lower.includes(qLower);
      
      if(exactMatch||isMatch){
        matchedLines.push({lineNum:i,text:line,exact:exactMatch});
      }
    }
    
    if(matchedLines.length>0){
      // Get best snippet (prefer exact matches)
      const bestLine=matchedLines.find(m=>m.exact)||matchedLines[0];
      const snippet=bestLine.text.substring(0,150)+(bestLine.text.length>150?'…':'');
      
      results.push({
        file:fname,
        matchCount:matchedLines.length,
        snippet:snippet,
        hasExact:matchedLines.some(m=>m.exact),
        lineNum:bestLine.lineNum
      });
    }
  }
  
  // Sort: exact matches first, then by match count
  results.sort((a,b)=>{
    if(a.hasExact!==b.hasExact) return b.hasExact?1:-1;
    return b.matchCount-a.matchCount;
  });
  
  // Render tiles
  if(results.length===0){
    sr.innerHTML='<div class="no-results">No matches for "'+esc(Q)+'"</div>';
  } else {
    let html='<h2>Search results for "'+esc(Q)+'" ('+results.length+' files)</h2><div class="result-grid">';
    for(const r of results){
      const shortName=r.file.split('/').pop().replace('.md','').replace('.json','');
      const badge=r.file.startsWith('projects/')?'project':'vault';
      const highlighted=highlightFuzzy(r.snippet,Q);
      html+='<div class="result-card" data-file="'+esc(r.file)+'" data-line="'+r.lineNum+'">'
        +'<div class="file-badge">'+badge+'</div>'
        +'<strong>'+esc(shortName)+'</strong>'
        +'<div class="snippet">'+highlighted+'</div>'
        +'<div class="match-info">'+r.matchCount+' match'+(r.matchCount>1?'es':'')+' · line '+(r.lineNum+1)+'</div>'
        +'</div>';
    }
    html+='</div>';
    sr.innerHTML=html;
    // Add click handlers via event delegation
    sr.querySelectorAll('.result-card').forEach(card=>{
      card.onclick=()=>jumpTo(card.dataset.file,parseInt(card.dataset.line));
    });
  }
};

function highlightFuzzy(text,query){
  // Highlight exact substring matches
  const escaped=query.replace(/[.*+?^[\]()|\\]/g,'$&');
  const rx=new RegExp('('+escaped+')','gi');
  return esc(text).replace(rx,'<mark>$1</mark>');
}

function jumpTo(file,lineNum){
  Q='';
  document.getElementById('q').value='';
  document.getElementById('search-results').classList.remove('active');
  document.getElementById('search-results').innerHTML='';
  document.getElementById('view').style.display='';
  document.getElementById('mode').style.display='';
  show(file);
  // Scroll to line
  setTimeout(()=>{
    const view=document.getElementById('view');
    const lines=view.querySelectorAll('article p, article li, article h1, article h2, article h3');
    if(lines[lineNum]) lines[lineNum].scrollIntoView({behavior:'smooth',block:'center'});
  },100);
}
load();

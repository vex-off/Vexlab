'use strict';
const $=q=>document.querySelector(q);
const main=$('main');
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow=icon('right'), diagonal=icon('out');
const number=n=>String(n).padStart(2,'0');
const date=s=>new Date(s+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const tag=s=>'<div class="tag"><i></i>'+esc(s)+'</div>';
const projectURL=p=>'#projet/'+p.id;
const internal={jardin:'jardin/index.html',mizuro:'mizuro/index.html',pixel:'mizuro/index.html?demo=pixel',beat:'mizuro/index.html?demo=beat',focus:'mizuro/index.html?demo=focus'};
const availableLink=p=>/^https:\/\//.test(p.link)?p.link:internal[p.art];
const libraryLink='<a class="arrow" href="#bibliotheque">Toute la bibliothèque '+arrow+'</a>';
let projects=[],posts=[],scene=0,sceneList=[];
let library={q:'',cat:'Tout',author:'Tous',state:'Tous'};
let activeRoute='';
const bar=$('.mast');
const menu=$('#burger');
function toggleMenu(open){
  bar.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.querySelector('use').setAttribute('href',open?'#close':'#menu');
}
menu.onclick=()=>toggleMenu(!bar.classList.contains('open'));
bar.addEventListener('click',e=>{ if(e.target.closest('a'))toggleMenu(false) });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&bar.classList.contains('open')){toggleMenu(false);menu.focus();return}
  if(e.target.matches('input,textarea,select')||e.ctrlKey||e.altKey||e.metaKey)return;
  if(activeRoute==='accueil'&&window.scrollY<innerHeight*.45) {
    if(e.key==='ArrowRight')changeScene(1);
    if(e.key==='ArrowLeft')changeScene(-1);
  }
  if(e.key==='/'&&activeRoute==='bibliotheque'){e.preventDefault();$('#search').focus()}
});
function dial(){
  const time=new Date(),h=time.getHours(),m=time.getMinutes(),s=time.getSeconds();
  return '<svg class="watch" viewBox="-156 -156 312 312">'+[137,113,89].map((r,i)=>{
    const value=[(h+m/60)/24,(m+s/60)/60,s/60][i];
    let ticks='';
    const n=i?60:24;
    for(let k=0;k<n;k++)ticks+='<path d="M0 -'+r+'v'+(k%(i?5:6)?3:8)+'" transform="rotate('+k*360/n+')"/>';
    return '<circle r="'+r+'" opacity=".42"/>'+ticks+'<circle r="4.3" cx="0" cy="-'+r+'" fill="#ff8753" stroke="none" transform="rotate('+360*value+')"/>';
  }).join('')+'<text x="0" y="12" text-anchor="middle" fill="#fff" stroke="none">'+number(h)+':'+number(m)+'</text></svg>';
}
setInterval(()=>{if(!document.hidden) document.querySelectorAll('.watch').forEach(w=>w.outerHTML=dial())},1000);
function art(p,wide=false){
  const img=(path,cls='')=>'<img alt="" class="'+cls+'" src="'+esc(path)+'" '+(wide?'fetchpriority="high"':'loading="lazy"')+'>';
  let type=p.art,body='';
  if(p.cover?.startsWith('data:image/webp;base64,')){type='custom';body=img(p.cover)}
  else switch(type) {
    case 'studio':body=img('assets/alloy.webp');break;
    case 'astra': body=img('assets/lune.webp','moon')+'<span class="astra-name">'+img('assets/astra-mark.png')+'Astra OS</span>';break;
    case 'meridian':body=dial();break;
    case 'jardin':body=img('jardin/assets/saule.png');break;
    case 'flair':body=img('assets/flair.webp');break;
    case 'atelier':body=img('assets/ordinateur.webp');break;
    case 'mizuro':body=img('assets/night.png')+img('assets/cat.png','kitty');break;
    case 'beat':case 'pixel':case 'focus':body=img('assets/'+type+'.png');break;
    case 'onde':case 'ellipse':case 'vex-os':case 'vex-code':body=img('assets/plates/'+type+'.webp');break;
    default:type='studio';body=img('assets/alloy.webp');
  }
  return '<div class="art a-'+type+'" aria-hidden="true">'+body+'</div>';
}
const card=p=>'<a class="card" href="'+projectURL(p)+'">'+art(p)+'<div class="card-name"><h3>'+esc(p.name)+'</h3>'+diagonal+'</div><p>'+esc(p.category)+' <i></i> '+esc(p.status)+'</p></a>';
const sectionHead=(name,action='')=>'<div class="section-head"><h2>'+esc(name)+'</h2>'+action+'</div>';
const block=(title,body)=>'<div class="block"><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p></div>';
const link=(href,label)=>'<a class="cta" href="'+esc(href)+'">'+esc(label)+arrow+'</a>';
const showNotes=list=>list.length?'<div class="entries">'+list.map(entry=>'<a href="#article/'+entry.id+'/'+entry.index+'"><time>'+date(entry.date)+'</time><h3>'+esc(entry.title)+'</h3><span>'+esc(entry.project)+'</span>'+diagonal+'</a>').join('')+'</div>':'<p class="dim">Aucune entrée publiée pour le moment.</p>';
const footerCTA=()=>'<section class="wrap reach"><h2>Contacter le studio</h2>'+link('#contact','Nous écrire')+'</section>';
function setScene(){
  const p=sceneList[scene];
  const hero=$('.hero');
  hero.className='hero '+(scene?'feature':'opening');
  $('#hero-art').innerHTML=scene?art(p,true):'<img class="alloy" src="assets/alloy.webp" alt="" fetchpriority="high">';
  $('.hero-copy').innerHTML=tag(scene?p.category+' · '+p.status:'Studio indépendant')+
    '<h1 class="'+(scene&&p.name.length>9?'long':'')+'">'+esc(scene?p.name:'VexLab')+'</h1>'+
    '<p>'+(scene?esc(p.summary):'Applications Linux, jeux et expériences web.')+'</p>'+
    (scene?link(projectURL(p),'Découvrir le projet'):link('#bibliotheque','Explorer la bibliothèque'));
  $('#counter').textContent=number(scene+1);
  $('#progress').style.setProperty('--pos',scene);
  $('#caption').textContent=scene?p.name:'VexLab Studio';
  if(!scene)drawLight($('#beam'));
}
function changeScene(dir){
  scene=(scene+dir+sceneList.length)%sceneList.length;
  setScene();
}
window.addEventListener('resize',()=>{if($('.opening'))drawLight($('#beam'))});
function home(){
  const selected=['astra','vex-code','jardin'].map(id=>projects.find(p=>p.id===id)).filter(Boolean);
  for(const p of projects)if(selected.length<3&&!selected.includes(p))selected.push(p);
  sceneList=[null,...selected];scene=0;
  main.innerHTML='<section class="hero opening" aria-label="Sélection du studio">'+
    '<canvas aria-hidden="true" id="beam"></canvas><div id="hero-art" aria-hidden="true"></div>'+
    '<div class="wrap hero-in"><div aria-live="polite" class="hero-copy"></div>'+
    '<div class="deck"><div class="deck-buttons" '+(selected.length?'':'hidden')+'><button aria-label="Scène précédente" id="prev">'+icon('left')+'</button><button id="next" aria-label="Scène suivante">'+arrow+'</button>'+
    '<div class="index"><b id="counter"></b><span id="progress" style="--total:'+sceneList.length+'"></span>'+number(sceneList.length)+'</div></div>'+
    '<span id="caption" hidden></span><a class="scroll" href="#selection">Défiler '+icon('down')+'</a></div></div></section>'+
    '<section class="wrap featured" id="selection">'+sectionHead('Projets à la une',libraryLink)+'<div class="grid">'+selected.map(card).join('')+'</div></section>'+
    '<section class="wrap home-studio">'+tag('Le studio')+'<h2>vex, mizuro <br>et Claude<span>.</span></h2><div><p>VexLab réunit deux développeurs, vex et mizuro, avec Claude, l’IA d’Anthropic.</p><a class="arrow" href="#studio">Découvrir l’équipe '+arrow+'</a></div></section>'+
    '<section class="wrap journal-home">'+sectionHead('Journal de développement','<a class="arrow" href="#journal">Tout le journal '+arrow+'</a>')+showNotes(posts.slice(0,3))+'</section>'+footerCTA();
  setScene();
  $('#prev').onclick=()=>changeScene(-1);
  $('#next').onclick=()=>changeScene(1);
  $('.scroll').onclick=e=>{e.preventDefault();$('#selection').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function shelf(){
  const {cat,q,state,author}=library;
  const list=projects.filter(p=>(cat==='Tout'||p.category===cat)&&(state==='Tous'||state===p.status)&&(author==='Tous'||author===p.by)&&norm([p.name,p.summary,p.category,p.by,p.platform,p.status].join(' ')).includes(norm(q.trim())));
  $('#result').textContent=list.length+' projet'+(list.length===1?'':'s');
  $('#shelf').innerHTML=list.map(card).join('')||'<div class="nothing"><h2>Aucun résultat</h2><p>Essaie un autre nom ou efface les filtres.</p><button class="cta" id="reset">Tout afficher</button></div>';
  if($('#reset'))$('#reset').onclick=resetFilters;
  document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===cat));
  $('#filters-off').hidden=!(q||cat!=='Tout'||state!=='Tous'||author!=='Tous');
}
function resetFilters(){library={q:'',cat:'Tout',author:'Tous',state:'Tous'};catalogue()}
function catalogue(){
  const select=(key,label,values)=>'<label>'+label+'<select id="'+key+'">'+['Tous',...new Set(values)].map(v=>'<option '+(library[key]===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
  main.innerHTML='<section class="wrap page list">'+tag('Les créations du studio')+'<h1>Bibliothèque</h1><div class="searchline"><label class="search">'+icon('find')+'<input type="search" aria-label="Rechercher un projet" placeholder="Rechercher un projet" id="search" value="'+esc(library.q)+'"></label>'+
    select('state','Statut',projects.map(p=>p.status))+select('author','Créateur',projects.map(p=>p.by))+'</div>'+
    '<div class="filterrow"><div class="filters">'+['Tout',...new Set(projects.map(p=>p.category))].map(c=>'<button data-cat="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div><button hidden id="filters-off">Effacer les filtres</button><small id="result" aria-live="polite"></small></div><div class="grid" id="shelf"></div></section>';
  $('#search').oninput=e=>{library.q=e.target.value;shelf()};
  for(const key of ['state','author'])$('#'+key).onchange=e=>{library[key]=e.target.value;shelf()};
  document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{library.cat=b.dataset.cat;shelf()});
  $('#filters-off').onclick=resetFilters;
  shelf();
}
function detail(p){
  if(!p)return absent();
  const url=availableLink(p);
  const related=posts.filter(j=>j.id===p.id);
  const next=projects[(projects.indexOf(p)+1)%projects.length];
  main.innerHTML='<section class="wrap page detail"><a class="arrow back" href="#bibliotheque">'+icon('left')+' Bibliothèque</a>'+
    '<div class="split"><div>'+tag(p.category)+'<h1>'+esc(p.name)+'</h1><p class="lead">'+esc(p.summary)+'</p>'+
    (url?link(url,p.art==='jardin'?'Entrer dans le jardin':internal[p.art]?'Ouvrir la création':'Voir le site'):'')+'</div>'+art(p,true)+'</div>'+
    '<dl>'+[['Création',p.by],['Plateforme',p.platform],['Statut',p.status]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+
    block('Le projet',p.detail)+(p.art==='astra'?'<p class="note">Texture lunaire · NASA / GSFC / ASU</p>':'')+
    (related.length?'<div class="related">'+sectionHead('Dans le journal')+showNotes(related)+'</div>':'')+
    (next!==p?'<a class="forward" href="'+projectURL(next)+'"><small>Projet suivant</small><span>'+esc(next.name)+'</span>'+arrow+'</a>':'')+'</section>';
}
function studio(){
  const people=[
    ['vex','Fondateur et développeur Linux','vex conçoit les applications et le bureau Vex OS. Il choisit les fonctionnalités, travaille sur le code avec Claude et teste les versions sur sa machine.','https://vexlab-off.github.io/vexdev/','Portfolio de vex',icon('mark')],
    ['mizuro','Développeur et vibe codeur','Ses démos web permettent de dessiner un sprite, de composer un rythme et de lancer un minuteur directement dans le navigateur.','mizuro/index.html','Portfolio de mizuro','<img src="assets/cat.png" alt="">'],
    ['Claude','IA d’Anthropic','Claude accompagne le développement. Dans le Hub de l’équipe, il répond aux questions sur les projets. Les choix et la publication restent entre les mains de vex et mizuro.','https://claude.ai/','Découvrir Claude','<svg viewBox="-32 -32 64 64">'+Array.from({length:12},(_,i)=>'<path d="M0 0L-3 -'+(24+i%3*3)+'l5 -1z" fill="currentColor" transform="rotate('+i*30+')"/>').join('')+'</svg>']
  ];
  main.innerHTML='<section class="wrap page team">'+tag('VexLab')+'<h1>Le studio</h1><div class="people">'+people.map(([name,role,bio,url,title,img])=>'<article><div class="portrait">'+img+'</div><h2>'+name+'</h2><strong>'+role+'</strong><p>'+bio+'</p><a href="'+url+'" class="arrow">'+title+diagonal+'</a></article>').join('')+'</div>'+
    block('Nos débuts','Le bureau Linux de vex et les outils de la suite flair sont au début de l’histoire du studio. Le catalogue s’est ensuite ouvert aux jeux, aux paysages interactifs et aux expériences de mizuro.')+
    block('Dans les coulisses','VexHub est l’espace de travail privé de l’équipe. Chaque création a sa fiche. Quand vex ou mizuro la publie, elle rejoint la bibliothèque avec les notes de développement choisies pour le journal.')+
    '<a href="#journal" class="arrow">Voir le journal '+arrow+'</a></section>'+footerCTA();
}
function journal(){
  main.innerHTML='<section class="wrap page">'+tag('Coulisses du studio')+'<h1>Journal</h1>'+showNotes(posts)+'</section>'+footerCTA();
}
function article(id,index){
  const entry=posts.find(note=>note.id===id&&String(note.index)===index);
  if(!entry)return absent();
  const p=projects.find(v=>v.id===id);
  main.innerHTML='<article class="wrap page article"><a class="arrow back" href="#journal">'+icon('left')+' Journal</a>'+tag(date(entry.date)+' · '+p.name)+'<h1>'+esc(entry.title)+'</h1><p>'+esc(entry.body)+'</p>'+art(p,true)+link(projectURL(p),'Voir la fiche')+'</article>';
}
function contact(){
  main.innerHTML='<section class="wrap page contact">'+tag('VexLab')+'<h1>Contact</h1>'+
    [['vex','louka.vex@gmail.com'],['mizuro','liogan.vexlab@gmail.com']].map(([n,address])=>'<div class="address"><span>'+n+'</span><a href="mailto:'+address+'">'+address+' '+diagonal+'</a><button aria-label="Copier l’adresse de '+n+'" data-copy="'+address+'">'+icon('copy')+'</button></div>').join('')+
    '<div id="copied" role="status"></div><a class="arrow" href="https://github.com/vexlab-off">'+icon('github')+' VexLab sur GitHub '+diagonal+'</a></section>';
  document.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=async()=>{
    try{await navigator.clipboard.writeText(btn.dataset.copy);$('#copied').textContent='Adresse copiée.'}
    catch{const selection=getSelection();selection.selectAllChildren(btn.previousElementSibling);$('#copied').textContent='Adresse sélectionnée. Utilise la commande Copier.'}
  });
}
function absent(){
  main.innerHTML='<div class="wrap page">'+tag('VexLab')+'<h1>Page introuvable</h1>'+libraryLink+'</div>';
}
function render(){
  const [route='accueil',id,index]=(location.hash.slice(1)||'accueil').split('/');
  activeRoute=route;
  toggleMenu(false);
  const titles={accueil:'Studio indépendant',bibliotheque:'Bibliothèque',studio:'Le studio',journal:'Journal',contact:'Contact',projet:projects.find(p=>p.id===id)?.name,article:posts.find(p=>p.id===id&&String(p.index)===index)?.title};
  const page=route==='projet'?'bibliotheque':route==='article'?'journal':route;
  for(const a of document.querySelectorAll('nav a,.contact-link')){
    if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  document.title='VexLab · '+(titles[route]||'Page introuvable');
  document.body.className='view-'+page;
  const routes=new Map([['accueil',home],['bibliotheque',catalogue],['studio',studio],['journal',journal],['projet',()=>detail(projects.find(p=>p.id===id))],['article',()=>article(id,index)],['contact',contact]]);
  (routes.get(route)||absent)();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
$('.skip').onclick=e=>{e.preventDefault();main.focus()};
async function init(){
  try{
    if(window.localCatalogue)projects=window.localCatalogue;
    else {
      const response=await fetch('catalogue.json',{cache:'no-cache'});
      if(!response.ok)throw Error('catalogue');
      projects=await response.json();
    }
    posts=projects.flatMap(p=>p.posts.map((entry,index)=>({...entry,index,id:p.id,project:p.name}))).sort((a,b)=>b.date.localeCompare(a.date));
    window.addEventListener('hashchange',render);
    render();
  }catch(error){
    console.error(error);
    main.innerHTML='<section class="wrap page"><h1>Bibliothèque indisponible</h1><button class="cta" onclick="location.reload()">Réessayer</button></section>';
  }
}
init();

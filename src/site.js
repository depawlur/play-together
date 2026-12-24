'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), root=$('#app');
const {stories,q,extra,labels,shop,guide,workshop,refs,slots}=D, key='play-together.v1';
let state={day:1,days:{},flags:{}};
function warn(){$('#notice').textContent='Хранилище браузера недоступно. Галочки действуют до перезагрузки.'}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}}
function toggle(k){state.flags[k]=!state.flags[k];save()}
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const cap=t=>t[0].toUpperCase()+t.slice(1);
const heading=(a,b,c)=>`<div class="page"><div class="kicker">${a}</div><h2>${b}</h2><p>${c}</p></div>`;
const out=(u,t)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`;
const propsForWeek=w=>[...new Set([...stories[w][1].split(' '),...slots.slice(w*7,w*7+7).filter(Boolean).map(o=>o[0])])];
const tag=k=>`<a class="tag" href="#lab-${k}">${labels[k]}</a>`;
const list=(rows)=>rows.map(([title,desc])=>`<article class="box"><h3>${title}</h3><p>${desc}</p></article>`).join('');
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
$('#readme').onclick=()=>download(new Blob([readme],{type:'text/markdown;charset=utf-8'}),'README.md');
$('#print').onclick=()=>window.print();
const tasks=[];
for(let d=0;d<364;d++){
 const w=Math.floor(d/7),i=d%7,r=stories[w],p=slots[d];
 tasks.push({id:'q'+d,d:d+1,keys:r[1].split(' '),t:q[w][i],a:r[i+2],label:r[0]});
 if(p)for(let z=0;z<2;z++){
   const [k,n]=p,[t,a]=extra[k][n*2+z];
   tasks.push({id:k+'-'+(n*2+z),d:d+1,keys:[k],t,context:z?extra[k][n*2][0]:'',a:cap(a)+'.',label:labels[k]+' · '+(z?'А если…':'Ещё задача')});
 }
}
function entry(x,showDay=false){
 return `<article class="entry"><span class="small">${showDay?'<a href="#day-'+x.d+'">День '+x.d+' ↗</a> · ':''}${x.label}${x.context?' · '+esc(x.context):''}</span><details><summary>${esc(x.t)}</summary><p>${esc(x.a)}</p></details><button data-f="${x.id}" aria-pressed="${!!state.flags[x.id]}">${state.flags[x.id]?'★ В избранном':'☆ В избранное'}</button></article>`
}
function flags(){
 $$('[data-f]').forEach(b=>b.onclick=()=>{toggle(b.dataset.f);const on=!!state.flags[b.dataset.f];b.textContent=on?'★ В избранном':'☆ В избранное';b.setAttribute('aria-pressed',on);if($('#fav')?.getAttribute('aria-pressed')==='true')$('#search').dispatchEvent(new Event('input'))})
}
function weeks(w){
 const days=q[w].map((t,i)=>w*7+i+1);
 return `<aside class="box"><div class="spread"><span class="eyebrow">Неделя ${w+1} из 52</span><a class="small" href="#year">Все недели →</a></div><h3>${stories[w][0]}</h3><div class="dots">${days.map(d=>`<a aria-label="День ${d}" class="${state.day===d?'on ':''}${state.days[d]?'done':''}" href="#day-${d}">${d}</a>`).join('')}</div><div class="small">Реквизит основной игры и дополнительных задач</div>${propsForWeek(w).map(tag).join('')}<details class="daylist gap"><summary>Сюжет по дням</summary>${days.map((d,i)=>`<a href="#day-${d}" ${state.day===d?'aria-current="step"':''}>${d}. ${q[w][i]}</a>`).join('')}</details></aside>`
}
function today(d){
 const w=Math.min(51,Math.floor((d-1)/7)),todayTasks=tasks.filter(v=>v.d===d);
 const primary=todayTasks[0]||{t:'Придумай своё приключение',a:D.final};
 state.day=d;save();
 const props=d<=3?['person','brick']:d===365?[]:[...new Set(todayTasks.flatMap(v=>v.keys))];
 const cue=d===1?'«Здесь пока пусто. Поставим первый кирпич здесь или там?»':d===2?'«Кто будет жить за этой дверью? Проверим, входит ли корова?»':d===3?'«Строитель зевает. Покажешь, где ему поспать?»':d===365?'«Что ты хочешь построить завтра?»':['«Что случилось? Покажи мне».','«Давай я подержу, а ты попробуешь?»','«Что возьмём с собой?»','«Сначала покажешь ты или я?»','«Как ещё можно попробовать?»','«Давай поменяемся работой?»','«Проверим, получилось ли у нас?»'][(d-1)%7];
 const arrow=(n,v)=>n>0&&n<=365?`<a class="move" aria-label="День ${n}" href="#day-${n}">${v}</a>`:'';
 const done=!!state.days[d];
 root.innerHTML=`<div class="cols"><div class="stack"><article class="box lead"><div class="spread"><span class="eyebrow">День ${d} · 5–15 минут</span><div class="row">${arrow(d-1,'←')}${arrow(d+1,'→')}</div></div>
 <h2>${primary.t}</h2><p>${primary.a}</p><div class="row"><button class="btn" id="done" aria-pressed="${done}">${done?'✓ Сыграли':'Отметить как сыгранное'}</button><a href="#day-${d===365?1:d+1}">${d===365?'Начать снова':'Дальше'} →</a></div></article>
 <div class="box"><div class="eyebrow">Что сказать ребёнку</div><h3>${cue}</h3><p class="note">Дайте время ответить. Можно просто показать пальцем.</p><h3 class="subhead">Подготовка</h3><p>${d<=3?'Возьмите одну крупную фигурку и пять кубиков. Пусть ребёнок сам выберет первый цвет.':d===365?'Возьмите карту вашей деревни и любимых героев.':'Возьмите только то, что нужно для выбранной сцены. Подойдут крупные игрушки, коробки и рисунки.'}</p><div class="gap">${props.map(tag).join('')}</div><p class="note">${d<85?'Один играет за строителя, другой подаёт груз. Обменяйтесь ролями.':'Кто сегодня придумывает проблему, кто помогает, кто проверяет? По очереди сыграйте каждого.'}</p></div>
 ${todayTasks.length>1?'<h3>Если хочется продолжить</h3>'+todayTasks.slice(1).map(x=>entry(x)).join(''):''}</div>
 <div class="stack">${weeks(w)}<div class="box"><h3>Уже сыграли</h3>${progress()}<p class="note">Каждый день можно повторить. Отметка сохранится на этом устройстве.</p></div><a class="soft" href="#kit">Что купить или сделать дома →</a></div></div>`;
 $('#done').onclick=()=>{if(done)delete state.days[d];else state.days[d]=true;today(d);$('#done').focus({preventScroll:true})};flags()
}
function progress(){let n=Object.keys(state.days).length;return `<div class="bar"><div style="width:${100*n/365}%"></div></div><div class="small">${n} из 365 дней</div>`}
function year(){
 const chapters=['Первые постройки','Огород и приключения','Жители и урожай','Зимняя деревня'];
 root.innerHTML=heading('Календарь','Как растёт деревня','Начните в любой день. Каждый блок — одна неделя. Откройте историю, чтобы выбрать конкретный день.')+progress()+chapters.map((n,j)=>`<h3 class="space">${j+1}. ${n}</h3><div class="grid">${stories.slice(j*13,j*13+13).map(([name,k],i)=>{
 const w=i+13*j,b=w*7+1,days=q[w].map((_,s)=>b+s),target=days.find(d=>!state.days[d])||b;
 return `<a class="week box" href="#day-${target}"><span class="small">Неделя ${w+1} · Дни ${b}–${b+6} · ${days.filter(d=>state.days[d]).length}/7</span><h3>${name} ↗</h3><p class="small">${q[w][0]}</p></a>`}).join('')}</div>`).join('')+'<a class="btn gap" href="#day-365">День 365 · Финал →</a>'
}
function ideas(){
 root.innerHTML=heading('1 040 ситуаций','Что случилось?','Сначала дайте ребёнку время предложить решение. Нажмите на задачу, чтобы открыть подсказку. Звёздочка сохранит любимую игру.')+`<div class="tools"><input type="search" aria-label="Поиск" id="search" placeholder="Например, корова"><select id="filter" aria-label="Реквизит"><option value="">Весь реквизит</option>${Object.entries(labels).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><button class="soft" id="fav" aria-pressed="false">☆ Избранное</button><button class="btn" id="random">Наугад ↝</button></div><div id="matches" class="small" aria-live="polite"></div><div class="grid" id="results"></div><button id="more" class="soft gap">Показать ещё</button>`;
 let fav=false,limit=24,rows=[];
 function run(reset=true,random=false){
 const k=$('#filter').value,query=$('#search').value.toLowerCase().trim().replaceAll('ё','е');if(reset)limit=24;
 rows=tasks.filter(o=>(!fav||state.flags[o.id])&&(!k||o.keys.includes(k))&&[o.t,o.a,o.label,...o.keys.map(v=>labels[v])].join(' ').toLowerCase().replaceAll('ё','е').includes(query));
 const out=random&&rows.length?[rows[Math.floor(Math.random()*rows.length)]]:rows.slice(0,limit);
 $('#matches').textContent=rows.length?'Показано '+out.length+' из '+rows.length:'Ничего не найдено. Смените фильтр или добавьте задачу в избранное.';
 $('#results').innerHTML=out.map(x=>entry(x,true)).join('');$('#more').hidden=!random&&rows.length<=limit;$('#more').textContent=random?'Показать список':'Показать ещё';flags()
 }
 $('#search').oninput=$('#filter').onchange=()=>run();$('#fav').onclick=e=>{fav=!fav;e.target.setAttribute('aria-pressed',fav);e.target.textContent=fav?'★ Избранное':'☆ Избранное';run()};$('#random').onclick=()=>run(true,true);$('#more').onclick=()=>{limit+=24;run(false)};run()
}
function kit(){
 root.innerHTML=heading('Дом и покупки','Что пригодится','Сначала отметьте, что уже есть дома. Покупать всё сразу не нужно. Ссылки ведут на карточки товаров в США. Сверяйте возраст, комплектацию и наличие у продавца.')+`<div class="small" id="counts"></div>`+[...new Set(shop.map(a=>a[0]))].map(group=>`<h3 class="space">${group}</h3><div class="stack">${shop.map(([g,n,p,u],i)=>group===g?`<div class="item"><input type="checkbox" id="kit${i}" ${state.flags['kit'+i]?'checked':''}><div><label for="kit${i}">${n}</label><p>${p}</p>${u?out(u,'Посмотреть товар'):''}</div></div>`:'').join('')}</div>`).join('')+'<a class="btn gap" href="#lab">В мастерскую →</a>';
 const count=()=>$('#counts').textContent='Отмечено '+$$('.item input:checked').length+' из '+shop.length;count();$$('.item input').forEach(el=>el.onchange=()=>{toggle(el.id);count()})
}
function bytes(k){return Uint8Array.from(atob(files[k]),c=>c.charCodeAt(0))}
function lab(k){
 const i=Object.keys(labels).indexOf(k);
 root.innerHTML=heading('Мастерская для взрослых','26 моделей для печати','Нажмите на название. Поверните деталь пальцем, мышью или стрелками. Размеры указаны в ориентации печати.')+`<div class="cols"><div class="box"><div class="spread"><h3>${labels[k]}</h3><span class="small">${sizes[k].join(' × ').replaceAll('.',',')} мм</span></div><canvas width="800" height="540" tabindex="0" aria-label="Модель ${labels[k]}. Для поворота нажимайте стрелки."></canvas><div class="row"><button class="btn" id="stl">Скачать STL ↓</button><button id="printed" class="soft">${state.flags['print'+k]?'✓ Готово':'Отметить готовым'}</button><button id="reset">Сбросить вид</button></div><p class="note">${k}.stl · Деталь ${i+1} из 26</p></div><div class="picks">${Object.entries(labels).map(([a,n])=>`<a class="pick ${a===k?'on':''}" href="#lab-${a}">${state.flags['print'+a]?'✓ ':''}${n}</a>`).join('')}</div></div>
 <div class="warn">${guide[6][1]}</div><div class="grid">${list(workshop)}</div><div class="row gap"><a class="btn" href="#kit">Колёса и материалы →</a>${out(refs[0][1],'Идея моста')}</div>`;
 $('#printed').onclick=()=>{toggle('print'+k);lab(k)};$('#stl').onclick=()=>download(new Blob([bytes(k)],{type:'model/stl'}),k+'.stl');view(k)
}
function view(k){
 const data=new DataView(bytes(k).buffer),cv=$('canvas'),ctx=cv.getContext('2d'),tri=[],dim=sizes[k],s=470/Math.hypot(...dim),color=['tractor','grass','tree','sprout','melon'].includes(k)?[59,153,105]:['cow','car','milk','bucket'].includes(k)?[86,148,185]:[218,112,65];
 for(let f=0;f<data.getUint32(80,true);f++){
 let t=[];for(let i=0;i<9;i++)t.push(data.getFloat32(96+50*f+4*i,true)-dim[i%3]/2);tri.push(t)
 }
 let a,b,drag;
 function draw(){
 const c=Math.cos(a),d=Math.sin(a),e=Math.cos(b),f=Math.sin(b);
 function pt(t,i){const x=t[i],y=t[i+1],z=t[i+2],v=x*d+y*c;return [x*c-y*d,z*e+v*f,z*f-v*e]}
 const faces=tri.map(t=>{let A=pt(t,0),B=pt(t,3),C=pt(t,6);return [A,B,C,A[2]+B[2]+C[2]]}).sort((a,b)=>a[3]-b[3]);
 ctx.clearRect(0,0,800,540);
 for(let [A,B,C] of faces){
 const [x,y,z]=B.map((n,i)=>n-A[i]),[u,v,w]=C.map((n,i)=>n-A[i]),nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
 if(nz<=0)continue;
 let L=.65+.48*(-.4*nx+.7*ny+.55*nz)/Math.hypot(nx,ny,nz);ctx.fillStyle=ctx.strokeStyle='rgb('+color.map(q=>Math.round(q*L+6)).join(',')+')';ctx.beginPath();[A,B,C].forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](400+x*s,270-y*s));ctx.closePath();ctx.fill();ctx.stroke()
 }}
 $('#reset').onclick=()=>{a=-.46;b=['barn','market','bridge','arches'].includes(k)?1.14:.44;draw()};$('#reset').onclick();
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};cv.onlostpointercapture=cv.onpointerup=()=>drag=null;cv.onpointermove=e=>{if(!drag)return;a+=(e.clientX-drag[0])*.012;b+=(e.clientY-drag[1])*.012;drag=[e.clientX,e.clientY];draw()};
 cv.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();a+=e.key==='ArrowRight'?.16:e.key==='ArrowLeft'?-.16:0;b+=e.key==='ArrowDown'?.16:e.key==='ArrowUp'?-.16:0;draw()}
}
function route(){
 const [p,arg]=location.hash.slice(1).split('-'),home=!p||p==='home';
 $('#hero').hidden=!home;$('#resume').textContent=state.day>1?'Продолжить · День '+state.day+' →':'Начать игру →';
 $$('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+(home?'day':p)));
 if(p==='year')year();else if(p==='ideas')ideas();else if(p==='lab')lab(Object.hasOwn(labels,arg)?arg:'tractor');else if(p==='kit')kit();else if(p==='about')root.innerHTML=heading('Родителям','Игра с продолжением','На каждый день — одно действие, понятная цель и возможность что-то поменять.')+'<div class="stack wide">'+list(guide)+refs.map(([n,u])=>out(u,n)).join('')+'</div>';else today(+arg>=1&&+arg<=365&&Number.isInteger(+arg)?+arg:state.day);
 root.style.marginTop=home?'0':p==='day'?'28px':'0';window.scrollTo(0,0)
}
window.addEventListener('hashchange',route);route();

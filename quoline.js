'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const tr = (ru,en) => document.documentElement.lang === 'ru' ? ru : en;
const press = (element, value) => element.setAttribute('aria-pressed',String(value));
const demo = $('.demo');
const query = $('input[type=search]');
const seek = $('input[type=range]');
const tracks = ['Daybreak','At Dusk','North'];
const desk = $('#show-pin');
const pin = $('.pin');
let song = 0, playing = true, tipTimer;
let pinned = false, front = 'calc', touched = false;

function clock(){
  const time = new Date();
  $('.clock strong').textContent = time.toTimeString().slice(0,5);
  $('.clock small').textContent = time.toLocaleDateString(tr('ru-RU','en-GB'),{day:'numeric', month:'short'});
}
function music(){
  document.body.dataset.song = String(song);
  document.body.classList.toggle('paused',!playing);
  all('.track strong').forEach(n => n.textContent = tracks[song]);
  all('.toggle').forEach(b=>{
    press(b,playing);
    b.setAttribute('aria-label',playing ? tr('Пауза','Pause') : tr('Воспроизвести','Play'));
  });
  const n = seek.valueAsNumber;
  $('.times span').textContent = Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
function search(){
  const term=query.value.trim().toLowerCase();
  const names = [tr('Проводник','File Explorer'),tr('Блокнот','Notepad'),tr('Калькулятор','Calculator'),tr('Параметры','Settings'),'Chrome','Steam','Spotify','Discord','Telegram'];
  const results = names.filter(n=>n.toLowerCase().includes(term)).slice(0,3);
  const a=term.match(/^(-?\d{1,8})\s*([+\-*/])\s*(\d{1,8})$/);
  if(a){
    const x=Number(a[1]), y=Number(a[3]);
    const v={'+':x+y,'-':x-y,'*':x*y,'/':x/y}[a[2]];
    if(Number.isFinite(v))results.unshift('= '+v.toLocaleString(tr('ru','en')));
  }
  if(!results.length)results.push(tr('Попробуй Steam или 12 * 8','Try Steam or 12 * 8'));
  $('.results').replaceChildren(...results.map(name=>{
    const row=document.createElement('div');row.textContent=name;return row;
  }));
}
const countdown=$('#countdown');
let remaining=300, until=0;
function timer(){
  if(until){
    remaining=Math.max(0,Math.ceil((until-Date.now())/1000));
    if(!remaining)until=0;
  }
  press(countdown,!!until);
  countdown.title=until?tr('Пауза таймера','Pause timer'):tr('Запустить таймер','Start timer');
  const stamp=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
  countdown.querySelector('span').textContent=stamp;
  countdown.setAttribute('aria-label',countdown.title+' '+stamp);
}
countdown.onclick=()=>{
  timer();
  until=until?0:Date.now()+(remaining||300)*1000;
  timer();
};
function desktop(){
  desk.dataset.front=front;
  desk.classList.toggle('pinned',pinned);
  desk.classList.toggle('fresh',!touched);
  press(pin,pinned);
  pin.title=tr('Поверх других окон','Keep on top');
  pin.setAttribute('aria-label',pin.title);
  $('[data-window=calc]').setAttribute('aria-label',tr('Перейти в калькулятор','Switch to Calculator'));
  $('[data-window=notes]').setAttribute('aria-label',tr('Перейти в заметки','Switch to Notes'));
  let hint;
  if(pinned)hint=front==='calc'
    ? tr('Закреплён. Теперь нажми на заметки','Pinned. Now click Notes')
    : tr('Заметки активны, но калькулятор остался сверху','Notes is active, but the calculator stays on top');
  else if(front==='notes')hint=tr('Заметки перекрыли калькулятор. Закрепи его булавкой','Notes covers the calculator. Pin it to keep it on top');
  else hint=touched
    ? tr('Не закреплён. Нажми на заметки, и они перекроют калькулятор','Not pinned. Click Notes and it will cover the calculator')
    : tr('Нажми булавку, чтобы закрепить калькулятор сверху','Click the pin to keep the calculator on top');
  $('.hint').textContent=hint;
}
function setLang(lang){
  document.documentElement.lang=lang;
  all('[data-lang]').forEach(b=>press(b,b.dataset.lang===lang));
  document.title=tr('Quoline — своя панель задач для Windows 11 и 10','Quoline — A custom taskbar for Windows 11 and 10');
  $('meta[name=description]').content=tr('Бесплатная замена панели задач Windows. Живой остров, закрепление окон поверх других и управление музыкой.','Replace the Windows taskbar with Quoline. Pin windows on top, control music and use Live Island. Free for Windows 11 and 10, with optional Pro.');
  query.placeholder=tr('Найти приложение','Find an app');
  $('.tip').hidden=true;
  search();clock();music();desktop();timer();
}
function menu(open){
  $('#menu').setAttribute('aria-expanded',String(open));
  $('.links').classList.toggle('open',open);
}
$('#menu').onclick=()=>menu(!$('.links').classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu'))menu(false);
  if(!e.target.closest('[data-more]'))$('.tip').hidden=true;
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if($('.links').classList.contains('open'))$('#menu').focus();
    menu(false);$('.tip').hidden=true;
  }
});
all('[data-lang]').forEach(b=>b.onclick=()=>{
  setLang(b.dataset.lang);
  try{localStorage.setItem('quoline-lang2',b.dataset.lang)} catch {}
});
const code=(new URLSearchParams(location.search).get('ref')||'').toUpperCase();
try{localStorage.removeItem('quoline-ref')}catch{}
if(/^[A-Z0-9_]{2,16}$/.test(code)){
  all('.dl').forEach(a=>{a.href='https://api.quoline.app/ref/dl/'+code;a.removeAttribute('download')});
  $('.ref strong').textContent=code;$('.ref').hidden=false;
}
if(/^https?:$/.test(location.protocol)){
  fetch('/version.txt',{cache:'no-cache'}).then(r=>r.ok?r.text():'').then(v=>{
    if(/^\d+(\.\d+){1,3}$/.test(v.trim()))all('.vnum').forEach(n=>n.textContent=v.trim());
  }).catch(()=>{});
}
all('[data-look]').forEach(b=>b.onclick=()=>{
  demo.dataset.style=b.dataset.look;
  all('[data-look]').forEach(el=>press(el,el===b));
});
all('[data-more]').forEach(b=>b.onclick=()=>{
  const tip=$('.tip'), action=b.dataset.more;
  if(!tip.hidden&&tip.dataset.last===action){tip.hidden=true;return}
  tip.dataset.last=action;
  tip.classList.toggle('left',action==='stats');
  tip.textContent={
    stats:'CPU 18%  ·  RAM 63%  ·  GPU 34%',
    weather:tr('Рига · Солнечно · Ветер 3 м/с','Riga · Sunny · Wind 3 m/s'),
    sound:tr('Наушники · 75%   /   Батарея · 82%','Headphones · 75%   /   Battery · 82%'),
    time:new Date().toLocaleDateString(tr('ru-RU','en-GB'),{dateStyle:'full'})
  }[action];
  tip.hidden=false;
  clearTimeout(tipTimer);tipTimer=setTimeout(()=>tip.hidden=true,4500);
});
all('[data-skip]').forEach(b=>b.onclick=()=>{
  song=(song+Number(b.dataset.skip)+tracks.length)%tracks.length;
  seek.value=0;music();
});
all('.toggle').forEach(b=>b.onclick=()=>{playing=!playing;music()});
pin.onclick=()=>{pinned=!pinned;front='calc';touched=true;desktop()};
all('[data-window]').forEach(b=>b.onclick=()=>{front=b.dataset.window;touched=true;desktop()});
seek.oninput=music;
query.oninput=search;
for(let n=0;n<64;n++){
  const bar=document.createElement('span');
  bar.style.height=(9+Math.abs(Math.sin(n*.26)*Math.cos(n*.11))*90)+'%';
  bar.style.animationDelay=(-n*.238)+'s';$('.wave').append(bar);
}
function show(id){
  $('.scene').dataset.example=id;
  all('[data-show]').forEach(b=>press(b,b.dataset.show===id));
  all('.widget').forEach(w=>w.hidden=w.id!=='show-'+id);
  if(id==='find')search();
}
all('[data-show]').forEach(b=>b.onclick=()=>{
  show(b.dataset.show);
  if(matchMedia('(max-width:830px)').matches) $('.scene').scrollIntoView({block:'nearest'});
});
function deepLink(){
  const id=location.hash.slice(1);
  if(['pin','music','system','find','island'].includes(id))show(id);
  if(id==='safe')$('#safe').open=true;
}
window.addEventListener('hashchange',deepLink);
deepLink();setLang(document.documentElement.lang);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  document.body.classList.toggle('out',!entries[0].isIntersecting);
}).observe($('.scene'));
setInterval(()=>{
  if(document.hidden)return;
  if(until)timer();
  clock();
  if(playing){
    if(seek.valueAsNumber===234){song=(song+1)%tracks.length;seek.value=0}
    else seek.value=seek.valueAsNumber+1;
    music();
  }
},1000);

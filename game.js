{
// ===== 調整しやすい数字 =====
const CFG={gacha:100,snack:30,snackExp:25,dayCap:400,firstBonus:30,recoRate:1.2,quizRate:[0.5,1,1.2,1.5],pity:5,maxStar:5};
const H='https://www.hozan.co.jp/corp/denko2/pg/';
const CATS=[
 {id:'sym',n:'配線図記号',s:'記号'},{id:'mat',n:'材料および工具',s:'材料'},{id:'dev',n:'配線器具',s:'器具'},{id:'work',n:'工事の施工方法',s:'施工'},
 {id:'law',n:'法令',s:'法令'},{id:'fig',n:'複線図',s:'複線'},{id:'theo',n:'電気の基礎理論',s:'理論'}];
// 小分け：[id, 分野, 名前, 電工試験の虎のページ, 1ページに混ざっているときの目安]
const SUBS=[
 ['outlet','sym','コンセントの記号','1kigou1'],['sw','sym','スイッチの記号','1kigou2'],['sw2','sym','特殊なスイッチの記号','1kigou3'],['light','sym','照明器具の記号','1kigou4'],['brk','sym','遮断器・配線の記号','1kigou5'],
 ['pipe','mat','電線管','1material1'],['box','mat','ボックス・計測器','1material2'],['wtool','mat','電線の加工工具','1material3'],['ptool','mat','電線管・木材の工具','1material4'],['cable','mat','電線・ケーブル','1material5'],
 ['branch','dev','分岐回路','1haisen1'],['amp','dev','許容電流・幹線','1haisen2'],['leak','dev','漏電遮断器・電動機・三相200V','1haisen3'],
 ['place','work','施工場所と工事の種類','1method1'],['run','work','ケーブル・電線管工事','1method2'],['earth','work','接地工事・絶縁抵抗','1method3'],['meas','work','計測器の使い方','1method4'],
 ['koji','law','電気工事士法・工事業法','1laws','問3〜11'],['pse','law','電気用品安全法','1laws','問13〜16・20'],['tech','law','電圧の区分・技術基準','1laws','問1・2・12'],
 ['draw','fig','複線図の描き方','1figure','後半の3問くらい'],['count','fig','電線の最少本数','1figure','本数を答える問題'],['sleeve','fig','リングスリーブ','1figure','スリーブを答える問題'],
 ['ohm','theo','抵抗・電力・熱量','1theory','上から1〜9番目'],['ac','theo','交流・三相・力率','1theory','上から10・14・16番目'],['drop','theo','電圧降下・電力損失','1theory','上から11番目']
].map(([id,k,n,u,at])=>({id,k,n,url:H+u+'/',at:at||''}));
// best:得意分野（all=全分野） / lines: 弱点・好調・充電切れ・記録後
const CH=[
 {id:'wolf',n:'ウルフ',best:'law',l:['「{c}」が弱点だな。一緒に攻めるぞ！','「{c}」は合格ラインだ！','ぐぅ…国家資格の夢を見てた…','よっしゃ、手ごたえありだ！']},
 {id:'gorilla',n:'ボルトゴリラ',best:'theo',l:['「{c}」のパワーが足りないぜ、ウホッ！','「{c}」は100万ボルト級だ！','充電…切れ…','ビリビリきたぜ！']},
 {id:'owl',n:'ホー博士',best:'fig',l:['計算によると「{c}」が伸びどころじゃ','「{c}」は理論どおりの仕上がりじゃ','ホー…うとうとしておった','ホッホッ、知識が増えたのう']},
 {id:'fox',n:'ギアフォックス',best:'mat',l:['「{c}」、ぜんぶ分解して理解しよう！','「{c}」は設計どおり！','ネジがゆるんで…ねむい…','いい組み上がり！']},
 {id:'mouse',n:'チュータ',best:'mat',l:['「{c}」をロボと一緒にがんばるチュー！','「{c}」はばっちりチュー！','ロボも充電切れだチュー…','やったチュー！']},
 {id:'robot',n:'メカロボ',best:'dev',l:['「{c}」ノ データ ガ 不足シテイマス','「{c}」、良好デス','スリープモード…','学習データ、更新完了']},
 {id:'dodo',n:'ドド先輩',best:'work',l:['「{c}」、のんびり片づけようよ〜','「{c}」は先輩も安心だねえ','ちょっと…昼寝しすぎたかな','ふぅ、いい汗かいたね']},
 {id:'onmyo',n:'オンミョウ',best:'sym',l:['……「{c}」に陰りが見える','……「{c}」、陽の気に満ちている','……眠りもまた、定め','……面白い']},
 {id:'tsukiyo',n:'ツキヨ',best:'fig',l:['星が「{c}」を解けと告げてる','「{c}」、きれいに輝いてるね','今夜は曇りみたい…','星がひとつ増えたよ']},
 {id:'rocker',n:'セブンティーン',best:'theo',l:['「{c}」、まだ音が濁ってるな','「{c}」はもう十八番だろ','……弦がさびちまう','悪くないセッションだ']},
 {id:'takumi',n:'匠',best:'all',rare:4,l:['「{c}」は磨けば光るよ！','「{c}」、いい精度だね！','夜に磨く…むにゃ…','今日もミクロン単位で前進！']},
 {id:'sora',n:'匠空',best:'all',rare:2,l:['上から見ると「{c}」がくぼんでるよ！','「{c}」は高く飛べてる！','バッテリー切れで着陸中…','高度上昇！']}];
const RANK=[{n:'ひよっこ',lv:1,u:0},{n:'見習い',lv:5,u:20},{n:'職人',lv:10,u:40},{n:'親方',lv:18,u:60},{n:'マイスター',lv:25,u:80}];
const GOAL=10,KEY='meister-denko-v1';

const $=i=>document.getElementById(i),cat=i=>CATS.find(c=>c.id===i),sub=i=>SUBS.find(c=>c.id===i),inCat=k=>SUBS.filter(x=>x.k===k),chr=i=>CH.find(c=>c.id===i);
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dnum=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const int=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(Number(v))||0));
const isDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s);

// ===== 追加画像（art.js にある名前だけ使い、なければ今の絵） =====
const ART=new Set(window.ART||[]),art=n=>ART.has(n)?`img/art/${n}.webp`:'';
const pose=(id,p)=>art(`${id}-${p}`)||`img/${id}.webp`;
const badge=i=>art('badge-'+i)?`<img class="bdg" src="${art('badge-'+i)}" alt="">`:'';

// ===== 保存（読み込み時に形と範囲を検査する） =====
let ZU=null; // 図面集め（zumen.js）。下でつなぐ
function clean(o){
  o=o&&typeof o==='object'?o:{};const s={pt:int(o.pt,0,1e6),me:'',team:{},sh:{},sd:{},solved:{},mocks:[],days:[],last:isDay(o.last)?o.last:'',today:{d:'',got:0},miss:int(o.miss,0,99),exam:isDay(o.exam)?o.exam:'',trip:null,job:null,seen:{},lit:!!o.lit,prof:null,wt:null,wdone:int(o.wdone,0,1e6),dayq:isDay(o.dayq)?o.dayq:''};
  for(const c of CH){const t=o.team&&o.team[c.id];if(t)s.team[c.id]={lv:int(t.lv,1,99),ex:int(t.ex,0,9999),st:int(t.st,1,CFG.maxStar),rk:int(t.rk,0,4)}}
  const num=(v,b)=>Math.max(0,Math.min(b,Number(v)||0)),rec=(h,m)=>(Array.isArray(h)?h:[]).slice(-m).map(r=>{const n=num(r&&r[0],50);return[n,num(r&&r[1],n),r&&r[2]?1:0]}).filter(r=>r[0]>0);
  for(const c of CATS)s.solved[c.id]=int(o.solved&&o.solved[c.id],0,1e6);
  for(const x of SUBS){s.sh[x.id]=rec(o.sh&&o.sh[x.id],30);s.sd[x.id]=num(o.sd&&o.sd[x.id],1e6)}
  // 小分けのない古い記録は、その分野の全項目に均等に分ける
  if(!o.sh&&o.hist)for(const c of CATS){const L=inCat(c.id);for(const x of L){s.sh[x.id]=rec(o.hist[c.id],40).map(r=>[r[0]/L.length,r[1]/L.length,r[2]]).slice(-30);s.sd[x.id]=s.solved[c.id]/L.length}}
  if(Array.isArray(o.mocks))s.mocks=o.mocks.filter(m=>m&&isDay(m.d)).slice(-30).map(m=>({d:m.d,p:int(m.p,0,100)}));
  if(Array.isArray(o.days))s.days=o.days.filter(isDay).slice(-400);
  if(o.today&&isDay(o.today.d))s.today={d:o.today.d,got:int(o.today.got,0,9999)};
  if(o.trip&&(o.trip==='mock'||sub(o.trip)))s.trip=o.trip;
  const j=o.job;if(j&&Array.isArray(j.qs)&&j.qs.length&&j.qs.every(i=>QUIZ[i])&&(j.k==='mock'||sub(j.k)||cat(j.k)))s.job={k:j.k,n:int(j.n,0,50),c:int(j.c,0,50),p:int(j.p,0,100),qs:j.qs,i:int(j.i,0,j.qs.length),ok:int(j.ok,0,9),reco:!!j.reco};
  const p=o.prof;if(p&&/^[0-9a-f]{24}$/.test(p.id)&&/^[0-9a-f]{32}$/.test(p.sec)&&Array.isArray(p.w)&&p.w.length===3)s.prof={id:p.id,sec:p.sec,w:p.w.map(n=>int(n,0,999)),g:/^[A-Z0-9]{4,8}$/.test(p.g)?p.g:'',reg:!!p.reg};
  const w=o.wt;if(w&&Array.isArray(w.q)&&w.q.length===10&&w.q.every(i=>QUIZ.some(q=>q.id===i))&&Array.isArray(w.a))s.wt={wk:int(w.wk,0,1e6),q:w.q,a:w.a.slice(0,10).map(n=>int(n,0,3))};
  if(o.seen)for(const q of QUIZ)if(o.seen[q.id])s.seen[q.id]=int(o.seen[q.id],0,99);
  s.zu=ZU?ZU.clean(o.zu):o.zu;s.me=s.team[o.me]?o.me:Object.keys(s.team)[0]||'';return s;
}
let S;try{S=clean(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=clean({})}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

// ===== 勉強の状態 =====
function uSub(id){ // 項目の理解度：新しい順に重み20まで。確認テストは2倍。重み10に届くまでは低めに出す
  let w=0,c=0;for(const r of [...S.sh[id]].reverse()){const k=r[2]?2:1,t=Math.min(r[0]*k,20-w);if(t<=0)break;w+=t;c+=t*r[1]/r[0]}
  return w?Math.round(c/w*Math.min(1,w/10)*100):0;
}
const mean=(L,f)=>Math.round(L.reduce((a,x)=>a+f(x),0)/L.length);
const under=k=>mean(inCat(k),x=>uSub(x.id)); // 分野の理解度＝項目の平均
const prog=k=>mean(inCat(k),x=>Math.min(100,S.sd[x.id]/GOAL*100));
function addRec(id,n,c,q){S.sh[id].push([n,c,q?1:0]);S.sh[id]=S.sh[id].slice(-30);S.sd[id]+=n;S.solved[sub(id).k]+=n}
function addCat(k,n,c){const L=inCat(k);for(const x of L){S.sh[x.id].push([n/L.length,c/L.length,0]);S.sh[x.id]=S.sh[x.id].slice(-30);S.sd[x.id]+=n/L.length}S.solved[k]+=n}
function addQ(q,ok){addRec(q.s,1,ok?1:0,1);S.seen[q.id]=(S.seen[q.id]||0)+1}
const avg=f=>Math.round(CATS.reduce((a,c)=>a+f(c.id),0)/CATS.length);
const batt=()=>Math.max(ZU.charge(),S.last?Math.max(0,100-25*Math.max(0,dnum(day())-dnum(S.last))):50); // 今日の1問だけでも50％まで充電
const reco=()=>[...SUBS].sort((a,b)=>uSub(a.id)-uSub(b.id)||S.sd[a.id]-S.sd[b.id])[0];
const need=lv=>15+5*lv;

function addExp(e){ // 今の相棒に経験値。昇級は理解度が条件
  const t=S.team[S.me];if(!t)return{lv:0};const l0=t.lv;t.ex+=e;
  while(t.lv<99&&t.ex>=need(t.lv)){t.ex-=need(t.lv);t.lv++}
  return{lv:t.lv-l0,rk:rankUp()};
}
function rankUp(){const t=S.team[S.me],u=avg(under),r0=t.rk;while(t.rk<4&&t.lv>=RANK[t.rk+1].lv&&u>=RANK[t.rk+1].u)t.rk++;return t.rk>r0}

// ===== 工房 =====
$('lamps').innerHTML=CATS.map((c,i)=>`<button class="lamp" data-lamp="${c.id}" style="--d:${[0,20,6,26,6,20,0][i]}"><div class="glow"></div><svg viewBox="0 0 32 44" aria-hidden="true"><rect x="10" y="0" width="12" height="11" rx="2" fill="#222"/><path d="M10 11C10 17 3 19 3 28a13 13 0 0 0 26 0c0-9-7-11-7-17z" class="glass" stroke="#17181a" stroke-width="1.5"/><path d="M12 30l2-8 2 6 2-6 2 8" fill="none" class="fil" stroke-width="1.8"/></svg><span></span></button>`).join('');
let sayT='';
function talk(){
  const c=chr(S.me);if(!c)return'';if(batt()<=25)return c.l[2];
  if(S.exam){const d=dnum(S.exam)-dnum(day());if(d>=0&&d<=30&&Math.random()<.4)return d?`試験まであと${d}日！`:'今日が本番！ 落ち着いていこう'}
  const s=[...SUBS].sort((a,b)=>uSub(b.id)-uSub(a.id))[0];
  return uSub(s.id)>=60&&Math.random()<.4?c.l[1].replace('{c}',s.n):c.l[0].replace('{c}',reco().n);
}
function rHome(){
  $('daily').innerHTML=ZU.card();
  const u=avg(under),b=batt(),t=S.team[S.me],c=chr(S.me);
  $('scene').style.setProperty('--lv',u/100);
  if(ART.has('room-dark')&&ART.has('room-lit')){$('scene').classList.add('art');// 15％未満は荒れた消灯の絵。そこから先は、点灯の絵と配置が同じ room-dim の上に room-lit を重ねて明るくする
    const base=u>=15&&art('room-dim')||art('room-dark');if($('roomDark').getAttribute('src')!==base)$('roomDark').src=base;
    $('roomLit').style.opacity=art('room-dim')?Math.min(1,Math.max(0,(u-15)/50)):Math.min(1,u/75);if(art('room-master'))$('roomMas').style.opacity=u>=80?1:0}
  document.querySelectorAll('.lamp').forEach((e,i)=>{const k=CATS[i],m=under(k.id);e.style.setProperty('--m',m/100);e.querySelector('.glass').setAttribute('fill',m?`color-mix(in srgb,#ffe69a ${20+m*.8}%,#3c4a49)`:'#3c4a49');e.querySelector('.fil').setAttribute('stroke',m?'#e88a12':'#8b9695');e.querySelector('span').innerHTML=`${k.s}<br>${m}%`;e.setAttribute('aria-label',`${k.n} 理解度${m}％`)});
  $('sU').innerHTML=u+'<small>%</small>';$('sP').innerHTML=avg(prog)+'<small>%</small>';$('sB').innerHTML=b+'<small>%</small>';
  if(c){
    $('hero').className=`hero s${t.rk}${b<=25?' sleep':''}`;$('hero').style.setProperty('--s',.74+t.rk*.07);$('hero').style.setProperty('--e',b<=25?.35:b<=50?.75:1);
    const src=b<=25?pose(c.id,'sleep'):t.rk===4?pose(c.id,'master'):`img/${c.id}.webp`;if($('heroImg').getAttribute('src')!==src){$('heroImg').src=src;$('heroImg').alt=c.n}
    $('hero').classList.toggle('posed',b<=25&&ART.has(c.id+'-sleep'));
    $('say').textContent=sayT||(ZU.done()?talk():'今日の1問、いっしょにやろう！');sayT='';
    $('hName').textContent=`${c.n}　Lv${t.lv}`;$('hRank').innerHTML=badge(t.rk)+RANK[t.rk].n;$('hExp').style.width=t.ex/need(t.lv)*100+'%';
    const r=RANK[t.rk+1];$('hNext').textContent=`次のレベルまで ${need(t.lv)-t.ex}`+(r?`／「${r.n}」への昇級：Lv${r.lv}と理解度${r.u}％`:'／最高位に到達');
  }
  const k=reco();
  $('reco').innerHTML=`<h3>きょうのおすすめ：${k.n}</h3><p>${cat(k.k).n}の中で、いま一番伸びる項目です。記録するとポイントが1.2倍になります。${k.at?`<br>リンク先では「${k.at}」が目安です。`:''}${S.exam&&dnum(S.exam)>=dnum(day())?`<br>試験まであと${dnum(S.exam)-dnum(day())}日`:''}</p><a class="btn main" data-go="${k.id}" href="${k.url}" target="_blank" rel="noopener">電工試験の虎で解く</a><button class="btn" data-rec="${k.id}">解いた結果を記録する</button>`;
}
// ===== 勉強 =====
let shown=null; // 勉強画面で開いている分野
function rStudy(){
  if(art('cat-mock'))$('mkI').src=art('cat-mock');const r=reco();if(!shown)shown=new Set([r.k]);
  $('subs').innerHTML=CATS.map(c=>`<details class="cat" data-c="${c.id}"${shown.has(c.id)?' open':''}><summary>${art('cat-'+c.id)?`<img class="bdg" src="${art('cat-'+c.id)}" alt="">`:''}<b>${c.n}</b><span class="${c.id===r.k?'tag':'mute'}">${c.id===r.k?'おすすめあり':''} ${under(c.id)}%</span><span class="bar"><i style="width:${under(c.id)}%"></i></span></summary>${inCat(c.id).map(x=>`<div class="sub"><h3>${x.n}</h3><span class="${x.id===r.id?'tag':'mute'}">${x.id===r.id?'おすすめ 1.2倍':`${uSub(x.id)}%・${Math.floor(S.sd[x.id]+.001)}問`}</span><span class="bar"><i style="width:${uSub(x.id)}%"></i></span>${x.at?`<p class="mute">リンク先の目安：${x.at}</p>`:''}<div class="acts"><a class="btn main" data-go="${x.id}" href="${x.url}" target="_blank" rel="noopener">解きに行く</a><button class="btn" data-rec="${x.id}">記録する</button></div></div>`).join('')}</details>`).join('');
}
$('subs').addEventListener('toggle',e=>{const c=e.target.dataset.c;if(c&&shown)e.target.open?shown.add(c):shown.delete(c)},true);

// ===== 記録 → 確認テスト → ごほうび =====
const open=h=>{$('sheet').innerHTML=h;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
const shut=()=>{$('dlg').close();render()};
const numRow=(id,l,v,max)=>`<div class="num"><label for="${id}">${l}</label><button type="button" data-st="${id}" data-by="-1" aria-label="${l}を減らす">−</button><input type="number" inputmode="numeric" id="${id}" value="${v}" min="0" max="${max}"><button type="button" data-st="${id}" data-by="1" aria-label="${l}を増やす">＋</button></div>`;
function report(k,back){
  if(k==='mock')open(`<h2>${back?'おかえり！ ':''}模擬試験の点数は？</h2>${numRow('fP','点数',60,100)}<details><summary>分野ごとの正解数も入れる（電球に反映）</summary>${CATS.map(c=>`<div class="mrow"><span>${c.n}</span><input type="number" inputmode="numeric" id="mc-${c.id}" min="0" max="50" aria-label="${c.n}の正解数" placeholder="正解"><span>/</span><input type="number" inputmode="numeric" id="mn-${c.id}" min="0" max="50" aria-label="${c.n}の問題数" placeholder="問題"></div>`).join('')}</details><p id="fE" role="alert"></p><button class="btn main" data-do="sendMock">記録して確認テスト（5問）へ</button><button class="btn" data-do="cancel">まだ解いていない</button>`);
  else open(`<h2>${back?'おかえり！ ':''}何問解けた？</h2><label for="fK">項目</label><select id="fK">${CATS.map(c=>`<optgroup label="${c.n}">${inCat(c.id).map(x=>`<option value="${x.id}"${x.id===k?' selected':''}>${x.n}</option>`).join('')}</optgroup>`).join('')}</select>${numRow('fN','解いた数',10,50)}${numRow('fC','正解した数',7,50)}<p class="mute">このあとの確認テスト3問の正解数で、もらえるポイントが0.5〜1.5倍に変わります。</p><p id="fE" role="alert"></p><button class="btn main" data-do="send">記録して確認テストへ</button><button class="btn" data-do="cancel">まだ解いていない</button>`);
}
function pick(ids,n){const p=shuf(QUIZ.map((q,i)=>i).filter(i=>ids.includes(QUIZ[i].s)||ids.includes(QUIZ[i].k)));return p.sort((a,b)=>(S.seen[QUIZ[a].id]||0)-(S.seen[QUIZ[b].id]||0)).slice(0,n)}
function send(){
  const k=$('fK').value,n=int($('fN').value,0,50),c=int($('fC').value,0,50);
  if(n<1)return $('fE').textContent='解いた数を1以上にしてください。';if(c>n)return $('fE').textContent='正解した数が、解いた数より多くなっています。';
  S.job={k,n,c,p:0,qs:pick([k],3),i:0,ok:0,reco:reco().id===k};addRec(k,n,c);began();
}
function sendMock(){
  const p=int($('fP').value,0,100),rows=[];
  for(const c of CATS){const n=int($('mn-'+c.id).value,0,50),r=int($('mc-'+c.id).value,0,50);if(r>n)return $('fE').textContent=`「${c.n}」の正解数が問題数より多くなっています。`;if(n)rows.push([c.id,n,r])}
  if(rows.reduce((a,r)=>a+r[1],0)>50)return $('fE').textContent='問題数の合計が50を超えています。';
  for(const [k,n,r] of rows)addCat(k,n,r);
  S.mocks.push({d:day(),p});S.job={k:'mock',n:50,c:Math.round(p/2),p,qs:shuf(CATS).slice(0,5).map(c=>pick([c.id],1)[0]),i:0,ok:0,reco:false};began();
}
function began(){S.trip=null;save();quiz()}
let ord=[],lock=false;
function quiz(){
  const j=S.job;if(!j)return shut();if(j.i>=j.qs.length)return finish();
  const q=QUIZ[j.qs[j.i]];ord=shuf(q.choices.map((_,i)=>i));lock=false;
  open(`<p class="mute">確認テスト ${j.i+1} / ${j.qs.length}　${sub(q.s).n}</p><p class="q">${q.q}</p>${q.f?`<div class="fig">${FIG[q.f]}</div>`:''}${ord.map((o,i)=>`<button class="ch" data-a="${i}"><b>${'イロハニ'[i]}</b><span>${q.choices[o]}</span></button>`).join('')}<div id="ex" hidden></div>`);
}
function answer(i){
  if(lock)return;lock=true;const j=S.job,q=QUIZ[j.qs[j.i]],ok=ord[i]===q.answer;
  document.querySelectorAll('.ch').forEach((b,x)=>{b.disabled=true;if(ord[x]===q.answer)b.classList.add('ok');else if(x===i)b.classList.add('ng')});
  if(ok)j.ok++;j.i++;addQ(q,ok);save();
  $('ex').innerHTML=`${art(S.me+(ok?'-joy':'-think'))?`<img class="react" src="${art(S.me+(ok?'-joy':'-think'))}" alt="">`:''}<p class="v${ok?'':' ng'}">${ok?'正解！':'おしい！'}</p><p>${q.exp}</p><button class="btn dark" data-do="next" style="margin-top:12px">${j.i<j.qs.length?'次の問題へ':'ごほうびを受け取る'}</button>`;$('ex').hidden=false;$('ex').scrollIntoView({block:'nearest'});
}
function finish(){
  const j=S.job,d=day();if(S.today.d!==d)S.today={d,got:0};
  const base=j.n*2+j.c*3,rate=CFG.quizRate[j.k==='mock'?Math.min(3,Math.floor(j.ok*3/5+.01)):j.ok],full=Math.round(base*rate*(j.reco?CFG.recoRate:1));
  const got=Math.min(full,Math.max(0,CFG.dayCap-S.today.got)),first=S.last!==d?CFG.firstBonus:0;
  S.today.got+=got;S.pt+=got+first;S.last=d;if(!S.days.includes(d))S.days.push(d);
  const c=chr(S.me),like=c.best==='all'||c.best===(sub(j.k)||{k:j.k}).k,exp=Math.round(got*(like?1.5:1)*(1+.1*(S.team[S.me].st-1))),r=addExp(exp),t=S.team[S.me];
  S.job=null;sayT=c.l[3];const bd=ZU.reward(j.n);S.dayq=d;
  const lit=!S.lit&&CATS.every(x=>under(x.id)>=60),ev=evq=r.rk&&t.rk===4?'meister':lit?'lit':'';if(evq==='lit')S.lit=true;save();LEAGUE.day();
  open(`<h2>おつかれさま！</h2><p class="big">+${got+first} pt</p><ul class="res"><li><span>解いた分（${j.n}問・正解${j.c}）</span><b>${base}</b></li><li><span>確認テスト ${j.ok}/${j.qs.length}問正解</span><b>×${rate}</b></li>${j.reco?`<li><span>おすすめ分野</span><b>×${CFG.recoRate}</b></li>`:''}${got<full?`<li><span>1日の上限（${CFG.dayCap}pt）に到達</span><b>${got}</b></li>`:''}${first?`<li><span>きょう最初の記録</span><b>+${first}</b></li>`:''}${bd?`<li><span>図面のピース</span><b>${bd}枚</b></li>`:''}<li><span>${c.n}の経験値${like?'（得意分野1.5倍）':''}</span><b>+${exp}</b></li></ul>${r.lv||r.rk?`<div class="up"><img src="${pose(c.id,'joy')}" alt="">${r.rk?`${c.n}が「${RANK[t.rk].n}」に昇級！`:`${c.n}が Lv${t.lv} になった！`}</div>`:''}<button class="btn main" data-do="${ev?'event':'home'}">${ev?'……工房のようすが変だ！':'工房へ戻る'}</button>`);
}

// 節目の一枚絵
let evq='';
function event(){const m=evq==='meister',c=chr(S.me),bg=art('event-'+evq);evq='';
  open(`<div class="evt${bg?' art':''}"${bg?` style="background-image:url(${bg})"`:''}>${m||!bg?`<img src="${m?pose(c.id,'master'):pose(c.id,'joy')}" alt="">`:''}<h2>${m?`${c.n}、マイスターに到達！`:'7つの電球がすべて点灯！'}</h2><p>${m?'レベルも理解度も最高位の条件を満たしました。':'全分野の理解度が60％を超えました。模擬試験に挑戦しよう。'}</p></div><button class="btn main" data-do="home">工房へ戻る</button>`)}

// ===== ガチャ =====
let spin=false;
function rGacha(){
  const f=!Object.keys(S.team).length;$('gTitle').textContent=f?'最初の相棒をむかえよう':'分電盤ガチャ';
  $('pull').textContent=f?'無料でブレーカーを入れる':`${CFG.gacha}pt でブレーカーを入れる`;$('pull').disabled=spin||(!f&&S.pt<CFG.gacha);$('sw').disabled=$('pull').disabled;
  if(!$('gMsg').textContent||$('gMsg').dataset.auto){$('gMsg').dataset.auto=1;$('gMsg').textContent=f?'夜の工房に、電気工事士をめざす仲間がやってきます。':S.pt<CFG.gacha?`あと${CFG.gacha-S.pt}ptで1回引けます。勉強してためよう。`:`あと${Math.floor(S.pt/CFG.gacha)}回引けます。`}
}
function pull(){
  const f=!Object.keys(S.team).length;if(spin||(!f&&S.pt<CFG.gacha))return;spin=true;$('got').hidden=true;$('panel').classList.remove('on');
  let c;const nu=CH.filter(x=>!S.team[x.id]);
  if(f)c=rnd(CH.filter(x=>!x.rare));
  else{S.pt-=CFG.gacha;const r=Math.random()*100;c=r<2?chr('sora'):r<6?chr('takumi'):rnd(CH.filter(x=>!x.rare));
    if(S.miss>=CFG.pity-1&&nu.length&&S.team[c.id]){const nn=nu.filter(x=>!x.rare);c=rnd(nn.length?nn:nu)}}
  const t=S.team[c.id];let m;
  if(!t){S.team[c.id]={lv:1,ex:0,st:1,rk:0};S.miss=0;if(!S.me)S.me=c.id;m=`${c.n}が仲間になった！`}
  else{S.miss++;if(t.st<CFG.maxStar){t.st++;m=`${c.n}が★${t.st}になった！`}else{S.pt+=50;m=`${c.n}は★最大。50ptに変わった！`}}
  save();$('pt').textContent=S.pt;delete $('gMsg').dataset.auto;$('gMsg').textContent='……カチッ';rGacha();
  setTimeout(()=>$('panel').classList.add('on'),60);
  setTimeout(()=>{$('got').className='got'+(c.rare?' rare':'');const bg=art(c.rare?'gacha-rare':'gacha-burst');$('got').style.background=bg?`url(${bg}) center/cover`:'';$('got').innerHTML=`<img src="${pose(c.id,'joy')}" alt="${c.n}">`;$('got').hidden=false;$('gMsg').textContent=m;spin=false;render();if(f)first()},850);
}
function first(){setTimeout(()=>{const c=chr(S.me);open(`<h2>${c.n}が相棒になった！</h2><div class="up"><img src="img/${c.id}.webp" alt="">工房はまだまっくら。</div><p>天井の7つの電球は、第二種電気工事士の学科試験の7分野です。</p><ul class="res"><li><span>理解度が上がる</span><b>電球が明るくなる</b></li><li><span>問題をたくさん解く</span><b>相棒のLvが上がる</b></li><li><span>しばらく勉強しない</span><b>充電が切れて眠る</b></li></ul><button class="btn main" data-do="home">工房へ行く</button>`)},900)}

// ===== なかま =====
function rTeam(){
  const o=Object.keys(S.team).length,c=chr(S.me),t=S.team[S.me];$('tN').textContent=`${o} / ${CH.length}`;
  $('det').innerHTML=c?`<img src="img/${c.id}.webp" alt=""><div><h3>${c.n}</h3><p>${'★'.repeat(t.st)}${'☆'.repeat(CFG.maxStar-t.st)}<br>Lv${t.lv}・${RANK[t.rk].n}<br>得意：${c.best==='all'?'全分野':cat(c.best).n}（経験値1.5倍）</p><button class="btn dark" data-do="snack"${S.pt<CFG.snack?' disabled':''}>差し入れ ${CFG.snack}pt → 経験値${CFG.snackExp}</button></div>`:'';
  $('grid').innerHTML=CH.map(x=>{const m=S.team[x.id];return m?`<button class="mem${x.id===S.me?' sel':''}" data-me="${x.id}" aria-pressed="${x.id===S.me}"><img src="img/${x.id}.webp" alt="">${x.n}<small>Lv${m.lv} ★${m.st}</small></button>`:`<div class="mem no"><img src="img/${x.id}.webp" alt="">？？？<small>${x.rare?'レア':'未加入'}</small></div>`}).join('');
  $('steps').innerHTML='<li><b>段位</b><b>昇級の条件（今の相棒で判定）</b></li>'+RANK.map((r,i)=>`<li><b>${badge(i)}${r.n}</b><span>${r.u?`Lv${r.lv} と 平均の理解度${r.u}％`:'はじめから'}</span></li>`).join('');
}

// ===== カルテ =====
function rKarte(){
  $('kSum').textContent=`勉強した日 ${S.days.length}日・解いた問題 ${CATS.reduce((a,c)=>a+S.solved[c.id],0)}問・平均の理解度 ${avg(under)}％`;
  $('kRows').innerHTML=CATS.map(c=>{const u=under(c.id),low=inCat(c.id).filter(x=>uSub(x.id)<60).length;return `<details class="kd"><summary class="row"><span>${c.n}</span><span>${u}%　<em>${S.solved[c.id]}問</em></span><span class="bar"><i class="${u<60?'low':''}" style="width:${u}%"></i></span><em>${low?`60％未満が${low}項目`:'全項目が60％以上'}</em></summary>${inCat(c.id).map(x=>{const v=uSub(x.id);return `<div class="row in"><span>${x.n}</span><span>${v}%　<em>${Math.floor(S.sd[x.id]+.001)}問</em></span><span class="bar"><i class="${v<60?'low':''}" style="width:${v}%"></i></span></div>`}).join('')}</details>`}).join('');
  $('kMock').innerHTML=S.mocks.length?`${art('badge-pass')&&S.mocks.some(m=>m.p>=60)?`<p style="margin-bottom:8px"><img class="bdg" style="width:52px;height:52px" src="${art('badge-pass')}" alt=""><b>合格ラインを突破！</b></p>`:''}<div class="mocks">${S.mocks.slice(-7).map(m=>`<div>${m.p}<i style="height:${m.p*1.2}px"></i></div>`).join('')}</div>`:'<p class="mute">まだ記録がありません。7つの電球がつき始めたら挑戦しよう。</p>';
  if(document.activeElement!==$('exam'))$('exam').value=S.exam;
}
const karteText=()=>`【学習カルテ】${day()}\n相棒：${chr(S.me)?`${chr(S.me).n} Lv${S.team[S.me].lv}（${RANK[S.team[S.me].rk].n}）`:'なし'}\n${$('kSum').textContent}\n`+CATS.map(c=>`■${c.n}：理解度${under(c.id)}％（${S.solved[c.id]}問）\n`+inCat(c.id).map(x=>`　・${x.n} ${uSub(x.id)}％`).join('\n')).join('\n')+(S.mocks.length?`\n模擬試験：${S.mocks.slice(-5).map(m=>m.p+'点').join(' → ')}`:'')+`\n次にやる項目：${reco().n}`;
async function copy(t){try{await navigator.clipboard.writeText(t);$('kMsg').textContent='コピーしました。';return true}catch(e){$('imp').value=t;$('kMsg').textContent='コピーできなかったので、上の欄に表示しました。長押しでコピーしてください。';return false}}

// 週間リーグ（league.js）に渡すもの
const LEAGUE=window.makeLeague({$,CATS,CH,chr,cat,shuf,FIG,QUIZ,open,shut,save,render:()=>{if(view==='league')render();else $('pt').textContent=S.pt},get S(){return S},
  sub,answered:addQ,pieces:n=>ZU.add(n)});

// 図面集め（zumen.js）に渡すもの
ZU=window.makeZumen({$,CATS,SUBS,cat,sub,shuf,QUIZ,FIG,uSub,day,open,save,render:()=>render(),answered:addQ,go:v=>go(v),get S(){return S}});S.zu=ZU.clean(S.zu);

// ===== 画面と操作 =====
let view='home';
function render(){$('pt').textContent=S.pt;({home:rHome,study:rStudy,gacha:rGacha,team:rTeam,league:()=>LEAGUE.render(),zu:ZU.render,karte:rKarte})[view]()}
function go(v){if(!S.me&&v!=='gacha')v='gacha';view=v;for(const x of ['home','study','gacha','team','league','karte','zu'])$('v-'+x).hidden=x!==v;document.querySelectorAll('nav button').forEach(b=>b.dataset.v===(v==='zu'?'home':v)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(v==='gacha'&&!spin){$('got').hidden=true;$('panel').classList.remove('on');$('gMsg').textContent=''}render();scrollTo(0,0)}
const DO={...LEAGUE.acts,...ZU.acts,send,sendMock,event,next:quiz,cancel(){S.trip=null;save();shut()},home(){$('dlg').close();go('home')},snack(){if(S.pt<CFG.snack)return;S.pt-=CFG.snack;const r=addExp(CFG.snackExp);save();render();if(r.rk)open(`<div class="up"><img src="img/${S.me}.webp" alt="">${chr(S.me).n}が「${RANK[S.team[S.me].rk].n}」に昇級！</div><button class="btn main" data-do="cancel">とじる</button>`)}};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-v],[data-go],[data-rec],[data-lamp],[data-do],[data-a],[data-st],[data-me],[data-w]');if(!b)return;const d=b.dataset;
  if(d.v)go(d.v);else if(d.go){S.trip=d.go;save()}else if(d.rec)report(d.rec);else if(d.lamp){const u=under(d.lamp),lo=inCat(d.lamp).sort((a,b)=>uSub(a.id)-uSub(b.id))[0];$('say').textContent=`${cat(d.lamp).n}：理解度${u}％。一番暗いのは「${lo.n}」${uSub(lo.id)}％`}
  else if(d.do)DO[d.do]();else if(d.w)LEAGUE.pick(+d.w);else if(d.a)answer(+d.a);else if(d.st){const i=$(d.st);i.value=int(+i.value+ +d.by,0,+i.max)}else if(d.me){S.me=d.me;rankUp();save();render();scrollTo(0,0)}
});
$('hero').addEventListener('click',()=>{$('say').textContent=talk()});
$('pull').addEventListener('click',pull);$('sw').addEventListener('click',pull);
$('dlg').addEventListener('cancel',e=>{if(S.job||LEAGUE.busy())e.preventDefault();else{S.trip=null;save();setTimeout(render)}});
$('exam').addEventListener('change',e=>{S.exam=isDay(e.target.value)?e.target.value:'';save()});
$('cpK').addEventListener('click',async()=>{if(await copy(karteText())){$('cpK').textContent='コピーしました';setTimeout(()=>$('cpK').textContent='カルテをコピー',1800)}});
const enc=()=>'MD1.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));
$('cpS').addEventListener('click',()=>copy(enc()));
$('doImp').addEventListener('click',()=>{try{const v=$('imp').value.trim();if(!v.startsWith('MD1.'))throw 0;const n=clean(JSON.parse(decodeURIComponent(escape(atob(v.slice(4))))));if(!n.me)throw 0;S=n;save();$('imp').value='';render();$('kMsg').textContent='復元しました。'}catch(e){$('kMsg').textContent='コードを読み取れませんでした。先頭の「MD1.」から最後まで貼り付けてください。'}});
// 電工試験の虎から戻ってきたら、記録画面を出す
const back=()=>{if(!$('title').hidden||document.visibilityState!=='visible'||$('dlg').open||!S.me)return;if(S.job)quiz();else if(S.trip)report(S.trip,true)};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){back();if(!$('dlg').open)render()}});
if(ART.has('room-dark')&&ART.has('room-lit'))for(const [i,n] of [['roomLit','room-lit'],['roomMas','room-master']])if(art(n))$(i).src=art(n);
if(art('gacha-panel')){$('panel').classList.add('art');$('panel').style.backgroundImage=`url(${art('gacha-panel')})`}
go('home');LEAGUE.day();
if(art('title')&&!S.job&&!S.trip){$('titleArt').src=art('title');$('title').hidden=false;$('start').addEventListener('click',()=>{$('title').hidden=true;back()})}else back();
}

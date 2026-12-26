// 週間リーグ。サーバーは「マイスターの塔」と同じ meister-tower-online（受け口は /api/dk/）
window.makeLeague=G=>{
const {$,CATS,CH,chr,cat,sub,shuf,QUIZ,FIG}=G,LV=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const API=(LV&&new URLSearchParams(location.search).get('api'))||'https://meister-tower-online.tnmtrt.workers.dev';
const DEMO=!LV&&!/\.github\.io$/.test(location.hostname); // GitHub以外（Claudeの見本）では通信せず、見本を出す
const W=window.DWORDS,NAMES={...Object.fromEntries(CH.map(c=>[c.id,c.n])),nero:'ネロ',okajun:'オカジュン',hayate:'ハヤテ',kurogane:'クロガネ',lionex:'ライオネクス',seraph:'セラフ',hakurou:'ハクロウ',guardian:'ガーディアン',libra:'リブラ',spino:'スピノボーン',verdict:'ヴェルディクト',eclipse:'エクリプス'};
const free=W.map(l=>l.map((w,i)=>i).filter(i=>l[i][1]==null));
const word=(p,i)=>{const w=W[p][i];return w?w[0].replace('{c}',NAMES[String(w[1]).split(':')[1]]||'？'):'？'};
const name=w=>w.map((n,p)=>word(p,n|0)).join('');
const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join('');
const rw=()=>free.map(l=>l[Math.floor(Math.random()*l.length)]);
const tag=t=>String(t||'').replace(/[^0-9a-f]/gi,'').toUpperCase();
const int=v=>Math.floor(+v)||0;
let B=null,err='',loading=false,scope='',edit=null,ord=[],posting=false;

// 塔・塔2で使っているID（同じ github.io の中だけ読める）。読むだけで書きこまない
function tower(){for(const k of ['okc-save2','mmrpg2'])try{const p=JSON.parse(localStorage.getItem(k)).prof;if(/^[0-9a-f]{24}$/.test(p.id)&&/^[0-9a-f]{32}$/.test(p.sec))return{id:p.id,sec:p.sec,w:[0,1,2].map(i=>{const n=p.w&&p.w[i];return Number.isInteger(n)&&W[i][n]?n:free[i][0]})}}catch(e){}return null}

async function api(op,b={}){
  if(DEMO)return demo(op,b);
  const p=G.S.prof,c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{const r=await fetch(API+'/api/dk/'+op,{method:'POST',signal:c.signal,headers:{'content-type':'application/json'},body:JSON.stringify({...(p&&p.reg||op==='join'?{id:p.id,sec:p.sec}:{}),...b})}),j=await r.json().catch(()=>({}));
    if(!r.ok)throw Object.assign(new Error(j.err||'server'),{code:j.err||(r.status===404?'none':'server')});return j}
  catch(e){if(!e.code||typeof e.code!=='string')e.code='net';throw e}finally{clearTimeout(t)}
}
const MSG={net:'通信できませんでした。電波を確かめて、もう一度押してください。','not found':'リーグは準備中です。サーバーの更新が終わると始まります。',auth:'このIDの合言葉がサーバーと合いません。塔で使っている端末から引き継ぎなおしてください。',code:'なかまコードは英数字4〜8文字です。',week:'週が切りかわりました。新しい週のテストを受けてください。',done:'今週のテストは、もう送ってあります。'};
const msg=e=>MSG[e.code]||'サーバーで問題が起きました。時間をおいて試してください。';

async function load(){if(loading)return;loading=true;try{B=await api('board',{scope:scope||(G.S.prof&&G.S.prof.g?'g':'all')});scope=B.scope;err=''}catch(e){err=msg(e)}loading=false;G.render()}
// 勉強した日の印。送れなかったら次に開いたとき、同じ日なら送りなおす
async function day(){const S=G.S;if(!S.prof||!S.prof.reg||!S.dayq)return;const n=new Date(),d=`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
  if(S.dayq!==d){S.dayq='';G.save();return}try{await api('day');G.S.dayq='';G.save();B=null}catch(e){}}

const left=t=>{const h=Math.max(0,Math.floor((t-Date.now())/36e5));return h>=24?`${Math.floor(h/24)}日${h%24}時間`:`${h}時間`};
const face=i=>`img/${chr(i)?i:'wolf'}.webp`;
const row=x=>`<div class="lg${x.me?' me':''}"><span class="n">${int(x.n)}</span><img src="${face(x.icon)}" alt=""><span>${name(x.w)}<br><small>#${tag(x.tag)}</small></span><span class="p">${int(x.pt)}</span></div>`;
const bulb=on=>`<svg viewBox="0 0 32 44" aria-hidden="true"><rect x="10" y="0" width="12" height="11" rx="2" fill="#0b0b0b"/><path d="M10 11C10 17 3 19 3 28a13 13 0 0 0 26 0c0-9-7-11-7-17z" fill="${on?'#ffe08a':'#3c4a49'}" stroke="#0b0b0b" stroke-width="1.5"/></svg>`;
function profHTML(){
  const S=G.S,t=tower(),e=edit||(edit={w:S.prof?[...S.prof.w]:t?[...t.w]:rw()}),same=S.prof&&t&&S.prof.id===t.id;
  const opt=p=>{const l=free[p].includes(e.w[p])?free[p]:[e.w[p],...free[p]];return l.map(i=>`<option value="${i}"${e.w[p]===i?' selected':''}>${word(p,i)}</option>`).join('')};
  return `<div class="nm"><h3>${S.prof&&S.prof.reg?'名前を変える':'名前を決めて参加する'}</h3><p>3つの単語を組み合わせます。本名は使いません。アイコンは今の相棒です。</p><p class="now" id="nmNow">${name(e.w)}</p>${[0,1,2].map(p=>`<select id="nm${p}" data-nm="${p}" aria-label="${['前','中','後ろ'][p]}の単語">${opt(p)}</select>`).join('')}<button class="btn" data-do="lgRand">おまかせで選ぶ</button>
   ${t&&!(S.prof&&S.prof.reg)?'<p class="demo">マイスターの塔のIDが見つかりました。同じIDで参加します。塔の名前や記録は変わりません。</p>':same?'<p class="mute">マイスターの塔と同じIDです。</p>':''}
   <p id="nmE" role="alert"></p><button class="btn main" data-do="lgJoin">${S.prof&&S.prof.reg?'この名前にする':'この名前で参加する'}</button>${S.prof&&S.prof.reg?'<button class="btn" data-do="lgBack">やめる</button>':''}</div>`;
}
function render(){
  const S=G.S,el=$('lgBody'),dm=DEMO?'<p class="demo">これは画面の見本です。ほかの参加者と得点は架空で、通信はしていません。GitHubに公開すると本物のリーグにつながります。</p>':'';
  if(edit||!S.prof||!S.prof.reg){el.innerHTML=dm+profHTML();return}
  if(!B){el.innerHTML=dm+(err?`<p role="alert">${err}</p><button class="btn" data-do="lgLoad" style="margin-top:12px">もう一度読みこむ</button>`:'<p>読みこみ中……</p>');if(!err)load();return}
  const m=B.me||{pt:0,sc:-1,dn:0,gr:0,n:0,up:0},done=m.sc>=0,wait=S.wt&&S.wt.wk===B.wk,inTop=B.list.some(x=>x.me);
  el.innerHTML=`${dm}<p class="mute" style="margin-top:6px">毎週月曜15時に切りかわります（あと${left(B.end)}）</p>
  <div class="wk"><h3>${name(S.prof.w)}</h3><p class="tot">${m.pt} 点${m.n?`<small style="font-size:.5em">　${m.n}位 / ${int(B.total)}人</small>`:''}</p>
   <div class="pts"><span>週間テスト</span><span class="bar"><i style="width:${done?m.sc*10:0}%"></i></span><b>${done?m.sc*10:0}/100</b><span>勉強した日</span><span class="bar"><i style="width:${Math.min(5,m.dn)*20}%"></i></span><b>${Math.min(5,m.dn)*10}/50</b><span>伸び</span><span class="bar"><i style="width:${m.gr*2}%"></i></span><b>${m.gr}/50</b></div>
   ${done?`<p>今週のテストは完了。${m.up?`1つ上まであと${m.up}点。`:''}${m.dn<5?'記録をつけた日が増えると、まだ点が入ります。':''}</p>`:`<button class="btn main" data-do="lgTest">${wait&&S.wt.a.length?S.wt.a.length>9?'答えを送る':'テストの続きをする':'今週のテストを受ける（10問・1回だけ）'}</button>`}
   ${B.last?`<p>先週：${B.last.pt}点${B.last.n?`・${B.last.n}位`:''}</p>`:''}</div>
  <div class="sect"><h3>みんなの電球</h3><div class="co" role="img" aria-label="7つのうち${B.all.lamps}つ点灯">${CATS.map((_,i)=>bulb(i<B.all.lamps)).join('')}</div><p>みんなの勉強日数 ${int(B.all.days)} / ${int(B.all.goal)}日。1人あたり週3日で、7つすべてつきます。</p></div>
  <div class="sect"><h3>上位5人</h3>${B.g?`<div class="seg"><button data-do="lgG" aria-pressed="${B.scope==='g'}">なかま ${B.g}</button><button data-do="lgAll" aria-pressed="${B.scope!=='g'}">全体</button></div>`:''}<div>${B.list.length?B.list.map(row).join('')+(m.n&&!inTop?row({n:m.n,w:S.prof.w,icon:S.me,tag:S.prof.id.slice(-4),pt:m.pt,me:1}):''):'<p>まだ記録がありません。最初の1人になろう。</p>'}</div><p class="mute">同じ点は同じ順位です。早さは競いません。</p></div>
  <div class="sect"><h3>なかまコード</h3><p>友達やクラスで同じコードを入れると、その中だけの順位が見られます。</p><label for="gc">英数字4〜8文字（空にすると抜けます）</label><input id="gc" value="${B.g||''}" maxlength="8" autocapitalize="characters" autocomplete="off" style="min-height:48px;border:2px solid var(--ink);border-radius:10px;padding:8px 12px;font-size:18px;width:100%"><p id="gE" role="alert"></p><button class="btn" data-do="lgCode">コードを決める</button><button class="btn" data-do="lgEdit">名前を変える</button></div>
  <p class="mute" style="margin-top:16px">送るのは、単語の名前・アイコン・なかまコード・テストの答え・勉強した日だけです。</p>`;
}
async function join(g){const S=G.S,p=S.prof;const r=await api('join',{w:p.w,icon:S.me,...(g!=null?{g}:{})});p.reg=true;p.g=r.g||'';G.save()}

// ---------- 週間テスト ----------
function show(){
  const T=G.S.wt;if(!T)return;if(T.a.length>=10)return send();
  const q=QUIZ.find(x=>x.id===T.q[T.a.length]);ord=shuf([0,1,2,3]);
  G.open(`<p class="mute">週間テスト ${T.a.length+1} / 10　${sub(q.s).n}</p><p class="q">${q.q}</p>${q.f?`<div class="fig">${FIG[q.f]}</div>`:''}${ord.map((o,i)=>`<button class="ch" data-w="${i}"><b>${'イロハニ'[i]}</b><span>${q.choices[o]}</span></button>`).join('')}<p class="mute">答え合わせは最後にまとめて出ます。</p>`);
}
function pick(i){const T=G.S.wt;if(!T||T.a.length>=10||posting)return;T.a.push(ord[i]);G.save();show()}
async function send(){
  if(posting)return;posting=true;const S=G.S,T=S.wt;G.open('<h2>採点中……</h2>');
  try{
    const r=await api('send',{wk:T.wk,a:T.a}),fresh=S.wdone!==T.wk,pt=fresh?r.sc*10:0;S.pt+=pt;if(fresh)G.pieces(5);S.wdone=T.wk;
    T.q.forEach((id,i)=>G.answered(QUIZ.find(q=>q.id===id),r.marks[i]));S.wt=null;G.save();B=null;posting=false;
    G.open(`<h2>${r.sc>=8?'すばらしい！':r.sc>=6?'合格ライン突破！':'おつかれさま！'}</h2><p class="big">${r.sc} / 10</p><ul class="res"><li><span>リーグの得点</span><b>+${r.sc*10+r.gr}</b></li>${r.gr?`<li><span>うち、伸びのボーナス</span><b>${r.gr}</b></li>`:''}<li><span>ガチャのポイント</span><b>+${pt} pt</b></li>${fresh?'<li><span>図面のピース</span><b>5枚</b></li>':''}</ul>${T.q.map((id,i)=>{const q=QUIZ.find(x=>x.id===id);return `<div><p><b style="color:var(--${r.marks[i]?'green':'red'})">${r.marks[i]?'○':'×'}</b> ${q.q}</p><p class="mute"><b>正解：${q.choices[q.answer]}</b><br>${q.exp}</p></div>`}).join('')}<button class="btn main" data-do="lgEnd">リーグへ戻る</button>`);
  }catch(e){posting=false;if(e.code==='week'||e.code==='done'){S.wt=null;G.save();B=null}
    G.open(`<h2>送れませんでした</h2><p>${msg(e)}</p>${S.wt?'<p>答えは保存してあります。</p><button class="btn main" data-do="lgSend">もう一度送る</button>':''}<button class="btn" data-do="lgEnd">リーグへ戻る</button>`)}
}
async function test(){
  const S=G.S;if(S.wt&&B&&S.wt.wk===B.wk)return show();if(posting)return;posting=true;
  try{const r=await api('start');posting=false;if(r.done){B=null;return G.render()}if(!r.q.every(i=>QUIZ.some(q=>q.id===i)))return G.open('<h2>ゲームが新しくなりました</h2><p>ページを読みこみ直してから、もう一度受けてください。</p><button class="btn main" data-do="lgEnd">わかった</button>');
    S.wt={wk:r.wk,q:r.q,a:[]};G.save();show()}catch(e){posting=false;G.open(`<h2>始められませんでした</h2><p>${msg(e)}</p><button class="btn" data-do="lgEnd">とじる</button>`)}
}
document.addEventListener('change',e=>{const p=e.target.dataset.nm;if(p==null||!edit)return;edit.w[+p]=+e.target.value;$('nmNow').textContent=name(edit.w)});
const re=()=>{B=null;err='';G.render()};
const acts={lgLoad:re,lgTest:test,lgSend:send,lgEnd(){G.shut()},lgEdit(){edit=null;edit={w:[...G.S.prof.w]};G.render()},lgBack(){edit=null;G.render()},lgRand(){edit.w=rw();G.render()},
  lgG(){scope='g';load()},lgAll(){scope='all';load()},
  async lgJoin(){const S=G.S,t=tower(),old=S.prof&&{...S.prof};if(posting)return;posting=true;if(!S.prof)S.prof={...(t?{id:t.id,sec:t.sec}:{id:hex(12),sec:hex(16)}),w:[],g:'',reg:false};S.prof.w=[...edit.w];
    try{await join();edit=null;posting=false;re();day()}catch(e){S.prof=old||null;posting=false;$('nmE').textContent=msg(e)}},
  async lgCode(){const v=$('gc').value.trim().toUpperCase();if(v&&!/^[A-Z0-9]{4,8}$/.test(v)){$('gE').textContent=MSG.code;return}try{await join(v);scope=v?'g':'all';re()}catch(e){$('gE').textContent=msg(e)}}};

// ---------- 見本（Claudeの画面用。架空の参加者） ----------
const D={sc:-1,dn:0,g:''};
async function demo(op,b){
  await new Promise(r=>setTimeout(r,150));const now=Date.now(),wk=Math.floor((Math.floor((now-216e5)/864e5)+3)/7),end=((wk+1)*7-3)*864e5+216e5,qs=()=>CATS.map(c=>QUIZ.filter(q=>q.k===c.id)).flatMap((l,i)=>[l[wk%l.length].id,...(i<3?[l[(wk+4)%l.length].id]:[])]);
  if(op==='join'){if(b.g!=null)D.g=b.g;return{ok:true,g:D.g}}if(op==='day'){D.dn=Math.max(1,D.dn);return{ok:true}}
  if(op==='start')return{wk,q:qs(),end,done:D.sc>=0};
  if(op==='send'){const marks=qs().map((id,i)=>QUIZ.find(q=>q.id===id).answer===b.a[i]);D.sc=marks.filter(Boolean).length;return{ok:true,sc:D.sc,gr:0,marks}}
  const pt=Math.max(0,D.sc)*10+D.dn*10,L=[[150,'owl',[5,3,1]],[130,'gorilla',[6,9,3]],[130,'mouse',[13,20,2]],[100,'fox',[16,21,0]],[70,'dodo',[7,8,11]],[40,'robot',[25,4,14]]].map(x=>({pt:x[0],icon:x[1],w:x[2],tag:'0000'})),A=[...L,...(D.sc>=0||D.dn?[{pt,icon:G.S.me,w:G.S.prof.w,tag:G.S.prof.id.slice(-4),me:true}]:[])].sort((x,y)=>y.pt-x.pt).map((x,_,a)=>({...x,n:1+a.filter(y=>y.pt>x.pt).length})),me=A.find(x=>x.me),up=me&&A.filter(x=>x.pt>pt).pop();
  return{wk,end,scope:b.scope==='g'&&D.g?'g':'all',g:D.g,joined:true,list:A.slice(0,5),total:A.length,all:{days:13+D.dn,goal:A.length*3,lamps:Math.floor((13+D.dn)*7/(A.length*3))},me:me?{n:me.n,pt,sc:D.sc,dn:D.dn,gr:0,up:up?up.pt-pt:0}:null,last:null}
}
return{render,day,pick,acts,busy:()=>posting}
};

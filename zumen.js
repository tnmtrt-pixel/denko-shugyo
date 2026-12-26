// 図面集め：問題を解くとパズルのピースがもらえ、公表問題の単線図をはめて完成させる
window.makeZumen=G=>{
const {$,CATS,SUBS,cat,sub,shuf,QUIZ,FIG,uSub,day}=G,Z=window.ZUMEN,L=Z.list;
const GIFT=2,RECMAX=4,N=4,ALLP=N*N; // はじめてのおまけ／記録でもらえる1日の上限／1辺のピース数
const COL={'VVF 2.0-2C':'#1769d2','VVF 2.0-3C':'#8a3fc4','VVF 1.6':'#e2571e','EM-EEF 2.0-2C':'#0b837c','VVR 2.0-2C':'#8b5e34','VVR 1.6-2C':'#8b5e34','E1.6':'#23913c','IV 1.6（E19）':'#b98900','IV 1.6（PF16）':'#b98900'};
const RD={jb:15,ob:18,R:15,cei:13,cer:15,fl:15,sw:6,pl:6,out:14,outr:14,ts:14,B:13,BE:13,M:15,gnd:2,ol:15,rr:9};
const NAME={jb:['VVF用ジョイントボックス','丸に斜線。VVFケーブルをつなぐ箱。'],ob:['アウトレットボックス','四角はジョイントボックス。電線管やケーブルをつなぐ金属などの箱。'],R:['ランプレセプタクル','丸にR。電球をねじ込む受け口。'],cei:['引掛シーリング（角）','四角の中に括弧。天井の照明を引っ掛けてつなぐ。'],cer:['引掛シーリング（丸）','丸の中に括弧。角形とは箱の形が違う。'],fl:['蛍光灯','丸の左右に長い箱。'],sw:['スイッチ','黒い丸。傍記がなければ単極（片切）スイッチ。'],pl:['確認表示灯（パイロットランプ）','白い丸。常時点灯・同時点滅・異時点滅がある。'],out:['コンセント','丸に縦線2本。壁側を塗りつぶす。'],ts:['タイムスイッチ','四角にTS。決めた時刻に入り切りする。'],B:['配線用遮断器','四角にB。過負荷や短絡で切れる。'],BE:['過負荷保護付漏電遮断器','四角にBE。漏電でも切れる。'],M:['電動機','丸にM。'],gnd:['接地極','だんだん短くなる横線。EDはD種接地工事。'],ol:['屋外灯','二重丸のまわりに印。外に付ける照明。'],rr:['リモコンリレー','三角を並べた印。数字は個数。']};
NAME.outr=NAME.out;

// ---------- 図面を線と点に ----------
const near=(d,x,y)=>d.n.find(n=>n[1]===x&&n[2]===y);
const DW=L.map((d,i)=>{const ls=d.l.map(l=>{
  const P=[];for(let i=1;i<l.length;i+=2)P.push([l[i],l[i+1]]);
  const cut=(a,b)=>{const n=near(d,...a),r=n?(n[0]==='cei'&&a[1]===b[1]?20:RD[n[0]]):0,q=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]+(b[0]-a[0])*r/q,a[1]+(b[1]-a[1])*r/q]};
  const m=P.length-1,Q=P.map(p=>[...p]);Q[0]=cut(P[0],P[1]);Q[m]=cut(P[m],P[m-1]);
  let bi=0,bv=0;Q.slice(1).forEach((p,i)=>{const v=Math.hypot(p[0]-Q[i][0],p[1]-Q[i][1]);if(v>bv){bv=v;bi=i}});return{c:l[0],Q,lab:[(Q[bi][0]+Q[bi+1][0])/2,(Q[bi][1]+Q[bi+1][1])/2,Math.abs(Q[bi][0]-Q[bi+1][0])<1]}});
  // 絵のある範囲だけを切り取って、ピースに分ける
  const X=[],Y=[],pt=(x,y,a=18)=>{X.push(x-a,x+a);Y.push(y-a,y+a)};d.n.forEach(n=>{pt(n[1],n[2],20);if(n[3]&&n[4]!=='b')X.push(n[4]==='l'?n[1]-18-n[3].length*8:n[1]+34+n[3].length*8);if(n[4]==='b')Y.push(n[2]+34)});ls.forEach(l=>l.Q.forEach(q=>pt(q[0],q[1],12)));d.o.forEach(o=>{X.push(o[0]-4,o[2]+4);Y.push(o[1]-15,o[3]+4)});d.s.forEach(o=>pt(o[0],o[1],26));(d.x||[]).forEach(o=>pt(o[0],o[1],8));
  const x0=Math.max(0,Math.min(...X)),y0=Math.max(0,Math.min(...Y)),w=Math.min(400,Math.max(...X))-x0,h=Math.min(340,Math.max(...Y))-y0;
  const v={x0,y0,w,h,cw:w/N,ch:h/N},at=(x,y)=>Math.max(0,Math.min(N-1,Math.floor((y-y0)/v.ch)))*N+Math.max(0,Math.min(N-1,Math.floor((x-x0)/v.cw)));
  // 何も描かれていないピース（形が同じなら入れかえてよい白いピース）
  const used=new Set();d.n.forEach(n=>[-12,12].forEach(a=>[-12,12].forEach(b=>used.add(at(n[1]+a,n[2]+b)))));d.o.forEach(o=>{for(let t=0;t<=1;t+=.05){const x=o[0]+(o[2]-o[0])*t,y=o[1]+(o[3]-o[1])*t;used.add(at(x,o[1]));used.add(at(x,o[3]));used.add(at(o[0],y));used.add(at(o[2],y))}});d.s.forEach(o=>used.add(at(o[0],o[1])));ls.forEach(l=>l.Q.slice(1).forEach((q,i)=>{for(let t=0;t<=1;t+=.02)used.add(at(l.Q[i][0]+(q[0]-l.Q[i][0])*t,l.Q[i][1]+(q[1]-l.Q[i][1])*t))}));
  let sd=i*7919+13;const rn=()=>(sd=(sd*1103515245+12345)%2147483648)/2147483648,V=[...Array(N*N)].map(()=>rn()<.5?1:-1),U=[...Array(N*N)].map(()=>rn()<.5?1:-1),order=[...Array(ALLP).keys()];for(let k=ALLP-1;k>0;k--){const j=Math.floor(rn()*(k+1));[order[k],order[j]]=[order[j],order[k]]}
  return{...d,ls,v,at,blank:order.filter(k=>!used.has(k)),V,U,order}});
// ピースの形。V[k]：右どなりとの境目、U[k]：下どなりとの境目の、でっぱりの向き
function shape(d,k){const {x0,y0,cw,ch}=d.v,c=k%N,r=Math.floor(k/N),x=x0+c*cw,y=y0+r*ch,f=n=>n.toFixed(1),T=Math.min(cw,ch)*.2;
  const side=(ax,ay,bx,by,o)=>{if(!o)return`L${f(bx)} ${f(by)}`;const q=(t,h)=>`${f(ax+(bx-ax)*t+(by-ay)/Math.hypot(bx-ax,by-ay)*h*o)} ${f(ay+(by-ay)*t-(bx-ax)/Math.hypot(bx-ax,by-ay)*h*o)}`;return`L${q(.4,0)}C${q(.44,T*.3)} ${q(.3,T*.45)} ${q(.34,T*.85)}C${q(.38,T*1.25)} ${q(.62,T*1.25)} ${q(.66,T*.85)}C${q(.7,T*.45)} ${q(.56,T*.3)} ${q(.6,0)}L${f(bx)} ${f(by)}`};
  return`M${f(x)} ${f(y)}`+side(x,y,x+cw,y,r?-d.U[k-N]:0)+side(x+cw,y,x+cw,y+ch,c<N-1?d.V[k]:0)+side(x+cw,y+ch,x,y+ch,r<N-1?d.U[k]:0)+side(x,y+ch,x,y,c?-d.V[k-1]:0)+'Z'}

const ink='#17181a',tx=(x,y,s,sz=11,a='middle',r='')=>`<text x="${x}" y="${y}" font-size="${sz}" text-anchor="${a}"${r}>${s}</text>`;
function symb(t,x,y,on){const f=on?'#ffd45c':'#fff',c=(r,z='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ink}" stroke-width="1.8"/>${z}`,pr=`<path d="M${x-3} ${y-5}q-4 5 0 10M${x+3} ${y-5}q4 5 0 10" fill="none" stroke="${ink}" stroke-width="1.8"/>`,bx=(s,w=13)=>`<rect x="${x-w}" y="${y-12}" width="${w*2}" height="24" fill="${f}" stroke="${ink}" stroke-width="1.8"/>${tx(x,y+4,s,12)}`;
  return{jb:()=>c(15,`<path d="M${x-13} ${y+2}L${x+2} ${y-13}M${x-10} ${y+10}L${x+10} ${y-10}M${x-2} ${y+13}L${x+13} ${y-2}" stroke="${ink}" stroke-width="1.6"/>`),ob:()=>`<rect x="${x-18}" y="${y-18}" width="36" height="36" fill="${f}" stroke="${ink}" stroke-width="1.8"/>`,
   R:()=>c(15,tx(x,y+5,'R',15)),M:()=>c(15,tx(x,y+5,'M',14)),cer:()=>c(15,pr),cei:()=>`<rect x="${x-20}" y="${y-12}" width="40" height="24" fill="${f}" stroke="${ink}" stroke-width="1.8"/>${pr}`,
   fl:()=>`<rect x="${x-32}" y="${y-6}" width="64" height="12" fill="${f}" stroke="${ink}" stroke-width="1.8"/>${c(12)}`,sw:()=>`<circle cx="${x}" cy="${y}" r="6" fill="${ink}"${on?' stroke="#ffb400" stroke-width="2.5"':''}/>`,pl:()=>c(5.5),
   out:()=>c(13,`<path d="M${x-12.4} ${y+4}a13 13 0 0 0 24.8 0z" fill="${ink}"/><path d="M${x-4.5} ${y-12}V${y+4}M${x+4.5} ${y-12}V${y+4}" stroke="${ink}" stroke-width="1.8"/>`),outr:()=>c(13,`<path d="M${x+4} ${y-12.4}a13 13 0 0 1 0 24.8z" fill="${ink}"/><path d="M${x-12} ${y-4.5}H${x+4}M${x-12} ${y+4.5}H${x+4}" stroke="${ink}" stroke-width="1.8"/>`),
   ts:()=>bx('TS'),B:()=>bx('B'),BE:()=>bx('BE'),gnd:()=>`<path d="M${x-12} ${y}h24M${x-8} ${y+5}h16M${x-4} ${y+10}h8" stroke="${on?'#23913c':ink}" stroke-width="2.6"/>`,
   ol:()=>c(15,`<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${ink}" stroke-width="1.6"/><path d="M${x-11} ${y-11}l5 5M${x+11} ${y-11}l-5 5M${x-11} ${y+11}l5-5M${x+11} ${y+11}l-5-5" stroke="${ink}" stroke-width="1.6"/>`),
   rr:()=>`<rect x="${x-9}" y="${y-19}" width="16" height="38" fill="${f}" stroke="${ink}" stroke-width="1.6"/><path d="M${x-8} ${y-18}l13 6-13 6zM${x-8} ${y-6}l13 6-13 6zM${x-8} ${y+6}l13 6-13 6z" fill="${ink}"/>`}[t]()}
function inner(i){ // 完成した図面の中身
  const d=DW[i],big=1;let s='';
  for(const o of d.o)s+=`<rect x="${o[0]}" y="${o[1]}" width="${o[2]-o[0]}" height="${o[3]-o[1]}" fill="#17181a" fill-opacity=".04" stroke="#6b7074" stroke-width="1.2" stroke-dasharray="9 3 2 3"/>${big?tx(o[0]+4,o[4]||d.rm&&o[0]<9?o[3]-6:o[1]-4,'施工省略',9.5,'start',' fill="#5a5e63"'):''}`;
  for(const p of d.s){const w=p[2].split(' ');s+=tx(p[0],p[1]-(w.length>1?8:-1),'電源',10.5)+(w.length>1?tx(p[0],p[1]+4,w[0],10.5)+tx(p[0],p[1]+16,w[1],10.5):tx(p[0],p[1]+13,w[0],10.5))}
  const th=q=>`<path d="${q}" fill="none" stroke="#6b7074" stroke-width="1.6"/>`;
  if(d.et)s+=th('M126 124H140V92M94 124H44V146')+`<circle cx="110" cy="124" r="11" fill="#fff" stroke="${ink}" stroke-width="1.6"/><path d="M110 116v6M104 122h12M106 125h8M108 128h4" stroke="${ink}" stroke-width="1.5"/><path d="M32 146h24M36 151h16M40 156h8" stroke="${ink}" stroke-width="2.4"/>`+tx(66,157,'ED',10);
  if(d.rm)s+=th('M62 60H79M70 60V134H79M105 134H192M160 134V205')+symb('B',92,134)+`<circle cx="132" cy="134" r="12" fill="#fff" stroke="${ink}" stroke-width="1.6"/>`+tx(132,138,'T',12)+tx(149,150,'R',9)+[205,219,233].map((y,j)=>symb('sw',160,y)+tx(170,y+4,'R '+'イロハ'[j],10,'start')).join('');
  if(d.g)for(const p of d.g)s+=th(`M${p[0]} ${p[1]-28}V${p[1]}`)+symb('gnd',p[0],p[1])+tx(p[0]+18,p[1]+12,'ED',10);
  for(const l of d.ls){const pt=l.Q.map((p,k)=>(k?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');s+=`<path d="${pt}" fill="none" stroke="${COL[l.c]}" stroke-width="4" stroke-linejoin="round"/>`;
    if(l.c!=='VVF 1.6'){const[x,y,v]=l.lab;s+=v?`<text x="${x-11}" y="${y}" font-size="10" text-anchor="middle" transform="rotate(-90 ${x-11} ${y})">${l.c}</text>`:tx(x,y-9,l.c,10)}}
  d.n.forEach((n,k)=>{s+=symb(n[0],n[1],n[2],1);if(n[3]){const w={cei:24,fl:36,gnd:16,rr:12,sw:11,pl:11}[n[0]]||18,q=n[4]||'r';s+=q==='b'?tx(n[1],n[2]+(n[0]==='sw'?20:n[0]==='cei'||n[0]==='gnd'?25:29),n[3],10.5):q==='l'?tx(n[1]-w,n[2]+4,n[3],10.5,'end'):tx(n[1]+w,n[2]+(n[0]==='rr'?20:4),n[3],10.5,'start')}});
  if(big&&d.x)for(const p of d.x)s+=tx(p[0],p[1],p[2],10);
  return s}
let uid=0;const FT=`font-family="'M PLUS 1p','Hiragino Sans',sans-serif" font-weight="700" fill="${ink}"`,bits=m=>{let c=0;for(;m;m&=m-1)c++;return c},paper=v=>`<rect x="${v.x0}" y="${v.y0}" width="${v.w}" height="${v.h}" fill="#fffdf4"/>`;
function board(i,m,o={}){ // m：はめたピースのビット。o.live：押せる、o.ghost：下絵、o.last：いまはめたピース
  const d=DW[i],v=d.v,id='pz'+(++uid),full=m===(1<<ALLP)-1,all=[...Array(ALLP).keys()],on=all.filter(k=>m>>k&1);
  return `<svg viewBox="${v.x0-3} ${v.y0-3} ${v.w+6} ${v.h+6}" role="img" aria-label="No.${i+1} ${d.t}の単線図。${on.length}/${ALLP}ピース" ${FT}><rect x="${v.x0}" y="${v.y0}" width="${v.w}" height="${v.h}" fill="#e3e6e4"/>${!full&&o.ghost?`<g opacity=".17">${inner(i)}</g>`:''}
   ${full?paper(v)+inner(i):on.length?`<clipPath id="${id}"><path d="${on.map(k=>shape(d,k)).join('')}"/></clipPath><g clip-path="url(#${id})">${paper(v)}${inner(i)}</g>`:''}
   ${full&&!o.live?'':all.map(k=>`<path d="${shape(d,k)}" ${m>>k&1?`fill="none" stroke="#17181a" stroke-opacity="${full?.22:.45}" stroke-width="1"${k===o.last?' class="pin"':''}`:`fill="#fff" fill-opacity="0" stroke="#8b9095" stroke-width="1.2"${o.live?` data-slot="${k}" class="slot" role="button" tabindex="0" aria-label="${Math.floor(k/N)+1}段目の左から${k%N+1}番目"`:''}`}/>`).join('')}</svg>`}
function piece(i,k){const d=DW[i],v=d.v,id='pc'+(++uid),c=k%N,r=Math.floor(k/N),t=Math.min(v.cw,v.ch)*.24,x=v.x0+c*v.cw-t,y=v.y0+r*v.ch-t,w=v.cw+t*2,h=v.ch+t*2,p=shape(d,k);
  return `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" ${FT}><clipPath id="${id}"><path d="${p}"/></clipPath><path d="${p}" fill="#17181a" opacity=".28" transform="translate(1.5 2.5)"/><g clip-path="url(#${id})">${paper(v)}${inner(i)}</g><path d="${p}" fill="none" stroke="#17181a" stroke-width="1.6"/></svg>`}

// ---------- 記録 ----------
const B=()=>G.S.zu,int=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(Number(v))||0)),okd=s=>/^\d{4}-\d\d-\d\d$/.test(s)?s:'';
function clean(o){o=o&&typeof o==='object'?o:{};const nw=Array.isArray(o.m),same=nw&&(!o.y||o.y===Z.year),s={y:Z.year,b:nw?int(o.b,0,9999):0,d:nw?okd(o.d):'',n:nw?int(o.n,0,99999):0,cur:int(o.cur,0,L.length-1),m:L.map((_,i)=>same?int(o.m[i],0,(1<<ALLP)-1):0),fin:{},ins:{},sy:{},rd:okd(o.rd),rc:int(o.rc,0,99),gh:o.gh===0?0:1,q:null};
  for(let i=0;i<L.length;i++)if(s.m[i]===(1<<ALLP)-1){s.fin[i]=okd(o.fin&&o.fin[i]);if(o.ins&&o.ins[i])s.ins[i]=1}
  for(const k in NAME)if(o.sy&&o.sy[k])s.sy[k]=1;if(o.q&&cat(o.q.k)&&QUIZ.some(q=>q.id===o.q.i))s.q={k:o.q.k,i:o.q.i};return s}
const FULL=(1<<ALLP)-1,cnt=i=>bits(B().m[i]);
const got=()=>Object.keys(B().fin).length,done=()=>B().d===day();
const add=n=>{B().b+=n};
// 記録・週間テストのごほうび
function reward(n){if(B().rd!==day()){B().rd=day();B().rc=0}const k=Math.max(0,Math.min(Math.floor(n/5),2,RECMAX-B().rc));B().rc+=k;add(k);return k}
const pc=(c='#ffd45c')=>`<svg class="bd" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h5c-2-5 6-5 4 0h6v5c5-2 5 6 0 4v6H3v-6c4 2 4-6 0-4z" fill="${c}" stroke="#17181a" stroke-width="1.6" stroke-linejoin="round"/></svg>`,sw=c=>`<i class="sw2" style="background:${c}"></i>`;

// ---------- 今日の1問 ----------
function card(){const i=B().cur,g=cnt(i),f=g===ALLP;
  return `<div class="dq"><div class="dqt"><div><h3>今日の1問</h3><p>${done()?'今日の分は終わりました。また明日！':'答えるとピース2枚。正解なら3枚。'}</p></div><b class="bc">${pc()} ${B().b}枚</b></div>${done()?'':'<button class="btn main" data-do="dq">今日の1問を解く</button>'}
  <button class="zb" data-do="zuGo"><span class="mini">${board(i,B().m[i])}</span><span><b>図面帳　${got()} / ${L.length}枚</b><br>No.${i+1} ${f?'完成！':`あと${ALLP-g}ピース`}${B().b&&got()<L.length?'<em>ピースをはめよう</em>':''}</span></button></div>`}
function dq(){if(done())return;if(B().q)return ask();const r=[...SUBS].sort((a,b)=>uSub(a.id)-uSub(b.id))[0].k;
  G.open(`<h2>どの分野に挑戦する？</h2><div class="pk">${CATS.map(c=>`<button data-dq="${c.id}"><img src="img/art/cat-${c.id}.webp" alt=""><span>${c.n}${c.id===r?'<small>いちばん苦手</small>':''}</span></button>`).join('')}</div><button class="btn" data-do="cancel">あとで</button>`)}
function choose(k){const q=shuf(QUIZ.filter(q=>q.k===k)).sort((a,b)=>(G.S.seen[a.id]||0)-(G.S.seen[b.id]||0))[0];B().q={k,i:q.id};G.save();ask()}
let ord=[],busy=false,cb=null;
const four=(q,c,f)=>{ord=shuf([0,1,2,3]);busy=false;cb=f;return `<p class="q">${q}</p>${ord.map((o,i)=>`<button class="ch" data-za="${i}"><b>${'イロハニ'[i]}</b><span>${c[o]}</span></button>`).join('')}<div id="dx" hidden></div>`};
function ans(i,a){if(busy||!cb)return;busy=true;const ok=ord[i]===a.v;document.querySelectorAll('.ch').forEach((b,x)=>{b.disabled=true;if(ord[x]===a.v)b.classList.add('ok');else if(x===i)b.classList.add('ng')});
  $('dx').innerHTML=`<p class="v${ok?'':' ng'}">${ok?'正解！':'おしい！'}</p>${a.f(ok)}`;$('dx').hidden=false;$('dx').scrollIntoView({block:'nearest'});cb=null}
function ask(){const q=QUIZ.find(x=>x.id===B().q.i);
  G.open(`<p class="mute">今日の1問　${sub(q.s).n}</p>`+four(q.q+(q.f?`<span class="fig">${FIG[q.f]}</span>`:''),q.choices,{v:q.answer,f:ok=>{G.answered(q,ok);const k=(ok?3:2)+(B().n?0:GIFT);B().q=null;B().d=day();const f=!B().n;B().n++;add(k);G.S.pt+=ok?10:5;G.save();
    return `<p>${q.exp}</p><p class="gb">${[...Array(k)].map(()=>pc()).join('')}</p><p style="text-align:center"><b>ピース${k}枚</b>と${ok?10:5}ptをもらった！${f?`<br>はじめてのおまけ${GIFT}枚入り`:''}</p><button class="btn main" data-do="zuGo">図面にはめる</button><button class="btn" data-do="home">工房へ戻る</button>`}}))}

// ---------- 図面帳 ----------
let pick=-1,last=-1,miss=0,hint=-1,drag=null;
// 手元に見せるピース：その図面のまだはめていないものから、持っている枚数だけ（最大6枚）
const tray=()=>DW[B().cur].order.filter(k=>!(B().m[B().cur]>>k&1)).slice(0,Math.min(B().b,6));
function render(){const i=B().cur,d=DW[i],g=cnt(i),f=g===ALLP,T=tray();if(!T.includes(pick))pick=-1;
  $('zuHead').innerHTML=`<h2>図面帳</h2><p class="mute">${Z.year} 技能試験 公表問題　${got()} / ${L.length}枚</p>`;
  $('zuStage').className='zs'+(f?' fin':'');$('zuStage').innerHTML=`<div class="zt"><b>No.${i+1}</b> ${d.t}</div>${board(i,B().m[i],{live:1,ghost:B().gh,last})}${f?`<span class="kan">完成<small>${(B().fin[i]||'').slice(5).replace('-','/')}</small></span>`:''}${B().ins[i]?'<span class="kan ken">検印</span>':''}`;
  if(hint>=0){const h=$('zuStage').querySelector(`[data-slot="${hint}"]`);if(h)h.classList.add('hint')}
  const cs=[...new Set(d.ls.map(l=>l.c))];
  $('zuCtl').innerHTML=(f?(B().ins[i]?`<p>完成と検印がそろいました。${got()<L.length?'次の図面を選ぼう。':'13枚すべて完成！'}</p>`:`<button class="btn main" data-do="zuTest">検印をもらう（1問）</button>`)
    :`<div class="th"><b class="bc">${pc()} ${B().b}枚</b><span id="zuMsg" aria-live="polite">${B().b?pick<0?'ピースを動かしてはめよう':'はめる場所を押そう':'今日の1問や問題の記録でもらえます'}</span><button data-do="zuGh" aria-pressed="${!!B().gh}">下絵${B().gh?'あり':'なし'}</button></div><div class="tr">${T.map(k=>`<button data-pc="${k}" class="${k===pick?'on':''}" aria-pressed="${k===pick}" aria-label="ピース">${piece(i,k)}</button>`).join('')}</div>`)
    +`<p class="lgd">${cs.map(c=>`<span>${sw(COL[c])}${c}</span>`).join('')}</p>${d.memo?`<p class="mute">特記：${d.memo}</p>`:''}`;
  $('zuList').innerHTML=DW.map((x,k)=>{const v=cnt(k),o=v===ALLP;return `<button class="zi${o?' fin':''}${k===i?' sel':''}" data-zu="${k}" aria-pressed="${k===i}">${board(k,B().m[k])}<b>No.${k+1}</b><small>${o?(B().ins[k]?'検印ずみ':'完成'):v?`${v}/${ALLP}`:'これから'}</small></button>`}).join('');
  $('zuSrc').href=Z.src}
let hold=false; // 記号の問題や完成の画面が出るまで、次を押せなくする
function later(f,t){hold=true;setTimeout(()=>{hold=false;f()},t)}
const sig=(d,k)=>[k>=N?d.U[k-N]:0,k%N<N-1?d.V[k]:0,k<ALLP-N?d.U[k]:0,k%N?d.V[k-1]:0].join(); // ピースの4辺の形
function put(k,at){ // ピースkを場所atへ
  if(hold||k<0)return;const i=B().cur,d=DW[i];if(!B().b||B().m[i]>>at&1)return;
  if(k!==at&&!(d.blank.includes(k)&&d.blank.includes(at)&&sig(d,k)===sig(d,at))){miss++;if(miss>=2)hint=k;render();$('zuMsg').textContent=miss>=2?'光っている場所にはまるよ':'そこではないみたい。形と線を見てみよう';const s=$('zuStage').querySelector(`[data-slot="${at}"]`);if(s)s.classList.add('no');return}
  // 白いピースどうしは入れかえてよい（並び順も入れかえて、同じピースが2回出ないようにする）
  if(k!==at){const a=d.order.indexOf(k),b=d.order.indexOf(at);[d.order[a],d.order[b]]=[at,k]}
  B().m[i]|=1<<at;B().b--;pick=-1;hint=-1;miss=0;last=at;const fin=B().m[i]===FULL;if(fin){B().fin[i]=day();G.S.pt+=100}G.save();G.render();
  const nw=d.n.find(n=>d.at(n[1],n[2])===at&&!B().sy[n[0]==='outr'?'out':n[0]]);
  if(nw)later(()=>symQ(nw[0]==='outr'?'out':nw[0],fin),550);else if(fin)later(finish,700)}
function symQ(t,fin){const o=shuf(Object.keys(NAME).filter(k=>k!==t&&k!=='outr'&&!(t==='ob'&&k==='jb')&&!(t==='jb'&&k==='ob'))).slice(0,3),c=[t,...o].map(k=>NAME[k][0]);B().sy[t]=1;G.save();
  G.open(`<p class="mute">ピースがはまった！</p><div class="sy"><svg viewBox="0 0 100 60" font-family="sans-serif" font-weight="700" fill="${ink}">${symb(t,50,30,1)}</svg></div>`+four('ピースに描かれたこの図記号は？',c,{v:0,f:ok=>{G.S.pt+=ok?10:0;G.save();return `<p><b>${NAME[t][0]}</b><br>${NAME[t][1]}</p>${ok?'<p>+10 pt</p>':''}<button class="btn dark" data-do="${fin?'zuFin':'cancel'}">${fin?'図面を見る':'つづける'}</button>`}}))}
function finish(){const i=B().cur,n=got();G.open(`<h2>No.${i+1} が完成！</h2><div class="zs fin">${board(i,FULL)}<span class="kan">完成</span></div><p>「${L[i].t}」の単線図がそろいました。100ptをもらった！${n===L.length?'<br><b>13枚すべて完成。公表問題をひと回りしました！</b>':''}</p><button class="btn main" data-do="zuTest">検印をもらう（1問）</button><button class="btn" data-do="cancel">あとで</button>`)}
function test(){if(hold)return;const i=B().cur,q=L[i].q;G.open(`<p class="mute">No.${i+1} の検印テスト</p>`+four(q[0],q.slice(1,5),{v:0,f:ok=>{if(ok){B().ins[i]=1;G.S.pt+=30}G.save();return `<p>${q[5]}</p>${ok?'<p>検印をもらった！ +30 pt</p>':'<p>もう一度受けられます。</p>'}<button class="btn dark" data-do="cancel">図面帳へ戻る</button>`}}))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dq],[data-za],[data-zu]');if(!b)return;const d=b.dataset;if(d.dq)choose(d.dq);else if(d.za)ans(+d.za,cb);else if(!hold){pick=hint=last=-1;miss=0;B().cur=+d.zu;G.save();render();scrollTo({top:0,behavior:'smooth'})}});
// ピースを指で動かす／押して選ぶ
const root=$('v-zu'),slotAt=(x,y)=>{const sv=$('zuStage').querySelector('svg'),b=sv.getBoundingClientRect(),v=DW[B().cur].v,c=Math.floor(((x-b.left)/b.width*(v.w+6)-3)/v.cw),r=Math.floor(((y-b.top)/b.height*(v.h+6)-3)/v.ch);return c<0||r<0||c>=N||r>=N?-1:r*N+c};
root.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-pc]');if(!b||hold)return;e.preventDefault();const k=+b.dataset.pc,sv=$('zuStage').querySelector('svg').getBoundingClientRect(),v=DW[B().cur].v,w=sv.width/(v.w+6)*(v.cw+Math.min(v.cw,v.ch)*.48);drag={k,b,x:e.clientX,y:e.clientY,w,el:null,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.el&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){const f=drag.el=document.createElement('div');f.className='fly';f.style.width=drag.w+'px';f.innerHTML=piece(B().cur,drag.k);document.body.append(f);drag.b.style.opacity=.25}if(drag.el)drag.el.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-62%)`});
addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const g=drag;drag=null;if(!g.el){pick=pick===g.k?-1:g.k;if(hint>=0&&pick!==hint)hint=-1;render();return}g.el.remove();const r=g.el&&slotAt(e.clientX,e.clientY-g.w*.12);if(r>=0&&!(B().m[B().cur]>>r&1)){pick=g.k;put(g.k,r)}else render()});
addEventListener('pointercancel',()=>{if(drag){if(drag.el)drag.el.remove();drag=null;render()}});
root.addEventListener('click',e=>{const s=e.target.closest('[data-slot]');if(s&&!hold){if(pick>=0)put(pick,+s.dataset.slot);else if(B().b)$('zuMsg').textContent='先に、下のピースを選んでね'}});
root.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const s=e.target.closest('[data-slot],[data-pc]');if(!s)return;e.preventDefault();if(s.dataset.pc){pick=+s.dataset.pc;render()}else if(pick>=0)put(pick,+s.dataset.slot)});
return{clean,card,render,done,reward,add,board,piece,charge:()=>done()?50:0,DW,acts:{dq,zuGo(){if($('dlg').open)$('dlg').close();const u=B();last=-1;if(u.m[u.cur]===FULL&&u.b){const n=u.m.findIndex(m=>m!==FULL);if(n>=0)u.cur=n}G.go('zu')},zuGh(){B().gh=B().gh?0:1;G.save();render()},zuTest:test,zuFin:finish}}
};

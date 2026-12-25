// 問題データと画像の検査。使い方：node tests/check.js
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');global.window={};
for(const f of ['questions.js','art.js'])new Function('window',fs.readFileSync(path.join(root,f),'utf8'))(window);
const game=fs.readFileSync(path.join(root,'game.js'),'utf8'),K=['sym','mat','dev','work','law','fig','theo'],bad=[],ids=new Set(),n={};
for(const q of window.QUIZ){
  if(ids.has(q.id))bad.push('idが重複: '+q.id);ids.add(q.id);n[q.k]=(n[q.k]||0)+1;
  if(!K.includes(q.k))bad.push('分野が不明: '+q.q);
  if(q.choices.length!==4||new Set(q.choices).size!==4)bad.push('選択肢が4つでないか重複: '+q.q);
  if(!(q.answer>=0&&q.answer<4))bad.push('正解の番号が不正: '+q.q);
  if(!q.exp)bad.push('解説なし: '+q.q);if(q.f&&!window.FIG[q.f])bad.push('図がない: '+q.q);
}
for(const k of K)if((n[k]||0)<6)bad.push('問題が6問未満: '+k);
for(const m of game.matchAll(/\{id:'(\w+)',n:'[^']+',best:/g))if(!fs.existsSync(path.join(root,'img',m[1]+'.webp')))bad.push('立ち絵がない: '+m[1]);
for(const a of window.ART)if(!fs.existsSync(path.join(root,'img/art',a+'.webp')))bad.push('追加画像がない: '+a);
console.log(`問題 ${window.QUIZ.length}問`,n,`追加画像 ${window.ART.length}枚`);
if(bad.length){console.error(bad.join('\n'));process.exit(1)}console.log('検査OK');

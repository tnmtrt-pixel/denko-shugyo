// questions.js から、サーバーの採点表（denko_q.js）を作る。問題を足したり直したりしたら実行し、サーバー側も更新する。
// 使い方：node tests/make_server_q.js （Meister-tower の server/src/denko_q.js の場所）
const fs=require('fs'),path=require('path');global.window={};
new Function('window',fs.readFileSync(path.join(__dirname,'../questions.js'),'utf8'))(window);
const out=process.argv[2];if(!out){console.error('書き出し先を指定してください');process.exit(1)}
fs.writeFileSync(out,'/* 自動生成（電工修行の tests/make_server_q.js）。[問題ID, 分野, 正解の番号] */\nexport const DKQ = [\n'+window.QUIZ.map(q=>'  '+JSON.stringify([q.id,q.k,q.answer])).join(',\n')+',\n];\n');
console.log(window.QUIZ.length+'問を書き出しました');

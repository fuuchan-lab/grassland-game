// v2.5: 版の番号と更新履歴
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch202 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
rep("const GAME_VERSION = '2.4.5';", "const GAME_VERSION = '2.5';");
rep("['2.4.5','2027-01-02',", "['2.5','2027-01-02','シカの群れと中ボス「暁の鹿王ヤマブキ」を追加。ヤマブキからは鎧・神弓・マナの刀が手に入り、マナの刀は火の刀か水の刀に変えられる。Ctrlでしゃがめる。矢が生き物やプレイヤーに刺さり、落ちた矢は拾える。弓を引く手と水しぶきを作り直した','Added deer herds and a mid-boss, Yamabuki the Stag King of Dawn. Yamabuki drops armor, the Sacred Bow or the Mana Katana, which can become a Fire or Water Katana. Press Ctrl to crouch. Arrows stick into creatures and you, and fallen arrows can be picked up. New bow hands and water splashes'],\n['2.4.5','2027-01-02',");
fs.writeFileSync(f, t); console.log('OK');

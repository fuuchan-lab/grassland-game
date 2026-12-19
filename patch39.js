// patch39: 骨の兵士（スケルトン）の更新で「P.blink is not iterable」が出ていたのを修正 (v3.0.6 のまま)
//  スケルトンのモデルには P.blink（まばたき用）がないのに、ゴブリンと同じ for(const m of P.blink) が書かれていた。→ 無ければ空として扱う。
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const a = h.indexOf('function updateSkeleton(s, dt, t){');
if(a < 0) throw new Error('updateSkeleton not found');
const key = 'for(const m of P.blink) m.visible';
const i = h.indexOf(key, a);
const next = h.indexOf('\nfunction ', a + 10);
if(i < 0 || (next > 0 && i > next)) throw new Error('blink loop not in updateSkeleton');
h = h.slice(0, i) + 'for(const m of (P.blink || [])) m.visible' + h.slice(i + key.length);
fs.writeFileSync(f, h);

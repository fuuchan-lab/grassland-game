// patch67: 打ち寄せる波と波の音、流れる川、川辺の葦とガマ、新生物「魔女」 (v4.9 -> v5.0)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const read = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("const GAME_VERSION = '4.9';", "const GAME_VERSION = '5.0';");
rep("scene.add(waterMesh);\n", "scene.add(waterMesh);\n" + read('shore_life.js'));
rep("const targetsList = ()=> onis.filter(k=>!k.dead)", read('witch_life.js') + "const targetsList = ()=> witches.filter(k=>!k.dead).concat(onis.filter(k=>!k.dead))");
rep("  scene.add(group);\n  const pend = [];", "  for(const m of buildChunkReeds(cx, cz)) group.add(m);\n  scene.add(group);\n  const pend = [];");
rep("updateOnis(dt, t, playing && !bagOpen); updateBow(dt, t);", "updateOnis(dt, t, playing && !bagOpen); updateWitches(dt, t, playing && !bagOpen); shoreTick(dt, t); updateBow(dt, t);");
rep("const centerOf = c => c.kind === 'dolphin' ?", "const centerOf = c => c.kind === 'witch' ? new THREE.Vector3(c.x, c.y + .95, c.z) : c.kind === 'dolphin' ?");
rep("const radiusOf = c => c.kind === 'dolphin' ?", "const radiusOf = c => c.kind === 'witch' ? .45 : c.kind === 'dolphin' ?");
rep("  else if(c.kind === 'oni') killOni(c);\n", "  else if(c.kind === 'oni') killOni(c);\n  else if(c.kind === 'witch') killWitch(c);\n");
rep("const pts = c.kind === 'slime' ? SCORE_SLIME :", "const pts = c.kind === 'witch' ? WITCH_SCORE : c.kind === 'slime' ? SCORE_SLIME :");
rep("if(c.kind === 'oni') c.provoked = true;", "if(c.kind === 'oni' || c.kind === 'witch') c.provoked = true;");
rep("p.y += c.kind === 'slime' ?", "p.y += c.kind === 'witch' ? 1.0 : c.kind === 'slime' ?");
// --- 波の音（波の絵と同じ周期）と魔法の音 ---
rep("lfo.start();   // 遠くの虫の声", `lfo.start();   // 遠くの虫の声
    const s1 = loop(), f1 = ctx.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = 650; surfG = ctx.createGain(); surfG.gain.value = 0; s1.connect(f1).connect(surfG).connect(master);      // 波のどよめき
    const s2 = loop(), f2 = ctx.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 1800; hissG = ctx.createGain(); hissG.gain.value = 0; s2.connect(f2).connect(hissG).connect(master);   // 砕けて引く泡の音`);
rep("let cricketG, ctx,", "let surfG, hissG, cricketG, ctx,");
rep("      if(info.moving){ step -= dt;", `      if(surfG){ const sd = seaD(player.pos.x, player.pos.z), near = 1 - Math.max(0, Math.min(1, (-sd - 6)/90)), p = performance.now()*.001/WAVE_T;
        let roar = 0, hiss = 0; for(const o of [0, .5]){ let q = ((p + o - .883) % 1 + 1) % 1; if(q > .5) q -= 1; const k = o ? .7 : 1; roar += k*(q < 0 ? Math.exp(-q*q/.02) : Math.exp(-q/.13)); hiss += k*(q < 0 ? Math.exp(-q*q/.002) : Math.exp(-q/.17)); }
        surfG.gain.setTargetAtTime(near*(.07 + .4*roar), now, .12); hissG.gain.setTargetAtTime(near*near*(.004 + .075*hiss), now, .12); }
      if(info.moving){ step -= dt;`);
rep("      else if(kind === 'rise'){", `      else if(kind === 'bolt'){ tone(900, 1900, .18, .14, 'triangle'); tone(1350, 2800, .14, .06, 'sine', .02); burst(.16, 4200, .08, 'bandpass', 0, 2); }
      else if(kind === 'chant'){ for(let i=0;i<8;i++){ const fq = 320*Math.pow(1.122, i); tone(fq, fq*1.06, .34, .08, 'sine', i*.24); tone(fq*1.5, fq*1.55, .3, .04, 'triangle', i*.24 + .05); } }
      else if(kind === 'spell'){ tone(220, 70, .6, .3, 'sawtooth'); tone(1400, 300, .5, .14, 'square'); burst(.6, 1200, .25, 'bandpass', 0, .8); }
      else if(kind === 'rise'){`);
fs.writeFileSync(f, h);

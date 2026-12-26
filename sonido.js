'use strict';
// Tech-house a 124 BPM generado en el navegador: no se descarga ningún audio.
// Se carga solo cuando la persona toca el botón. nivel(0..4) va sumando capas.
window.crearSonido = (ctxDado) => {
  const ctx = ctxDado || new (window.AudioContext || window.webkitAudioContext)();
  const paso = 60 / 124 / 4;
  const sal = ctx.createGain(), comp = ctx.createDynamicsCompressor(), mus = ctx.createGain(), fil = ctx.createBiquadFilter(), efe = ctx.createGain(), bombeo = ctx.createGain();
  sal.gain.value = 0; comp.threshold.value = -28; comp.ratio.value = 10; comp.attack.value = .001; comp.release.value = .16;
  fil.type = 'lowpass'; fil.frequency.value = 900; fil.Q.value = .8; mus.gain.value = .62; efe.gain.value = .55;
  bombeo.connect(fil); fil.connect(mus); mus.connect(comp); efe.connect(comp); comp.connect(sal); sal.connect(ctx.destination);
  const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0); let semilla = 7;
  for (let i = 0; i < nd.length; i++) { semilla = (semilla * 16807) % 2147483647; nd[i] = semilla / 1073741823 - 1; }
  const env = (t, a, d, v, dest) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(dest); return g; };
  const tono = (tipo, f, t, d, dest) => { const o = ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(t + d + .05); return o; };
  const ruido = (t, d, tipo, f, q, dest) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = nb; b.type = tipo; b.frequency.setValueAtTime(f, t); b.Q.value = q; s.connect(b); b.connect(dest); s.start(t, (t * 7.3) % .5, d + .05); return b; };
  const bombo = t => {
    const o = tono('sine', 150, t, .34, env(t, .002, .32, .7, fil)); o.frequency.exponentialRampToValueAtTime(46, t + .09);
    ruido(t, .012, 'highpass', 2500, .5, env(t, .001, .012, .22, fil));
    bombeo.gain.cancelScheduledValues(t); bombeo.gain.setValueAtTime(.35, t); bombeo.gain.linearRampToValueAtTime(1, t + .2);
  };
  const LA = 55, bajo = [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0], nota = [0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 10, 12, 0];
  let niv = 1, n = 0, prox = 0, reloj = 0, puesto = false;
  const tocar = (i, t) => {
    const s = i % 16, comp4 = Math.floor(i / 16) % 4;
    if (s % 4 === 0) bombo(t);
    if (s % 4 === 2) ruido(t, .07, 'highpass', 8000, .7, env(t, .001, .07, 1.1, bombeo));
    if (bajo[s]) { const g = env(t, .004, .15, .8, bombeo), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 7; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(220, t + .14); f.connect(g); tono('sawtooth', LA * 2 ** (nota[s] / 12), t, .17, f); }
    if (niv > 1 && (s === 4 || s === 12)) [0, .011, .023].forEach(d => ruido(t + d, .1, 'bandpass', 1700, .9, env(t + d, .001, d ? .13 : .02, 1.5, bombeo)));
    if (niv > 1 && s % 2) ruido(t, .025, 'highpass', 10000, .6, env(t, .001, .025, s % 4 === 3 ? .5 : .28, bombeo));
    if (niv > 2 && [3, 6, 11].includes(s)) { const raiz = comp4 === 3 ? 196 : 220, g = env(t, .004, .22, .8, bombeo), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1000; f.Q.value = .8; f.connect(g); [0, 3, 7, 10].forEach(x => tono('sawtooth', raiz * 2 ** (x / 12), t, .22, f)); }
    if (niv > 3 && [0, 3, 6, 10, 13].includes(s)) tono('triangle', 880 * 2 ** ([0, 3, 7, 10, 7][[0, 3, 6, 10, 13].indexOf(s)] / 12), t, .12, env(t, .002, .16, .4, bombeo));
  };
  const agenda = () => { while (prox < ctx.currentTime + .18) { tocar(n++, prox); prox += paso; } };
  const abrir = () => fil.frequency.setTargetAtTime([2400, 2400, 6000, 11000, 18000][niv], ctx.currentTime, .5);
  const api = {
    get puesto() { return puesto; },
    async poner() { puesto = true; await ctx.resume(); if (!puesto) return; clearInterval(reloj); prox = ctx.currentTime + .06; n = 0; reloj = setInterval(agenda, 60); agenda(); abrir(); sal.gain.cancelScheduledValues(ctx.currentTime); sal.gain.setTargetAtTime(1.1, ctx.currentTime, .25); },
    quitar() { puesto = false; sal.gain.cancelScheduledValues(ctx.currentTime); sal.gain.setTargetAtTime(0, ctx.currentTime, .08); setTimeout(() => { if (!puesto) { clearInterval(reloj); ctx.suspend(); } }, 450); },
    pausa(si) { if (!puesto) return; if (si) { clearInterval(reloj); ctx.suspend(); } else api.poner(); },
    nivel(v) { v = Math.max(1, Math.min(4, v)); if (v !== niv) { niv = v; abrir(); } },
    disco() { if (!puesto) return; const t = ctx.currentTime; [[523, .3], [1187, .22], [1873, .14], [2741, .09]].forEach(([f, v]) => tono('sine', f, t, .5, env(t, .001, .16 + v, v * .8, efe))); ruido(t, .04, 'bandpass', 3200, 1, env(t, .001, .04, .5, efe)); const o = tono('sine', 130, t, .14, env(t, .001, .13, .7, efe)); o.frequency.exponentialRampToValueAtTime(55, t + .1); },
    corte() { if (!puesto) return; const t = ctx.currentTime, b = ruido(t, .4, 'bandpass', 500, 1.1, env(t, .16, .24, .55, efe)); b.frequency.exponentialRampToValueAtTime(5200, t + .36); },
    prueba(v, s) { niv = v; sal.gain.value = 1.1; fil.frequency.value = [2400, 2400, 6000, 11000, 18000][v]; for (let t = .05, i = 0; t < s; t += paso) tocar(i++, t); },
  };
  return api;
};

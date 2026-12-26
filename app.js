'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Enlace de invitación a la comunidad. Mientras esté vacío, el botón le escribe a Mauro pidiendo entrar.
const COMUNIDAD = '';
const TEL = {presencial: '573105550702', virtual: '573222211130'};
// Con «reducir movimiento» (o ahorro de batería) la página va en modo suave: aparece y se desvanece, sin barridos ni desplazamientos.
// El visitante puede pedirla completa con el botón de la portada.
let pideTodo = false;
try { pideTodo = localStorage.getItem('movimiento') === 'todo'; } catch (e) { /* navegación privada */ }
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, suave = reduce && !pideTodo;
if (suave) document.documentElement.classList.add('suave');
const animar = (el, pasos, op) => { // en modo suave solo queda la opacidad
  if (suave) { pasos = pasos.filter(p => 'opacity' in p).map(p => ({opacity: p.opacity})); if (!pasos.length) return; }
  el.animate(pasos, op);
};
if (reduce) {
  const b = $('#mover'); b.hidden = false; b.textContent = pideTodo ? 'Ver con menos movimiento' : 'Ver con todo el movimiento';
  b.addEventListener('click', () => { try { localStorage.setItem('movimiento', pideTodo ? 'suave' : 'todo'); } catch (e) { return; } location.reload(); });
}

// ---- barra de pesas: un par de discos por etapa
const pesas = n => {
  let d = '';
  for (let i = 0; i < n; i++) { const h = 40 - i * 6, y = 22 - h / 2; d += `<rect data-d data-l="-1" style="--d:${i}" x="${27 - i * 7}" y="${y}" width="5.5" height="${h}" rx="1.5"/><rect data-d data-l="1" style="--d:${i}" x="${87.5 + i * 7}" y="${y}" width="5.5" height="${h}" rx="1.5"/>`; }
  return `<svg viewBox="0 0 120 44" aria-hidden="true"><use href="#barra"/>${d}</svg>`;
};
$$('.pesas').forEach(e => { e.innerHTML = pesas(+e.dataset.n); });

// ---- Mauro real / Mauro dibujado
const duo = $('#duo'), corte = $('#corte');
const cortar = v => { duo.style.setProperty('--p', v + '%'); corte.value = v; };
corte.addEventListener('input', () => { tocado = true; cortar(+corte.value); });
let tocado = false;
{
  const t0 = performance.now(), dur = 1500, ini = 92, fin = 49;
  cortar(ini);
  const paso = t => { if (tocado || scrollY > 20) return; const u = Math.min(1, Math.max(0, (t - t0 - 350) / dur)), e = 1 - Math.pow(1 - u, 4); cortar(ini + (fin - ini) * e); if (u < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}

// ---- etapas
const ETAPAS = {
  1: {nombre: 'Arranque', img: ['frente', 608, 'Mauro dibujado, de frente'], forma: 'presencial',
    meta: 'En cuatro semanas entra al gimnasio sin buscar dónde esconderse.',
    lista: ['Aprende seis movimientos básicos con poco peso.', 'Le muestro cómo se cuadra cada máquina: silla, agarre y recorrido.', 'Rutina corta y fija, para que la repita hasta que le salga sola.'],
    series: '2 series de 10 a 12, terminando con la sensación de que podía hacer 3 o 4 más'},
  2: {nombre: 'Regreso', img: ['tres', 551, 'Mauro dibujado, de tres cuartos'], forma: 'presencial',
    meta: 'En cuatro semanas deja de decir «el lunes vuelvo», porque ya volvió.',
    lista: ['Arranca con menos peso del que movía antes.', 'Dos o tres días que de verdad pueda cumplir.', 'Si falta uno, el plan se acomoda. No se paga con doble sesión.'],
    series: '2 series de 10, con menos peso del que movía antes'},
  3: {nombre: 'Desbloqueo', img: ['perfil', 305, 'Mauro dibujado, de perfil'], forma: 'virtual',
    meta: 'En cuatro semanas sabe qué lo tenía quieto y vuelve a cargar más.',
    lista: ['Reviso técnica, series y qué tan cerca del límite está entrenando.', 'Quitamos los ejercicios que solo lo cansan.', 'Anota sus pesos y cada semana hay una razón para subir o repetir.'],
    series: '3 series de 8 a 12, dejando solo 1 o 2 repeticiones guardadas'},
  4: {nombre: 'Rendimiento', img: ['frente', 608, 'Mauro dibujado, de frente'], forma: 'virtual',
    meta: 'En cuatro semanas entrena con marcas, no con corazonadas.',
    lista: ['Un objetivo por bloque: fuerza, músculo o su deporte.', 'Semanas de carga y semanas de descarga ya decididas.', 'Revisamos sus series pesadas para pulir la técnica.'],
    series: '4 series de 6 a 10 en el primer ejercicio y 3 en los demás'},
};
const pest = $$('.lista [role=tab]'); let actual = 1;
const verEtapa = (n, foco) => {
  if (n === actual) return;
  actual = n; const e = ETAPAS[n], [img, w, alt] = e.img;
  pest.forEach((p, i) => { const s = i + 1 === n; p.setAttribute('aria-selected', s); p.tabIndex = s ? 0 : -1; if (s && foco) p.focus(); });
  $('#etapa').setAttribute('aria-labelledby', 'p' + n);
  $('#f-meta').textContent = e.meta; $('#f-lista').innerHTML = e.lista.map(l => `<li>${l}</li>`).join('');
  $('#f-forma').innerHTML = `Le conviene más: <b>${e.forma}</b>`;
  const i = $('#f-img'); i.src = `media/anime_${img}.webp`; i.width = w; i.alt = alt;
  cambioEtapa(n);
};
pest.forEach((p, i) => {
  p.addEventListener('click', () => verEtapa(i + 1));
  p.addEventListener('keydown', ev => { const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[ev.key]; if (d) { ev.preventDefault(); verEtapa((i + d + 4) % 4 + 1, true); } });
});

// ---- quiz
const PREG = [
  {id: 'etapa', t: '¿Cuál se parece más a usted?', voz: 'Conteste como me contestaría en el gimnasio. Aquí nadie lo juzga.', op: [['1', 'No sé por dónde empezar'], ['2', 'Dejé de ir y quiero volver'], ['3', 'Entreno y no veo cambios'], ['4', 'Ya entreno bien y quiero más']]},
  {id: 'tiempo', si: r => r.etapa === '3', t: '¿Cuánto lleva entrenando sin que se le note?', voz: 'Sin pena. Aquí no se regaña a nadie.', op: [['3', 'Unos 3 meses'], ['6', 'Unos 6 meses'], ['12', 'Un año'], ['24', 'Dos años o más']]},
  {id: 'meta', t: '¿Qué quiere que le cambie?', voz: r => ({1: 'Tranquilo, para eso estoy. Todos llegamos sin saber.', 2: 'Volver da más pereza que empezar. Y aquí está.', 3: 'Eso es mucho esfuerzo para que no se note. Vamos a buscar la causa.', 4: 'Bien. Entonces hablemos de detalles.'})[r.etapa], op: [['ganar músculo', 'Estoy flaco y quiero subir'], ['bajar grasa', 'Tengo kilos de más'], ['tener más fuerza', 'Quiero más fuerza'], ['sentirme mejor y con más energía', 'Me canso con todo'], ['que me duela menos el cuerpo', 'Me duele la espalda o las rodillas']]},
  {id: 'freno', t: '¿Qué es lo que más lo frena?', voz: r => r.meta === 'bajar grasa' ? 'Se puede. Y le digo la verdad: ahí la comida pesa tanto como el gimnasio.' : r.meta === 'que me duela menos el cuerpo' ? 'Entonces vamos con calma. ¿Qué más se le atraviesa?' : 'Me gusta. Ahora la verdad: ¿qué se le atraviesa?', op: [['tecnica', 'No sé si lo hago bien'], ['constancia', 'Empiezo y lo dejo'], ['tiempo', 'Me queda poco tiempo'], ['pena', 'Me da pena ir al gimnasio'], ['plan', 'Improviso, no tengo un plan']]},
  {id: 'dias', t: '¿Cuántos días puede entrenar de verdad?', voz: 'Los que pueda cumplir en una semana mala, no en la ideal.', op: [['2', '2 días'], ['3', '3 días'], ['4', '4 días'], ['5', '5 días']]},
  {id: 'lugar', t: '¿Dónde va a entrenar?', voz: r => r.dias === '2' ? 'Dos días bien hechos sirven. No se afane.' : r.dias === '5' ? 'Cinco es bastante. Hay que repartir bien el descanso.' : 'Con eso se arma una semana muy buena.', op: [['bga', 'En un gimnasio, en Bucaramanga'], ['otro', 'En un gimnasio, en otra ciudad'], ['casa', 'En la casa']]},
  {id: 'salud', t: '¿Tiene alguna lesión o molestia?', voz: 'Última. Esta me importa más que todas las anteriores.', op: [['no', 'Ninguna'], ['molestia', 'Una molestia que aparece al entrenar'], ['lesion', 'Una lesión o enfermedad diagnosticada']]},
];
const NOTAR = {
  'ganar músculo': 'Primero va a subir el peso que carga. Después le empiezan a apretar las mangas. Lo segundo toma meses y también hay que comer más, no solo entrenar.',
  'bajar grasa': 'La ropa se lo va a decir antes que la báscula. El ejercicio pone una parte y la comida la otra. Si necesita dieta, que se la arme un nutricionista.',
  'tener más fuerza': 'El peso que hoy le saca la cara fea se le va a volver calentamiento.',
  'sentirme mejor y con más energía': 'Las escaleras dejan de ser tema de conversación. Y después, el espejo también ayuda.',
  'que me duela menos el cuerpo': 'En las cosas pequeñas: amarrarse los zapatos, cargar el mercado, levantarse de la silla. A mucha gente el ejercicio le baja el dolor, pero va poco a poco y no a todos les pasa.',
};
const HECHAS = {3: ['Tres meses', 'casi 40'], 6: ['Seis meses', 'casi 80'], 12: ['Un año', 'más de 150'], 24: ['Dos años', 'más de 300']};
const FRENO = {
  tecnica: ['La técnica', 'no sé si lo hago bien', 'Grábese de lado en el primer ejercicio del día. Casi todo lo que el espejo esconde se ve ahí.'],
  constancia: ['La constancia', 'empiezo y lo dejo', 'Ponga los días en la agenda con hora. Y si solo tiene 20 minutos, vaya y haga los dos primeros ejercicios.'],
  tiempo: ['El tiempo', 'me queda poco tiempo', 'Haga los ejercicios en parejas, alternando uno y otro. Descansa un músculo mientras trabaja el otro.'],
  pena: ['La pena', 'me da pena ir al gimnasio', 'Vaya las primeras veces a la hora más vacía y con la rutina en el celular. Saber qué le toca quita buena parte de la pena.'],
  plan: ['La improvisación', 'improviso porque no tengo un plan', 'Repita la misma semana cuatro veces y anote los pesos. Sin anotar no hay cómo saber si avanza.'],
};
const GYM = {
  A: ['Prensa de piernas', 'Press de pecho en máquina', 'Remo sentado', 'Plancha'], B: ['Peso muerto rumano con mancuernas', 'Jalón al pecho', 'Press de hombro sentado', 'Elevación de talones'], C: ['Sentadilla con una mancuerna al pecho', 'Press inclinado con mancuernas', 'Remo con mancuerna', 'Curl femoral'],
  T1: ['Press de pecho', 'Remo sentado', 'Press de hombro', 'Curl de bíceps'], P1: ['Sentadilla', 'Curl femoral', 'Extensión de piernas', 'Elevación de talones'], T2: ['Jalón al pecho', 'Press inclinado', 'Elevaciones laterales', 'Extensión de tríceps'], P2: ['Peso muerto rumano', 'Prensa de piernas', 'Zancadas', 'Plancha'],
};
const CASA = {
  A: ['Sentadilla a una silla', 'Flexiones con las manos en una mesa firme', 'Remo con morral', 'Plancha'], B: ['Peso muerto con morral', 'Zancada atrás', 'Press de hombro con morral', 'Elevación de talones'], C: ['Puente de glúteo', 'Flexiones en el piso o con rodillas', 'Remo con morral', 'Sentadilla con pausa abajo'],
  T1: ['Flexiones', 'Remo con morral', 'Press de hombro con morral', 'Plancha'], P1: ['Sentadilla con morral', 'Puente de glúteo', 'Zancada atrás', 'Elevación de talones'], T2: ['Remo con morral a una mano', 'Flexiones con las manos juntas', 'Plancha lateral', 'Curl con morral'], P2: ['Peso muerto con morral', 'Sentadilla búlgara', 'Puente a una pierna', 'Elevación de talones'],
};
const SEM = {
  2: [['Lunes', 'Cuerpo completo', 'A'], ['Jueves', 'Cuerpo completo', 'B']],
  3: [['Lunes', 'Cuerpo completo', 'A'], ['Miércoles', 'Cuerpo completo', 'B'], ['Viernes', 'Cuerpo completo', 'C']],
  4: [['Lunes', 'Torso', 'T1'], ['Martes', 'Pierna', 'P1'], ['Jueves', 'Torso', 'T2'], ['Viernes', 'Pierna', 'P2']],
  5: [['Lunes', 'Torso', 'T1'], ['Martes', 'Pierna', 'P1'], ['Miércoles', 'Cuerpo completo', 'C'], ['Viernes', 'Torso', 'T2'], ['Sábado', 'Pierna', 'P2']],
};
const dlg = $('#quiz'), hoja = $('#q-hoja'), voz = $('#q-voz'); let r = {}, paso = 0;
const lista = () => PREG.filter(p => !p.si || p.si(r));

const carga = () => {
  const n = Math.min(paso, lista().length); let d = '';
  for (let i = 0; i < lista().length; i++) { const h = 34 - i * 3, y = 20 - h / 2, c = i < n ? 'on' : ''; d += `<rect class="${c}" x="${108 - i * 11}" y="${y}" width="8" height="${h}" rx="2"/><rect class="${c}" x="${204 + i * 11}" y="${y}" width="8" height="${h}" rx="2"/>`; }
  $('#q-carga').innerHTML = `<svg viewBox="0 0 320 40" aria-hidden="true"><rect class="eje" x="30" y="18" width="260" height="4" rx="2"/>${d}</svg>`;
  $('#q-carga').setAttribute('aria-label', paso < lista().length ? `Pregunta ${paso + 1} de ${lista().length}` : 'Quiz terminado');
};
const pintar = () => {
  carga(); dlg.classList.toggle('fin', paso === lista().length); hoja.scrollTop = 0; dlg.scrollTop = 0;
  if (paso === lista().length) resultado(); else {
    const p = lista()[paso]; voz.textContent = typeof p.voz === 'function' ? p.voz(r) : p.voz;
    hoja.innerHTML = `<h2 id="q-titulo">${p.t}</h2><div class="q-op">${p.op.map(([v, t]) => `<button type="button" data-v="${v}"${r[p.id] === v ? ' aria-pressed="true"' : ''}>${p.id === 'etapa' ? `<span class="pesas">${pesas(+v)}</span>` : ''}${t}</button>`).join('')}</div>`;
    $$('.q-op button', hoja).forEach(b => b.addEventListener('click', () => { r[p.id] = b.dataset.v; paso++; pintar(); }));
  }
  cambioPregunta();
  hoja.focus({preventScroll: true});
};
const resultado = () => {
  const e = ETAPAS[r.etapa], [fn, ff, ft] = FRENO[r.freno], forma = r.lugar === 'bga' ? e.forma : 'virtual', banco = r.lugar === 'casa' ? CASA : GYM, sem = SEM[r.dias], duele = r.meta === 'que me duela menos el cuerpo', frenado = r.salud === 'lesion' || duele;
  const meta = r.lugar === 'casa' && r.etapa === '1' ? 'En cuatro semanas hace bien los movimientos básicos en su casa, sin mirar el video.' : e.meta;
  const tip = r.lugar === 'casa' && r.freno === 'pena' ? 'Empezar en la casa es una buena salida. Aprenda ahí los movimientos y, cuando se sienta seguro, el gimnasio se vuelve mucho más fácil.' : ft;
  const lugar = {bga: 'en un gimnasio en Bucaramanga', otro: 'en un gimnasio de otra ciudad', casa: 'en la casa'}[r.lugar];
  const salud = {no: duele ? 'No tengo una lesión diagnosticada.' : 'No tengo lesiones.', molestia: 'Tengo una molestia que aparece al entrenar.', lesion: 'Tengo una lesión o enfermedad diagnosticada.'}[r.salud];
  const msg = `Hola Mauro. Hice el quiz de su página y mi etapa es ${e.nombre}. Quiero ${r.meta} y puedo entrenar ${r.dias} días por semana ${lugar}. Lo que más me frena es que ${ff}. ${r.etapa === '3' ? `Llevo ${{3: 'unos 3 meses', 6: 'unos 6 meses', 12: 'un año', 24: 'dos años o más'}[r.tiempo]} sin ver cambios. ` : ''}${salud} Me interesa la asesoría ${forma}. ¿Cómo empezamos y cuánto cuesta?`;
  voz.textContent = frenado ? 'Primero su salud. La rutina puede esperar unos días.' : 'Listo. Esta semana ya no va a improvisar.';
  hoja.innerHTML = `<div class="res-cab"><span class="pesas">${pesas(+r.etapa)}</span><div><p>Su etapa</p><h2 id="q-titulo">${e.nombre}</h2></div></div>
    <p class="res-meta">${meta}</p>
    <h3>Cómo lo va a notar</h3><p>${NOTAR[r.meta]}</p>
    ${r.etapa === '3' ? `<h3>Lo que ya puso</h3><p>${HECHAS[r.tiempo][0]} a tres días por semana son ${HECHAS[r.tiempo][1]} entrenamientos. Ese esfuerzo ya lo hizo. Que los próximos sí se le noten.</p>` : ''}
    <h3>Lo primero que hay que resolver: ${fn.toLowerCase()}</h3><p>${tip}</p>
    ${frenado ? `<h3>Antes de entrenar</h3><p>${r.salud === 'lesion' ? 'Con una lesión o enfermedad diagnosticada no le voy a mostrar una rutina automática. Pídale a su médico o fisioterapeuta el visto bueno y cuénteme qué le dijo. Con eso le armo el plan.' : 'Con dolor no le voy a mostrar una rutina automática. Cuénteme dónde le duele, desde cuándo y con qué movimiento. Si nunca se lo han revisado, empiece por el médico. Después le armo la semana a su medida.'}</p>`
      : `<h3>Su semana</h3><p>En cada ejercicio: ${e.series}. Descanse entre uno y dos minutos.</p>
    <div class="semana d${r.dias}">${sem.map(([d, t, k]) => `<div><b>${d}</b><i>${t}</i><ul>${banco[k].map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
    <p class="res-nota">${r.salud === 'molestia' ? 'Si la molestia aparece, pare ese ejercicio. Si sigue, consulte a un profesional de la salud. ' : ''}Es un ejemplo general. Mauro lo ajusta después de verlo moverse.</p>`}
    <div class="res-cta"><a class="boton lima" id="q-enviar" target="_blank" rel="noopener" href="https://wa.me/${TEL[forma]}?text=${encodeURIComponent(msg)}">Enviarle esto a Mauro</a><button type="button" class="texto" id="q-otra">Repetir el quiz</button></div>
    <p class="res-nota">Se abre su WhatsApp con el resumen escrito. Usted lo revisa y lo envía. Esta página no guarda sus respuestas.</p>`;
  $('#q-otra').addEventListener('click', () => { r = {}; paso = 0; pintar(); });
};
const abrir = etapa => { r = etapa ? {etapa: String(etapa)} : {}; paso = etapa ? 1 : 0; dlg.showModal(); dlg.append($('#sonido')); document.documentElement.classList.add('quieta'); pintar(); };
dlg.addEventListener('close', () => { document.documentElement.classList.remove('quieta'); document.body.append($('#sonido')); mover(); });
$('#q-cerrar').addEventListener('click', () => dlg.close());
$('#q-atras').addEventListener('click', () => { if (paso > 0) { paso--; pintar(); } else dlg.close(); });
$$('[data-etapa]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.etapa)));
$('#f-quiz').addEventListener('click', () => abrir(actual));
$$('[data-quiz]').forEach(b => b.addEventListener('click', () => abrir()));

// ---- botón fijo del celular: aparece al pasar la portada
const tapan = new Set(), ojo = new IntersectionObserver(es => { es.forEach(e => tapan[e.isIntersecting ? 'add' : 'delete'](e.target)); $('.fija').classList.toggle('ver', !tapan.size); });
ojo.observe($('.portada')); ojo.observe($('.cierre'));

// ---- ¿le suena alguna?
const marcas = $$('.marcas button');
marcas.forEach(b => b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  const n = marcas.filter(m => m.getAttribute('aria-pressed') === 'true').length;
  $('#suena-resp').textContent = !n ? 'Toque las que sean suyas. Nadie está mirando.' : n < 3 ? 'Eso tiene arreglo. Y no es matándose más horas.' : n < 6 ? 'Normal. Eso lo veo todos los días.' : 'Llenó el cartón. Ni se le ocurra rendirse: le faltaba un plan, no ganas.';
}));

// ---- comunidad
if (COMUNIDAD) $$('[data-comunidad]').forEach(e => { e.href = COMUNIDAD; });

// ---- música y efectos: el motor se descarga al tocar el botón
let son = null, nivelPag = 1;
const suena = f => { if (son) son[f](); };
const boton = $('#sonido');
boton.addEventListener('click', async () => {
  if (son && son.puesto) { son.quitar(); boton.setAttribute('aria-pressed', 'false'); return; }
  boton.setAttribute('aria-pressed', 'true');
  try {
    if (!window.crearSonido) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'sonido.js'; s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.head.append(s); });
    son = son || window.crearSonido(); son.nivel(dlg.open ? 1 + Math.ceil(paso / 2) : nivelPag); await son.poner();
  } catch (e) { boton.setAttribute('aria-pressed', 'false'); }
});
document.addEventListener('visibilitychange', () => { if (son) son.pausa(document.hidden); });

// ---- transiciones con el corte de la marca
const CURVA = 'cubic-bezier(.65,0,.2,1)';
const barrer = (el, ms, seudo) => {
  if (suave) return;
  el.animate([{clipPath: 'polygon(-40% 0,-15% 0,-30% 100%,-55% 100%)'}, {clipPath: 'polygon(-15% 0,85% 0,70% 100%,-30% 100%)', offset: .5}, {clipPath: 'polygon(130% 0,150% 0,135% 100%,115% 100%)'}], {duration: ms, easing: CURVA, pseudoElement: seudo});
};
function cambioEtapa(n) {
  suena('disco');
  barrer($('.ficha'), 620, '::after');
  animar($('.ficha-texto'), [{opacity: 0, transform: 'translateX(-24px)'}, {opacity: 1, transform: 'none'}], {duration: 420, delay: 230, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)'});
  const m = matchMedia('(max-width:760px)').matches ? 'translateX(50%) ' : '';
  animar($('#f-img'), [{transform: m + 'translateX(45%) skewX(-6deg)', opacity: 0}, {transform: m || 'none', opacity: 1}], {duration: 560, delay: 230, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)'});
  $$('rect[data-d]', pest[n - 1]).forEach(d => animar(d, [{transform: `translateX(${d.dataset.l * 34}px)`}, {transform: 'none'}], {duration: 380, delay: d.style.getPropertyValue('--d') * 90, fill: 'backwards', easing: 'cubic-bezier(.3,1.5,.5,1)'}));
}
function cambioPregunta() {
  const fin = paso === lista().length;
  if (son) son.nivel(1 + Math.ceil(paso / 2));
  suena(paso ? 'disco' : 'corte'); if (fin) suena('corte');
  if (fin || !dlg.dataset.visto) barrer($('.telon'), fin ? 900 : 700); dlg.dataset.visto = 1;
  $$('h2, h3, p, .q-op button, .semana > div', hoja).forEach((e, i) => animar(e, [{opacity: 0, transform: 'translateX(34px)'}, {opacity: 1, transform: 'none'}], {duration: 380, delay: (fin ? 330 : 40) + i * 38, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)'}));
  $$('.carga rect[class=on]').slice(-2).forEach((d, i) => animar(d, [{transform: `translateX(${i ? 70 : -70}px)`}, {transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)'}));
  animar($('#q-voz'), [{transform: 'scale(.94)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260, easing: 'ease-out'});
  animar($('#q-img'), [{translate: '0 0'}, {translate: '0 14px', offset: .35}, {translate: '0 0'}], {duration: 420, easing: 'ease-in-out'});
}
dlg.addEventListener('close', () => { delete dlg.dataset.visto; });

// ---- entradas: palabras que suben, filas que llegan, discos que se cargan
{
  $$('h1, main h2').forEach(h => {
    let i = 0; const f = document.createDocumentFragment();
    h.textContent.split(' ').forEach((p, k) => { if (k) f.append(' '); const o = document.createElement('span'), d = document.createElement('span'); o.className = 'pal'; d.textContent = p; d.style.setProperty('--i', i++); o.append(d); f.append(o); });
    h.replaceChildren(f);
  });
  $$('.reparto h3').forEach(h => h.classList.add('barre'));
  $$('.marcas, .metodo ol, .promesa ul, .reparto ul, .opciones, .lista, .datos, .carta, .preguntas > div').forEach(g => [...g.children].forEach((e, i) => { e.classList.add('fila'); e.style.setProperty('--i', i); }));
  const grupos = $$('.gancho, .opciones, .datos, .marcas, .carta, .lista, .metodo ol, .promesa ul, .reparto-col, .mauro-fotos, .preguntas > div, main h2');
  grupos.forEach(g => g.classList.add('espera'));
  const mira = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('espera'); mira.unobserve(e.target); } }), {rootMargin: '0px 0px -12% 0px'});
  requestAnimationFrame(() => requestAnimationFrame(() => grupos.forEach(g => mira.observe(g))));
  setTimeout(() => $$('.portada .espera').forEach(e => e.classList.remove('espera')), 1500);
}

// ---- todo lo que depende del scroll, en un solo cuadro
const demo = $('#demo'), suben = [$('.metodo'), demo, $('.cierre')], num = $('#demo-num'), pasos = $$('#demo-pasos li');
if (!suave) suben.forEach(s => s.classList.add('sube'));
const mezcla = (a, b, t) => a + (b - a) * t, tope = v => Math.max(0, Math.min(1, v));
const posar = c => { // c: 0 = brazo abajo, 1 = arriba
  $('#antebrazo').setAttribute('transform', `rotate(${mezcla(2, -92, c).toFixed(1)} 1212 474)`);
  const an = mezcla(12, 25, c), al = mezcla(56, 40, c), x = mezcla(1231, 1236, c), y = mezcla(408, 388, c);
  $('#b-forma').setAttribute('d', `M${x} ${y - al}C${x + an * 1.35} ${y - al * .55} ${x + an * 1.35} ${y + al * .55} ${x - 3} ${y + al}C${x - an * 1.2} ${y + al * .5} ${x - an * 1.2} ${y - al * .5} ${x} ${y - al}Z`);
  $('#b-forma').setAttribute('fill', `rgb(${mezcla(238, 226, c) | 0} ${mezcla(168, 34, c) | 0} ${mezcla(146, 26, c) | 0})`);
  $('#b-fibras').setAttribute('d', [-.45, 0, .45].map(k => `M${x + k * an} ${y - al * .62}Q${x + k * an * 2.1} ${y} ${x + k * an - 1} ${y + al * .62}`).join(''));
};
let repAnt = 1, pedido = 0, alto = innerHeight;
const cuadro = () => {
  pedido = 0; alto = innerHeight;
  const cab = $('.portada').getBoundingClientRect();
  if (cab.bottom > 0) {
    const u = tope(-cab.top / cab.height);
    if (!tocado && u > .02) cortar(mezcla(49, -14, tope(u * 1.5)));
    if (!suave) $$('.duo img').forEach(i => { i.style.transform = `translateY(${(u * 9).toFixed(2)}%)`; });
  }
  if (!suave) suben.forEach(s => { const t = s.getBoundingClientRect().top; if (t < alto * 1.2 && t > -alto) s.style.setProperty('--c', (1 - tope((alto - t) / (alto * .85))).toFixed(3)); });
  const mt = $('.metodo').getBoundingClientRect();
  if (!suave && mt.top < alto && mt.bottom > 0) $('.metodo-foto').style.scale = mezcla(1.14, 1, tope((alto - mt.top) / alto)).toFixed(3);
  const d = demo.getBoundingClientRect();
  if (d.top < alto * 2 && d.bottom > -alto) $$('[data-src]', demo).forEach(i => { i.setAttribute('href', i.dataset.src); i.removeAttribute('data-src'); });
  if (d.top < alto && d.bottom > 0) {
    {
      const v = tope(-d.top / (d.height - alto)) * 2.999, rep = Math.floor(v) + 1, f = v % 1;
      posar(.5 - .5 * Math.cos(f * Math.PI * 2));
      if (rep !== repAnt) { repAnt = rep; num.textContent = rep; pasos.forEach((p, i) => p.classList.toggle('on', i === rep - 1)); suena('disco'); animar(num, [{transform: 'skewX(-10deg) translateY(18%) scale(.9)', opacity: 0}, {transform: 'skewX(-10deg)', opacity: 1}], {duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)'}); }
    }
  }
  const av = scrollY / Math.max(1, document.documentElement.scrollHeight - alto);
  nivelPag = d.top < alto * .5 && d.bottom > alto * .5 ? 4 : av < .1 ? 1 : av < .35 ? 2 : 3;
  if (son && !dlg.open) son.nivel(nivelPag);
};
function mover() { if (!pedido) pedido = requestAnimationFrame(cuadro); }
addEventListener('scroll', mover, {passive: true}); addEventListener('resize', mover); posar(0); mover();

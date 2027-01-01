const video = document.querySelector('video'), boton = document.querySelector('button');
const lienzo = document.querySelector('canvas'), ctx = lienzo.getContext('2d');
const marca = document.getElementById('marca'), cifras = document.querySelectorAll('#anio span');
const colores = ['#f6e7bd', '#ff4d5a', '#ffc94d', '#ffffff', '#8fe388'];
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINAL = RITMO.fin - 6;           // el gran final: últimos 6 segundos
let chispas = [], siguiente = 0, fiesta = 0, reloj = 0;

function ajustar() { lienzo.width = innerWidth; lienzo.height = innerHeight; }
addEventListener('resize', ajustar); ajustar();

// Un fuego artificial; su tamaño depende de la fuerza del golpe
function explotar(fuerza) {
  const x = lienzo.width * (.1 + Math.random() * .8);
  const y = lienzo.height * (.08 + Math.random() * .5);
  const color = colores[Math.floor(Math.random() * colores.length)];
  const n = calma ? 12 : Math.round(30 + fuerza * 90);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, v = (1.5 + fuerza * 5) * (.5 + Math.random() * .6);
    chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, color });
  }
}

function cuadro(ahora) {
  const t = video.currentTime, sonando = !video.paused && !video.ended;
  if (sonando) {
    // Cada golpe detectado en la canción lanza fuegos
    while (siguiente < RITMO.picos.length && RITMO.picos[siguiente][0] <= t) {
      const fuerza = RITMO.picos[siguiente][1];
      explotar(fuerza);
      if (t > FINAL) explotar(fuerza);
      if (siguiente < cifras.length) cifras[siguiente].classList.add('on');
      siguiente++;
    }
    document.body.classList.toggle('final', t > FINAL);
  }
  // El título late con el volumen
  const vol = sonando ? RITMO.volumen[Math.floor(t * 20)] || 0 : 0;
  marca.style.setProperty('--pulso', 1 + vol * .09);

  if (fiesta > ahora && ahora - reloj > 350) { explotar(Math.random()); reloj = ahora; }

  ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  chispas = chispas.filter(p => p.vida > 0);
  for (const p of chispas) {
    p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + .05; p.vida -= .016;
    ctx.globalAlpha = Math.max(p.vida, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, 7); ctx.fill();
  }
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);

boton.onclick = () => {
  siguiente = 0; fiesta = 0; chispas = [];
  cifras.forEach(c => c.classList.remove('on'));
  video.currentTime = 0;
  video.play().then(() => boton.classList.add('oculto'))
    .catch(() => boton.textContent = 'No se pudo reproducir. Reintentar');
};

video.onended = () => {
  cifras.forEach(c => c.classList.add('on'));
  fiesta = performance.now() + 8000;
  boton.textContent = 'Ver otra vez';
  boton.classList.remove('oculto');
};

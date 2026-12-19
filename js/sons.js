// Síntese dos sons de relaxamento (copiada do app original).
// Gera 60 segundos de áudio no próprio aparelho, sem baixar arquivos.
// sintetizarSom(audioContext, categoria, nomeDoSom) devolve um AudioBuffer.
/* eslint-disable */
const X = Math.PI * 2,
 Z = [130.81, 146.83, 164.81, 196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];

function Q(e, t, n, r) {
 let i = [];
 for (let a = 0; a < e; a++) i.push({
  at: a * t + Math.random() * n,
  ...r(a)
 });
 return i
}

export function sintetizarSom(e, t, n) {
 let r = e.sampleRate,
  i = r * 60,
  a = e.createBuffer(1, i, r),
  o = a.getChannelData(0),
  s = 0,
  c = 0,
  l = 0,
  u = 0,
  d = 0,
  f = 0,
  p = Q(120, .5, 0, e => ({
   freq: [Z[5], Z[7], Z[8], Z[10], Z[9], Z[7], Z[6], Z[8]][e % 8],
   amp: .35,
   decay: 1.4
  })),
  m = Q(30, 2, 0, e => ({
   freq: [Z[7], Z[8], Z[9], Z[8], Z[7], Z[6], Z[5], Z[6]][e % 8],
   amp: .3,
   decay: 1.2
  })),
  h = Q(8, 7.5, .5, e => ({
   freq: [196, 233, 174.6, 207.7][e % 4],
   amp: .4,
   decay: 9
  })),
  g = Q(40, 1.5, .8, () => ({
   freq: [880, 987.8, 1174.7, 1318.5, 1568][Math.floor(Math.random() * 5)],
   amp: .18,
   decay: 2.2
  })),
  _ = Q(90, .65, .6, () => ({
   freq: 2200 + Math.random() * 2200,
   amp: .12,
   decay: .12
  })),
  v = Q(25, 2.4, 2, () => ({
   freq: 1400 + Math.random() * 900,
   amp: .06,
   decay: .2
  })),
  y = [
   [Z[0], Z[2], Z[4], Z[7]],
   [Z[1], Z[3], Z[5], Z[8]],
   [Z[0], Z[3], Z[5], Z[9]],
   [Z[1], Z[2], Z[4], Z[7]]
  ],
  b = (e, t, n) => {
   let r = 0;
   for (let i of e) {
    let e = t - i.at;
    e >= 0 && e < i.decay * 5 && (r += n(i, e))
   }
   return r
  };
 for (let e = 0; e < i; e++) {
  let t = e / r,
   i = Math.random() * 2 - 1;
  s = (s + i * .02) / 1.02, c = c * .96 + i * .04;
  let a = 0;
  switch (n) {
   case `Chuva`: {
    let e = Math.random() < .004 ? (Math.random() * 2 - 1) * .6 : 0;
    a = (i - c) * .35 + c * .5 + e;
    break
   }
   case `Chuva suave`: {
    l = l * .9 + i * .1;
    let e = Math.random() < 8e-4 ? (Math.random() * 2 - 1) * .25 : 0;
    a = l * .6 + e * .6;
    break
   }
   case `Vento`: {
    let e = .02 + .06 * (.5 + .5 * Math.sin(t * .35));
    d += e * (i - d), l += e * (d - l), a = (d - l) * 4 * (.4 + .6 * (.5 + .5 * Math.sin(t * .22 + Math.sin(t * .07) * 2)) ** 2);
    break
   }
   case `Pássaros`:
    a = s * .25 + b(_, t, (e, t) => Math.sin(X * (e.freq * t + 400 * Math.sin(t * 60))) * e.amp * Math.exp(-t / e.decay) * Math.min(1, t * 200));
    break;
   case `Floresta`: {
    l = l * .995 + i * .005;
    let e = c * (.3 + .3 * Math.max(0, Math.sin(t * .5 + Math.sin(t * 1.3))) ** 3);
    a = l * 6 + e + b(v, t, (e, t) => Math.sin(X * (e.freq * t + 150 * Math.sin(t * 25))) * e.amp * Math.exp(-t / e.decay));
    break
   }
   case `Água corrente`: {
    let e = i - f;
    f = i;
    let n = Math.sin(X * (500 + 300 * Math.sin(t * 7.3) + 200 * Math.sin(t * 13.1)) * t) * Math.max(0, Math.sin(t * 9.7)) ** 12 * .12;
    a = e * .12 * (.7 + .3 * Math.sin(t * 11)) + c * .35 + n;
    break
   }
   case `Piano`:
    a = b(p, t, (e, t) => (Math.sin(X * e.freq * t) + .4 * Math.sin(X * e.freq * 2 * t) + .15 * Math.sin(X * e.freq * 3 * t)) * e.amp * Math.exp(-t / e.decay) * Math.min(1, t * 300));
    break;
   case `Cordas`: {
    let e = y[Math.floor(t / 6) % 4],
     n = Math.sin(t % 6 * Math.PI / 6) ** 1.5;
    for (let n of e) {
     let e = n * (1 + .004 * Math.sin(X * 5.5 * t));
     for (let n = 1; n <= 4; n++) a += Math.sin(X * e * n * t) / (n * 1.4)
    }
    a *= n * .07;
    break
   }
   case `Música clássica suave`: {
    let e = y[Math.floor(t / 4) % 4];
    for (let n of e.slice(0, 3)) a += Math.sin(X * n * t) * .05;
    a += b(m, t, (e, t) => (Math.sin(X * e.freq * t) + .3 * Math.sin(X * e.freq * 2 * t)) * e.amp * Math.exp(-t / e.decay));
    break
   }
   case `Instrumental ambiente`: {
    let e = y[Math.floor(t / 10) % 4];
    for (let n of e) a += Math.sin(X * n * t) + Math.sin(X * n * 1.003 * t) + .5 * Math.sin(X * n * .5 * t);
    a = a * .035 * (.6 + .4 * Math.sin(t * .3)) + c * .05;
    break
   }
   case `Melodias lentas`: {
    let e = [Z[7], Z[9], Z[8], Z[6], Z[7], Z[5]][Math.floor(t / 5) % 6],
     n = Math.sin(t % 5 * Math.PI / 5),
     r = e * (1 + .006 * Math.sin(X * 4.5 * t));
    a = (Math.sin(X * r * t) + .1 * Math.sin(X * r * 2 * t) + i * .02) * n * .3;
    break
   }
   case `Ruído Branco`:
    a = i * .25;
    break;
   case `Ruído Rosa`:
    a = c * .9;
    break;
   case `Ruído Marrom`:
    a = s * 2.2;
    break;
   case `Sons de frequência`:
    a = (Math.sin(X * 432 * t) + Math.sin(X * 438 * t)) * .12 * (.8 + .2 * Math.sin(t * .5));
    break;
   case `Tigelas tibetanas`:
    a = b(h, t, (e, t) => (Math.sin(X * e.freq * t) + .6 * Math.sin(X * e.freq * 2.71 * t) + .3 * Math.sin(X * e.freq * 5.2 * t)) * (.85 + .15 * Math.sin(X * 3 * t)) * e.amp * Math.exp(-t / e.decay) * Math.min(1, t * 80));
    break;
   case `Sinos suaves`:
    a = b(g, t, (e, t) => (Math.sin(X * e.freq * t) + .4 * Math.sin(X * e.freq * 2.4 * t) + .2 * Math.sin(X * e.freq * 3.9 * t)) * e.amp * Math.exp(-t / e.decay) * Math.min(1, t * 500));
    break;
   case `Sons harmônicos`:
    for (let e = 1; e <= 8; e++) a += Math.sin(X * 110 * e * t) * Math.max(0, Math.sin(t * .4 - e * .8)) ** 4 / e;
    a *= .25;
    break;
   default:
    u = u * .999 + i * .001, a = (Math.sin(X * 65.4 * t) + .5 * Math.sin(X * 98 * t) + .3 * Math.sin(X * 130.8 * t * (1 + .002 * Math.sin(t)))) * .12 * (.7 + .3 * Math.sin(t * .15)) + u * 8
  }
  o[e] = a * Math.min(1, t / 2, (60 - t) / 2)
 }
 let x = 0;
 for (let e = 0; e < i; e++) x = Math.max(x, Math.abs(o[e]));
 let S = x > 0 ? .6 / x : 1;
 for (let e = 0; e < i; e++) o[e] = o[e] * S;
 return a
}

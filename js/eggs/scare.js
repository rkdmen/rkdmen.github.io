import { prop } from './stage.js';

export function jumpScare(layer, glyph) {
  const face = prop(layer, glyph, 60, innerWidth / 2, innerHeight / 2);
  face.classList.add('jump-scare');
  return face.animate([
    { transform: 'scale(1)', opacity: 0 },
    { transform: 'scale(7)', opacity: 1, offset: .12 },
    { transform: 'scale(6.4) rotate(-4deg)', offset: .3 },
    { transform: 'scale(7.2) rotate(5deg)', offset: .5 },
    { transform: 'scale(6.6) rotate(-3deg)', opacity: 1, offset: .8 },
    { transform: 'scale(8)', opacity: 0 }
  ], { duration: 1400, fill: 'forwards' }).finished;
}

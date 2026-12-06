const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
let three;

// Fetched on first use so visitors who never play never download it.
export async function loadThree() {
  three ??= await import(THREE_URL);
  return three;
}

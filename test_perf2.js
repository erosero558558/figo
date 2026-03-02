const { performance } = require('perf_hooks');

const iterations = 100000;
const ratings = [1, 2, 3, 4, 5];
let reviews = [];
for (let i = 0; i < iterations; i++) {
  reviews.push({ rating: ratings[i % 5] });
}

function testOriginal() {
  const start = performance.now();
  let html = '';
  for (let k = 0; k < iterations; k++) {
    const r = reviews[k];
    html += Array(5).fill(0).map((_, i) =>
        `<i class="${i < r.rating ? 'fas' : 'far'} fa-star"></i>`
    ).join('');
  }
  const end = performance.now();
  return end - start;
}

function testOptimized1() {
  const start = performance.now();
  let html = '';
  for (let k = 0; k < iterations; k++) {
    const r = reviews[k];
    let stars = '';
    for (let i = 0; i < 5; i++) {
      stars += i < r.rating ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
    }
    html += stars;
  }
  const end = performance.now();
  return end - start;
}

const precompiledStars = [
    '<i class="far fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i>',
    '<i class="fas fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i>',
    '<i class="fas fa-star"></i><i class="fas fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i>',
    '<i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="far fa-star"></i><i class="far fa-star"></i>',
    '<i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="far fa-star"></i>',
    '<i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>'
];

function testOptimized2() {
  const start = performance.now();
  let html = '';
  for (let k = 0; k < iterations; k++) {
    const r = reviews[k];
    html += precompiledStars[Math.max(0, Math.min(5, Math.floor(r.rating)))];
  }
  const end = performance.now();
  return end - start;
}

function testOptimized3() {
  const start = performance.now();
  let html = '';
  for (let k = 0; k < iterations; k++) {
    const r = reviews[k];
    html += '<i class="fas fa-star"></i>'.repeat(r.rating) + '<i class="far fa-star"></i>'.repeat(5 - r.rating);
  }
  const end = performance.now();
  return end - start;
}

// Warmup
testOriginal();
testOptimized1();
testOptimized2();
testOptimized3();

let origTime = 0, opt1Time = 0, opt2Time = 0, opt3Time = 0;
const trials = 10;
for (let i = 0; i < trials; i++) {
    origTime += testOriginal();
    opt1Time += testOptimized1();
    opt2Time += testOptimized2();
    opt3Time += testOptimized3();
}

origTime /= trials;
opt1Time /= trials;
opt2Time /= trials;
opt3Time /= trials;

console.log(`Original: ${origTime.toFixed(2)}ms`);
console.log(`Optimized 1 (Loop + No template lit): ${opt1Time.toFixed(2)}ms`);
console.log(`Optimized 2 (Precompiled array): ${opt2Time.toFixed(2)}ms`);
console.log(`Optimized 3 (Repeat): ${opt3Time.toFixed(2)}ms`);
console.log(`Improvement 1: ${((origTime - opt1Time) / origTime * 100).toFixed(2)}%`);
console.log(`Improvement 2: ${((origTime - opt2Time) / origTime * 100).toFixed(2)}%`);
console.log(`Improvement 3: ${((origTime - opt3Time) / origTime * 100).toFixed(2)}%`);

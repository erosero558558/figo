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

function testOptimized() {
  const start = performance.now();
  let html = '';
  for (let k = 0; k < iterations; k++) {
    const r = reviews[k];
    let stars = '';
    for (let i = 0; i < 5; i++) {
      stars += `<i class="${i < r.rating ? 'fas' : 'far'} fa-star"></i>`;
    }
    html += stars;
  }
  const end = performance.now();
  return end - start;
}

// Warmup
testOriginal();
testOptimized();

const origTime = testOriginal();
const optTime = testOptimized();

console.log(`Original: ${origTime.toFixed(2)}ms`);
console.log(`Optimized: ${optTime.toFixed(2)}ms`);
console.log(`Improvement: ${((origTime - optTime) / origTime * 100).toFixed(2)}%`);

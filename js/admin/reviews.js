// ========================================
// REVIEWS
// ========================================
function loadReviews() {
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');

    // Update stats
    const avgRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0';

    document.getElementById('adminAvgRating').textContent = avgRating;
    document.getElementById('totalReviewsCount').textContent = `${reviews.length} reseñas`;

    // Update stars
    const starsContainer = document.getElementById('adminRatingStars');
    const fullStars = Math.floor(avgRating);
    const hasHalf = avgRating % 1 >= 0.5;

    let starsHtml = '';
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            starsHtml += '<i class="fas fa-star"></i>';
        } else if (i === fullStars && hasHalf) {
            starsHtml += '<i class="fas fa-star-half-alt"></i>';
        } else {
            starsHtml += '<i class="far fa-star"></i>';
        }
    }
    starsContainer.innerHTML = starsHtml;

    // Render reviews
    const grid = document.getElementById('reviewsGrid');
    if (reviews.length === 0) {
        grid.innerHTML = '<p class="empty-message">No hay reseñas registradas</p>';
        return;
    }

    grid.innerHTML = reviews.map(r => `
        <div class="review-card-admin">
            <div class="review-header">
                <div class="review-avatar">${r.name.split(' ').map(n => n[0]).join('').toUpperCase()}</div>
                <div>
                    <div style="font-weight: 600;">${r.name}</div>
                    <div class="review-stars" style="color: #ffb800; font-size: 0.8rem;">
                        ${Array(5).fill(0).map((_, i) =>
                            `<i class="${i < r.rating ? 'fas' : 'far'} fa-star"></i>`
                        ).join('')}
                    </div>
                </div>
                ${r.verified ? '<i class="fas fa-check-circle verified" style="color: var(--color-phone); margin-left: auto;"></i>' : ''}
            </div>
            <p class="review-text">${r.text}</p>
            <span class="review-date-admin">${new Date(r.date).toLocaleDateString('es-EC')}</span>
        </div>
    `).join('');
}

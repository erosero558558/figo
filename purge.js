const { PurgeCSS } = require('purgecss');
const fs = require('fs');

(async () => {
    // Purge styles.css
    console.log('Purging styles.css...');
    const result1 = await new PurgeCSS().purge({
        content: ['index.html', 'admin.html', 'script.js', 'admin.js'],
        css: ['styles.css'],
        safelist: {
            standard: [
                /^status-/,
                /^toast-/,
                /^upcoming-/,
                /^calendar-/,
                /^time-slot-/,
                'active',
                'open',
                'has-slots',
                'user',
                'bot',
                'typing-indicator',
                'contacted',
                'message-content',
                'message-avatar',
                'chat-message'
            ],
            deep: [],
            greedy: []
        }
    });

    if (result1[0] && result1[0].css) {
        fs.writeFileSync('styles.min.css', result1[0].css);
        console.log('styles.min.css written. Size:', result1[0].css.length, 'bytes');
    } else {
        console.error('Error purging styles.css');
    }

    // Purge admin.css
    console.log('Purging admin.css...');
    const result2 = await new PurgeCSS().purge({
        content: ['admin.html', 'admin.js'],
        css: ['admin.css'],
        safelist: {
            standard: [
                /^status-/,
                /^toast-/,
                /^upcoming-/,
                /^calendar-/,
                /^time-slot-/,
                'active',
                'open',
                'has-slots',
                'contacted'
            ],
            deep: [],
            greedy: []
        }
    });

    if (result2[0] && result2[0].css) {
        fs.writeFileSync('admin.min.css', result2[0].css);
        console.log('admin.min.css written. Size:', result2[0].css.length, 'bytes');
    } else {
        console.error('Error purging admin.css');
    }

})();

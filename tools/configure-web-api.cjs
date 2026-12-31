const fs = require('node:fs');

const endpoint = process.env['WEB_API']?.trim();
if (endpoint) {
    const url = new URL(endpoint.includes('://') ? endpoint : 'https://' + endpoint);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.search || url.hash || !/^\/(api\/?)?$/.test(url.pathname)) {
        throw new Error('WEB_API must be an HTTP(S) origin optionally followed by /api');
    }
    console.log(`Replacing`);

    const html = fs.readFileSync('index.html', 'utf8');
    if (!html.includes('</head>')) {
        throw new Error('Missing </head> in the generated index.html');
    }
    const meta = '<meta name="0xweb-api" content="' + url.origin.replaceAll('&', '&amp;') + '/api">';
    fs.writeFileSync('index.html', html.replace('</head>', () => meta + '\n</head>'));
}

export function setDynamicFavicon(img, pageUrl) {
    const sources = getFaviconSources(pageUrl);
    let currentIndex = 0;

    const loadNextSource = () => {
        if (currentIndex >= sources.length) {
            img.onerror = null;
            generateLetterIcon(img, pageUrl);
            return;
        }

        img.src = sources[currentIndex];
        currentIndex += 1;
    };

    img.onerror = loadNextSource;
    loadNextSource();
}

function getFaviconSources(pageUrl) {
    try {
        const url = new URL(pageUrl);
        const origin = url.origin;

        return [
            `${origin}/apple-touch-icon.png`,
            `${origin}/apple-touch-icon-precomposed.png`,
            `${origin}/favicon.ico`,
            `https://www.google.com/s2/favicons?sz=128&domain_url=${encodeURIComponent(pageUrl)}`
        ];
    } catch {
        return [];
    }
}

function generateLetterIcon(img, pageUrl) {
    try {
        const url = new URL(pageUrl);
        const hostParts = url.hostname.replace(/^www\./, '').split('.');
        const domain = hostParts[0] || 'Unknown';
        const letter = domain.charAt(0).toUpperCase();

        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        
        const colors = ['#e53935', '#d81b60', '#8e24aa', '#5e35b1', '#3949ab', '#1e88e5', '#039be5', '#00acc1', '#00897b', '#43a047', '#7cb342', '#fbc02d', '#fb8c00', '#f4511e'];
        let hash = 0;
        for (let i = 0; i < domain.length; i++) {
            hash = domain.charCodeAt(i) + ((hash << 5) - hash);
        }
        const color = colors[Math.abs(hash) % colors.length];

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(24, 24, 24, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '22px "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(letter, 24, 25);

        img.src = canvas.toDataURL();
        img.style.borderRadius = '50%';
    } catch {
        img.src = "assets/more-vert.svg";
    }
}

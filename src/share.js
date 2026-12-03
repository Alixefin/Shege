import { toBlob } from 'html-to-image';
import { YEAR } from './config.js';
import { currentPage } from './ui/story.js';
import { Holo } from './holo.js';

// Turns the page you're on into a 1080x1920 story image: the page is laid
// out on an off-screen 9:16 card (its photo, or a still of the holo background),
// every element in its final state, plus the Shege Wrapped / Alixe Studio footer.
// Then: native share sheet where files can be shared, otherwise a download.

const host = document.getElementById('share-host');

function holoStill(mood) {
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;left:0;top:0;width:405px;height:720px';
    host.appendChild(c);
    const h = new Holo(c, { mood, still: true });
    h.settle();
    const url = h.snapshot();
    c.remove();
    return url;
}

function buildCard() {
    const { page, node, index } = currentPage();
    host.innerHTML = '';
    const bg = page.photo ? '' : holoStill(page.mood);
    host.insertAdjacentHTML('beforeend', `
        <div class="share-card">
            ${bg ? `<img class="share-bg" src="${bg}" alt="">` : ''}
            <div class="share-body"></div>
            <div class="share-foot">
                <img src="images/dark-logo.png" alt="">
                <span>Shege Wrapped ${YEAR}</span>
                <i></i>
                <img src="images/alixe-mark.png" alt="" class="sf-alixe">
                <span>Alixe Studio</span>
            </div>
        </div>`);
    const card = host.lastElementChild;
    const clone = node.cloneNode(true);
    clone.classList.add('active', 'done', 'captured');
    clone.querySelectorAll('[data-no-capture]').forEach(n => n.remove());
    clone.querySelectorAll('.count[data-count]').forEach(c => { c.textContent = c.dataset.count + (c.dataset.suffix || ''); });
    card.querySelector('.share-body').appendChild(clone);
    return { card, index };
}

export async function shareCard(button) {
    button?.classList.add('busy');
    try {
        const { card, index } = buildCard();
        await Promise.all([...card.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
        const blob = await toBlob(card, { pixelRatio: 1080 / card.offsetWidth, backgroundColor: '#121212' });
        const name = `shege-wrapped-${YEAR}-${index + 1}.png`;
        const file = new File([blob], name, { type: 'image/png' });

        if (navigator.canShare?.({ files: [file] })) {
            try {
                await navigator.share({ files: [file], title: `Shege Wrapped ${YEAR}`, text: `My Shege Wrapped ${YEAR}` });
                return;
            } catch (err) {
                if (err.name === 'AbortError') return;
            }
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (err) {
        console.error('Error saving image:', err);
        alert("Couldn't save the image. Please try again.");
    } finally {
        host.innerHTML = '';
        button?.classList.remove('busy');
    }
}

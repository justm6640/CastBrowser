const urlInput = document.getElementById('url-input');
const goButton = document.getElementById('go-button');
const webview = document.getElementById('view');

function loadUrl() {
    let url = urlInput.value.trim();
    if (!url) return;

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }

    webview.src = url;
}

goButton.addEventListener('click', loadUrl);

urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        loadUrl();
    }
});

const castButton = document.getElementById('cast-button');

window.electronAPI.onVideoDetected((url) => {
    console.log('Video detected in renderer:', url);
    castButton.disabled = false;
    castButton.classList.add('active');
    castButton.title = `Ready to cast: ${url}`;
})

castButton.addEventListener('click', () => {
    window.electronAPI.castVideo();
});

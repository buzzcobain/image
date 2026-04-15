document.addEventListener('DOMContentLoaded', () => {
    const base64Input = document.getElementById('base64Input');
    const fileNameInput = document.getElementById('fileName');
    const convertBtn = document.getElementById('convertBtn');
    const statusMessage = document.getElementById('statusMessage');
    const loader = document.getElementById('loader');

    convertBtn.addEventListener('click', async () => {
        const base64 = base64Input.value.trim();
        const fileName = fileNameInput.value.trim();
        const qualityMultiplier = parseInt(document.getElementById('qualitySelect').value);

        if (!base64) {
            showStatus('Please enter a base64 string.', 'error');
            return;
        }

        // Reset UI
        showStatus('', 'hidden');
        convertBtn.disabled = true;
        loader.style.display = 'block';

        try {
            const response = await fetch('/convert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ base64, fileName, upscale: qualityMultiplier > 1, multiplier: qualityMultiplier }),
            });

            const data = await response.json();

            if (data.success) {
                showStatus(data.message, 'success');
                if (data.isUpscaled) {
                    initComparison(data.original, data.upscaled);
                }
                base64Input.value = '';
                fileNameInput.value = '';
            } else {
                showStatus(data.error || 'Something went wrong.', 'error');
            }
        } catch (error) {
            console.error('Network error:', error);
            showStatus('Network error occurred. Make sure the server is running.', 'error');
        } finally {
            convertBtn.disabled = false;
            loader.style.display = 'none';
        }
    });

    function initComparison(originalUrl, upscaledUrl) {
        const container = document.getElementById('comparisonContainer');
        const videoOriginal = document.getElementById('videoOriginal');
        const videoUpscaled = document.getElementById('videoUpscaled');
        const wrapper = document.getElementById('videoWrapper');
        const originalContainer = document.getElementById('originalContainer');
        const slider = document.getElementById('comparisonSlider');
        const playBtn = document.getElementById('playBothBtn');
        const downloadLink = document.getElementById('downloadUpscaled');

        container.classList.remove('hidden');
        videoOriginal.src = originalUrl;
        videoUpscaled.src = upscaledUrl;
        downloadLink.href = upscaledUrl;

        // Slider logic
        const moveSlider = (e) => {
            const rect = wrapper.getBoundingClientRect();
            let x = (e.clientX || e.touches[0].clientX) - rect.left;
            x = Math.max(0, Math.min(x, rect.width));
            const percentage = (x / rect.width) * 100;

            originalContainer.style.width = `${percentage}%`;
            slider.style.left = `${percentage}%`;
        };

        wrapper.addEventListener('mousemove', moveSlider);
        wrapper.addEventListener('touchmove', moveSlider);

        // Sync playback
        playBtn.addEventListener('click', () => {
            if (videoOriginal.paused) {
                videoOriginal.currentTime = 0;
                videoUpscaled.currentTime = 0;
                videoOriginal.play();
                videoUpscaled.play();
                playBtn.textContent = 'Pause Both';
            } else {
                videoOriginal.pause();
                videoUpscaled.pause();
                playBtn.textContent = 'Play Both';
            }
        });

        // Ensure both videos are sized correctly for the overlay
        videoOriginal.style.width = `${wrapper.offsetWidth}px`;
        window.addEventListener('resize', () => {
            videoOriginal.style.width = `${wrapper.offsetWidth}px`;
        });
    }

    function showStatus(text, type) {
        statusMessage.textContent = text;
        statusMessage.className = 'status-message ' + type;
        if (type === 'hidden') {
            document.getElementById('comparisonContainer').classList.add('hidden');
        }
    }
});

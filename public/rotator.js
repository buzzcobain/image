document.addEventListener('DOMContentLoaded', () => {
    const rotateBtn = document.getElementById('rotateBtn');
    const loader = document.getElementById('loader');
    const statusMessage = document.getElementById('statusMessage');
    const resultContainer = document.getElementById('resultContainer');
    const resultVideo = document.getElementById('resultVideo');
    const downloadBtn = document.getElementById('downloadBtn');
    const videoFile = document.getElementById('videoFile');
    const serverVideos = document.getElementById('serverVideos');
    const rotationAngle = document.getElementById('rotationAngle');
    const sourceRadios = document.getElementsByName('sourceType');
    const uploadSection = document.getElementById('uploadSection');
    const serverSection = document.getElementById('serverSection');

    // Handle source type toggle
    sourceRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'upload') {
                uploadSection.classList.remove('hidden');
                serverSection.classList.add('hidden');
            } else {
                uploadSection.classList.add('hidden');
                serverSection.classList.remove('hidden');
                loadServerVideos();
            }
        });
    });

    async function loadServerVideos() {
        try {
            const response = await fetch('/list-videos');
            const data = await response.json();
            
            serverVideos.innerHTML = '';
            if (data.videos && data.videos.length > 0) {
                data.videos.forEach(video => {
                    const option = document.createElement('option');
                    option.value = video;
                    option.textContent = video;
                    serverVideos.appendChild(option);
                });
            } else {
                serverVideos.innerHTML = '<option value="">No videos on server</option>';
            }
        } catch (error) {
            console.error('Error loading videos:', error);
            showStatus('Failed to load server videos', 'error');
        }
    }

    rotateBtn.addEventListener('click', async () => {
        const sourceType = document.querySelector('input[name="sourceType"]:checked').value;
        const rotation = rotationAngle.value;
        const formData = new FormData();
        
        formData.append('rotation', rotation);

        if (sourceType === 'upload') {
            if (!videoFile.files[0]) {
                showStatus('Please select a video to upload', 'error');
                return;
            }
            formData.append('video', videoFile.files[0]);
        } else {
            const serverFile = serverVideos.value;
            if (!serverFile) {
                showStatus('Please select a video from server', 'error');
                return;
            }
            formData.append('serverFile', serverFile);
        }

        // Reset UI
        showStatus('Processing rotation... please wait.', 'success');
        rotateBtn.disabled = true;
        loader.style.display = 'block';
        resultContainer.classList.add('hidden');

        try {
            const response = await fetch('/rotate', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                showStatus('Rotation successful!', 'success');
                resultVideo.src = data.path;
                downloadBtn.href = data.path;
                resultContainer.classList.remove('hidden');
            } else {
                showStatus(data.error || 'Rotation failed.', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showStatus('Network error occurred.', 'error');
        } finally {
            rotateBtn.disabled = false;
            loader.style.display = 'none';
        }
    });

    function showStatus(text, type) {
        statusMessage.textContent = text;
        statusMessage.className = 'status-message ' + type;
        statusMessage.classList.remove('hidden');
    }
});

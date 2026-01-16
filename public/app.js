document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('analyzeForm');
    
    if (form) {
        form.addEventListener('submit', handleAnalyzeSubmit);
    }
});

function handleAnalyzeSubmit(event) {
    event.preventDefault();
    
    const gymId = document.getElementById('gymId').value;
    const loadingDiv = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    const resultDiv = document.getElementById('result');
    const resultJson = document.getElementById('resultJson');
    const analyzeBtn = document.getElementById('analyzeBtn');
    
    errorDiv.style.display = 'none';
    resultDiv.style.display = 'none';
    
    loadingDiv.style.display = 'block';
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = 'Analiz Yapılıyor...';
    
    const apiUrl = `/api/gyms/${gymId}/analyze`;
    
    fetch(apiUrl, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => {
                throw err;
            });
        }
        return response.json();
    })
    .then(data => {
        loadingDiv.style.display = 'none';
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'Lokasyon Analizi Yap';
        
        resultJson.textContent = JSON.stringify(data, null, 2);
        resultDiv.style.display = 'block';
        
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    })
    .catch(error => {
        loadingDiv.style.display = 'none';
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'Lokasyon Analizi Yap';
        
        let errorMessage = 'Bir hata oluştu. Lütfen tekrar deneyin.';
        
        if (error.message) {
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                errorMessage = 'API\'ye bağlanılamadı. Lütfen sunucunun çalıştığından emin olun.';
            } else {
                errorMessage = error.message;
            }
        } else if (error.success === false) {
            errorMessage = error.message || 'İşlem başarısız oldu.';
            if (error.details) {
                errorMessage += '\n\nDetaylar:\n' + JSON.stringify(error.details, null, 2);
            }
        }
        
        errorDiv.textContent = errorMessage;
        errorDiv.style.display = 'block';
        
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
}


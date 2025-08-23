document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('recommendForm');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const resultDiv = document.getElementById('recommendResult');
    const resultContent = document.getElementById('resultContent');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const submitBtn = document.getElementById('submitBtn');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // 폼 데이터 수집
        const formData = new FormData(form);
        const data = {
            region: formData.get('region'),
            people: parseInt(formData.get('people')),
            gender: formData.get('gender'),
            age: formData.get('age'),
            style: formData.get('style'),
            days: formData.get('days'),
            budget: formData.get('budget')
        };

        // 입력 검증
        if (!validateForm(data)) {
            return;
        }

        try {
            // UI 상태 변경
            showLoading();
            
            // API 호출
            const response = await fetch('/api/recommend', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                displayRecommendation(result.data);
            } else {
                showError(result.error || '추천을 생성하는데 실패했습니다.');
            }

        } catch (error) {
            console.error('API 호출 오류:', error);
            showError('서버와의 연결에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.');
        } finally {
            hideLoading();
        }
    });

    function validateForm(data) {
        // 필수 필드 검증
        const required = ['region', 'people', 'gender', 'age', 'style', 'days', 'budget'];
        
        for (const field of required) {
            if (!data[field]) {
                showError(`${getFieldName(field)}을(를) 선택해주세요.`);
                return false;
            }
        }

        // 인원수 검증
        if (data.people < 1 || data.people > 20) {
            showError('인원수는 1명 이상 20명 이하로 입력해주세요.');
            return false;
        }

        return true;
    }

    function getFieldName(field) {
        const fieldNames = {
            region: '여행 지역',
            people: '인원수',
            gender: '성별 구성',
            age: '나이대',
            style: '여행 스타일',
            days: '여행일수',
            budget: '예산 규모'
        };
        return fieldNames[field] || field;
    }

    function showLoading() {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>추천 중...';
        loadingSpinner.style.display = 'block';
        resultDiv.style.display = 'none';
        errorMessage.style.display = 'none';
    }

    function hideLoading() {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-search"></i> 크루즈 여행 추천받기';
        loadingSpinner.style.display = 'none';
    }

    function displayRecommendation(data) {
        let html = '';
        
        // 크루즈 기본 정보
        if (data.cruiseInfo) {
            html += `
                <div class="cruise-info">
                    <h4><i class="bi bi-ship"></i> 추천 크루즈 정보</h4>
                    <div class="row">
                        <div class="col-md-6">
                            <p><strong>크루즈 라인:</strong> <span class="highlight">${data.cruiseInfo.line || 'N/A'}</span></p>
                            <p><strong>선박명:</strong> <span class="highlight">${data.cruiseInfo.ship || 'N/A'}</span></p>
                        </div>
                        <div class="col-md-6">
                            <p><strong>총 여행 기간:</strong> <span class="highlight">${data.cruiseInfo.duration || 'N/A'}</span></p>
                            <p><strong>예상 비용:</strong> <span class="highlight">${data.cruiseInfo.cost || 'N/A'}</span></p>
                        </div>
                    </div>
                    <p><strong>추천 이유:</strong> ${data.cruiseInfo.reason || ''}</p>
                </div>
            `;
        }

        // 일자별 일정
        if (data.itinerary && data.itinerary.length > 0) {
            html += `
                <h5 class="mb-3"><i class="bi bi-calendar-week"></i> 일자별 여행 일정</h5>
                <div class="itinerary">
            `;
            
            data.itinerary.forEach((day, index) => {
                html += `
                    <div class="itinerary-day">
                        <h5>${day.day || `${index + 1}일차`}</h5>
                        <p><strong>위치:</strong> ${day.location || 'N/A'}</p>
                        <p><strong>활동:</strong> ${day.activities || 'N/A'}</p>
                        ${day.highlights ? `<p><strong>하이라이트:</strong> ${day.highlights}</p>` : ''}
                    </div>
                `;
            });
            
            html += '</div>';
        }

        // 추가 정보
        if (data.additionalInfo) {
            html += `
                <div class="mt-4 p-3 bg-light rounded">
                    <h6><i class="bi bi-info-circle"></i> 추가 정보</h6>
                    <p>${data.additionalInfo}</p>
                </div>
            `;
        }

        // 전체 추천 텍스트가 있는 경우
        if (data.fullRecommendation && !data.cruiseInfo) {
            html = `
                <div class="full-recommendation">
                    <h4><i class="bi bi-compass"></i> 맞춤 크루즈 추천</h4>
                    <div style="white-space: pre-line; line-height: 1.6;">${data.fullRecommendation}</div>
                </div>
            `;
        }

        resultContent.innerHTML = html;
        resultDiv.style.display = 'block';
        
        // 결과 영역으로 스크롤
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function showError(message) {
        errorText.textContent = message;
        errorMessage.style.display = 'block';
        resultDiv.style.display = 'none';
        
        // 에러 메시지로 스크롤
        errorMessage.scrollIntoView({ behavior: 'smooth' });
        
        // 5초 후 에러 메시지 자동 숨김
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }

    // 폼 초기화 버튼 (옵션)
    window.resetForm = function() {
        form.reset();
        resultDiv.style.display = 'none';
        errorMessage.style.display = 'none';
    };
});

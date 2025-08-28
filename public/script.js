document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('recommendForm');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const resultDiv = document.getElementById('recommendResult');
    const resultContent = document.getElementById('resultContent');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const submitBtn = document.getElementById('submitBtn');
    
    // 인증 관련 요소들
    const authStatus = document.getElementById('authStatus');
    const loginSection = document.getElementById('loginSection');
    const userSection = document.getElementById('userSection');
    const userName = document.getElementById('userName');

    // 인증 상태 확인
    checkAuthStatus();

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // 폼 데이터 수집
        const formData = new FormData(form);
        const data = {
            region: formData.get('region'),
            people: formData.get('people'),
            gender: formData.get('gender'),
            age: formData.get('age'),
            style: formData.get('style'),
            days: formData.get('days'),
            budget: formData.get('budget'),
            additional: formData.get('additional') || ''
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
                // 추천 ID를 전역 변수에 저장 (링크 업데이트 시 사용)
                window.lastRecommendationId = result.recommendationId;
                window.lastCruiseLink = result.cruiseLink;
                displayRecommendation(result.data, result.cruiseLink);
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
        if (!data.people) {
            showError('인원수를 선택해주세요.');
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

    function displayRecommendation(data, cruiseLink = null) {
        let html = '';
        
        // 여행사 스타일 크루즈 카드 형태로 구성
        html = `
            <div class="cruise-product-card shadow-lg rounded-4 overflow-hidden mb-4" style="background: white; border: 1px solid #e0e0e0;">
                
                <!-- 상품 이미지 및 정보 섹션 -->
                <div class="row g-0">
                    <div class="col-md-6">
                        <!-- 대표 이미지 -->
                        <div class="cruise-image-container position-relative" style="height: 320px; background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                            <div class="position-absolute top-50 start-50 translate-middle text-center text-white">
                                <i class="bi bi-ship" style="font-size: 4rem; opacity: 0.3;"></i>
                                <div class="mt-2 h5">${data.cruiseInfo?.ship || '크루즈 선박'}</div>
                                <div class="small">${data.cruiseInfo?.line || '크루즈 라인'}</div>
                            </div>
                            
                            <!-- 상품 타입 태그 -->
                            <div class="position-absolute top-0 start-0 m-2">
                                <span class="badge bg-primary px-3 py-2">크루즈</span>
                            </div>
                            
                            <!-- 찜하기, 인쇄하기 버튼 -->
                            <div class="position-absolute top-0 end-0 m-2">
                                <button class="btn btn-sm btn-light rounded-circle me-1" style="width: 36px; height: 36px;">
                                    <i class="bi bi-heart text-muted"></i>
                                </button>
                                <button class="btn btn-sm btn-light rounded-circle" style="width: 36px; height: 36px;" onclick="window.print()">
                                    <i class="bi bi-printer text-muted"></i>
                                </button>
                            </div>
                            
                            <!-- 하단 썸네일 이미지들 -->
                            <div class="position-absolute bottom-0 start-0 end-0 p-2">
                                <div class="d-flex gap-1">
                                    <div class="thumb-image" style="width: 48px; height: 36px; background: rgba(255,255,255,0.2); border-radius: 4px; backdrop-filter: blur(10px);"></div>
                                    <div class="thumb-image" style="width: 48px; height: 36px; background: rgba(255,255,255,0.2); border-radius: 4px; backdrop-filter: blur(10px);"></div>
                                    <div class="thumb-image" style="width: 48px; height: 36px; background: rgba(255,255,255,0.2); border-radius: 4px; backdrop-filter: blur(10px);"></div>
                                    <div class="thumb-image" style="width: 48px; height: 36px; background: rgba(255,255,255,0.2); border-radius: 4px; backdrop-filter: blur(10px);"></div>
                                    <div class="thumb-more d-flex align-items-center justify-content-center text-white" style="width: 48px; height: 36px; background: rgba(0,0,0,0.3); border-radius: 4px;">
                                        <i class="bi bi-chevron-right"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="p-4">
                            <!-- 상품명 및 기본 정보 -->
                            <div class="mb-3">
                                <h4 class="fw-bold mb-2" style="color: #333; font-size: 18px;">
                                    ${data.cruiseInfo?.title || '[추천 크루즈] ' + (data.cruiseInfo?.line || '크루즈 라인') + ' ' + (data.cruiseInfo?.duration || '여행')}
                                </h4>
                                
                                <!-- 행정번호 -->
                                <div class="mb-3 d-flex justify-content-between align-items-center">
                                    <div>
                                        <span class="text-muted small">행사번호</span>
                                        <span class="ms-2" style="color: #666;">CR${Date.now().toString().slice(-6)}</span>
                                        <span class="text-muted small ms-2">(상품번호 OUAA24000050)</span>
                                    </div>
                                    <div class="text-end">
                                        <button class="btn btn-outline-primary btn-sm">더 좋은정보 보기</button>
                                    </div>
                                </div>
                                
                                <!-- 여행 기간 -->
                                <div class="travel-period mb-3">
                                    <span class="badge bg-light text-dark px-3 py-2 me-2">
                                        <i class="bi bi-calendar-event me-1"></i>${data.cruiseInfo?.duration || '3박 4일'}
                                    </span>
                                    <span class="badge bg-light text-dark px-3 py-2">
                                        <i class="bi bi-people me-1"></i>승객정원
                                    </span>
                                    <span class="badge bg-light text-dark px-3 py-2 ms-2">
                                        <i class="bi bi-check-circle me-1"></i>수하물규정
                                    </span>
                                </div>
                            </div>
                            
                            <!-- 일정 정보 -->
                            <div class="schedule-info mb-3">
                                <!-- 출발 정보 -->
                                <div class="d-flex align-items-center justify-content-between mb-2 p-2" style="background: #f8f9fa; border-radius: 8px;">
                                    <div class="d-flex align-items-center">
                                        <span class="badge bg-primary me-2">가는편</span>
                                        <i class="bi bi-airplane-engines text-primary me-2"></i>
                                        <span class="small text-muted">아시아나항공</span>
                                    </div>
                                    <div class="text-end">
                                        <div class="fw-bold">${data.cruiseInfo?.departureDate ? new Date(data.cruiseInfo.departureDate).toLocaleDateString('ko-KR', {month: '2-digit', day: '2-digit'}) + '(금)' : '08-29(금)'}</div>
                                        <div class="small text-muted">09:00</div>
                                    </div>
                                    <div class="px-3">
                                        <i class="bi bi-arrow-right text-muted"></i>
                                    </div>
                                    <div class="text-end">
                                        <div class="fw-bold">첫 기항지</div>
                                        <div class="small text-muted">10:05</div>
                                    </div>
                                </div>
                                
                                <!-- 복귀 정보 -->
                                <div class="d-flex align-items-center justify-content-between p-2" style="background: #f8f9fa; border-radius: 8px;">
                                    <div class="d-flex align-items-center">
                                        <span class="badge bg-success me-2">오는편</span>
                                        <i class="bi bi-airplane-engines text-success me-2"></i>
                                        <span class="small text-muted">아시아나항공</span>
                                    </div>
                                    <div class="text-end">
                                        <div class="fw-bold">마지막 기항지</div>
                                        <div class="small text-muted">16:20</div>
                                    </div>
                                    <div class="px-3">
                                        <i class="bi bi-arrow-right text-muted"></i>
                                    </div>
                                    <div class="text-end">
                                        <div class="fw-bold">${data.cruiseInfo?.returnDate ? new Date(data.cruiseInfo.returnDate).toLocaleDateString('ko-KR', {month: '2-digit', day: '2-digit'}) + '(월)' : '09-01(월)'}</div>
                                        <div class="small text-muted">19:20</div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 예약 현황 -->
                            <div class="booking-status mb-3 p-2" style="background: #fff3cd; border-radius: 8px; border: 1px solid #ffeaa7;">
                                <div class="d-flex align-items-center">
                                    <i class="bi bi-info-circle text-warning me-2"></i>
                                    <span class="small">
                                        <strong>잔여석:</strong> 24명 
                                        <span class="text-muted">(최소 출발인원: 15명)</span>
                                        <i class="bi bi-question-circle ms-1" data-bs-toggle="tooltip" title="최소 출발 인원 미달시 여행이 취소될 수 있습니다"></i>
                                    </span>
                                </div>
                            </div>
                            
                            <!-- 가격 정보 -->
                            <div class="price-info text-end">
                                <div class="mb-1">
                                    <span class="text-muted small">성인1인 기준</span>
                                </div>
                                <div class="h4 fw-bold text-danger mb-0">
                                    ${data.cruiseInfo?.cost ? data.cruiseInfo.cost.replace(/[^0-9]/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '1,390,000'}
                                    <span class="fs-6">원</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
                
                <!-- 상세 정보 토글 섹션 -->
                <div class="detailed-info">
                    <div class="border-top">
                        <button class="btn btn-link w-100 py-3 text-start" type="button" data-bs-toggle="collapse" data-bs-target="#detailCollapse" aria-expanded="false">
                            <i class="bi bi-chevron-down me-2"></i>
                            <strong>상세 일정 및 정보 보기</strong>
                        </button>
                        
                        <div class="collapse" id="detailCollapse">
                            <div class="p-4 border-top">`;

        // 여행 일정 표시
        if (data.itinerary && data.itinerary.length > 0) {
            html += `
                <div class="itinerary mb-4">
                    <h6 class="mb-3">
                        <i class="bi bi-calendar-event text-primary me-2"></i>상세 여행 일정
                    </h6>
                    <div class="itinerary-timeline">
            `;
            
            data.itinerary.forEach((day, index) => {
                const isLast = index === data.itinerary.length - 1;
                html += `
                    <div class="day-item position-relative ${!isLast ? 'mb-3' : ''}">
                        <div class="day-marker position-absolute" style="left: -12px; top: 8px; width: 24px; height: 24px; background: #0d6efd; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold;">
                            ${index + 1}
                        </div>
                        <div class="day-content ps-3">
                            <div class="day-header d-flex justify-content-between align-items-start mb-2">
                                <h6 class="mb-0">${day.day} - ${day.location}</h6>
                                <small class="text-muted">${day.date}</small>
                            </div>
                            <div class="day-activities mb-2 text-muted">${day.activities}</div>
                            ${day.highlights ? `<div class="day-highlights small">${day.highlights}</div>` : ''}
                        </div>
                        ${!isLast ? '<div class="timeline-line position-absolute" style="left: -1px; top: 32px; bottom: -12px; width: 2px; background: #e9ecef;"></div>' : ''}
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        }

        // 예약 정보
        if (data.bookingInfo) {
            html += `
                <div class="booking-info mb-4 p-3 rounded-3" style="background: #f8f9fa;">
                    <h6 class="fw-bold mb-3">
                        <i class="bi bi-calendar-check me-2"></i>예약 정보 및 팁
                    </h6>
                    <div class="row g-3">
                        <div class="col-md-12">
                            <div class="mb-3">
                                <div class="fw-bold mb-1">최적 예약 시기</div>
                                <div class="small text-muted">${data.bookingInfo.bestBookingTime || '출발 2-3개월 전'}</div>
                            </div>
                        </div>
                        <div class="col-md-12">
                            <div class="mb-3">
                                <div class="fw-bold mb-1">조기 예약 혜택</div>
                                <div class="small text-muted">${data.bookingInfo.earlyBirdDiscount || '최대 30% 할인'}</div>
                            </div>
                        </div>
                        <div class="col-12">
                            <div class="mb-3">
                                <div class="fw-bold mb-1">CruiseDirect 혜택</div>
                                <div class="small text-muted">${data.bookingInfo.cruiseDirectBenefits || '최저가 보장 + 무료 선택 혜택'}</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 예약 링크들 -->
                    <div class="text-center mt-3">
                        <div class="row g-2">
                            <div class="col-md-6">
                                <a href="https://affiliate.klook.com/redirect?aid=94869&aff_adid=1110740&k_site=https%3A%2F%2Fwww.klook.com%2Fko%2Fsearch%2Fresult%2F%3Fquery%3D%25ED%2581%25AC%25EB%25A3%25A8%25EC%25A6%2588" 
                                   target="_blank" class="btn btn-primary btn-sm w-100">
                                    <i class="bi bi-airplane me-1"></i>클룩에서 예약
                                </a>
                            </div>
                            <div class="col-md-6">
                                <a id="cruisedirectLink" href="${data.bookingInfo?.directBookingUrl || 'https://www.dpbolvw.net/3o98biroiq5767AFCAE657BB9AC9F'}" target="_blank" class="btn btn-success btn-sm w-100">
                                    <i class="bi bi-ship me-1"></i>CRUISEDIRECT 예약
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } else {
            // 예약 정보가 없어도 기본 예약 링크는 제공
            html += `
                <div class="booking-info mb-4 p-3 rounded-3" style="background: #f8f9fa;">
                    <h6 class="fw-bold mb-3">
                        <i class="bi bi-calendar-check me-2"></i>크루즈 예약
                    </h6>
                    <div class="text-center">
                        <div class="row g-2">
                            <div class="col-md-6">
                                <a href="https://affiliate.klook.com/redirect?aid=94869&aff_adid=1110740&k_site=https%3A%2F%2Fwww.klook.com%2Fko%2Fsearch%2Fresult%2F%3Fquery%3D%25ED%2581%25AC%25EB%25A3%25A8%25EC%25A6%2588" 
                                   target="_blank" class="btn btn-primary btn-sm w-100">
                                    <i class="bi bi-airplane me-1"></i>클룩에서 예약
                                </a>
                            </div>
                            <div class="col-md-6">
                                <a id="cruisedirectLink" href="https://www.dpbolvw.net/3o98biroiq5767AFCAE657BB9AC9F" target="_blank" class="btn btn-success btn-sm w-100">
                                    <i class="bi bi-ship me-1"></i>CRUISEDIRECT 예약
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        // 추가 정보
        if (data.additionalInfo) {
            html += `
                <div class="additional-info mb-4 p-3 rounded-3" style="background: #fff3cd;">
                    <h6 class="fw-bold mb-2"><i class="bi bi-info-circle-fill text-warning me-2"></i>추가 팁 및 유의사항</h6>
                    <div class="small" style="white-space: pre-line; line-height: 1.6;">${data.additionalInfo}</div>
                </div>
            `;
        }

        html += `
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 크루즈 링크 정보 표시 (숨김 상태로 시작)
        html += `
            <div id="cruiseLinkInfo" class="cruise-link-info mb-4 p-4 rounded-4 shadow-sm" style="background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%); border-left: 5px solid #28a745; display: none;">
                <h5 class="text-success mb-3">
                    <i class="bi bi-link-45deg me-2"></i>맞춤 크루즈 검색 링크
                </h5>
                <p class="mb-2">
                    <i class="bi bi-info-circle me-1"></i>
                    <strong>추천된 크루즈 정보를 바탕으로 생성된 검색 링크입니다</strong>
                </p>
                <div class="input-group">
                    <input type="text" id="cruiseLinkUrl" class="form-control" readonly>
                    <button class="btn btn-outline-success" type="button" onclick="copyCruiseLink()">
                        <i class="bi bi-clipboard me-1"></i>복사
                    </button>
                    <button class="btn btn-success" type="button" onclick="openCruiseLink()">
                        <i class="bi bi-box-arrow-up-right me-1"></i>열기
                    </button>
                </div>
            </div>
        `;

        // 전체 추천 텍스트가 있는 경우 (크루즈 정보가 없을 때만)
        if (data.fullRecommendation && !data.cruiseInfo) {
            html = `
                <div class="full-recommendation p-4 rounded-4 shadow-sm" style="background: white;">
                    <h4><i class="bi bi-compass text-primary me-2"></i>맞춤 크루즈 추천</h4>
                    <div class="mt-3" style="white-space: pre-line; line-height: 1.6;">${data.fullRecommendation}</div>
                </div>
            `;
        }

        // 액션 버튼 섹션을 하단에 추가
        html += `
            <div class="action-buttons mt-4 p-4 rounded-4 shadow-sm" style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);">
                <h5 class="mb-4 text-center">
                    <i class="bi bi-download text-primary me-2"></i>다운로드 및 공유
                </h5>
                <div class="row g-2">
                    <div class="col-md-4">
                        <button id="captureBtn" class="btn btn-outline-secondary btn-sm w-100">
                            <i class="bi bi-camera me-1"></i>화면 캡쳐
                        </button>
                    </div>
                    <div class="col-md-4">
                        <button id="shareBtn" class="btn btn-outline-info btn-sm w-100">
                            <i class="bi bi-share me-1"></i>공유하기
                        </button>
                    </div>
                    <div class="col-md-4">
                        <button id="downloadBtn" class="btn btn-outline-warning btn-sm w-100">
                            <i class="bi bi-file-earmark-word me-1"></i>Word 다운로드
                        </button>
                    </div>
                </div>
            </div>
        `;

        resultContent.innerHTML = DOMPurify.sanitize(html);
        resultDiv.style.display = 'block';
        
        // 버튼 이벤트 리스너 추가 (DOMPurify 후에)
        setTimeout(() => {
            const captureBtn = document.getElementById('captureBtn');
            const shareBtn = document.getElementById('shareBtn');
            const downloadBtn = document.getElementById('downloadBtn');
            
            if (captureBtn) {
                captureBtn.addEventListener('click', () => {
                    console.log('화면 캡쳐 버튼 클릭됨');
                    window.captureScreen();
                });
            }
            
            if (shareBtn) {
                shareBtn.addEventListener('click', () => {
                    console.log('공유하기 버튼 클릭됨');
                    window.shareContent();
                });
            }
            
            if (downloadBtn) {
                downloadBtn.addEventListener('click', () => {
                    console.log('Word 다운로드 버튼 클릭됨');
                    window.downloadWordFile();
                });
            }
            
            // 백엔드에서 받은 크루즈 링크 또는 프론트엔드에서 생성한 링크 사용
            const finalCruiseLink = cruiseLink || updateCruiseDirectLink(data);
            
            // 생성된 링크를 화면에 표시
            if (finalCruiseLink) {
                displayCruiseLink(finalCruiseLink);
                // CRUISEDIRECT 버튼 링크도 업데이트
                const cruisedirectBtn = document.getElementById('cruisedirectLink');
                if (cruisedirectBtn) {
                    cruisedirectBtn.href = finalCruiseLink;
                }
            }
        }, 100);
        
        // 결과 영역으로 스크롤
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // 결과 표시 후 자동으로 캡쳐 실행 (3초 후)
        setTimeout(() => {
            console.log('자동 캡쳐 시작');
            if (window.captureScreen) {
                window.captureScreen();
            } else {
                console.error('captureScreen 함수가 정의되지 않았습니다');
            }
        }, 3000);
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

    // 크루즈 링크 표시 함수
    function displayCruiseLink(cruiseLink) {
        const cruiseLinkInfo = document.getElementById('cruiseLinkInfo');
        const cruiseLinkUrl = document.getElementById('cruiseLinkUrl');
        
        if (cruiseLinkInfo && cruiseLinkUrl && cruiseLink) {
            cruiseLinkUrl.value = cruiseLink;
            cruiseLinkInfo.style.display = 'block';
            console.log('크루즈 링크 표시:', cruiseLink);
        }
    }

    // 크루즈 링크 복사 함수
    window.copyCruiseLink = function() {
        const cruiseLinkUrl = document.getElementById('cruiseLinkUrl');
        if (cruiseLinkUrl) {
            cruiseLinkUrl.select();
            cruiseLinkUrl.setSelectionRange(0, 99999);
            
            try {
                document.execCommand('copy');
                alert('크루즈 링크가 클립보드에 복사되었습니다!');
            } catch (err) {
                // 모던 브라우저용 Clipboard API 시도
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(cruiseLinkUrl.value).then(() => {
                        alert('크루즈 링크가 클립보드에 복사되었습니다!');
                    }).catch(() => {
                        alert('복사에 실패했습니다. 링크를 직접 선택하여 복사해주세요.');
                    });
                } else {
                    alert('복사에 실패했습니다. 링크를 직접 선택하여 복사해주세요.');
                }
            }
        }
    };

    // 크루즈 링크 열기 함수
    window.openCruiseLink = function() {
        const cruiseLinkUrl = document.getElementById('cruiseLinkUrl');
        if (cruiseLinkUrl && cruiseLinkUrl.value) {
            window.open(cruiseLinkUrl.value, '_blank');
        }
    };

    // 개선된 화면 캡쳐 및 공유 기능 - 에러 처리 강화
    window.captureAndShare = async function() {
        console.log('=== 캡쳐 시작 ===');
        
        try {
            // 필수 라이브러리 확인
            if (typeof html2canvas === 'undefined') {
                console.error('html2canvas 라이브러리가 로드되지 않았습니다.');
                alert('캡쳐 라이브러리 로딩에 실패했습니다. 페이지를 새로고침해주세요.');
                return;
            }

            // 결과 요소 확인
            const resultDiv = document.getElementById('recommendResult');
            if (!resultDiv) {
                console.error('결과 요소를 찾을 수 없습니다.');
                alert('캡쳐할 내용이 없습니다. 먼저 크루즈 추천을 받아주세요.');
                return;
            }

            if (resultDiv.style.display === 'none' || resultDiv.offsetWidth === 0) {
                console.error('추천 결과가 표시되지 않았습니다.');
                alert('추천 결과가 표시되지 않았습니다. 다시 시도해주세요.');
                return;
            }

            // 로딩 상태 표시
            const loadingToast = document.createElement('div');
            loadingToast.className = 'position-fixed top-0 start-50 translate-middle-x bg-primary text-white p-3 rounded-bottom';
            loadingToast.style.zIndex = '9999';
            loadingToast.innerHTML = '<i class="bi bi-camera-fill me-2"></i>고해상도 캡쳐 중...';
            document.body.appendChild(loadingToast);

            try {
                // 폰트 로딩 완료 대기
                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }
                
                // 렌더링 안정화 대기
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // 스크롤 초기화
                resultDiv.scrollTop = 0;
                window.scrollTo(0, 0);
                
                console.log('캡쳐 대상 정보:', {
                    width: resultDiv.offsetWidth,
                    height: resultDiv.offsetHeight,
                    scrollWidth: resultDiv.scrollWidth,
                    scrollHeight: resultDiv.scrollHeight
                });

                // 메모리 부족 에러 방지를 위한 스케일 조정
                const maxSize = resultDiv.scrollWidth * resultDiv.scrollHeight;
                let scale = 6;
                if (maxSize > 2000000) scale = 4; // 매우 큰 경우
                else if (maxSize > 1000000) scale = 5; // 큰 경우

                console.log('=== 고해상도 캡쳐 시작 (스케일:', scale, ') ===');
                
                const canvas = await html2canvas(resultDiv, {
                    backgroundColor: '#ffffff',
                    scale: scale,
                    useCORS: true,
                    allowTaint: false,
                    logging: false,
                    width: resultDiv.scrollWidth,
                    height: resultDiv.scrollHeight,
                    scrollX: 0,
                    scrollY: 0,
                    windowWidth: resultDiv.scrollWidth,
                    windowHeight: resultDiv.scrollHeight,
                    foreignObjectRendering: true,
                    removeContainer: true,
                    imageTimeout: 15000, // 15초 타임아웃
                    onclone: function(clonedDoc) {
                        try {
                            // 렌더링 품질 최적화 스타일 적용
                            const style = clonedDoc.createElement('style');
                            style.innerHTML = `
                                * { 
                                    -webkit-font-smoothing: antialiased !important;
                                    -moz-osx-font-smoothing: grayscale !important;
                                    text-rendering: optimizeLegibility !important;
                                }
                                img {
                                    image-rendering: -webkit-optimize-contrast !important;
                                    image-rendering: crisp-edges !important;
                                }
                            `;
                            clonedDoc.head.appendChild(style);
                        } catch (e) {
                            console.warn('스타일 적용 실패:', e);
                        }
                    }
                });
                
                console.log('=== 캡쳐 완료 ===', '크기:', canvas.width, 'x', canvas.height);

                if (!canvas || canvas.width === 0 || canvas.height === 0) {
                    throw new Error('유효하지 않은 캔버스가 생성되었습니다');
                }

                // JPG 변환 및 다운로드
                console.log('=== JPG 변환 시작 ===');
                
                // 브라우저별 호환성을 위한 다중 시도 방식
                let jpegBlob;
                
                try {
                    // 방법 1: canvas.toBlob 사용 (더 안전함)
                    jpegBlob = await new Promise((resolve, reject) => {
                        canvas.toBlob(resolve, 'image/jpeg', 0.95);
                        setTimeout(() => reject(new Error('Blob 생성 타임아웃')), 10000);
                    });
                } catch (e) {
                    console.warn('toBlob 실패, DataURL 방식 사용:', e);
                    
                    // 방법 2: DataURL 사용
                    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.95);
                    const byteCharacters = atob(jpegDataUrl.split(',')[1]);
                    const byteNumbers = new Array(byteCharacters.length);
                    for (let i = 0; i < byteCharacters.length; i++) {
                        byteNumbers[i] = byteCharacters.charCodeAt(i);
                    }
                    jpegBlob = new Blob([new Uint8Array(byteNumbers)], { type: 'image/jpeg' });
                }

                if (!jpegBlob || jpegBlob.size === 0) {
                    throw new Error('JPG 파일 생성에 실패했습니다');
                }
                
                console.log('JPEG Blob 생성 완료:', jpegBlob.size, 'bytes');
                downloadImageFile(jpegBlob, 'jpg');
                
            } finally {
                // 로딩 표시 제거
                if (loadingToast.parentNode) {
                    loadingToast.parentNode.removeChild(loadingToast);
                }
            }
            
        } catch (error) {
            console.error('캡쳐 오류:', error);
            
            // 사용자 친화적인 에러 메시지
            let errorMsg = '캡쳐 중 오류가 발생했습니다.';
            if (error.message.includes('memory') || error.message.includes('Memory')) {
                errorMsg = '메모리 부족으로 캡쳐에 실패했습니다. 브라우저를 새로고침하고 다시 시도해주세요.';
            } else if (error.message.includes('timeout') || error.message.includes('Timeout')) {
                errorMsg = '캡쳐 시간이 초과되었습니다. 다시 시도해주세요.';
            }
            
            alert(errorMsg);
        }
    };
    
    // 버튼용 캡쳐 기능
    window.captureScreen = window.captureAndShare;
    
    // JPG 이미지 다운로드 함수 (텍스트 다운로드 제거)
    function downloadImageFile(blob, forceExtension = null) {
        if (!blob) {
            console.error('캡쳐 실패 - JPG 파일 생성 불가');
            alert('캡쳐에 실패했습니다. 페이지를 새로고침하고 다시 시도해주세요.');
            return;
        }
        
        try {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            
            // 무조건 JPG로 저장
            const fileExtension = 'jpg';
            a.download = `cruise-recommendation-${new Date().getTime()}.${fileExtension}`;
            
            console.log('=== JPG 다운로드 실행 ===');
            console.log('파일명:', a.download);
            console.log('Blob 타입:', blob.type);
            console.log('Blob 크기:', blob.size, 'bytes');
            
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            console.log('=== JPG 다운로드 완료 ===');
        } catch (error) {
            console.error('JPG 다운로드 오류:', error);
            alert('파일 다운로드에 실패했습니다.');
        }
    }
    
    window.shareContent = function() {
        console.log('공유하기 시작');
        const text = resultContent.innerText;
        
        if (navigator.share) {
            navigator.share({
                title: '크루즈 여행 추천',
                text: text
            }).then(() => {
                console.log('공유 성공');
            }).catch(err => {
                console.log('공유 취소됨 또는 실패:', err);
                // 공유 실패시 클립보드로 복사 시도
                fallbackToClipboard(text);
            });
        } else {
            // Web Share API 지원하지 않으면 클립보드로 복사
            fallbackToClipboard(text);
        }
    };
    
    // 클립보드 복사 대체 함수
    function fallbackToClipboard(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                alert('추천 내용이 클립보드에 복사되었습니다.');
                console.log('클립보드 복사 성공');
            }).catch(() => {
                alert('클립보드 복사에 실패했습니다.');
                console.log('클립보드 복사 실패');
            });
        } else {
            alert('공유 기능을 지원하지 않는 브라우저입니다.');
            console.log('공유 기능 미지원');
        }
    }
    
    // CRUISEDIRECT 링크 업데이트 함수
    function updateCruiseDirectLink(data) {
        const cruiseDirectLink = document.getElementById('cruisedirectLink');
        if (!cruiseDirectLink || !data.cruiseInfo) return;
        
        // 크루즈 정보에서 검색 키워드 추출
        let searchKeywords = [];
        
        if (data.cruiseInfo.line) {
            searchKeywords.push(data.cruiseInfo.line);
        }
        if (data.cruiseInfo.ship) {
            searchKeywords.push(data.cruiseInfo.ship);
        }
        
        // 일정에서 주요 목적지 추출
        if (data.itinerary && data.itinerary.length > 0) {
            const destinations = data.itinerary
                .map(day => day.location)
                .filter(location => location && location !== '해상 (At Sea)' && location !== '해상')
                .slice(0, 3) // 상위 3개 목적지만
                .map(location => {
                    // 지역명만 추출 (예: "바르셀로나, 스페인" -> "바르셀로나")
                    return location.split(',')[0].trim();
                });
            
            searchKeywords = searchKeywords.concat(destinations);
        }
        
        if (searchKeywords.length > 0) {
            // 검색어를 영어로 변환 (주요 크루즈 목적지)
            const translateMap = {
                '로얄 캐리비안': 'Royal Caribbean',
                '노르웨이안': 'Norwegian',
                '셀러브리티': 'Celebrity',
                'MSC': 'MSC',
                '홀랜드 아메리카': 'Holland America',
                '프린세스': 'Princess',
                '카니발': 'Carnival',
                '지중해': 'Mediterranean',
                '카리브해': 'Caribbean',
                '알래스카': 'Alaska',
                '북유럽': 'Northern Europe',
                '발틱해': 'Baltic',
                '노르웨이': 'Norway',
                '피오르드': 'Fjord',
                '바르셀로나': 'Barcelona',
                '로마': 'Rome',
                '마이애미': 'Miami',
                '포트 로더데일': 'Fort Lauderdale',
                '시애틀': 'Seattle',
                '반쿠버': 'Vancouver'
            };
            
            const englishKeywords = searchKeywords.map(keyword => {
                // 한국어를 영어로 변환하거나 그대로 유지
                for (const [korean, english] of Object.entries(translateMap)) {
                    if (keyword.includes(korean)) {
                        return english;
                    }
                }
                return keyword;
            });
            
            // CRUISEDIRECT 검색 URL 생성
            const searchQuery = englishKeywords.join(' ').replace(/\s+/g, ' ').trim();
            const encodedQuery = encodeURIComponent(searchQuery);
            const searchUrl = `https://www.dpbolvw.net/3o98biroiq5767AFCAE657BB9AC9F?search=${encodedQuery}`;
            
            cruiseDirectLink.href = searchUrl;
            cruiseDirectLink.innerHTML = `
                <i class="bi bi-ship-fill me-2"></i>추천 크루즈 검색하기
                <br><small class="opacity-75">${searchQuery}</small>
            `;
            
            console.log('CRUISEDIRECT 검색 링크 업데이트:', searchUrl);
            
            // 생성된 링크를 전역 변수에 저장 (나중에 데이터베이스 저장 시 사용)
            window.currentCruiseLink = searchUrl;
            
            return searchUrl;
        }
        
        return null;
    }

    // 데이터베이스에 크루즈 링크 업데이트 함수
    function updateCruiseLinkInDatabase(recommendationId, cruiseLink) {
        fetch('/api/update-cruise-link', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                recommendationId: recommendationId,
                cruiseLink: cruiseLink
            })
        })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                console.log('크루즈 링크 데이터베이스 저장 완료');
            } else {
                console.error('크루즈 링크 저장 실패:', result.error);
            }
        })
        .catch(error => {
            console.error('크루즈 링크 저장 오류:', error);
        });
    }

    window.downloadWordFile = async function() {
        try {
            console.log('Word 다운로드 시작');
            
            // resultDiv가 존재하고 표시되고 있는지 확인
            if (!resultDiv || resultDiv.style.display === 'none') {
                console.error('다운로드할 추천 결과가 없습니다.');
                return;
            }

            console.log('화면 캡쳐 후 Word 파일 생성 시작');
            
            // 화면 캡쳐 시작
            if (typeof html2canvas === 'undefined') {
                console.error('html2canvas 라이브러리가 로드되지 않았습니다.');
                // 라이브러리가 없으면 텍스트 버전으로 대체
                downloadTextAsWord();
                return;
            }

            console.log('=== 고해상도 캡쳐 시작 ===');
            const canvas = await html2canvas(resultDiv, {
                backgroundColor: '#ffffff',
                scale: 6, // 최대 해상도 (6배) - 초고해상도
                useCORS: true,
                allowTaint: false,
                logging: true, // 디버깅용 로그 활성화
                width: resultDiv.scrollWidth,
                height: resultDiv.scrollHeight,
                scrollX: 0,
                scrollY: 0,
                windowWidth: resultDiv.scrollWidth,
                windowHeight: resultDiv.scrollHeight,
                foreignObjectRendering: true,
                removeContainer: true,
                imageTimeout: 0,
                ignoreElements: function(element) {
                    // 불필요한 요소 제외
                    return element.classList.contains('no-capture');
                },
                onclone: function(clonedDoc) {
                    // 클론된 문서의 렌더링 품질 극대화
                    const style = clonedDoc.createElement('style');
                    style.innerHTML = `
                        * { 
                            -webkit-font-smoothing: antialiased !important;
                            -moz-osx-font-smoothing: grayscale !important;
                            text-rendering: optimizeLegibility !important;
                            image-rendering: -webkit-optimize-contrast !important;
                            image-rendering: crisp-edges !important;
                            font-optical-sizing: auto !important;
                            text-shadow: none !important;
                        }
                        body {
                            transform: scale(1) !important;
                            zoom: 1 !important;
                        }
                    `;
                    clonedDoc.head.appendChild(style);
                    
                    // 모든 이미지 최적화
                    const images = clonedDoc.querySelectorAll('img');
                    images.forEach(img => {
                        img.style.imageRendering = 'crisp-edges';
                        img.style.imageRendering = '-webkit-optimize-contrast';
                    });
                }
            });
            console.log('=== 캡쳐 완료 ===');
            
            console.log('캡쳐 완료', '크기:', canvas.width, 'x', canvas.height);

            if (canvas.width === 0 || canvas.height === 0) {
                console.error('캡쳐된 캔버스 크기가 0입니다');
                downloadTextAsWord();
                return;
            }

            // 캔버스를 압축된 JPEG 이미지로 변환
            const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
            
            console.log('이미지 데이터 크기:', Math.round(imageDataUrl.length / 1024), 'KB');
            
            // 화면의 HTML 내용을 그대로 추출 (스타일 포함)
            const htmlContent = resultDiv ? resultDiv.innerHTML : '';
            console.log('HTML 내용 크기:', htmlContent.length, '문자');
            
            // 현재 폼의 검색 조건 수집
            const searchConditions = {
                region: document.getElementById('region')?.value || '',
                people: document.getElementById('people')?.value || '',
                gender: document.getElementById('gender')?.value || '',
                age: document.getElementById('age')?.value || '',
                style: document.getElementById('style')?.value || '',
                days: document.getElementById('days')?.value || '',
                budget: document.getElementById('budget')?.value || '',
                additional: document.getElementById('additional')?.value || ''
            };
            
            // 검색 조건 HTML 생성
            const searchConditionsHtml = `
            <div class="search-conditions">
                <h2>검색 조건</h2>
                <div class="condition-grid">
                    <div class="condition-item">
                        <div class="condition-label">지역:</div>
                        <div class="condition-value">${searchConditions.region}</div>
                    </div>
                    <div class="condition-item">
                        <div class="condition-label">인원:</div>
                        <div class="condition-value">${searchConditions.people}</div>
                    </div>
                    <div class="condition-item">
                        <div class="condition-label">성별:</div>
                        <div class="condition-value">${searchConditions.gender}</div>
                    </div>
                    <div class="condition-item">
                        <div class="condition-label">나이대:</div>
                        <div class="condition-value">${searchConditions.age}</div>
                    </div>
                    <div class="condition-item">
                        <div class="condition-label">스타일:</div>
                        <div class="condition-value">${searchConditions.style}</div>
                    </div>
                    <div class="condition-item">
                        <div class="condition-label">기간:</div>
                        <div class="condition-value">${searchConditions.days}</div>
                    </div>
                    <div class="condition-item">
                        <div class="condition-label">예산:</div>
                        <div class="condition-value">${searchConditions.budget}</div>
                    </div>
                    ${searchConditions.additional ? `
                    <div class="condition-item" style="grid-column: 1 / -1;">
                        <div class="condition-label">추가 요청사항:</div>
                        <div class="condition-value">${searchConditions.additional}</div>
                    </div>
                    ` : ''}
                </div>
            </div>`;
            
            // HTML 형태 그대로 저장하는 완전한 Word용 문서 생성
            console.log('=== HTML Word 문서 생성 시작 ===');
            const completeHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>크루즈 여행 추천</title>
    <style>
        body { 
            font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif; 
            margin: 20px;
            line-height: 1.6;
            background-color: white;
        }
        .header { 
            text-align: center; 
            margin-bottom: 30px;
            border-bottom: 2px solid #007bff;
            padding-bottom: 15px;
        }
        .timestamp { 
            color: #666; 
            font-size: 12px; 
        }
        h1 { 
            color: #2c3e50; 
            margin: 0;
        }
        
        /* 검색 조건 스타일 */
        .search-conditions {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
        }
        .search-conditions h2 {
            color: #2c3e50;
            font-size: 18px;
            margin-bottom: 15px;
            border-bottom: 2px solid #007bff;
            padding-bottom: 8px;
        }
        .condition-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
        }
        .condition-item {
            background: white;
            padding: 10px;
            border-radius: 5px;
            border: 1px solid #e9ecef;
        }
        .condition-label {
            font-weight: bold;
            color: #495057;
            margin-bottom: 5px;
            font-size: 14px;
        }
        .condition-value {
            color: #2c3e50;
            font-size: 14px;
        }
        
        /* 원본 스타일 복사 */
        .cruise-card { background: white; padding: 25px; margin: 20px 0; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .cruise-title { color: #2c3e50; font-size: 28px; margin-bottom: 15px; font-weight: bold; }
        .cruise-subtitle { color: #34495e; font-size: 22px; margin-bottom: 20px; }
        .cruise-details { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 25px; }
        .detail-item { background-color: #f8f9fa; padding: 15px; border-radius: 8px; }
        .detail-label { font-weight: bold; color: #495057; margin-bottom: 5px; }
        .detail-value { color: #2c3e50; }
        .itinerary { margin-top: 25px; }
        .day-item { background: #f1f3f4; margin: 10px 0; padding: 20px; border-radius: 8px; border-left: 4px solid #007bff; }
        .day-header { font-weight: bold; color: #2c3e50; margin-bottom: 10px; }
        .day-activities { margin-bottom: 10px; line-height: 1.6; }
        .day-highlights { background: #e3f2fd; padding: 12px; border-radius: 6px; color: #1565c0; font-style: italic; }
        .booking-info { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; border-radius: 10px; margin-top: 25px; }
        .booking-title { font-size: 22px; font-weight: bold; margin-bottom: 20px; color: white; }
        .booking-item { background: rgba(255,255,255,0.1); padding: 15px; margin: 10px 0; border-radius: 8px; }
        .booking-label { font-weight: bold; margin-bottom: 8px; color: #e1f5fe; }
        .booking-value { line-height: 1.6; color: white; }
        .cruise-link { background: #28a745; color: white; padding: 15px 25px; border: none; border-radius: 8px; text-decoration: none; display: inline-block; margin: 10px 0; font-weight: bold; transition: all 0.3s ease; }
        .additional-info { background: #fff3cd; border: 1px solid #ffeaa7; padding: 20px; border-radius: 8px; margin-top: 25px; }
        h2, h3 { color: #2c3e50; }
        .cruise-banner { text-align: center; margin-bottom: 20px; }
        .cruise-banner img { max-width: 100%; height: auto; border-radius: 10px; }
        
        .result-section h2 {
            color: #2c3e50;
            font-size: 18px;
            margin: 30px 0 15px 0;
            border-bottom: 2px solid #007bff;
            padding-bottom: 8px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>크루즈 여행 추천</h1>
        <p class="timestamp">생성일: ${new Date().toLocaleString('ko-KR')}</p>
    </div>
    
    ${searchConditionsHtml}
    
    <div class="result-section">
        <h2>추천 결과</h2>
        <div class="result-content">
            ${htmlContent}
        </div>
    </div>
</body>
</html>`;

            try {
                console.log('=== Word API 요청 시작 ===');
                console.log('전송할 HTML 크기:', completeHtml.length, '문자');
                
                const response = await fetch('/api/download-word', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        content: completeHtml
                    })
                });
                
                console.log('=== Word API 응답 받음 ===');
                console.log('응답 상태:', response.status);
                
                if (response.ok) {
                    const blob = await response.blob();
                    console.log('Word Blob 생성 완료:', blob.size);
                    
                    if (blob.size > 0) {
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `cruise-recommendation-${new Date().getTime()}.docx`;
                        document.body.appendChild(a);
                        a.click();
                        window.URL.revokeObjectURL(url);
                        document.body.removeChild(a);
                        console.log('Word 파일 다운로드 완료');
                        return;
                    }
                }
                
                throw new Error('Word 파일 생성 실패');
                
            } catch (apiError) {
                console.error('Word API 오류:', apiError);
                throw apiError;
            }
            
        } catch (error) {
            console.error('Word 파일 다운로드 오류:', error);
            downloadTextAsWord();
        }
    };

    // 텍스트 버전 Word 다운로드 (대체 함수)
    function downloadTextAsWord() {
        try {
            const textContent = resultContent ? (resultContent.innerText || resultContent.textContent || '') : '';
            const simpleHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>크루즈 여행 추천</title>
    <style>
        body { font-family: 'Malgun Gothic', sans-serif; line-height: 1.6; margin: 20px; }
        h1 { color: #2c3e50; }
        .content { white-space: pre-line; }
    </style>
</head>
<body>
    <h1>크루즈 여행 추천</h1>
    <div class="content">${textContent}</div>
</body>
</html>`;

            fetch('/api/download-word', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: simpleHtml })
            })
            .then(response => response.blob())
            .then(blob => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `cruise-recommendation-text-${new Date().getTime()}.docx`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                console.log('텍스트 Word 파일 다운로드 완료');
            })
            .catch(error => {
                console.error('텍스트 Word 다운로드 실패:', error);
            });
        } catch (error) {
            console.error('대체 다운로드 오류:', error);
        }
    }
    
    // 폼 초기화 기능
    window.resetForm = function() {
        form.reset();
        resultDiv.style.display = 'none';
        errorMessage.style.display = 'none';
    };

    // 히스토리 관련 기능
    let currentEditingId = null;
    const historyTab = document.getElementById('history-tab');
    const historyLoadingSpinner = document.getElementById('historyLoadingSpinner');
    const historyList = document.getElementById('historyList');
    const emptyHistoryMessage = document.getElementById('emptyHistoryMessage');
    
    // 모달 초기화 (DOM이 완전히 로드된 후)
    let historyDetailModal, editHistoryModal;
    
    setTimeout(() => {
        const historyDetailModalEl = document.getElementById('historyDetailModal');
        const editHistoryModalEl = document.getElementById('editHistoryModal');
        
        if (historyDetailModalEl && typeof bootstrap !== 'undefined') {
            historyDetailModal = new bootstrap.Modal(historyDetailModalEl);
        }
        if (editHistoryModalEl && typeof bootstrap !== 'undefined') {
            editHistoryModal = new bootstrap.Modal(editHistoryModalEl);
        }
    }, 100);
    
    // 기록 탭 클릭 시 기록 로드
    historyTab.addEventListener('click', function() {
        loadHistory();
    });

    // 기록 목록 로드
    async function loadHistory() {
        try {
            historyLoadingSpinner.style.display = 'block';
            historyList.style.display = 'none';
            emptyHistoryMessage.style.display = 'none';

            const response = await fetch('/api/history');
            const result = await response.json();

            if (result.success && result.data.length > 0) {
                displayHistoryList(result.data);
                historyList.style.display = 'block';
            } else {
                emptyHistoryMessage.style.display = 'block';
            }
        } catch (error) {
            console.error('기록 로드 오류:', error);
            emptyHistoryMessage.style.display = 'block';
        } finally {
            historyLoadingSpinner.style.display = 'none';
        }
    }

    // 기록 목록 표시
    function displayHistoryList(records) {
        let html = '<div class="row g-3">';
        
        records.forEach(record => {
            const date = new Date(record.createdAt).toLocaleDateString('ko-KR', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            html += `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 history-card" data-id="${record.id}">
                        <div class="card-body">
                            <h6 class="card-title text-primary">
                                <i class="bi bi-geo-alt"></i> ${record.region}
                            </h6>
                            <div class="small text-muted mb-2">
                                <i class="bi bi-clock"></i> ${date}
                            </div>
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="badge bg-light text-dark">
                                    <i class="bi bi-people"></i> ${record.people}명
                                </span>
                                <span class="badge bg-light text-dark">
                                    ${record.style}
                                </span>
                            </div>
                            <div class="small mb-3">
                                <div><strong>나이대:</strong> ${record.age}</div>
                                <div><strong>기간:</strong> ${record.days}</div>
                                <div><strong>예산:</strong> ${record.budget}</div>
                            </div>
                            <div class="d-grid gap-2">
                                <button class="btn btn-outline-primary btn-sm" onclick="window.viewHistoryDetail(${record.id})">
                                    <i class="bi bi-eye"></i> 상세보기
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        historyList.innerHTML = html;
    }

    // 기록 상세 보기
    window.viewHistoryDetail = async function(id) {
        try {
            const response = await fetch(`/api/history/${id}`);
            const result = await response.json();

            if (result.success) {
                displayHistoryDetail(result.data);
                currentEditingId = id;
                if (historyDetailModal) {
                    historyDetailModal.show();
                } else {
                    console.error('Modal not initialized');
                }
            }
        } catch (error) {
            console.error('기록 상세 조회 오류:', error);
            alert('기록을 불러오는데 실패했습니다.');
        }
    };

    // 기록 상세 표시
    function displayHistoryDetail(record) {
        const date = new Date(record.createdAt).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        let html = `
            <div class="mb-4">
                <h5 class="text-primary mb-3"><i class="bi bi-info-circle"></i> 검색 조건</h5>
                <div class="row g-3">
                    <div class="col-md-6">
                        <div class="border rounded p-3">
                            <div><strong><i class="bi bi-geo-alt"></i> 지역:</strong> ${record.region}</div>
                            <div><strong><i class="bi bi-people"></i> 인원:</strong> ${record.people}명</div>
                            <div><strong><i class="bi bi-person"></i> 성별:</strong> ${record.gender}</div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="border rounded p-3">
                            <div><strong><i class="bi bi-calendar"></i> 나이대:</strong> ${record.age}</div>
                            <div><strong><i class="bi bi-heart"></i> 스타일:</strong> ${record.style}</div>
                            <div><strong><i class="bi bi-calendar-range"></i> 기간:</strong> ${record.days}</div>
                            <div><strong><i class="bi bi-currency-dollar"></i> 예산:</strong> ${record.budget}</div>
                        </div>
                    </div>
                </div>
                ${record.additional ? `
                    <div class="mt-3">
                        <strong><i class="bi bi-chat-left-text"></i> 추가 요청사항:</strong>
                        <div class="border rounded p-3 mt-2">${record.additional}</div>
                    </div>
                ` : ''}
                <div class="text-muted mt-3">
                    <small><i class="bi bi-clock"></i> 생성일: ${date}</small>
                </div>
            </div>
        `;

        if (record.recommendation) {
            html += `
                <div class="border-top pt-4">
                    <h5 class="text-success mb-3"><i class="bi bi-star"></i> 추천 결과</h5>
                    <div id="historyRecommendationContent">
            `;
            
            // 크루즈 링크가 있으면 상단에 표시
            if (record.cruise_link) {
                html += `
                    <div class="cruise-link-section mb-4 p-4 rounded-4 shadow-sm" style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);">
                        <h6 class="mb-3 text-center">
                            <i class="bi bi-bookmark-star text-warning me-2"></i>크루즈 예약
                        </h6>
                        <div class="text-center">
                            <a href="${record.cruise_link}" target="_blank" class="btn btn-outline-success btn-lg py-3 px-4 border-2">
                                <i class="bi bi-ship-fill me-2"></i>CRUISEDIRECT에서 검색하기
                                <br><small class="opacity-75">추천 크루즈 바로 검색</small>
                            </a>
                        </div>
                    </div>
                `;
            }
            
            // 추천 결과를 기존 displayRecommendation 함수와 동일한 방식으로 표시
            html += generateRecommendationHTML(record.recommendation);
            
            html += `
                    </div>
                </div>
            `;
        }

        document.getElementById('historyDetailContent').innerHTML = DOMPurify.sanitize(html);
    }

    // 추천 HTML 생성 (기존 로직 재사용)
    function generateRecommendationHTML(data) {
        let html = '';
        
        // 여행사 링크 제외하고 크루즈 정보만 표시
        if (data.cruiseInfo) {
            html += `
                <div class="cruise-info mb-4 p-4 rounded-4" style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%); border-left: 5px solid #4facfe;">
                    <h6 class="text-primary mb-3">
                        <i class="bi bi-ship-fill me-2"></i>추천 크루즈 정보
                    </h6>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <div class="info-item">
                                <strong><i class="bi bi-building me-1"></i>크루즈 라인:</strong> 
                                <span class="highlight ms-2">${data.cruiseInfo.line || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <strong><i class="bi bi-ship me-1"></i>선박명:</strong> 
                                <span class="highlight ms-2">${data.cruiseInfo.ship || 'N/A'}</span>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="info-item">
                                <strong><i class="bi bi-calendar-week me-1"></i>총 여행 기간:</strong> 
                                <span class="highlight ms-2">${data.cruiseInfo.duration || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <strong><i class="bi bi-currency-dollar me-1"></i>예상 비용:</strong> 
                                <span class="highlight ms-2">${data.cruiseInfo.cost || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                    <div class="mt-3 p-3 rounded" style="background: rgba(255,255,255,0.7);">
                        <h6><i class="bi bi-lightbulb-fill text-warning me-1"></i>추천 이유</h6>
                        <p class="mb-0">${data.cruiseInfo.reason || ''}</p>
                    </div>
                </div>
            `;
        }

        // 일자별 일정
        if (data.itinerary && data.itinerary.length > 0) {
            html += `
                <h6 class="mb-3"><i class="bi bi-calendar-week"></i> 일자별 여행 일정</h6>
                <div class="itinerary">
            `;
            
            data.itinerary.forEach((day, index) => {
                html += `
                    <div class="itinerary-day">
                        <h6>${day.day || `${index + 1}일차`}</h6>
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
                    <h6><i class="bi bi-compass"></i> 맞춤 크루즈 추천</h6>
                    <div style="white-space: pre-line; line-height: 1.6;">${data.fullRecommendation}</div>
                </div>
            `;
        }

        return html;
    }

    // 모달 버튼 이벤트 등록 (DOM 로드 후)
    setTimeout(() => {
        const editBtn = document.getElementById('editHistoryBtn');
        const deleteBtn = document.getElementById('deleteHistoryBtn');
        const saveBtn = document.getElementById('saveHistoryBtn');
        
        if (editBtn) {
            editBtn.addEventListener('click', function() {
                if (currentEditingId) {
                    openEditModal(currentEditingId);
                }
            });
        }
        
        if (deleteBtn) {
            deleteBtn.addEventListener('click', function() {
                if (currentEditingId && confirm('정말로 이 기록을 삭제하시겠습니까?')) {
                    deleteHistory(currentEditingId);
                }
            });
        }
        
        if (saveBtn) {
            saveBtn.addEventListener('click', async function() {
                await saveHistoryChanges();
            });
        }

        // 기록 모달 캡쳐/공유 버튼들
        const captureBtn = document.getElementById('captureHistoryBtn');
        const shareBtn = document.getElementById('shareHistoryBtn');
        const downloadBtn = document.getElementById('downloadHistoryWordBtn');
        
        if (captureBtn) {
            captureBtn.addEventListener('click', function() {
                captureHistoryModal();
            });
        }
        
        if (shareBtn) {
            shareBtn.addEventListener('click', function() {
                shareHistoryContent();
            });
        }
        
        if (downloadBtn) {
            downloadBtn.addEventListener('click', function() {
                downloadHistoryWordFile();
            });
        }
    }, 100);

    // 수정 모달 열기
    async function openEditModal(id) {
        try {
            const response = await fetch(`/api/history/${id}`);
            const result = await response.json();

            if (result.success) {
                populateEditForm(result.data);
                if (historyDetailModal) historyDetailModal.hide();
                if (editHistoryModal) editHistoryModal.show();
            }
        } catch (error) {
            console.error('수정 모달 열기 오류:', error);
            alert('수정 폼을 불러오는데 실패했습니다.');
        }
    }

    // 수정 폼에 데이터 채우기
    function populateEditForm(record) {
        document.getElementById('editRegion').value = record.region;
        document.getElementById('editPeople').value = record.people;
        document.querySelector(`input[name="gender"][value="${record.gender}"]`).checked = true;
        document.getElementById('editAge').value = record.age;
        document.getElementById('editStyle').value = record.style;
        document.getElementById('editDays').value = record.days;
        document.getElementById('editBudget').value = record.budget;
        document.getElementById('editAdditional').value = record.additional || '';
    }

    // 수정 완료 처리 함수
    async function saveHistoryChanges() {
        if (!currentEditingId) return;

        const formData = new FormData(document.getElementById('editHistoryForm'));
        const data = {
            region: formData.get('region'),
            people: formData.get('people'),
            gender: formData.get('gender'),
            age: formData.get('age'),
            style: formData.get('style'),
            days: formData.get('days'),
            budget: formData.get('budget'),
            additional: formData.get('additional') || ''
        };

        // 입력 검증
        if (!data.region || !data.people || !data.gender || !data.age || !data.style || !data.days || !data.budget) {
            alert('모든 필수 정보를 입력해주세요.');
            return;
        }

        try {
            const response = await fetch(`/api/history/${currentEditingId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                alert('추천이 성공적으로 수정되었습니다!');
                if (editHistoryModal) editHistoryModal.hide();
                loadHistory(); // 목록 새로고침
                currentEditingId = null;
            } else {
                alert(result.error || '수정에 실패했습니다.');
            }
        } catch (error) {
            console.error('수정 오류:', error);
            alert('수정 중 오류가 발생했습니다.');
        }
    }

    // 기록 삭제
    async function deleteHistory(id) {
        try {
            const response = await fetch(`/api/history/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                alert('기록이 성공적으로 삭제되었습니다.');
                if (historyDetailModal) historyDetailModal.hide();
                loadHistory(); // 목록 새로고침
                currentEditingId = null;
            } else {
                alert(result.error || '삭제에 실패했습니다.');
            }
        } catch (error) {
            console.error('삭제 오류:', error);
            alert('삭제 중 오류가 발생했습니다.');
        }
    }

    // 기록 모달 캡쳐 기능
    async function captureHistoryModal() {
        try {
            console.log('기록 모달 캡쳐 시작');
            
            if (typeof html2canvas === 'undefined') {
                alert('html2canvas 라이브러리가 로드되지 않았습니다.');
                return;
            }

            const modalElement = document.getElementById('historyDetailContent');
            
            const canvas = await html2canvas(modalElement, {
                backgroundColor: '#ffffff',
                scale: 1,
                useCORS: true,
                allowTaint: false
            });
            
            console.log('기록 모달 캡쳐 완료');

            canvas.toBlob(async (blob) => {
                console.log('Blob 생성 완료');
                
                const file = new File([blob], 'cruise-history-detail.png', { type: 'image/png' });
                
                if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({
                            title: '크루즈 추천 기록',
                            text: '저장된 크루즈 추천 기록입니다.',
                            files: [file]
                        });
                        console.log('공유 성공');
                    } catch (error) {
                        if (error.name !== 'AbortError') {
                            console.error('공유 오류:', error);
                        }
                        // 공유 실패시 다운로드
                        downloadHistoryImage(blob);
                    }
                } else {
                    // Web Share API 지원하지 않으면 다운로드
                    downloadHistoryImage(blob);
                }
            }, 'image/png');
        } catch (error) {
            console.error('캡쳐 오류:', error);
            alert('캡쳐 중 오류가 발생했습니다: ' + error.message);
        }
    }
    
    // 기록 이미지 다운로드 헬퍼 함수
    function downloadHistoryImage(blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cruise-history-detail.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log('기록 이미지 다운로드 완료');
    }

    // 기록 모달 공유 기능
    function shareHistoryContent() {
        const historyContent = document.getElementById('historyDetailContent');
        const text = historyContent ? historyContent.innerText : '';
        
        if (navigator.share) {
            navigator.share({
                title: '크루즈 추천 기록',
                text: text
            }).catch(err => console.log('공유 취소됨', err));
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                alert('추천 기록이 클립보드에 복사되었습니다.');
            }).catch(() => {
                alert('클립보드 복사에 실패했습니다.');
            });
        } else {
            alert('공유 기능을 지원하지 않는 브라우저입니다.');
        }
    }

    // 기록 모달 워드 다운로드 기능
    async function downloadHistoryWordFile() {
        try {
            const historyContent = document.getElementById('historyDetailContent');
            const content = historyContent ? historyContent.innerHTML : '';
            
            const response = await fetch('/api/download-word', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    content: content
                })
            });
            
            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'cruise-history-detail.docx';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                throw new Error('다운로드 실패');
            }
        } catch (error) {
            console.error('Word 파일 다운로드 오류:', error);
            alert('Word 파일 다운로드 중 오류가 발생했습니다.');
        }
    }

    // 인증 상태 확인 함수
    async function checkAuthStatus() {
        try {
            const response = await fetch('/api/auth/user', {
                method: 'GET',
                credentials: 'include'
            });
            
            if (response.ok) {
                const user = await response.json();
                showUserSection(user);
            } else {
                showLoginSection();
            }
        } catch (error) {
            console.log('인증 확인 중 오류 (정상적인 게스트 상태):', error);
            showLoginSection();
        }
    }

    function showLoginSection() {
        if (loginSection && userSection) {
            loginSection.classList.remove('d-none');
            userSection.classList.add('d-none');
        }
    }

    function showUserSection(user) {
        if (loginSection && userSection && userName) {
            loginSection.classList.add('d-none');
            userSection.classList.remove('d-none');
            
            const displayName = user.firstName || user.phone || '사용자';
            userName.textContent = displayName;
        }
    }

    // 로그인 폼 이벤트 리스너
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                phone: document.getElementById('loginPhone').value,
                countryCode: document.getElementById('loginCountryCode').value,
                email: document.getElementById('loginEmail').value
            };

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData),
                    credentials: 'include'
                });

                const result = await response.json();

                if (result.success) {
                    alert('로그인되었습니다.');
                    bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
                    checkAuthStatus(); // 인증 상태 새로고침
                } else {
                    alert(result.error || '로그인에 실패했습니다.');
                }
            } catch (error) {
                console.error('로그인 오류:', error);
                alert('로그인 중 오류가 발생했습니다.');
            }
        });
    }

    // 회원가입 폼 이벤트 리스너
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                phone: document.getElementById('registerPhone').value,
                countryCode: document.getElementById('registerCountryCode').value,
                email: document.getElementById('registerEmail').value,
                firstName: document.getElementById('registerFirstName').value,
                lastName: document.getElementById('registerLastName').value
            };

            try {
                const response = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData),
                    credentials: 'include'
                });

                const result = await response.json();

                if (result.success) {
                    alert('회원가입이 완료되었습니다.');
                    bootstrap.Modal.getInstance(document.getElementById('registerModal')).hide();
                    checkAuthStatus(); // 인증 상태 새로고침
                } else {
                    alert(result.error || '회원가입에 실패했습니다.');
                }
            } catch (error) {
                console.error('회원가입 오류:', error);
                alert('회원가입 중 오류가 발생했습니다.');
            }
        });
    }
});

// 전역 함수들 (HTML onclick에서 호출)

// 로그인 모달 표시
function showLoginModal() {
    const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
    loginModal.show();
}

// 회원가입 모달 표시
function showRegisterModal() {
    const registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
    registerModal.show();
}

// 로그아웃
async function logout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });

        const result = await response.json();

        if (result.success) {
            alert('로그아웃되었습니다.');
            window.location.reload(); // 페이지 새로고침
        } else {
            alert('로그아웃에 실패했습니다.');
        }
    } catch (error) {
        console.error('로그아웃 오류:', error);
        alert('로그아웃 중 오류가 발생했습니다.');
    }
}

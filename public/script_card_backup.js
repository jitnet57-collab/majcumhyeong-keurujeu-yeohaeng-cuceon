// 카드 스타일 레이아웃용 새로운 displayRecommendation 함수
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
                                    <div class="fw-bold">${data.cruiseInfo?.departureDate ? new Date(data.cruiseInfo.departureDate).toLocaleDateString('ko-KR', {month: '2-digit', day: '2-digit'}) : '08-29(금)'}</div>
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
                                    <div class="fw-bold">${data.cruiseInfo?.returnDate ? new Date(data.cruiseInfo.returnDate).toLocaleDateString('ko-KR', {month: '2-digit', day: '2-digit'}) : '09-01(월)'}</div>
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
            </div>
            
            <!-- 상세 정보 토글 섹션 -->
            <div class="detailed-info">
                <div class="border-top">
                    <button class="btn btn-link w-100 py-3 text-start" type="button" data-bs-toggle="collapse" data-bs-target="#detailCollapse" aria-expanded="false">
                        <i class="bi bi-chevron-down me-2"></i>
                        <strong>상세 일정 및 정보 보기</strong>
                    </button>
                    
                    <div class="collapse" id="detailCollapse">
                        <div class="p-4 border-top">
    `;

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
    }

    html += `
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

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

    return html;
}
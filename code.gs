// Google Apps Script 해외 여행 가이드 앱
// Gemini API와 Google Sheets 연동

const GOOGLE_API_KEY = 'YOUR_GEMINI_API_KEY'; // PropertiesService에서 가져오기 권장
const SHEET_ID = '1-QGX-EyNnvaDH54xZWmBk2nCHTu919d7UwvGrjq-elQ';
const SHEET_NAME = '출력결과';

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// 메인 추천 함수
function getCruiseRecommendation(userInput) {
  try {
    console.log('사용자 입력:', userInput);
    
    // 세션 ID 생성
    const sessionId = Utilities.getUuid();
    
    // Gemini API 호출
    const recommendation = callGeminiAPI(userInput);
    
    // 구글 시트에 저장
    saveToSheet(userInput, sessionId, recommendation);
    
    return {
      success: true,
      data: recommendation,
      sessionId: sessionId
    };
    
  } catch (error) {
    console.error('추천 생성 오류:', error);
    return {
      success: false,
      error: error.toString()
    };
  }
}

// Gemini API 호출 함수
function callGeminiAPI(userInput) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GOOGLE_API_KEY') || GOOGLE_API_KEY;
  
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
    throw new Error('Gemini API 키가 설정되지 않았습니다. Script Properties에서 GOOGLE_API_KEY를 설정해주세요.');
  }
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  
  const prompt = `
당신은 전문 크루즈 여행 컨설턴트입니다. 다음 정보를 바탕으로 맞춤형 크루즈 여행을 추천해주세요.

고객 정보:
- 여행 지역: ${userInput.region}
- 인원수: ${userInput.people}명
- 성별 구성: ${userInput.gender}
- 평균 나이대: ${userInput.age}
- 여행 스타일: ${userInput.style}
- 여행 기간: ${userInput.days}
- 예산 (1인당): ${userInput.budget}
- 추가 요청사항: ${userInput.additional || '없음'}

다음 형식으로 JSON 응답을 제공해주세요:

{
    "cruiseInfo": {
        "line": "추천 크루즈 라인명",
        "ship": "선박명",
        "duration": "실제 여행 기간",
        "cost": "예상 총 비용",
        "reason": "이 크루즈를 추천하는 상세한 이유"
    },
    "itinerary": [
        {
            "day": "1일차",
            "location": "출발/도착 위치",
            "activities": "주요 활동 및 볼거리",
            "highlights": "하이라이트"
        }
    ],
    "additionalInfo": "추가 팁이나 주의사항"
}

실제 존재하는 크루즈 라인과 선박을 기반으로 현실적이고 상세한 추천을 해주세요. 
일정은 선택한 여행 기간에 맞춰 구체적으로 작성해주세요.
예산에 맞는 현실적인 가격대를 제시해주세요.
한국어로 작성해주세요.
`;

  const payload = {
    contents: [{
      parts: [{
        text: prompt
      }]
    }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048
    }
  };
  
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    payload: JSON.stringify(payload)
  };
  
  try {
    const response = UrlFetchApp.fetch(url, options);
    const responseText = response.getContentText();
    const responseData = JSON.parse(responseText);
    
    if (responseData.candidates && responseData.candidates[0] && responseData.candidates[0].content) {
      const generatedText = responseData.candidates[0].content.parts[0].text;
      
      // JSON 파싱 시도
      try {
        const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        } else {
          return {
            fullRecommendation: generatedText
          };
        }
      } catch (parseError) {
        console.warn('JSON 파싱 실패, 전체 텍스트 반환:', parseError);
        return {
          fullRecommendation: generatedText
        };
      }
    } else {
      throw new Error('Gemini API 응답 형식이 예상과 다릅니다.');
    }
    
  } catch (error) {
    console.error('Gemini API 호출 오류:', error);
    throw new Error('크루즈 추천을 생성하는데 실패했습니다: ' + error.message);
  }
}

// 구글 시트에 데이터 저장
function saveToSheet(userInput, sessionId, recommendation) {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      throw new Error(`시트 '${SHEET_NAME}'를 찾을 수 없습니다.`);
    }
    
    // 추천 결과를 문자열로 변환
    let recommendationText = '';
    if (recommendation.fullRecommendation) {
      recommendationText = recommendation.fullRecommendation;
    } else if (recommendation.cruiseInfo) {
      recommendationText = `크루즈: ${recommendation.cruiseInfo.line} - ${recommendation.cruiseInfo.ship}\n`;
      recommendationText += `기간: ${recommendation.cruiseInfo.duration}\n`;
      recommendationText += `비용: ${recommendation.cruiseInfo.cost}\n`;
      recommendationText += `추천 이유: ${recommendation.cruiseInfo.reason}\n\n`;
      
      if (recommendation.itinerary) {
        recommendationText += '일정:\n';
        recommendation.itinerary.forEach(day => {
          recommendationText += `${day.day}: ${day.location} - ${day.activities}\n`;
        });
      }
    }
    
    // 사용자 IP 가져오기 (GAS에서는 제한적)
    const userIP = Session.getTemporaryActiveUserKey() || 'Unknown';
    
    const rowData = [
      new Date(), // 타임스템프
      sessionId, // 세션ID
      userIP, // 사용자IP
      userInput.region, // 여행지역
      userInput.people, // 인원수
      userInput.gender, // 성별
      userInput.age, // 나이대
      userInput.style, // 여행스타일
      userInput.days, // 여행일수
      userInput.budget, // 예산규모
      userInput.additional || '', // 추가요청사항
      recommendationText // 추천결과 (추가 필드)
    ];
    
    sheet.appendRow(rowData);
    console.log('구글 시트에 데이터 저장 완료');
    
  } catch (error) {
    console.error('구글 시트 저장 오류:', error);
    // 시트 저장 실패해도 추천 결과는 반환하도록 에러를 던지지 않음
  }
}

// 시트 초기화 함수 (헤더 설정)
function initializeSheet() {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
      spreadsheet.insertSheet(SHEET_NAME);
      const newSheet = spreadsheet.getSheetByName(SHEET_NAME);
      
      // 헤더 설정
      const headers = [
        '타임스템프',
        '세션ID',
        '사용자IP',
        '여행지역',
        '인원수',
        '성별',
        '나이대',
        '여행스타일',
        '여행일수',
        '예산규모',
        '추가요청사항',
        '추천결과'
      ];
      
      newSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      newSheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      newSheet.getRange(1, 1, 1, headers.length).setBackground('#4285f4');
      newSheet.getRange(1, 1, 1, headers.length).setFontColor('white');
      
      console.log('시트 초기화 완료');
      return '시트가 생성되고 초기화되었습니다.';
    }
    
    return '시트가 이미 존재합니다.';
    
  } catch (error) {
    console.error('시트 초기화 오류:', error);
    throw new Error('시트 초기화에 실패했습니다: ' + error.message);
  }
}

// API 키 설정 헬퍼 함수
function setApiKey(apiKey) {
  try {
    PropertiesService.getScriptProperties().setProperty('GOOGLE_API_KEY', apiKey);
    return 'API 키가 성공적으로 설정되었습니다.';
  } catch (error) {
    throw new Error('API 키 설정에 실패했습니다: ' + error.message);
  }
}

// 테스트 함수
function testGeminiConnection() {
  const testInput = {
    region: '지중해',
    people: 2,
    gender: '혼성',
    age: '30대',
    style: '커플',
    days: '7-10일',
    budget: '300만원',
    additional: '테스트 요청'
  };
  
  return getCruiseRecommendation(testInput);
}
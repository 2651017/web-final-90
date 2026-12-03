
/* 페이지: 플러스원(pages/quangkhai030215/index.html)
   만든 사람: 이름(quangkhai030215)
   맡은 기능: 플러스원 페이지
   수업 밖 문법: 없음
   생성형 AI 사용 기록: 없음 */

// app.js : 플러스원 API 페이지
async function loadPlusOne() {
  const result = document.getElementById("result");
  const key = getKey("DATA_GO_KR_KEY");

  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 DATA_GO_KR_KEY가 없습니다");
    return;
  }

  setState(result, "loading", "불러오는 중입니다.");

  try {
    setState(result, "empty", "아직 연결한 API가 없습니다.");
  } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

loadPlusOne();

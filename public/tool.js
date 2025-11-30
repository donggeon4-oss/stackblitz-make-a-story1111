let currentMode = "summary";

// 모드 변경
function setMode(mode) {
  currentMode = mode;

  // UI active 표시
  document.querySelectorAll('.navBtn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
}

// AI 호출
async function generate() {
  const input = document.getElementById("input").value;
  const length = document.getElementById("length").value;
  const tone = document.getElementById("tone").value;
  const output = document.getElementById("output");

  if (!input.trim()) {
    output.innerText = "⚠️ 내용을 입력해주세요.";
    return;
  }

  output.innerText = "⏳ 생성 중입니다… 잠시만 기다려주세요.";

  try {
    const response = await fetch("/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userInput: input,
        mode: currentMode,
        length,
        tone
      })
    });

    const data = await response.json();

    if (!data || !data.result) {
      output.innerText = "⚠️ 결과를 불러오지 못했습니다.";
      return;
    }

    output.innerText = data.result;

  } catch (err) {
    console.error(err);
    output.innerText = "⚠️ 서버 오류가 발생했습니다.";
  }
}

// 복사
function copyOutput() {
  const text = document.getElementById("output").innerText;
  navigator.clipboard.writeText(text);
  alert("📋 복사 완료!");
}

// 초기화
function clearOutput() {
  document.getElementById("output").innerText = "";
}

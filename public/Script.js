let currentMode = "summary";

// 모드 한글 라벨 매핑 (버튼 active 표시용)
function modeToLabel(mode) {
  const map = {
    summary: "요약",
    email: "이메일",
    reply: "답장",
    report: "보고서",
    blog: "블로그 완성본",
    blog_step1: "STEP1",
    blog_step2: "STEP2",
    blog_step3: "STEP3",
    rewrite_soft: "부드럽게",
    rewrite_pro: "전문적으로",
    rewrite_short: "짧게",
    rewrite_long: "길게",
    seo: "SEO 분석",
    multi: "스타일 3종"
  };
  return map[mode] || "";
}

// 사이드바에서 모드 선택
function setMode(mode) {
  currentMode = mode;

  // 버튼 active 스타일 처리
  document.querySelectorAll(".navBtn").forEach((btn) => {
    btn.classList.remove("active");
  });

  const label = modeToLabel(mode);
  const target = Array.from(document.querySelectorAll(".navBtn")).find((btn) =>
    btn.innerText.includes(label.replace(" ", ""))
  );
  if (target) target.classList.add("active");

  // 결과 영역 초기화
  document.getElementById("output").innerText = "";
}

// 글자 수 업데이트
function updateCount() {
  const text = document.getElementById("input").value;
  document.getElementById("charCount").innerText = text.length;
}

// 다크모드 토글
function toggleDarkMode() {
  const body = document.body;
  body.classList.toggle("dark");
  if (body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
  } else {
    localStorage.setItem("theme", "light");
  }
}

// AI 호출
async function runAI() {
  const input = document.getElementById("input").value;
  const length = document.getElementById("length").value;
  const toneSelect = document.getElementById("tone");
  const tone = toneSelect.value;
  const loading = document.getElementById("loading");
  const output = document.getElementById("output");

  if (!input.trim()) {
    output.innerText = "⚠️ 먼저 내용을 입력해주세요.";
    return;
  }

  loading.classList.remove("hidden");
  output.innerText = "";

  try {
    const res = await fetch("/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userInput: input,
        mode: currentMode,
        length,
        tone
      })
    });

    const data = await res.json();

    if (!data || !data.result) {
      output.innerText = "⚠️ 결과를 불러오지 못했습니다.";
    } else {
      output.innerText = data.result;
    }
  } catch (err) {
    console.error(err);
    output.innerText = "⚠️ 서버 오류가 발생했습니다.";
  }

  loading.classList.add("hidden");

  window.scrollTo({
    top: document.body.scrollHeight,
    behavior: "smooth"
  });
}

// 결과 복사
function copyText() {
  const text = document.getElementById("output").innerText;
  if (!text.trim()) return alert("복사할 내용이 없습니다!");
  navigator.clipboard.writeText(text);
  alert("📋 복사 완료!");
}

// 결과 저장 (TXT)
function downloadText() {
  const text = document.getElementById("output").innerText;
  if (!text.trim()) return alert("저장할 내용이 없습니다!");

  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "ai_output.txt";
  a.click();

  URL.revokeObjectURL(url);
}

// 초기 세팅
window.onload = () => {
  // 테마 복원
  const theme = localStorage.getItem("theme");
  if (theme === "dark") {
    document.body.classList.add("dark");
    const t = document.getElementById("darkToggle");
    if (t) t.checked = true;
  }

  // 기본 모드 활성화
  setMode("summary");
  updateCount();
};

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// ---------------------------------------------------------
//  MAIN AI ENGINE
// ---------------------------------------------------------
app.post("/generate", async (req, res) => {
  const { userInput, mode, length, tone } = req.body;

  // 길이 옵션
  let style = "";
  if (length === "short") style = "700자 내외로 핵심만 담아서.";
  if (length === "normal") style = "1200~1600자 정도 자연스럽게.";
  if (length === "long") style = "2000자 이상 풍부하게.";

  // 톤 매핑
  const toneMap = {
    default: "",
    warm: "따뜻하고 부드러운 말투로 작성해줘.",
    professional: "전문적이고 단정한 비즈니스 톤으로 작성해줘.",
    emotional: "감성적으로 공감되는 표현을 사용해줘.",
    mz: "MZ 세대 스타일로 가볍고 위트있게 작성해줘.",
    news: "뉴스 기사 스타일로 간결하고 객관적으로 작성해줘.",
    thesis: "논문체 스타일로 논리적이고 형식을 갖춰 작성해줘.",
    copy: "카피라이팅 톤으로 임팩트 있게 작성해줘.",
    sns: "SNS용으로 짧고 캐주얼하게 작성해줘.",
    lecture: "강의하듯 이해하기 쉬운 설명 톤으로 작성해줘."
  };
  const toneGuide = toneMap[tone] || "";

  const warmTone =
    "문장은 자연스럽고 따뜻하며, 사람이 쓴 것처럼 부드럽게 이어지도록 작성해줘.";

  let prompt = "";

  // -------------------- 기본 기능 --------------------
  if (mode === "summary") {
    prompt = `
아래 내용을 ${style}
${toneGuide}
${warmTone}

[내용]
${userInput}
`;
  }

  if (mode === "email") {
    prompt = `
아래 내용을 기반으로 ${toneGuide}
정중하고 자연스러운 이메일을 작성해줘.

[조건]
- 제목(Subject)
- 인사말
- 본문
- 마무리 인사

[내용]
${userInput}
`;
  }

  if (mode === "reply") {
    prompt = `
아래 메시지에 대해 ${toneGuide}
상대방이 기분 좋게 받아들일 수 있는 답장을 작성해줘.

[상대 메시지]
${userInput}
`;
  }

  if (mode === "report") {
    prompt = `
아래 내용을 바탕으로 1페이지 분량 보고서를 작성해줘.
${style}
${toneGuide}

[조건]
- 제목
- 개요
- 본문 (글머리표 사용 가능)
- 결론 및 제안

[내용]
${userInput}
`;
  }

  // -------------------- 블로그 통짜 생성 --------------------
  if (mode === "blog") {
    prompt = `
당신은 프리미엄 블로그 작가입니다.

[주제]
${userInput}

[조건]
${style}
${toneGuide}
- 제목 1개
- H2 소제목 3~5개
- 각 소제목 아래 문단 2~3개
- SEO 핵심 키워드를 자연스럽게 4~8회 포함
- 결론 포함

고품질 블로그 글을 작성해줘.
`;
  }

  // -------------------- 리라이팅 --------------------
  if (mode === "rewrite_soft") {
    prompt = `
아래 글을 더 부드럽고 자연스럽게 고쳐줘.
${toneGuide}

[원문]
${userInput}
`;
  }

  if (mode === "rewrite_pro") {
    prompt = `
아래 글을 더 전문적이고 고급스럽게 바꿔줘.
${toneGuide}

[원문]
${userInput}
`;
  }

  if (mode === "rewrite_short") {
    prompt = `
아래 글을 핵심만 남기고 짧게 줄여줘.
${toneGuide}

[원문]
${userInput}
`;
  }

  if (mode === "rewrite_long") {
    prompt = `
아래 글을 내용은 유지하되 더 길고 풍부하게 확장해줘.
${toneGuide}

[원문]
${userInput}
`;
  }

  // -------------------- SEO 분석 --------------------
  if (mode === "seo") {
    prompt = `
당신은 SEO 전문 컨설턴트입니다.

[텍스트]
${userInput}

[요청]
1) SEO 핵심 키워드 8~12개 추출
2) 검색 의도 분석 (정보형/거래형/리뷰형 등)
3) 메타 설명(meta description) 150자 내외로 생성
4) 키워드 사용/구조 관점에서 개선 포인트 5가지 제시
`;
  }

  // -------------------- 멀티 버전 생성 --------------------
  if (mode === "multi") {
    prompt = `
아래 글을 세 가지 버전으로 다시 작성해줘.

[원문]
${userInput}

[요청]
A) 따뜻하고 공감되는 스타일
B) 전문 비즈니스 스타일
C) SNS에 올리기 좋은 짧고 캐주얼한 스타일

각 버전은 구분해서 작성해줘.
`;
  }

  // -------------------- 블로그 3단계 STEP1 --------------------
  if (mode === "blog_step1") {
    prompt = `
당신은 SEO 블로그 전략가입니다.

[키워드 또는 주제]
${userInput}

[요청]
1) 이 키워드를 검색하는 사람들의 검색 의도 분석
2) 반드시 포함하면 좋을 핵심 키워드 8~12개
3) 타깃 독자 특징
4) 글의 전체 방향성 제안 (톤, 포지셔닝, 메시지)
`;
  }

  // -------------------- 블로그 STEP2 --------------------
  if (mode === "blog_step2") {
    prompt = `
당신은 블로그 글 구조 설계 전문가입니다.

아래는 STEP1 분석 결과입니다:
${userInput}

[요청]
1) H2 제목 4~5개로 개요 구성
2) 각 H2 아래 H3 소제목 2~3개씩 작성
3) 흐름이 자연스럽고 SEO에 유리하게 구성

아래 형식 예시처럼:
# 개요
## 제목1
### 소제목1
### 소제목2
## 제목2
### 소제목1
...

이와 비슷하게 구성해주세요.
`;
  }

  // -------------------- 블로그 STEP3 --------------------
  if (mode === "blog_step3") {
    prompt = `
당신은 최고 수준의 블로그 작가입니다.

아래는 글의 개요입니다:
${userInput}

[요청]
1) 위 개요를 바탕으로 2000~3000자 분량 블로그 글 작성
2) H2/H3 구조를 유지하면서 각 섹션에 문단 2~3개 작성
3) 문장은 따뜻하고 자연스럽게, 사람이 쓴 것처럼
4) SEO 핵심 키워드를 자연스럽게 여러 번 포함
5) 마지막에 결론/요약 문단 작성
`;
  }

  // -------------------- 아이디어(콘텐츠 주제) 생성 --------------------
  if (mode === "idea") {
    prompt = `
당신은 콘텐츠 기획 전문가입니다.

[키워드 또는 분야]
${userInput}

[요청]
1) 블로그/콘텐츠 주제 아이디어 10개 제시
2) 각 아이디어마다 한 줄 설명 추가
3) 너무 뻔하지 않게, 실제로 사람들이 검색할 만한 소재로 구성
`;
  }

  // -------------------- 글 분석(점수) 모드 --------------------
  if (mode === "analyze") {
    prompt = `
아래 글을 분석해 점수와 피드백을 제공해주세요.

[텍스트]
${userInput}

[요청]
1) 논리성, 가독성, 감정 표현, 설득력 각각 10점 만점으로 점수
2) 한 줄로 요약 평가
3) 강점 3가지
4) 개선할 점 3가지
5) 전체적인 스타일에 대한 피드백
`;
  }

  // -------------------- 이미지 프롬프트 생성 --------------------
  if (mode === "imgprompt") {
    prompt = `
아래 글의 분위기와 내용을 바탕으로, 이미지 생성 AI에 넣을 수 있는 프롬프트를 작성해주세요.

[텍스트]
${userInput}

[요청]
1) 한 줄짜리 짧은 프롬프트 (간단 설명)
2) 디테일한 롱 프롬프트 (스타일, 분위기, 구도 포함)
3) 한국어와 함께, 영어 버전 프롬프트도 함께 제공

Midjourney나 DALL·E 등에 그대로 넣어도 좋을 만큼 구체적으로 작성해주세요.
`;
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.7,
      max_tokens: 1800,
      messages: [
        {
          role: "system",
          content:
            "너는 최고 수준의 프리미엄 AI 문서/콘텐츠 생성 비서이다. 품질, 자연스러움, 논리의 흐름, 가독성을 최우선으로 한다."
        },
        { role: "user", content: prompt }
      ]
    });

    res.json({ result: response.choices[0].message.content });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "AI 생성 중 오류 발생" });
  }
});

// ---------------------------------------------------------
app.use(express.static("public"));
app.listen(3000, () => console.log("🚀 Ultimate AI Server is running!"));
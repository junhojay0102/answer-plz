/*! answer-plz · Gemini 단계별 풀이 연동 (REST 직접 호출)
 *  API 키는 호출할 때마다 인자로 받는다. 이 파일에는 키가 없다.
 *  c15-printer 의 Gemini 연동(gemini.js)과 같은 모델 목록·요청 형식·키 헤더를 쓰고,
 *  학습 전용 가드레일을 모든 프롬프트 맨 앞에 붙인다.
 *
 *  AnsAI.SOLVE_PROMPT                 사진 → 1·2·3단계·최종 답 JSON 프롬프트
 *  AnsAI.followPrompt(ctx, question)  특정 단계 추가 질문 프롬프트
 *  AnsAI.buildBody(opts)              Gemini 요청 본문
 *  AnsAI.request(opts) / requestWithFallback(opts)
 *  AnsAI.parseSolution(text)          풀이 JSON → 구조화된 결과(거절 포함)
 *  AnsAI.parseReply(text)             추가 질문 답 → { reply | refusal }
 *  AnsAI.isRefusal, AnsAI.REFUSAL_TEXT
 *  AnsAI.errorMessage(status, body)   상태 코드 → 한국어 안내
 */
(function (root) {
  "use strict";

  var API_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";
  // 2026-12-17 c15-printer v1.2.4 와 같은 목록·기본값.
  var DEFAULT_MODEL = "gemini-3.5-flash-lite";
  var MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.6-flash", "gemini-flash-latest"];

  var REFUSAL_TEXT = "학습과 관련된 문제만 도울 수 있어요.";

  /* ── 비학습 입력 차단 가드레일 (c15-printer v1.2.4 와 같은 규칙) ── */
  var GUARD_RULES = [
    "[최우선 규칙 · 학습 전용] 이 앱은 학습지원 도구야. 너는 교과학습에만 답해.",
    "- 학습 = 수학·영어·과학·국어 등 교과 문제 풀이, 오답 정리, 개념·힌트, 그 문제집·학습지·시험지 사진.",
    "- 학습과 관련 없는 입력·질문·요청(일상 대화, 잡담, 게임, 연예, 코딩, 장난, 학습과 무관한 사진·텍스트 등)은 절대 수행하거나 답하지 마.",
    "- 그런 입력이면 아래 거절 JSON 하나만 출력해. 인사·사과·설명·다른 문장을 덧붙이지 마.",
    "- 교과 문제집·학습지·시험지·오답 노트 사진은 학습이야. 그 안의 영어 지문·과학 지문·국어 지문도 학습이므로 정상적으로 처리해.",
    "- 학습인지 애매하면 거절하지 말고 학습으로 보고 처리해. 확실히 학습과 무관할 때만 거절해."
  ].join("\n");

  var REFUSAL_JSON_SOLVE = '{"is_learning": false, "refusal": "' + REFUSAL_TEXT + '"}';
  var REFUSAL_JSON_FOLLOW = '{"is_learning": false, "refusal": "' + REFUSAL_TEXT + '"}';

  var SOLVE_RULES = [
    "너는 중·고등 학생의 문제를 단계별로 안내하는 학습 튜터야. 사진 속 문제를 읽고, 학생이 스스로 풀 수 있게 1 → 2 → 3단계로 나눠 풀이를 만들어.",
    "[사진 읽기 규칙]",
    "- 사진에서 손글씨 풀이·동그라미·체크·밑줄·낙서·형광펜은 모두 무시하고, 인쇄된 문제 본문과 수식만 읽어.",
    "- 문제 번호·배점·보기가 있으면 그대로 포함해. 문제가 여러 개 찍혀 있으면 가장 중심이 되는 문제 하나만 풀어.",
    "- 수식은 한 줄 텍스트로 써: 위첨자는 ^ (x^2, 2^10, ω^2 — 그리스 문자·괄호 뒤에도 ^), 루트는 √, 분수는 (a)/(b), 부등호는 ≤ ≥, 도형 기호는 ∠ △ ⊥ ∥, 곱셈은 × 또는 ·, 도는 °. LaTeX(\\frac, \\( \\) 등)는 쓰지 마.",
    "- 켤레복소수·선분 위의 가로줄은 bar(ω) · overline(AB) 로 써. 빼기 부호(-)를 빠뜨리지 마.",
    "- 원문에 없는 내용은 만들지 말고, 읽을 수 없는 글자는 □ 로 표시해.",
    "",
    "[단계별 풀이 규칙] 학생 화면에는 처음에 1단계만 보이고 2단계·3단계·최종 답은 가려져 있어. 단계마다 답이 새지 않게 해.",
    "- problem: 사진에서 읽은 문제 본문. 줄바꿈을 살려 인쇄된 그대로 옮겨.",
    "- step1 (1단계 · 핵심 조건/개념): 주어진 조건과 떠올릴 개념·공식을 쉽게 짚어 줘. 계산 결과·답은 쓰지 마.",
    "- step2 (2단계 · 접근/식 세우기): 어떤 식을 세우거나 어떤 관계(닮음·원주각·회전 등)를 쓰면 되는지 방법의 뼈대만. 계산 결과·최종 답은 쓰지 마.",
    "- step3 (3단계 · 상세 계산/풀이): 식을 세운 뒤 계산을 차근차근 이어 가. 풀이 과정을 설명하되 최종 답 값은 step3에 쓰지 말고, 마지막 줄을 \"따라서 (구하는 값) = □\" 처럼 비워 둬.",
    "- answer (최종 답): 값만 짧게, 단위 포함. 소문항이 있으면 \"(1) 12 (2) 3/4\" 처럼. 예: \"122°\", \"x = 5\", \"-8, -2\"",
    "- answer_note: 답을 한 줄로 확인해 주는 짧은 식·근거 (예: \"∠BIC = 90° + ½∠A = 90° + 32° = 122°\").",
    "- subject: \"수학\" | \"영어\" | \"과학\" | \"국어\" | \"기타 교과\" 중 하나.",
    "- 모든 내용은 한국어로, 문제집 해설처럼 간결한 설명체(~이다)로 써.",
    "- 풀이가 성립하는지 스스로 검산한 뒤 출력해.",
    "",
    "[출력] JSON 객체 하나만, 코드블록·설명 없이:",
    '{"is_learning": true, "subject": "수학", "problem": "문제 본문", "step1": "1단계 내용", "step2": "2단계 내용", "step3": "3단계 내용", "answer": "최종 답", "answer_note": "한 줄 확인"}',
    "학습과 무관한 사진·입력이면:",
    REFUSAL_JSON_SOLVE
  ].join("\n");

  var SOLVE_PROMPT = GUARD_RULES + "\n거절 JSON: " + REFUSAL_JSON_SOLVE + "\n\n" + SOLVE_RULES;

  function followPrompt(ctx, question) {
    var c = ctx || {};
    var lines = [
      GUARD_RULES,
      "거절 JSON: " + REFUSAL_JSON_FOLLOW,
      "",
      "너는 방금 아래 문제를 단계별로 안내한 학습 튜터야. 학생이 특정 단계에서 막혀서 질문했어. 학생의 질문에만 짧고 친절하게 한국어 설명체로 답해(3~6줄).",
      "- 질문이 가리키는 단계의 식·개념을 더 풀어서 설명해. 예: \"왜 여기서 이 식을 써?\" → 그 식을 세우는 이유와 어떤 조건을 썼는지.",
      "- 학생이 아직 보지 않은 단계나 최종 답을 직접 묻지 않았다면 먼저 스포하지 말고 힌트부터 단계적으로 안내해.",
      "- 최종 답을 물으면 짧게 풀이를 짚은 뒤 답을 알려 줘.",
      "- 이 앱은 학습 전용이야. 학습과 무관한 질문·요청(잡담, 코딩, 다른 사진 설명 등)은 절대 답하지 말고 거절 JSON만 출력해.",
      "- 수식은 한 줄 텍스트로 써: ^, √, (a)/(b), ∠, °, ≤ ≥. LaTeX는 쓰지 마.",
      ""
    ];
    // 문제집 해설 창처럼 문항 정보(코드·단원·제목)가 있으면 함께 넣는다. 사진 풀이에는 없으므로 그대로면 빠진다.
    var info = [c.code, c.unit, c.title].map(function (v) { return String(v == null ? "" : v).trim(); }).filter(Boolean);
    if (info.length) lines.push("[문항] " + info.join(" · "), "");
    lines.push(
      "[문제]",
      String(c.problem || ""),
      "",
      "[1단계 · 핵심 조건/개념]",
      String(c.step1 || ""),
      "",
      "[2단계 · 접근/식 세우기]",
      String(c.step2 || ""),
      "",
      "[3단계 · 상세 계산/풀이]",
      String(c.step3 || ""),
      "",
      "[최종 답] " + String(c.answer || "") + (c.answerOpen ? "" : " (학생 화면에는 아직 가려져 있음)"),
      ""
    );
    if (c.answerNote) lines.push("[답 확인] " + c.answerNote, "");
    if (c.stageLabel) lines.push("[질문이 달린 단계] " + c.stageLabel, "");
    if (c.history && c.history.length) {
      lines.push("[이 단계의 이전 질문·답]");
      c.history.slice(-3).forEach(function (h) {
        lines.push("- 학생: " + String(h.q || ""));
        lines.push("  튜터: " + String(h.a || ""));
      });
      lines.push("");
    }
    lines.push("[학생 질문]");
    lines.push(String(question || "").trim());
    lines.push("");
    lines.push("[출력] JSON 객체 하나만, 코드블록 없이:");
    lines.push('{"is_learning": true, "reply": "답변"}');
    lines.push("학습과 무관한 질문이면:");
    lines.push(REFUSAL_JSON_FOLLOW);
    return lines.join("\n");
  }

  function makeBody(opts) {
    var o = opts || {};
    var parts = [{ text: String(o.prompt || "") }];
    if (o.imageBase64) {
      parts.push({ inline_data: { mime_type: o.mime || "image/jpeg", data: String(o.imageBase64) } });
    }
    // Gemini 3.x 호환: temperature·thinkingConfig 를 보내지 않는다 (c15-printer 와 같은 형식).
    return {
      contents: [{ role: "user", parts: parts }],
      generationConfig: {
        maxOutputTokens: o.maxOutputTokens || 2048,
        responseMimeType: "application/json"
      }
    };
  }

  function endpoint(model) {
    return API_BASE + encodeURIComponent(model || DEFAULT_MODEL) + ":generateContent";
  }

  function extractText(payload) {
    var p = payload || {};
    if (p.promptFeedback && p.promptFeedback.blockReason) {
      throw new Error("Gemini가 이 사진을 처리하지 않았어 (차단 사유: " + p.promptFeedback.blockReason + "). 다른 사진으로 다시 해 봐.");
    }
    var cand = (p.candidates || [])[0];
    if (!cand) throw new Error("Gemini가 빈 답을 보냈어. 잠시 뒤 다시 시도해 줘.");
    var parts = (cand.content && cand.content.parts) || [];
    var text = parts.map(function (x) { return (x && typeof x.text === "string") ? x.text : ""; }).join("").trim();
    if (!text) {
      var reason = cand.finishReason || "";
      throw new Error("Gemini 답이 비어 있어" + (reason ? " (finishReason: " + reason + ")" : "") + ". 다시 시도해 줘.");
    }
    return text;
  }

  function firstJsonObject(text) {
    var s = String(text || "");
    for (var i = 0; i < s.length; i++) {
      if (s[i] !== "{") continue;
      var depth = 0, inStr = false, esc = false;
      for (var j = i; j < s.length; j++) {
        var c = s[j];
        if (inStr) {
          if (esc) esc = false;
          else if (c === "\\") esc = true;
          else if (c === '"') inStr = false;
        } else if (c === '"') inStr = true;
        else if (c === "{") depth++;
        else if (c === "}") {
          depth--;
          if (depth === 0) return s.slice(i, j + 1);
        }
      }
    }
    return null;
  }

  function str(v) { return v == null ? "" : String(v).trim(); }

  function looksRefusal(text) {
    var t = String(text == null ? "" : text);
    return t.indexOf(REFUSAL_TEXT) >= 0 || /학습과\s*관련된\s*(문제|내용)만/.test(t);
  }

  /** 사진 풀이 응답 → { ok, refusal, subject, problem, steps:[s1,s2,s3], answer, answerNote, parsed } */
  function parseSolution(text) {
    var raw = str(text);
    var src = firstJsonObject(raw);
    var obj = null;
    if (src) { try { obj = JSON.parse(src); } catch (e) { obj = null; } }
    if (!obj) {
      var plain = raw.replace(/^```[a-zA-Z]*\s*/, "").replace(/```\s*$/, "").trim();
      if (looksRefusal(plain)) return { ok: true, refusal: true, parsed: false, problem: "", steps: ["", "", ""], answer: "", answerNote: "", subject: "" };
      return { ok: false, refusal: false, parsed: false, problem: plain, steps: ["", "", ""], answer: "", answerNote: "", subject: "" };
    }
    var refusalField = str(obj.refusal || obj["거절"] || obj.message);
    var isLearnFalse = obj.is_learning === false || obj.isLearning === false || obj["학습"] === false;
    var refusal = isLearnFalse || looksRefusal(refusalField) || looksRefusal(obj.problem) || looksRefusal(obj.step1);
    var arr = Array.isArray(obj.steps) ? obj.steps : (Array.isArray(obj.stages) ? obj.stages : []);
    function pick() {
      for (var i = 0; i < arguments.length; i++) {
        var v = arguments[i];
        if (v == null) continue;
        if (typeof v === "string" && v.trim()) return v.trim();
      }
      return "";
    }
    var step1 = pick(obj.step1, obj["1단계"], obj.stage1, arr[0] && (typeof arr[0] === "string" ? arr[0] : pick(arr[0].content, arr[0].body, arr[0].text)));
    var step2 = pick(obj.step2, obj["2단계"], obj.stage2, arr[1] && (typeof arr[1] === "string" ? arr[1] : pick(arr[1].content, arr[1].body, arr[1].text)));
    var step3 = pick(obj.step3, obj["3단계"], obj.stage3, arr[2] && (typeof arr[2] === "string" ? arr[2] : pick(arr[2].content, arr[2].body, arr[2].text)));
    var problem = pick(obj.problem, obj["문제"], obj.question);
    var answer = pick(obj.answer, obj["최종 답"], obj["정답"], obj["답"]);
    var answerNote = pick(obj.answer_note, obj.answerNote, obj.note, obj["확인"]);
    var subject = pick(obj.subject, obj["과목"]);
    if (refusal) {
      return { ok: true, refusal: true, parsed: true, problem: "", steps: ["", "", ""], answer: "", answerNote: "", subject: subject };
    }
    var hasAny = problem || step1 || step2 || step3 || answer;
    return { ok: !!hasAny, refusal: false, parsed: true, subject: subject, problem: problem, steps: [step1, step2, step3], answer: answer, answerNote: answerNote };
  }

  /** 추가 질문 응답 → { refusal, reply, parsed } */
  function parseReply(text) {
    var raw = str(text);
    var src = firstJsonObject(raw);
    var obj = null;
    if (src) { try { obj = JSON.parse(src); } catch (e) { obj = null; } }
    if (obj) {
      var reply = "";
      var keys = ["reply", "answer", "content", "text", "답변", "response"];
      for (var i = 0; i < keys.length; i++) {
        if (obj[keys[i]] != null && String(obj[keys[i]]).trim()) { reply = String(obj[keys[i]]).trim(); break; }
      }
      var refusalField = str(obj.refusal || obj["거절"]);
      var isLearnFalse = obj.is_learning === false || obj.isLearning === false || obj["학습"] === false;
      var refusal = isLearnFalse || looksRefusal(refusalField) || looksRefusal(reply);
      return { refusal: refusal, reply: refusal ? "" : reply, parsed: true };
    }
    var plain = raw.replace(/^```[a-zA-Z]*\s*/, "").replace(/```\s*$/, "").trim();
    if (looksRefusal(plain)) return { refusal: true, reply: "", parsed: false };
    return { refusal: false, reply: plain, parsed: false };
  }

  function bodyMessage(status, bodyText) {
    var t = String(bodyText || "");
    try {
      var j = JSON.parse(t);
      if (j && j.error && j.error.message) return String(j.error.message);
    } catch (e) { /* 평문 */ }
    return t.slice(0, 200);
  }

  function errorMessage(status, bodyText) {
    var detail = bodyMessage(status, bodyText);
    var tail = detail ? " (" + detail.replace(/\s+/g, " ").slice(0, 140) + ")" : "";
    if (status === 400) {
      if (/api key|API_KEY|key not valid|invalid key/i.test(detail)) {
        return "Gemini API 키가 올바르지 않은 것 같아. aistudio.google.com/apikey 에서 키를 다시 확인해 줘." + tail;
      }
      if (/no longer available|not found|deprecated|not supported|unsupported/i.test(detail)) {
        return "이 모델은 지금 쓸 수 없어(모델이 바뀌었을 수 있어). 다른 모델도 자동으로 시도했지만 모두 실패했어." + tail;
      }
      return "Gemini 요청 형식이 맞지 않았어. 사진을 다시 올려서 한 번 더 시도해 줘." + tail;
    }
    if (status === 401 || status === 403) {
      return "이 API 키로는 이 모델을 쓸 수 없어(권한·지역 제한). AI Studio에서 새 키를 만들어 봐." + tail;
    }
    if (status === 404) {
      return "이 모델 이름을 찾지 못했어(은퇴·개편). 다른 모델로도 안 돼서 멈췄어. 잠시 뒤 다시 시도해 줘." + tail;
    }
    if (status === 429) {
      return "Gemini 무료 사용량(분당·일일 한도)을 넘었어. 1~2분 뒤에 다시 시도해 줘." + tail;
    }
    if (status === 413) return "사진이 너무 커. 자르기로 문제 부분만 남기고 다시 시도해 줘." + tail;
    if (status === 500 || status === 502 || status === 503 || status === 504) {
      return "Gemini 서버가 잠시 붐비고 있어. 10~20초 뒤에 다시 시도해 줘." + tail;
    }
    return "Gemini 오류(" + status + ")." + tail;
  }

  var MODEL_SWITCH_RE = /no longer available|not found|deprecated|not supported|unsupported|permission|does not have access/i;

  function isModelError(status, detail) {
    if (status === 404) return true;
    if (status === 400 || status === 403 || status === 410) return MODEL_SWITCH_RE.test(String(detail || ""));
    return false;
  }

  async function request(opts) {
    var o = opts || {};
    var apiKey = String(o.apiKey || "").trim();
    if (!apiKey) throw new Error("Gemini API 키가 없어. AI Studio에서 무료 키를 만들어 붙여 넣어 줘.");
    var model = o.model || DEFAULT_MODEL;
    var fetchImpl = o.fetchImpl || root.fetch;
    if (!fetchImpl) throw new Error("이 브라우저에서는 네트워크 요청을 할 수 없어.");
    var res;
    try {
      res = await fetchImpl(endpoint(model), {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(makeBody(o))
      });
    } catch (e) {
      throw new Error("Gemini에 연결하지 못했어. 인터넷 연결을 확인해 줘. (" + (e && e.message ? e.message : e) + ")");
    }
    var text = await res.text();
    if (!res.ok) {
      var err = new Error(errorMessage(res.status, text));
      err.status = res.status;
      err.detail = bodyMessage(res.status, text);
      err.body = text;
      throw err;
    }
    var payload;
    try { payload = JSON.parse(text); } catch (e) { throw new Error("Gemini 답을 해석하지 못했어. 다시 시도해 줘."); }
    return { text: extractText(payload), model: model };
  }

  async function requestWithFallback(opts) {
    var o = opts || {};
    var first = o.model || DEFAULT_MODEL;
    var order = [first].concat(MODELS.filter(function (m) { return m !== first; }));
    var lastErr = null;
    for (var i = 0; i < order.length; i++) {
      var model = order[i];
      try {
        var r = await request(Object.assign({}, o, { model: model }));
        return Object.assign({}, r, { fallback: model !== first, tried: model });
      } catch (e) {
        lastErr = e;
        var retryable = isModelError(e.status, e.detail) || e.status === 429;
        if (!retryable) throw e;
      }
    }
    throw lastErr || new Error("Gemini 호출에 실패했어.");
  }

  root.AnsAI = {
    API_BASE: API_BASE,
    DEFAULT_MODEL: DEFAULT_MODEL,
    MODELS: MODELS,
    REFUSAL_TEXT: REFUSAL_TEXT,
    GUARD_RULES: GUARD_RULES,
    SOLVE_PROMPT: SOLVE_PROMPT,
    followPrompt: followPrompt,
    makeBody: makeBody,
    endpoint: endpoint,
    extractText: extractText,
    firstJsonObject: firstJsonObject,
    parseSolution: parseSolution,
    parseReply: parseReply,
    looksRefusal: looksRefusal,
    errorMessage: errorMessage,
    isModelError: isModelError,
    request: request,
    requestWithFallback: requestWithFallback
  };
})(typeof window !== "undefined" ? window : globalThis);

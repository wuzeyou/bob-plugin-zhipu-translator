/**
 * Bob Plugin: 智谱翻译 (Zhipu/GLM Translator)
 *
 * 支持智谱 AI 的 Chat Completions API，兼容 Coding Plan 独立 Base URL、
 * 自定义模型名称、Thinking 模式开关等功能。
 */

// ============================================================
// 语言映射
// ============================================================

var langMap = {
  auto: "auto",
  "zh-Hans": "简体中文",
  "zh-Hant": "繁体中文",
  yue: "粤语",
  wyw: "古文",
  en: "English",
  ja: "日本語",
  ko: "한국어",
  fr: "Français",
  de: "Deutsch",
  es: "Español",
  it: "Italiano",
  ru: "Русский",
  pt: "Português",
  nl: "Nederlands",
  pl: "Polski",
  ar: "العربية",
  af: "Afrikaans",
  am: "አማርኛ",
  az: "Azərbaycan",
  be: "Беларуская",
  bg: "Български",
  bn: "বাংলা",
  bs: "Bosanski",
  ca: "Català",
  ceb: "Cebuano",
  co: "Corsu",
  cs: "Čeština",
  cy: "Cymraeg",
  da: "Dansk",
  el: "Ελληνικά",
  eo: "Esperanto",
  et: "Eesti",
  eu: "Euskara",
  fa: "فارسی",
  fi: "Suomi",
  fj: "Fijian",
  fy: "Frysk",
  ga: "Gaeilge",
  gd: "Gàidhlig",
  gl: "Galego",
  gu: "ગુજરાતી",
  ha: "Hausa",
  haw: "Hawaiian",
  he: "עברית",
  hi: "हिन्दी",
  hmn: "Hmong",
  hr: "Hrvatski",
  ht: "Kreyòl Ayisyen",
  hu: "Magyar",
  hy: "Հայերեն",
  id: "Bahasa Indonesia",
  ig: "Igbo",
  is: "Íslenska",
  jw: "Jawa",
  ka: "ქართული",
  kk: "Қазақ",
  km: "ខ្មែរ",
  kn: "ಕನ್ನಡ",
  ku: "Kurdî",
  ky: "Кыргызча",
  la: "Latina",
  lb: "Lëtzebuergesch",
  lo: "ລາວ",
  lt: "Lietuvių",
  lv: "Latviešu",
  mg: "Malagasy",
  mi: "Māori",
  mk: "Македонски",
  ml: "മലയാളം",
  mn: "Монгол",
  mr: "मराठी",
  ms: "Bahasa Melayu",
  mt: "Malti",
  my: "မြန်မာ",
  ne: "नेपाली",
  no: "Norsk",
  ny: "Chichewa",
  or: "ଓଡ଼ିଆ",
  pa: "ਪੰਜਾਬੀ",
  ps: "پښتو",
  ro: "Română",
  rw: "Kinyarwanda",
  si: "සිංහල",
  sk: "Slovenčina",
  sl: "Slovenščina",
  sm: "Samoan",
  sn: "Shona",
  so: "Soomaali",
  sq: "Shqip",
  sr: "Српски",
  "sr-Cyrl": "Српски (Ћирилица)",
  "sr-Latn": "Srpski (Latinica)",
  st: "Sesotho",
  su: "Basa Sunda",
  sv: "Svenska",
  sw: "Kiswahili",
  ta: "தமிழ்",
  te: "తెలుగు",
  tg: "Тоҷикӣ",
  th: "ไทย",
  tk: "Türkmen",
  tl: "Filipino",
  tr: "Türkçe",
  tt: "Татар",
  ug: "ئۇيغۇرچە",
  uk: "Українська",
  ur: "اردو",
  uz: "Oʻzbek",
  vi: "Tiếng Việt",
  xh: "isiXhosa",
  yi: "ייִדיש",
  yo: "Yorùbá",
  zu: "isiZulu",
};

function supportLanguages() {
  return Object.keys(langMap);
}

// ============================================================
// 工具函数
// ============================================================

function getLangName(langCode) {
  return langMap[langCode] || langCode;
}

function buildApiUrl() {
  var baseUrl = ($option.apiUrl || "https://open.bigmodel.cn/api/coding/paas/v4").replace(/\/+$/, "");
  var path = $option.apiPath || "/chat/completions";
  if (path.charAt(0) !== "/") {
    path = "/" + path;
  }
  return baseUrl + path;
}

function replacePromptVars(template, text, sourceLang, targetLang) {
  if (!template) return "";
  return template
    .replace(/\$\{text\}/g, text || "")
    .replace(/\$\{sourceLang\}/g, sourceLang || "")
    .replace(/\$\{targetLang\}/g, targetLang || "");
}

function isPolishMode(query) {
  return query.detectFrom === query.detectTo;
}

var DEFAULT_TRANSLATE_SYSTEM_PROMPT =
  "You are a professional translator. " +
  "Translate the given text from ${sourceLang} to ${targetLang}. " +
  "Only output the translated text directly, without any explanation, notes, " +
  "quotation marks, or other wrapping characters. " +
  "Preserve the original formatting (line breaks, spacing, etc.).";

var DEFAULT_POLISH_SYSTEM_PROMPT =
  "You are a professional writing assistant. " +
  "Polish and improve the given ${sourceLang} text: fix grammar, " +
  "improve word choice, enhance clarity and fluency, while preserving " +
  "the original meaning and tone. " +
  "Only output the polished text directly, without any explanation, notes, " +
  "quotation marks, or other wrapping characters. " +
  "Preserve the original formatting (line breaks, spacing, etc.).";

var DEFAULT_TRANSLATE_USER_PROMPT = "${text}";

var DEFAULT_POLISH_USER_PROMPT = "${text}";

function buildSystemPrompt(sourceLang, targetLang, query) {
  if (isPolishMode(query)) {
    var polishPrompt = $option.customPolishSystemPrompt;
    var template = (polishPrompt && polishPrompt.trim()) ? polishPrompt : DEFAULT_POLISH_SYSTEM_PROMPT;
    return replacePromptVars(template, "", sourceLang, targetLang);
  }

  var translatePrompt = $option.customTranslateSystemPrompt;
  var template = (translatePrompt && translatePrompt.trim()) ? translatePrompt : DEFAULT_TRANSLATE_SYSTEM_PROMPT;
  return replacePromptVars(template, "", sourceLang, targetLang);
}

function buildUserPrompt(text, sourceLang, targetLang, query) {
  if (isPolishMode(query)) {
    var polishUser = $option.customPolishUserPrompt;
    var template = (polishUser && polishUser.trim()) ? polishUser : DEFAULT_POLISH_USER_PROMPT;
    return replacePromptVars(template, text, sourceLang, targetLang);
  }

  var translateUser = $option.customTranslateUserPrompt;
  var template = (translateUser && translateUser.trim()) ? translateUser : DEFAULT_TRANSLATE_USER_PROMPT;
  return replacePromptVars(template, text, sourceLang, targetLang);
}

function buildRequestBody(query) {
  var sourceLang = getLangName(query.detectFrom);
  var targetLang = getLangName(query.detectTo);
  var systemPrompt = buildSystemPrompt(sourceLang, targetLang, query);
  var userPrompt = buildUserPrompt(query.text, sourceLang, targetLang, query);
  var model = $option.model || "glm-4-flash";
  var isStream = $option.stream === "enable";
  var thinkingEnabled = $option.thinkingMode === "enable";

  var body = {
    model: model,
    stream: isStream,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  };

  // 温度设置：thinking 模式下某些模型不支持 temperature
  if (!thinkingEnabled) {
    var temp = parseFloat($option.temperature);
    body.temperature = isNaN(temp) ? 0.2 : Math.max(0, Math.min(1, temp));
  }

  // Thinking 模式控制
  // 智谱 API 支持 enable_thinking 参数（类似 DeepSeek）
  if (thinkingEnabled) {
    body.enable_thinking = true;
  } else {
    // 显式关闭 thinking，避免模型默认开启
    body.enable_thinking = false;
  }

  return body;
}

function buildHeaders() {
  var apiKey = $option.apiKey;
  return {
    "Content-Type": "application/json",
    Authorization: "Bearer " + apiKey,
  };
}

// ============================================================
// SSE 流式解析
// ============================================================

/**
 * 简易 SSE 解析器，处理跨 chunk 分割的情况
 */
function SseParser() {
  this.buffer = "";
}

SseParser.prototype.feed = function (text) {
  this.buffer += text;
  var events = [];
  // 兼容 \r\n 和 \n 换行符，统一替换
  var normalized = this.buffer.replace(/\r\n/g, "\n");
  // 按双换行分割事件
  var parts = normalized.split("\n\n");
  // 最后一个可能是不完整的，保留在 buffer 中
  this.buffer = parts.pop() || "";
  for (var i = 0; i < parts.length; i++) {
    var part = parts[i].trim();
    if (!part) continue;
    var lines = part.split("\n");
    for (var j = 0; j < lines.length; j++) {
      var line = lines[j];
      if (line.indexOf("data: ") === 0) {
        var data = line.substring(6);
        if (data === "[DONE]") {
          events.push({ done: true });
        } else {
          try {
            var parsed = JSON.parse(data);
            events.push({ done: false, data: parsed });
          } catch (e) {
            // 忽略解析失败的行
            $log.error("SSE JSON parse error: " + e.message + " | data: " + data);
          }
        }
      }
    }
  }
  return events;
};

// ============================================================
// 翻译逻辑
// ============================================================

function handleStreamTranslate(query) {
  var url = buildApiUrl();
  var header = buildHeaders();
  var body = buildRequestBody(query);

  var parser = new SseParser();
  var targetText = "";
  var thinkingText = "";
  var streamError = null;

  $http.streamRequest({
    method: "POST",
    url: url,
    header: header,
    body: body,
    cancelSignal: query.cancelSignal,
    streamHandler: function (streamData) {
      if (!streamData.text) return;

      var events = parser.feed(streamData.text);
      for (var i = 0; i < events.length; i++) {
        var event = events[i];
        if (event.done) continue;

        var data = event.data;
        if (!data || !data.choices || !data.choices.length) continue;

        var delta = data.choices[0].delta;
        if (!delta) continue;

        // 检查流式数据中的错误对象
        if (data.error) {
          streamError = {
            type: "api",
            message: data.error.message || JSON.stringify(data.error),
            addition: JSON.stringify(data.error),
          };
          return;
        }

        // 处理 thinking/reasoning 内容
        if (delta.reasoning_content) {
          thinkingText += delta.reasoning_content;
          query.onStream({
            thinkInfo: { content: thinkingText },
          });
        }

        // 处理实际翻译内容
        if (delta.content) {
          targetText += delta.content;
          var sr = { toParagraphs: [targetText] };
          if (thinkingText) {
            sr.thinkInfo = { content: thinkingText };
          }
          query.onStream(sr);
        }
      }
    },
    handler: function (result) {
      if (streamError) {
        query.onCompletion({ error: streamError });
      } else if (result.response && result.response.statusCode >= 400) {
        var statusCode = result.response.statusCode;
        var errMsg = "HTTP " + statusCode;
        try {
          // streamRequest handler 的 resp 不一定有 data
          // 尝试从 data（如果有）或 buffer 残留中获取错误信息
          if (result.data && result.data.error) {
            errMsg = result.data.error.message || JSON.stringify(result.data.error);
          } else if (parser.buffer) {
            // buffer 里可能有未解析的错误 JSON
            var bufData = JSON.parse(parser.buffer);
            if (bufData && bufData.error) {
              errMsg = bufData.error.message || JSON.stringify(bufData.error);
            }
          }
        } catch (e) {}
        query.onCompletion({
          error: {
            type: statusCode === 401 ? "secretKey" : "api",
            message: errMsg,
            addition: "Status: " + statusCode,
          },
        });
      } else {
        // 流结束，输出最终结果
        var finalDisplay = targetText || "";
        if (thinkingText) {
          // 最终结果用 thinkInfo 展示思考过程（折叠 UI）
          query.onCompletion({
            result: {
              from: query.detectFrom,
              to: query.detectTo,
              toParagraphs: [finalDisplay],
              thinkInfo: { content: thinkingText },
            },
          });
        } else {
          query.onCompletion({
            result: {
              from: query.detectFrom,
              to: query.detectTo,
              toParagraphs: [finalDisplay],
            },
          });
        }
      }
    },
  });
}

function handleNonStreamTranslate(query) {
  var url = buildApiUrl();
  var header = buildHeaders();
  var body = buildRequestBody(query);

  $http.request({
    method: "POST",
    url: url,
    header: header,
    body: body,
    cancelSignal: query.cancelSignal,
    handler: function (resp) {
      if (resp.error || (resp.response && resp.response.statusCode >= 400)) {
        var statusCode = resp.response ? resp.response.statusCode : 0;
        var errMsg = "请求失败";
        try {
          if (resp.data && resp.data.error) {
            errMsg = resp.data.error.message || JSON.stringify(resp.data.error);
          } else if (resp.error) {
            errMsg = resp.error.message || resp.error.localizedDescription || "未知错误";
          }
        } catch (e) {
          errMsg = "解析错误响应失败";
        }
        query.onCompletion({
          error: {
            type: statusCode === 401 ? "secretKey" : "api",
            message: errMsg,
            addition: statusCode ? "HTTP " + statusCode : undefined,
          },
        });
        return;
      }

      try {
        var data = resp.data;
        var content = "";
        var thinkingContent = "";

        if (data && data.choices && data.choices.length > 0) {
          var message = data.choices[0].message;
          if (message) {
            content = message.content || "";
            // 处理 reasoning_content（thinking 模式）
            thinkingContent = message.reasoning_content || "";
          }
        }

        if (!content && !thinkingContent) {
          query.onCompletion({
            error: {
              type: "api",
              message: "API 返回了空结果",
              addition: JSON.stringify(data),
            },
          });
          return;
        }

        // 处理 <think> 标签（某些模型会把思考内容放在 content 里用标签包裹）
        var finalResult = {
          from: query.detectFrom,
          to: query.detectTo,
          toParagraphs: [content.trim()],
        };

        if (thinkingContent) {
          finalResult.thinkInfo = { content: thinkingContent };
        } else {
          // 检查是否有 <think> 标签
          finalResult.thinkInfo = { splitThinkTag: true };
        }

        query.onCompletion({ result: finalResult });
      } catch (e) {
        query.onCompletion({
          error: {
            type: "api",
            message: "解析响应失败: " + e.message,
            addition: JSON.stringify(resp.data),
          },
        });
      }
    },
  });
}

// ============================================================
// Bob 插件接口
// ============================================================

function translate(query, completion) {
  // 参数校验
  if (!$option.apiKey) {
    query.onCompletion({
      error: {
        type: "secretKey",
        message: "请在插件设置中填写 API Key",
        addition: "在 open.bigmodel.cn 获取 API Key",
      },
    });
    return;
  }

  if ($option.stream === "enable") {
    handleStreamTranslate(query);
  } else {
    handleNonStreamTranslate(query);
  }
}

function pluginTimeoutInterval() {
  return 120;
}

function pluginValidate(completion) {
  if (!$option.apiKey) {
    completion({
      result: false,
      error: {
        type: "secretKey",
        message: "请填写 API Key",
        troubleshootingLink: "https://open.bigmodel.cn/usercenter/apikeys",
      },
    });
    return;
  }

  // 用 models 接口验证 API Key
  var baseUrl = ($option.apiUrl || "https://open.bigmodel.cn/api/coding/paas/v4").replace(/\/+$/, "");
  // 智谱的 models 接口路径
  var validateUrl = baseUrl.replace(/\/api\/paas\/v4$/, "") + "/api/paas/v4/models";

  $http.request({
    method: "GET",
    url: validateUrl,
    header: buildHeaders(),
    handler: function (resp) {
      if (resp.error || (resp.response && resp.response.statusCode >= 400)) {
        var statusCode = resp.response ? resp.response.statusCode : 0;

        // 如果 models 接口不可用，尝试用一个简单的翻译请求验证
        if (statusCode === 404 || statusCode === 405) {
          validateWithTranslation(completion);
          return;
        }

        var errMsg = "验证失败";
        try {
          if (resp.data && resp.data.error) {
            errMsg = resp.data.error.message || JSON.stringify(resp.data.error);
          }
        } catch (e) {}

        completion({
          result: false,
          error: {
            type: statusCode === 401 ? "secretKey" : "api",
            message: errMsg,
            troubleshootingLink: "https://open.bigmodel.cn/usercenter/apikeys",
          },
        });
        return;
      }

      completion({ result: true });
    },
  });
}

function validateWithTranslation(completion) {
  var url = buildApiUrl();
  var model = $option.model || "glm-4-flash";

  $http.request({
    method: "POST",
    url: url,
    header: buildHeaders(),
    body: {
      model: model,
      stream: false,
      messages: [
        { role: "user", content: "Hi" },
      ],
      max_tokens: 5,
      enable_thinking: false,
    },
    handler: function (resp) {
      if (resp.error || (resp.response && resp.response.statusCode >= 400)) {
        var statusCode = resp.response ? resp.response.statusCode : 0;
        var errMsg = "验证失败";
        try {
          if (resp.data && resp.data.error) {
            errMsg = resp.data.error.message || JSON.stringify(resp.data.error);
          }
        } catch (e) {}

        completion({
          result: false,
          error: {
            type: statusCode === 401 ? "secretKey" : "api",
            message: errMsg,
            troubleshootingLink: "https://open.bigmodel.cn/usercenter/apikeys",
          },
        });
        return;
      }

      completion({ result: true });
    },
  });
}

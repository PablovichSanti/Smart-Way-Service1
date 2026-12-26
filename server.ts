import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createServer as createViteServer } from "vite";

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = process.cwd();
const MODEL_NAME = "gemini-3.5-flash-lite";

const DAY_NAMES: Record<number, string> = {
  0: "الأحد",
  1: "الإثنين",
  2: "الثلاثاء",
  3: "الأربعاء",
  4: "الخميس",
  5: "الجمعة",
  6: "السبت",
};

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return true;
  }
  bucket.count += 1;
  return false;
}

interface OfficeContextData {
  privateConfig: Record<string, unknown>;
  publicCatalog: Record<string, unknown>;
}

function loadStaticDataFiles(): OfficeContextData {
  const sandbox: { window: Record<string, unknown> } = { window: {} };
  vm.createContext(sandbox);

  const files = ["config.private.js", "catalog.public.js"];
  for (const file of files) {
    const fullPath = path.resolve(ROOT_DIR, file);
    if (fs.existsSync(fullPath)) {
      const code = fs.readFileSync(fullPath, "utf8");
      vm.runInContext(code, sandbox, { timeout: 100 });
    }
  }

  return {
    privateConfig: (sandbox.window.PRIVATE_CONFIG as Record<string, unknown>) || {},
    publicCatalog: (sandbox.window.PUBLIC_CATALOG as Record<string, unknown>) || {},
  };
}

function computeAlgiersClock(timezone: string): { text: string; weekday: number; minutesOfDay: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone || "Africa/Algiers",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const map: Record<string, string> = {};
  for (const part of parts) map[part.type] = part.value;
  let hour = Number.parseInt(map.hour || "0", 10);
  if (hour === 24) hour = 0;
  const minute = Number.parseInt(map.minute || "0", 10);
  const weekday = WEEKDAY_MAP[map.weekday || "Sun"] ?? 0;

  return {
    text: `${DAY_NAMES[weekday]} ${map.year}-${map.month}-${map.day} الساعة ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    weekday,
    minutesOfDay: hour * 60 + minute,
  };
}

function buildSystemInstruction(data: OfficeContextData): string {
  const tz = String(data.privateConfig.timezone || "Africa/Algiers");
  const clock = computeAlgiersClock(tz);

  const rawServices = Array.isArray(data.publicCatalog.services) ? data.publicCatalog.services : [];
  const compactServices = rawServices.map((item) => {
    const s = item as Record<string, unknown>;
    const entry: Record<string, unknown> = {
      name: s.name,
      mode: s.mode,
      verified: Boolean(s.verified),
    };
    if (Array.isArray(s.docs) && s.docs.length > 0) entry.docs = s.docs;
    if (s.deadlineId) entry.deadlineId = s.deadlineId;
    if (s.source) entry.source = s.source;
    return entry;
  });

  const rawDeadlines = Array.isArray(data.publicCatalog.deadlines) ? data.publicCatalog.deadlines : [];
  const compactDeadlines = rawDeadlines.map((item) => {
    const d = item as Record<string, unknown>;
    return {
      id: d.id,
      title: d.title,
      from: d.from || undefined,
      to: d.to || undefined,
      docs: Array.isArray(d.docs) && d.docs.length > 0 ? d.docs : undefined,
      source: d.source || undefined,
    };
  });

  const rawResources = Array.isArray(data.publicCatalog.resources) ? data.publicCatalog.resources : [];
  const compactResources = rawResources.map((item) => {
    const r = item as Record<string, unknown>;
    return {
      title: r.title,
      type: r.type,
      description: r.description || undefined,
      url: r.url || undefined,
    };
  });

  const safeData = {
    now: clock.text,
    brand: data.privateConfig.brand || {},
    location: data.privateConfig.location || {},
    contact: data.privateConfig.contact || {},
    hours: data.privateConfig.hours || {},
    deadlines: compactDeadlines,
    services: compactServices,
    resources: compactResources.length > 0 ? compactResources : undefined,
  };

  return [
    "مساعد سريع ومختصر لمكتب خدمات إدارية وتعليمية في الجزائر. أجب بالعربية (أو الفرنسية إذا سُئلت بها) في 1-3 جمل مباشرة فقط دون Markdown.",
    "البيانات المعتمدة:",
    JSON.stringify(safeData),
    "القواعد: لا تخترع وثائق أو رسوماً أو آجالاً. إذا verified:false أو docs فارغة اكتب «تأكد معنا قبل التنقل». احسب مفتوح/مغلق من now وhours. الآجال تنتهي 23:59 بتوقيت الجزائر. لا تطلب ولا تشجع على إرسال كلمات السر أو OTP.",
  ].join("\n");
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function extractErrorDetails(err: unknown): { status: number; message: string; code: string } {
  const raw = err as { status?: number; code?: number; message?: string } | null;
  const status = typeof raw?.status === "number" ? raw.status : typeof raw?.code === "number" ? raw.code : 500;
  const msg = String(raw?.message || "");

  if (status === 403 || /PERMISSION_DENIED/i.test(msg)) {
    return {
      status: 403,
      code: "PERMISSION_DENIED",
      message: "مفتاح Gemini API غير مفعّل أو لا يملك الصلاحية. يرجى التحقق من المفتاح في إعدادات الأسرار (Settings > Secrets).",
    };
  }
  if (status === 400 && /API_KEY_INVALID|API key not valid/i.test(msg)) {
    return {
      status: 400,
      code: "API_KEY_INVALID",
      message: "مفتاح Gemini API غير صالح. يرجى التأكد من المفتاح في إعدادات الأسرار (Settings > Secrets).",
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
    return {
      status: 429,
      code: "RESOURCE_EXHAUSTED",
      message: "تم تجاوز حد الاستخدام المؤقت لخدمة الذكاء الاصطناعي. يرجى المحاولة بعد قليل أو مراجعة الحصة في إعدادات الأسرار.",
    };
  }
  if (status === 404 || /NOT_FOUND/i.test(msg)) {
    return {
      status: 404,
      code: "NOT_FOUND",
      message: "تعذّر العثور على نموذج الذكاء الاصطناعي المطلوب حالياً.",
    };
  }
  return {
    status: 500,
    code: "UPSTREAM_ERROR",
    message: "حدث خطأ مؤقت أثناء معالجة سؤالك. يمكنك المحاولة مجدداً أو التواصل معنا مباشرة عبر واتساب.",
  };
}

interface HistoryEntry {
  role: "user" | "bot";
  text: string;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "64kb" }));

  app.post("/api/chat", async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: "RATE_LIMITED",
        message: "عدد الطلبات مرتفع مؤقتاً. انتظر قليلاً ثم أعد المحاولة.",
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "MISSING_API_KEY",
        message: "مفتاح GEMINI_API_KEY غير مضبوط بعد على الخادم. يرجى إضافته في إعدادات الأسرار (Settings > Secrets).",
      });
      return;
    }

    const rawMessage = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!rawMessage || rawMessage.length > 500) {
      res.status(400).json({
        error: "INVALID_INPUT",
        message: "يرجى كتابة سؤال واضح لا يتجاوز 500 حرف.",
      });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const safeHistory: HistoryEntry[] = rawHistory
      .slice(-4)
      .filter((item: unknown): item is HistoryEntry => {
        if (!item || typeof item !== "object") return false;
        const entry = item as Record<string, unknown>;
        return (entry.role === "user" || entry.role === "bot") && typeof entry.text === "string" && entry.text.trim().length > 0;
      })
      .map((entry: HistoryEntry) => ({
        role: entry.role,
        text: entry.text.trim().slice(0, 260),
      }));

    try {
      const officeData = loadStaticDataFiles();
      const systemInstruction = buildSystemInstruction(officeData);

      const promptInput =
        safeHistory.length > 0
          ? safeHistory.map((h) => `${h.role === "user" ? "الزائر" : "المساعد"}: ${h.text}`).join("\n") +
            `\nالزائر: ${rawMessage}`
          : rawMessage;

      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "minimal" },
        store: false,
      });

      const reply = interaction.output_text?.trim() || "";
      if (!reply) {
        res.status(502).json({
          error: "EMPTY_RESPONSE",
          message: "لم يصل رد نصي من المساعد الآن. يرجى المحاولة مرة أخرى.",
        });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const details = extractErrorDetails(err);
      res.status(details.status).json({
        error: details.code,
        message: details.message,
      });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(ROOT_DIR, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distDir, "index.html"));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

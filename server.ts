import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

const QUICK_TAG_LIST = [
  'Diễn đạt giàu cảm xúc',
  'Lập luận sắc bén',
  'Dẫn chứng thuyết phục',
  'Cần sửa lỗi diễn đạt/chính tả',
  'Mở bài chưa sâu',
  'Bố cục mạch lạc',
  'Cần mở rộng liên hệ thực tế',
];

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/ai/suggest-feedback', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa API trong mục Settings > Secrets để sử dụng tính năng AI Gợi ý nhận xét.',
      });
    }

    const {
      studentName,
      grade,
      examTitle,
      examPrompt,
      submissionType,
      essayText,
      handwrittenImageUrl,
      handwrittenImageBase64,
      handwrittenMimeType,
    } = req.body as {
      studentName?: string;
      grade?: string;
      examTitle?: string;
      examPrompt?: string;
      submissionType?: 'text' | 'image';
      essayText?: string;
      handwrittenImageUrl?: string;
      handwrittenImageBase64?: string;
      handwrittenMimeType?: string;
    };

    if (!examTitle) {
      return res.status(400).json({ error: 'Thiếu thông tin đề bài để phân tích.' });
    }

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    if (submissionType === 'image') {
      if (handwrittenImageBase64 && handwrittenMimeType) {
        parts.push({
          inlineData: {
            mimeType: handwrittenMimeType,
            data: handwrittenImageBase64,
          },
        });
      } else if (handwrittenImageUrl && handwrittenImageUrl.startsWith('/src/assets/')) {
        const relativeAsset = handwrittenImageUrl.replace(/^\/+/, '');
        const resolvedPath = path.resolve(__dirname, relativeAsset);
        const assetsRoot = path.resolve(__dirname, 'src', 'assets');
        if (resolvedPath.startsWith(assetsRoot) && fs.existsSync(resolvedPath)) {
          const fileBuffer = fs.readFileSync(resolvedPath);
          parts.push({
            inlineData: {
              mimeType: 'image/jpeg',
              data: fileBuffer.toString('base64'),
            },
          });
        }
      }
    }

    const analysisPrompt = `Bạn là một giáo viên Ngữ Văn THCS & THPT giàu kinh nghiệm, tận tâm, chuẩn chương trình GDPT 2018.
Hãy đọc kỹ đề bài và bài làm của học sinh sau đây để:
1. Chỉ ra tối đa 3–4 điểm sáng (ưu điểm) cụ thể trong cách cảm thụ, lập luận hoặc trình bày.
2. Phân tích cụ thể 2–4 lỗi diễn đạt, dùng từ, chính tả, lặp từ hoặc điểm lập luận chưa sâu (trích dẫn nguyên văn hoặc mô tả cụ thể đoạn cần sửa và đề xuất cách viết lại hay hơn).
3. Chọn 2–4 thẻ nhận xét phù hợp nhất CHỈ từ danh sách sau: ${QUICK_TAG_LIST.join(', ')}.
4. Đề xuất mức điểm tham khảo trên thang 10 (làm tròn đến 0.25, ví dụ 7.75, 8.25).
5. Viết một đoạn "Lời phê khích lệ" dài khoảng 3–5 câu, ấm áp, tinh tế, đậm chất sư phạm văn chương, khen đúng điểm mạnh và định hướng cải thiện rõ ràng cho học sinh ${studentName || 'em'}.

Thông tin bài làm:
- Học sinh: ${studentName || 'Học sinh'} (${grade || 'THCS/THPT'})
- Đề bài: ${examTitle}
- Yêu cầu đề: ${examPrompt || 'Bài viết Ngữ Văn theo chương trình GDPT 2018'}
- Hình thức nộp: ${submissionType === 'image' ? 'Ảnh chụp bài viết tay (kèm ảnh đính kèm và ghi chú nếu có)' : 'Bài gõ văn bản trực tiếp'}
- Nội dung bài viết / Ghi chú kèm theo:
${essayText || '(Học sinh nộp ảnh chụp bài viết tay đính kèm)'}`;

    parts.push({ text: analysisPrompt });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        systemInstruction:
          'Luôn phản hồi bằng tiếng Việt chuẩn mực, tinh tế, giàu tính sư phạm cho môn Ngữ Văn Việt Nam. Trả về đúng cấu trúc JSON được yêu cầu.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedScore: {
              type: Type.NUMBER,
              description: 'Điểm tham khảo trên thang 10 (bội số của 0.25, từ 0 đến 10).',
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Danh sách 2 đến 4 ưu điểm nổi bật trong bài làm.',
            },
            expressionErrors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  excerpt: {
                    type: Type.STRING,
                    description: 'Đoạn trích hoặc chi tiết trong bài cần cải thiện.',
                  },
                  issue: {
                    type: Type.STRING,
                    description: 'Phân tích ngắn gọn lỗi diễn đạt, chính tả hoặc lập luận.',
                  },
                  suggestion: {
                    type: Type.STRING,
                    description: 'Gợi ý cách diễn đạt lại mượt mà, giàu hình ảnh hơn.',
                  },
                },
                required: ['excerpt', 'issue', 'suggestion'],
              },
              description: 'Danh sách phân tích lỗi diễn đạt và gợi ý sửa.',
            },
            recommendedTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Các thẻ nhận xét nhanh phù hợp chọn từ danh sách cho trước.',
            },
            encouragingComment: {
              type: Type.STRING,
              description: 'Lời phê khích lệ chân thành, tinh tế, mang tính định hướng dành cho học sinh.',
            },
          },
          required: [
            'suggestedScore',
            'strengths',
            'expressionErrors',
            'recommendedTags',
            'encouragingComment',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(502).json({ error: 'AI không trả về nội dung phân tích. Vui lòng thử lại.' });
    }

    const parsed = JSON.parse(rawText);
    return res.json(parsed);
  } catch (err: unknown) {
    console.error('Gemini feedback error:', err);
    const message =
      err instanceof Error ? err.message : 'Không thể kết nối tới dịch vụ AI gợi ý nhận xét.';
    return res.status(500).json({
      error: `Đã xảy ra lỗi khi phân tích bài làm: ${message}`,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bút Nghiên server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

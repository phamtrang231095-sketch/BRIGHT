import mammoth from 'mammoth';
import { AttendanceRecord, ClassGroup, LiteratureDocument, Student } from '../types';

export function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatCurrencyVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Extracts raw text from a .docx file in-browser using Mammoth.js,
 * or best-effort text fallback for legacy .doc files.
 */
export async function extractWordDocumentText(file: File): Promise<{
  rawText: string;
  warning?: string;
}> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const cleaned = result.value
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return {
      rawText: cleaned,
      warning: cleaned
        ? undefined
        : 'Không tìm thấy văn bản thuần trong tệp .docx (có thể tệp chỉ chứa hình ảnh scan). Bạn có thể nhập hoặc dán nội dung trực tiếp vào trình soạn thảo.',
    };
  }

  // Legacy binary .doc fallback
  try {
    const buffer = await file.arrayBuffer();
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const raw = decoder.decode(buffer);
    const printable = raw
      .replace(/[^\p{L}\p{N}\p{P}\p{Z}\n]/gu, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (printable.length > 80) {
      return {
        rawText: printable.slice(0, 12000),
        warning:
          'Định dạng .doc cũ đã được trích xuất văn bản cơ bản. Khuyến nghị rà soát lại dấu tiếng Việt hoặc lưu tệp dạng .docx để bóc tách chuẩn xác nhất.',
      };
    }
  } catch {
    // Fall through to manual edit message
  }

  return {
    rawText: '',
    warning:
      'Tệp .doc định dạng nhị phân cũ không thể đọc trực tiếp trên trình duyệt. Giáo viên có thể dán nhanh nội dung vào khung soạn thảo bên dưới hoặc chuyển sang .docx.',
  };
}

/**
 * Automatically splits extracted Word text into Exam Prompt and Answer Key / Outline
 * using Vietnamese exam headings (ĐÁP ÁN, HƯỚNG DẪN CHẤM, DÀN Ý, GỢI Ý LÀM BÀI).
 */
export function smartSplitPromptAndAnswer(rawText: string): {
  promptPart: string;
  answerPart: string;
  wasSplit: boolean;
} {
  const markerRegex =
    /(?:^|\n)\s*(?:PHẦN\s+[IVX0-9]+\.\s*)?(?:ĐÁP\s*ÁN|HƯỚNG\s*DẪN\s*CHẤM|DÀN\s*Ý\s*(?:CHI\s*TIẾT|THAM\s*KHẢO)?|GỢI\s*Ý\s*(?:LÀM\s*BÀI|TRẢ\s*LỜI)|BÀI\s*VĂN\s*MẪU)\b/i;

  const match = rawText.match(markerRegex);
  if (match && typeof match.index === 'number' && match.index > 30) {
    const promptPart = rawText.slice(0, match.index).trim();
    const answerPart = rawText.slice(match.index).trim();
    return { promptPart, answerPart, wasSplit: true };
  }

  return {
    promptPart: rawText.trim(),
    answerPart: '',
    wasSplit: false,
  };
}

/**
 * Generates an editorial HTML print sheet / downloadable file for any literature document.
 */
export function downloadDocumentAsPrintableFile(doc: LiteratureDocument) {
  if (doc.pdfUrl) {
    const a = document.createElement('a');
    a.href = doc.pdfUrl;
    a.download = doc.fileName || `${doc.title}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  const htmlContent = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<title>${doc.title}</title>
<style>
  body { font-family: Georgia, serif; max-width: 780px; margin: 40px auto; padding: 0 24px; color: #1F2421; line-height: 1.75; }
  .meta { font-family: sans-serif; font-size: 13px; color: #5C645E; border-bottom: 1px solid #E8E4DD; padding-bottom: 12px; margin-bottom: 24px; }
  h1 { font-size: 22px; color: #1E4D40; margin-bottom: 8px; }
  h2 { font-size: 16px; color: #1E4D40; margin-top: 28px; text-transform: uppercase; letter-spacing: 0.04em; }
  .box { background: #FAF8F5; border: 1px solid #E8E4DD; padding: 18px 22px; border-radius: 8px; white-space: pre-wrap; }
  .content { white-space: pre-wrap; }
</style>
</head>
<body>
  <h1>${doc.title}</h1>
  <div class="meta">Cấp học: ${doc.levelCategory} · Lớp ${doc.grade} · Dạng bài: ${doc.topicCategory} · Thời gian làm bài: ${doc.durationMinutes} phút · Phiên bản v${doc.version}</div>
  ${doc.readingPassage ? `<h2>Ngữ liệu đọc hiểu</h2><div class="box">${doc.readingPassage}</div>` : ''}
  <h2>Đề bài</h2>
  <div class="content">${doc.promptContent}</div>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.title.replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '_')}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates a formatted Vietnamese parent attendance report text & downloads CSV.
 */
export function buildAttendanceReportText(
  classGroup: ClassGroup,
  students: Student[],
  records: AttendanceRecord[],
  sessionDate: string
): string {
  const statusMap: Record<string, string> = {
    present: 'Có mặt',
    excused: 'Nghỉ có phép',
    unexcused: 'Nghỉ không phép',
    late: 'Đi muộn',
  };

  const lines = [
    `BÁO CÁO CHUYÊN CẦN LỚP HỌC THÊM NGỮ VĂN — BÚT NGHIÊN`,
    `Lớp: ${classGroup.name}`,
    `Ngày điểm danh: ${sessionDate} | Lịch học: ${classGroup.scheduleLabel}`,
    `------------------------------------------------------------`,
  ];

  students.forEach((student, idx) => {
    const rec = records.find((r) => r.studentId === student.id);
    const statusLabel = rec ? statusMap[rec.status] : 'Chưa điểm danh';
    const noteText = rec?.note ? ` (Ghi chú: ${rec.note})` : '';
    lines.push(
      `${idx + 1}. ${student.name} — Buổi hôm nay: ${statusLabel}${noteText} | Trong tháng: ${student.sessionsAttendedMonth} buổi có mặt, ${student.sessionsExcusedMonth} có phép, ${student.sessionsUnexcusedMonth} không phép, ${student.sessionsLateMonth} đi muộn | PH: ${student.parentName} (${student.parentPhone})`
    );
  });

  return lines.join('\n');
}

export function downloadAttendanceCsv(
  classGroup: ClassGroup,
  students: Student[],
  records: AttendanceRecord[],
  sessionDate: string
) {
  const statusMap: Record<string, string> = {
    present: 'Có mặt',
    excused: 'Có phép',
    unexcused: 'Không phép',
    late: 'Đi muộn',
  };

  const headers = [
    'STT',
    'Họ và tên',
    'Trường',
    'Trạng thái hôm nay',
    'Ghi chú',
    'Số buổi có mặt (tháng)',
    'Có phép',
    'Không phép',
    'Đi muộn',
    'Phụ huynh',
    'SĐT Phụ huynh',
  ];

  const rows = students.map((student, idx) => {
    const rec = records.find((r) => r.studentId === student.id);
    return [
      String(idx + 1),
      student.name,
      student.school,
      rec ? statusMap[rec.status] : 'Có mặt',
      rec?.note || '',
      String(student.sessionsAttendedMonth),
      String(student.sessionsExcusedMonth),
      String(student.sessionsUnexcusedMonth),
      String(student.sessionsLateMonth),
      student.parentName,
      student.parentPhone,
    ]
      .map((cell) => `"${cell.replace(/"/g, '""')}"`)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Bao_Cao_Chuyen_Can_${classGroup.id}_${sessionDate.replace(/\//g, '-')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

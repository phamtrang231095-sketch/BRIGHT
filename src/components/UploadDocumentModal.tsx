import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  FileCheck2,
  FileText,
  FileUp,
  Loader2,
  Lock,
  Scissors,
  Send,
  Upload,
  X,
} from 'lucide-react';
import {
  AttachedFileMeta,
  ClassGroup,
  EducationTier,
  LevelFilter,
  LiteratureDocument,
  TopicFilter,
} from '../types';
import {
  extractWordDocumentText,
  formatFileSize,
  smartSplitPromptAndAnswer,
} from '../utils/documentHelpers';

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20MB

interface UploadDocumentModalProps {
  isOpen: boolean;
  editingDocument?: LiteratureDocument | null;
  classes: ClassGroup[];
  onClose: () => void;
  onSaveDocument: (
    docData: Omit<LiteratureDocument, 'id' | 'updatedAt' | 'version' | 'isFavorite'>,
    options: { editingId?: string; assignNow: boolean }
  ) => void;
}

const TOPIC_OPTIONS: Exclude<TopicFilter, 'Tất cả'>[] = [
  'Đọc hiểu văn bản',
  'Nghị luận xã hội',
  'Nghị luận văn học',
  'Kiến thức Tiếng Việt',
  'Tổng hợp',
];

function inferLevelCategory(
  tier: EducationTier,
  grade: number
): Exclude<LevelFilter, 'Tất cả'> {
  if (tier === 'THCS') {
    return grade === 9 ? 'Ôn thi vào 10' : 'Lớp 6-9';
  }
  return grade === 12 ? 'Luyện thi Tốt nghiệp THPT' : 'Lớp 10-12';
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  editingDocument,
  classes,
  onClose,
  onSaveDocument,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const answerKeyInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseNotice, setParseNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [sourceType, setSourceType] = useState<'text' | 'docx' | 'pdf'>('docx');
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [pdfUrl, setPdfUrl] = useState<string | undefined>(undefined);

  const [title, setTitle] = useState('');
  const [educationTier, setEducationTier] = useState<EducationTier>('THPT');
  const [grade, setGrade] = useState<number>(12);
  const [topicCategory, setTopicCategory] =
    useState<Exclude<TopicFilter, 'Tất cả'>>('Tổng hợp');
  const [durationMinutes, setDurationMinutes] = useState<number>(120);

  const [editorTab, setEditorTab] = useState<'prompt' | 'answer'>('prompt');
  const [readingPassage, setReadingPassage] = useState('');
  const [promptContent, setPromptContent] = useState('');
  const [detailedOutline, setDetailedOutline] = useState('');
  const [sampleEssay, setSampleEssay] = useState('');

  const [answerKeyFile, setAnswerKeyFile] = useState<AttachedFileMeta | undefined>(
    undefined
  );
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setParseNotice(null);
    setEditorTab('prompt');

    if (editingDocument) {
      setSourceType(editingDocument.sourceType);
      setFileName(editingDocument.fileName || '');
      setFileSize(editingDocument.fileSize || 0);
      setPdfUrl(editingDocument.pdfUrl);
      setTitle(editingDocument.title);
      setEducationTier(editingDocument.educationTier);
      setGrade(editingDocument.grade);
      setTopicCategory(editingDocument.topicCategory);
      setDurationMinutes(editingDocument.durationMinutes);
      setReadingPassage(editingDocument.readingPassage);
      setPromptContent(editingDocument.promptContent);
      setDetailedOutline(editingDocument.detailedOutline);
      setSampleEssay(editingDocument.sampleEssay);
      setAnswerKeyFile(editingDocument.answerKeyFile);
      setSelectedClassIds(editingDocument.assignedClassIds);
    } else {
      setSourceType('docx');
      setFileName('');
      setFileSize(0);
      setPdfUrl(undefined);
      setTitle('');
      setEducationTier('THPT');
      setGrade(12);
      setTopicCategory('Tổng hợp');
      setDurationMinutes(120);
      setReadingPassage('');
      setPromptContent('');
      setDetailedOutline('');
      setSampleEssay('');
      setAnswerKeyFile(undefined);
      setSelectedClassIds(classes[0] ? [classes[0].id] : []);
    }
  }, [isOpen, editingDocument, classes]);

  if (!isOpen) return null;

  const gradeOptions =
    educationTier === 'THCS' ? [6, 7, 8, 9] : [10, 11, 12];

  const handleTierChange = (tier: EducationTier) => {
    setEducationTier(tier);
    if (tier === 'THCS' && grade > 9) setGrade(9);
    if (tier === 'THPT' && grade < 10) setGrade(12);
  };

  const validateFile = (file: File): 'pdf' | 'docx' | 'doc' | null => {
    const lower = file.name.toLowerCase();
    const validExt =
      lower.endsWith('.pdf') || lower.endsWith('.docx') || lower.endsWith('.doc');
    if (!validExt) {
      setErrorMsg('Chỉ hỗ trợ định dạng tệp .pdf, .doc hoặc .docx.');
      return null;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg('Dung lượng tệp vượt quá giới hạn tối đa 20MB.');
      return null;
    }
    setErrorMsg(null);
    if (lower.endsWith('.pdf')) return 'pdf';
    if (lower.endsWith('.docx')) return 'docx';
    return 'doc';
  };

  const handleMainFile = async (file: File) => {
    const ext = validateFile(file);
    if (!ext) return;

    const cleanTitle = file.name.replace(/\.(pdf|docx|doc)$/i, '').replace(/[_-]+/g, ' ');
    if (!title.trim() || !editingDocument) {
      setTitle(cleanTitle);
    }
    setFileName(file.name);
    setFileSize(file.size);

    if (ext === 'pdf') {
      const objectUrl = URL.createObjectURL(file);
      setSourceType('pdf');
      setPdfUrl(objectUrl);
      setParseNotice(
        'Đã tải tệp PDF thành công. Trình xem trước PDF tích hợp sẵn sàng giữ nguyên bố cục gốc cho học sinh.'
      );
      if (!promptContent.trim()) {
        setPromptContent(
          'Học sinh xem toàn bộ nội dung đề thi trên khung PDF bên trái và thực hiện bài viết vào khung làm bài bên phải.'
        );
      }
      return;
    }

    // Word .docx / .doc smart parsing with Mammoth.js
    setSourceType('docx');
    setPdfUrl(undefined);
    setIsParsing(true);
    setParseNotice(null);

    try {
      const { rawText, warning } = await extractWordDocumentText(file);
      if (rawText) {
        const split = smartSplitPromptAndAnswer(rawText);
        setPromptContent(split.promptPart);
        if (split.wasSplit) {
          setDetailedOutline(split.answerPart);
          setParseNotice(
            'Đã tự động bóc tách văn bản Word bằng Mammoth.js và tách riêng phần Đề bài & Đáp án/Dàn ý! Cô có thể chỉnh sửa trực tiếp bên dưới.'
          );
        } else {
          setParseNotice(
            warning ||
              'Đã bóc tách nội dung tệp Word vào trình soạn thảo. Cô có thể chỉnh sửa hoặc tách phần Đáp án/Dàn ý ngay trên web.'
          );
        }
      } else if (warning) {
        setParseNotice(warning);
      }
    } catch {
      setErrorMsg(
        'Không thể đọc cấu trúc tệp Word này. Vui lòng kiểm tra lại tệp .docx hoặc dán nội dung vào trình soạn thảo.'
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleAnswerKeyFile = async (file: File) => {
    const ext = validateFile(file);
    if (!ext) return;

    let extractedText: string | undefined;
    let url: string | undefined;

    if (ext === 'pdf') {
      url = URL.createObjectURL(file);
    } else {
      const res = await extractWordDocumentText(file);
      extractedText = res.rawText;
      if (res.rawText && !detailedOutline.trim()) {
        setDetailedOutline(res.rawText);
      }
    }

    setAnswerKeyFile({
      name: file.name,
      size: file.size,
      type: ext,
      url,
      extractedText,
    });
  };

  const handleManualSplit = () => {
    const split = smartSplitPromptAndAnswer(promptContent);
    if (split.wasSplit) {
      setPromptContent(split.promptPart);
      setDetailedOutline((prev) =>
        prev.trim() ? `${prev}\n\n${split.answerPart}` : split.answerPart
      );
      setParseNotice('Đã tự động tách phần Đáp án / Dàn ý sang tab bên cạnh.');
      setEditorTab('answer');
    } else {
      setParseNotice(
        'Chưa thấy tiêu đề phân tách rõ (ví dụ "ĐÁP ÁN", "HƯỚNG DẪN CHẤM", "DÀN Ý"). Cô có thể cắt dán thủ công sang tab Đáp án / Dàn ý.'
      );
    }
  };

  const toggleClass = (classId: string) => {
    setSelectedClassIds((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
    );
  };

  const handleSubmit = (assignNow: boolean) => {
    if (!title.trim()) {
      setErrorMsg('Vui lòng nhập Tên tài liệu / Đề thi.');
      return;
    }
    if (sourceType !== 'pdf' && !promptContent.trim()) {
      setErrorMsg('Vui lòng tải file lên hoặc nhập nội dung Đề bài.');
      return;
    }

    const levelCategory = inferLevelCategory(educationTier, grade);

    onSaveDocument(
      {
        title: title.trim(),
        educationTier,
        grade,
        levelCategory,
        topicCategory,
        durationMinutes,
        sourceType,
        fileName: fileName || undefined,
        fileSize: fileSize || undefined,
        pdfUrl,
        readingPassage: readingPassage.trim(),
        promptContent:
          promptContent.trim() ||
          'Xem chi tiết đề thi trong khung trình xem PDF đính kèm.',
        detailedOutline:
          detailedOutline.trim() ||
          'Hướng dẫn chấm và dàn ý chi tiết sẽ hiển thị sau khi học sinh hoàn thành nộp bài.',
        sampleEssay:
          sampleEssay.trim() ||
          'Bài văn tham khảo đang được giáo viên cập nhật cùng tài liệu hướng dẫn chấm.',
        answerKeyFile,
        assignedClassIds: assignNow
          ? selectedClassIds.length > 0
            ? selectedClassIds
            : classes[0]
              ? [classes[0].id]
              : []
          : editingDocument
            ? editingDocument.assignedClassIds
            : [],
      },
      { editingId: editingDocument?.id, assignNow }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/45 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={editingDocument ? 'Cập nhật file tài liệu' : 'Tải lên Đề thi và Tài liệu'}
    >
      <div className="bg-[#FFFFFF] border border-[#E8E4DD] rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#E8E4DD] flex items-center justify-between gap-4 bg-[#FAF8F5]">
          <div>
            <h2 className="text-lg font-bold text-[#1F2421]">
              {editingDocument
                ? 'Cập nhật file mới cho tài liệu'
                : 'Tải lên Đề thi / Tài liệu đa định dạng'}
            </h2>
            <p className="text-xs text-[#5C645E] mt-0.5">
              {editingDocument
                ? 'Thay thế file Word/PDF mới mà vẫn giữ nguyên lịch sử giao bài và bài nộp của học sinh.'
                : 'Hỗ trợ tự động bóc tách văn bản Word (.docx, .doc) bằng Mammoth.js và xem trước trực tiếp PDF.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#5C645E] hover:bg-[#E8E4DD]/60 hover:text-[#1F2421] transition-colors cursor-pointer"
            aria-label="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Drag & Drop Upload Zone */}
          <div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) void handleMainFile(dropped);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                isDragging
                  ? 'border-[#D97706] bg-[#D97706]/5'
                  : 'border-[#D5CEC2] bg-[#FAF8F5] hover:border-[#1E4D40]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  if (chosen) void handleMainFile(chosen);
                  e.target.value = '';
                }}
              />

              <div className="flex flex-col items-center gap-2">
                <div className="w-11 h-11 rounded-xl bg-[#1E4D40]/10 text-[#1E4D40] flex items-center justify-center">
                  {isParsing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <FileUp className="w-5 h-5" />
                  )}
                </div>
                <p className="text-sm font-semibold text-[#1F2421]">
                  {isParsing
                    ? 'Đang bóc tách nội dung tệp Word...'
                    : fileName
                      ? `Tệp đang chọn: ${fileName} (${formatFileSize(fileSize)})`
                      : 'Kéo thả file Đề thi / Bài giảng vào đây hoặc bấm để chọn từ thiết bị'}
                </p>
                <p className="text-xs text-[#5C645E]">
                  Định dạng chấp nhận: <span className="font-semibold text-[#1F2421]">.pdf, .doc, .docx</span> · Dung lượng tối đa <span className="font-semibold text-[#1F2421] tabular-nums">20MB</span>
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {parseNotice && (
              <div className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-[#1E4D40]/8 border border-[#1E4D40]/20 text-xs text-[#1E4D40]">
                <FileCheck2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{parseNotice}</span>
              </div>
            )}
          </div>

          {/* Smart Tagging Form */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-12">
              <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                Tên tài liệu / Đề thi
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Đề thi thử Ngữ Văn vào 10 — Đọc hiểu thơ tự do & NLXH..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] bg-white text-sm text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                Cấp học
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD]">
                {(['THCS', 'THPT'] as EducationTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleTierChange(tier)}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      educationTier === tier
                        ? 'bg-[#1E4D40] text-white'
                        : 'text-[#5C645E] hover:text-[#1F2421]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                Khối lớp
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#E8E4DD] bg-white text-sm text-[#1F2421] focus:outline-none focus:border-[#1E4D40] tabular-nums"
              >
                {gradeOptions.map((g) => (
                  <option key={g} value={g}>
                    Lớp {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                Dạng bài
              </label>
              <select
                value={topicCategory}
                onChange={(e) =>
                  setTopicCategory(e.target.value as Exclude<TopicFilter, 'Tất cả'>)
                }
                className="w-full px-3 py-2 rounded-xl border border-[#E8E4DD] bg-white text-sm text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
              >
                {TOPIC_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                Thời gian làm đề
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#E8E4DD] bg-white text-sm text-[#1F2421] focus:outline-none focus:border-[#1E4D40] tabular-nums"
              >
                <option value={45}>45 phút</option>
                <option value={60}>60 phút</option>
                <option value={90}>90 phút</option>
                <option value={120}>120 phút</option>
              </select>
            </div>
          </div>

          {/* Smart Preview & Editor Area */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] border border-[#E8E4DD] rounded-xl">
                <button
                  type="button"
                  onClick={() => setEditorTab('prompt')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    editorTab === 'prompt'
                      ? 'bg-white text-[#1E4D40] shadow-xs'
                      : 'text-[#5C645E] hover:text-[#1F2421]'
                  }`}
                >
                  {sourceType === 'pdf' && pdfUrl
                    ? 'Xem trước PDF & Ghi chú đề'
                    : 'Trình soạn thảo Đề bài'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab('answer')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    editorTab === 'answer'
                      ? 'bg-white text-[#1E4D40] shadow-xs'
                      : 'text-[#5C645E] hover:text-[#1F2421]'
                  }`}
                >
                  Đáp án / Dàn ý chi tiết
                </button>
              </div>

              {sourceType !== 'pdf' && promptContent.trim() && (
                <button
                  type="button"
                  onClick={handleManualSplit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[#1E4D40] bg-[#1E4D40]/8 hover:bg-[#1E4D40]/14 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>Tách tự động Đề bài / Đáp án</span>
                </button>
              )}
            </div>

            {editorTab === 'prompt' ? (
              sourceType === 'pdf' && pdfUrl ? (
                <div className="space-y-3">
                  <div className="rounded-xl overflow-hidden border border-[#E8E4DD] bg-[#FAF8F5]">
                    <div className="px-4 py-2 bg-[#F3EFE8] border-b border-[#E8E4DD] flex items-center justify-between text-xs text-[#5C645E]">
                      <span className="font-medium text-[#1F2421] flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#1E4D40]" />
                        Trình xem trước PDF trực tiếp — {fileName}
                      </span>
                      <span>Giữ nguyên bố cục đề gốc</span>
                    </div>
                    <iframe
                      src={pdfUrl}
                      title="Xem trước tài liệu PDF"
                      className="w-full h-[320px] bg-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={promptContent}
                    onChange={(e) => setPromptContent(e.target.value)}
                    placeholder="Ghi chú ngắn hoặc hướng dẫn thêm cho học sinh khi mở đề PDF..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] text-sm text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5C645E] mb-1">
                      Ngữ liệu đọc hiểu (tùy chọn — hiển thị nổi bật dạng khung văn bản)
                    </label>
                    <textarea
                      rows={3}
                      value={readingPassage}
                      onChange={(e) => setReadingPassage(e.target.value)}
                      placeholder="Dán đoạn thơ / đoạn truyện ngoài SGK nếu muốn tách khung ngữ liệu riêng..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] bg-[#FAF8F5] text-sm font-editorial leading-relaxed text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5C645E] mb-1">
                      Nội dung đề bài (tự động đổ từ Word, có thể chỉnh sửa trực tiếp)
                    </label>
                    <textarea
                      rows={7}
                      value={promptContent}
                      onChange={(e) => setPromptContent(e.target.value)}
                      placeholder="Nội dung câu hỏi Đọc hiểu, Nghị luận xã hội, Nghị luận văn học..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] bg-white text-sm leading-relaxed text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
                    />
                  </div>
                </div>
              )
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C645E] mb-1">
                    Dàn ý chi tiết & Hướng dẫn chấm (tự động khóa cho đến khi học sinh nộp bài)
                  </label>
                  <textarea
                    rows={6}
                    value={detailedOutline}
                    onChange={(e) => setDetailedOutline(e.target.value)}
                    placeholder="Hệ thống luận điểm, dẫn chứng, thang điểm chi tiết..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] bg-white text-sm leading-relaxed text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C645E] mb-1">
                    Bài văn mẫu tham khảo (tùy chọn)
                  </label>
                  <textarea
                    rows={4}
                    value={sampleEssay}
                    onChange={(e) => setSampleEssay(e.target.value)}
                    placeholder="Nhập bài văn mẫu chuẩn diễn đạt để học sinh tham khảo sau khi nộp bài..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] bg-white text-sm leading-relaxed text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Optional Separate Answer Key File Attachment */}
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#1F2421] flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#1E4D40]" />
                <span>Đính kèm File Đáp án / Hướng dẫn chấm riêng biệt</span>
              </p>
              <p className="text-xs text-[#5C645E]">
                {answerKeyFile
                  ? `Đã đính kèm: ${answerKeyFile.name} (${formatFileSize(answerKeyFile.size)}) — Tự động mở khóa sau khi học sinh nộp bài.`
                  : 'Tùy chọn (.pdf, .doc, .docx) — Ẩn với học sinh trong lúc làm bài, chỉ mở khóa ngay khi nộp bài.'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={answerKeyInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  if (chosen) void handleAnswerKeyFile(chosen);
                  e.target.value = '';
                }}
              />
              {answerKeyFile && (
                <button
                  type="button"
                  onClick={() => setAnswerKeyFile(undefined)}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Gỡ file
                </button>
              )}
              <button
                type="button"
                onClick={() => answerKeyInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E8E4DD] text-xs font-semibold text-[#1E4D40] hover:bg-[#F3EFE8] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{answerKeyFile ? 'Đổi file đáp án' : 'Chọn file đáp án'}</span>
              </button>
            </div>
          </div>

          {/* Quick Class Selection for "Đăng tải & Giao ngay cho lớp" */}
          {!editingDocument && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1F2421]">
                Chọn lớp nhận đề (khi bấm “Đăng tải & Giao ngay cho lớp”)
              </p>
              <div className="flex flex-wrap gap-2">
                {classes.map((cls) => {
                  const checked = selectedClassIds.includes(cls.id);
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => toggleClass(cls.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#1E4D40] text-white border-[#1E4D40]'
                          : 'bg-white text-[#5C645E] border-[#E8E4DD] hover:border-[#1E4D40]/40'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                      <span>{cls.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#E8E4DD] bg-[#FAF8F5] flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#5C645E] hover:bg-[#E8E4DD]/60 transition-colors cursor-pointer"
          >
            Hủy bỏ
          </button>

          {editingDocument ? (
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Lưu cập nhật (giữ lịch sử giao bài)</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E4D40] text-white text-sm font-semibold hover:bg-[#173D33] transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Đăng tải lên hệ thống</span>
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Đăng tải & Giao ngay cho lớp</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Image as ImageIcon,
  Lock,
  Pause,
  Play,
  RefreshCcw,
  Send,
  Unlock,
  Upload,
} from 'lucide-react';
import { LiteratureDocument, Student, Submission, UserRole } from '../types';
import {
  downloadDocumentAsPrintableFile,
  formatFileSize,
} from '../utils/documentHelpers';

interface FocusPracticeViewProps {
  role: UserRole;
  document: LiteratureDocument;
  activeStudent: Student;
  existingSubmission?: Submission;
  autoStartExam?: boolean;
  onExitFocus: () => void;
  onSubmitEssay: (payload: {
    documentId: string;
    submissionType: 'text' | 'image';
    essayText: string;
    handwrittenImageUrl?: string;
    handwrittenImageBase64?: string;
    handwrittenMimeType?: string;
    timeSpentMinutes: number;
  }) => void;
  onOpenReplaceFile?: (doc: LiteratureDocument) => void;
  onNotify: (msg: string) => void;
}

export const FocusPracticeView: React.FC<FocusPracticeViewProps> = ({
  role,
  document: doc,
  activeStudent,
  existingSubmission,
  autoStartExam,
  onExitFocus,
  onSubmitEssay,
  onOpenReplaceFile,
  onNotify,
}) => {
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Student exam state
  const [hasStarted, setHasStarted] = useState<boolean>(
    Boolean(autoStartExam && role === 'student' && !existingSubmission)
  );
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(
    Boolean(autoStartExam && role === 'student' && !existingSubmission)
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(doc.durationMinutes * 60);

  const [answerTab, setAnswerTab] = useState<'text' | 'image'>(
    existingSubmission?.submissionType || 'text'
  );
  const [essayText, setEssayText] = useState<string>(
    existingSubmission?.essayText || ''
  );
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | undefined>(
    existingSubmission?.handwrittenImageUrl
  );
  const [uploadedPhotoBase64, setUploadedPhotoBase64] = useState<string | undefined>(
    existingSubmission?.handwrittenImageBase64
  );
  const [uploadedPhotoMime, setUploadedPhotoMime] = useState<string | undefined>(
    existingSubmission?.handwrittenMimeType
  );
  const [isSubmitted, setIsSubmitted] = useState<boolean>(Boolean(existingSubmission));

  // Unlocked content panels
  const [activeSupportPanel, setActiveSupportPanel] = useState<
    'none' | 'outline' | 'sample' | 'answerFile'
  >(role === 'teacher' ? 'outline' : 'none');

  const isUnlocked = role === 'teacher' || isSubmitted;

  useEffect(() => {
    setSecondsLeft(doc.durationMinutes * 60);
    setHasStarted(Boolean(autoStartExam && role === 'student' && !existingSubmission));
    setIsTimerRunning(Boolean(autoStartExam && role === 'student' && !existingSubmission));
    setIsSubmitted(Boolean(existingSubmission));
    setEssayText(existingSubmission?.essayText || '');
    setUploadedPhotoUrl(existingSubmission?.handwrittenImageUrl);
    setAnswerTab(existingSubmission?.submissionType || 'text');
    setActiveSupportPanel(role === 'teacher' ? 'outline' : 'none');
  }, [doc.id, doc.durationMinutes, autoStartExam, role, existingSubmission]);

  useEffect(() => {
    if (!isTimerRunning || isSubmitted) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setIsTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning, isSubmitted]);

  const formatClock = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const wordCount = essayText.trim()
    ? essayText.trim().split(/\s+/).length
    : 0;

  const handlePhotoSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      onNotify('Vui lòng chọn tệp ảnh (.jpg, .png, .webp) chụp bài viết tay.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setUploadedPhotoUrl(dataUrl);
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx !== -1) {
        setUploadedPhotoBase64(dataUrl.slice(commaIdx + 1));
        setUploadedPhotoMime(file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStudentSubmit = () => {
    if (answerTab === 'text' && wordCount < 10) {
      onNotify('Em hãy viết ít nhất một đoạn ngắn trước khi nộp bài nhé.');
      return;
    }
    if (answerTab === 'image' && !uploadedPhotoUrl) {
      onNotify('Em hãy tải lên ảnh chụp bài viết tay trước khi nộp bài.');
      return;
    }

    const elapsedMinutes = Math.max(
      1,
      Math.round((doc.durationMinutes * 60 - secondsLeft) / 60)
    );

    onSubmitEssay({
      documentId: doc.id,
      submissionType: answerTab,
      essayText:
        essayText.trim() ||
        `Học sinh ${activeStudent.name} nộp ảnh chụp bài viết tay.`,
      handwrittenImageUrl: uploadedPhotoUrl,
      handwrittenImageBase64: uploadedPhotoBase64,
      handwrittenMimeType: uploadedPhotoMime,
      timeSpentMinutes: elapsedMinutes,
    });

    setIsSubmitted(true);
    setIsTimerRunning(false);
    setActiveSupportPanel('outline');
  };

  const handleOpenSupportPanel = (panel: 'outline' | 'sample' | 'answerFile') => {
    if (!isUnlocked) {
      onNotify('Phần này đang khóa — Tự động mở khóa ngay sau khi em bấm Nộp bài.');
      return;
    }
    setActiveSupportPanel((prev) => (prev === panel ? 'none' : panel));
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Focus Mode Bar */}
      <div className="paper-card rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-3 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitFocus}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] text-xs font-semibold text-[#1F2421] hover:bg-[#F3EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Thoát chế độ Tập trung</span>
          </button>

          <div className="min-w-0 hidden sm:block">
            <p className="text-xs text-[#5C645E]">
              Chế độ Đọc & Làm bài tập trung · {doc.levelCategory} · {doc.topicCategory}
            </p>
            <p className="text-sm font-semibold text-[#1F2421] truncate max-w-md">
              {doc.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {role === 'student' ? (
            <>
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-semibold tabular-nums ${
                  secondsLeft < 600 && hasStarted
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-[#FAF8F5] border-[#E8E4DD] text-[#1E4D40]'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatClock(secondsLeft)}</span>
              </div>

              {!isSubmitted && !hasStarted && (
                <button
                  type="button"
                  onClick={() => {
                    setHasStarted(true);
                    setIsTimerRunning(true);
                    onNotify(`Đã bắt đầu tính giờ ${doc.durationMinutes} phút. Chúc em làm bài thật tập trung!`);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Bắt đầu làm đề</span>
                </button>
              )}

              {!isSubmitted && hasStarted && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsTimerRunning((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E8E4DD] text-xs font-medium text-[#5C645E] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    {isTimerRunning ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Tạm dừng</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Tiếp tục</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleStudentSubmit}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Nộp bài</span>
                  </button>
                </>
              )}

              {isSubmitted && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E4D40]/10 text-[#1E4D40] text-xs font-semibold whitespace-nowrap">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đã nộp bài · Đáp án đã mở khóa</span>
                </span>
              )}
            </>
          ) : (
            <>
              {onOpenReplaceFile && (
                <button
                  type="button"
                  onClick={() => onOpenReplaceFile(doc)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E8E4DD] text-xs font-semibold text-[#1E4D40] hover:bg-[#FAF8F5] whitespace-nowrap cursor-pointer"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  <span>Cập nhật file mới</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  downloadDocumentAsPrintableFile(doc);
                  onNotify(`Đã tải xuống tài liệu "${doc.title}".`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E4D40] text-white text-xs font-semibold hover:bg-[#173D33] whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải PDF</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Book / Practice Workspace */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          role === 'student' ? 'lg:grid-cols-12 items-start' : 'max-w-4xl mx-auto'
        }`}
      >
        {/* Reading / Exam Prompt Sheet (Left Column or Centered Book Page) */}
        <article
          className={`paper-card rounded-2xl p-6 sm:p-10 space-y-6 ${
            role === 'student' ? 'lg:col-span-6' : ''
          }`}
        >
          <header className="space-y-3 pb-6 border-b border-[#E8E4DD]">
            <p className="text-xs font-medium text-[#1E4D40]">
              {doc.levelCategory} · Lớp {doc.grade} · {doc.topicCategory} · Thời gian:{' '}
              <span className="tabular-nums">{doc.durationMinutes} phút</span>
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1F2421] leading-snug">
              {doc.title}
            </h1>
            {doc.fileName && (
              <p className="text-xs text-[#5C645E]">
                Tệp tài liệu: <span className="font-medium text-[#1F2421]">{doc.fileName}</span>
                {doc.fileSize ? ` (${formatFileSize(doc.fileSize)})` : ''} · Phiên bản v{doc.version}
              </p>
            )}
          </header>

          {/* Native PDF Viewer when real PDF is uploaded */}
          {doc.sourceType === 'pdf' && doc.pdfUrl ? (
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden border border-[#E8E4DD] bg-[#FAF8F5]">
                <div className="px-4 py-2.5 bg-[#F3EFE8] border-b border-[#E8E4DD] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1E4D40] inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    Trình xem PDF tích hợp (giữ nguyên bố cục gốc)
                  </span>
                  <a
                    href={doc.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#1E4D40] underline"
                  >
                    Mở tab lớn
                  </a>
                </div>
                <iframe
                  src={doc.pdfUrl}
                  title={doc.title}
                  className="w-full h-[540px] bg-white"
                />
              </div>
              {doc.promptContent && (
                <div className="text-sm text-[#5C645E] leading-relaxed whitespace-pre-wrap">
                  {doc.promptContent}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {doc.sourceType === 'pdf' && (
                <div className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] flex items-center justify-between text-xs text-[#5C645E]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1E4D40]">
                    <FileText className="w-3.5 h-3.5" />
                    Bố cục trang đề PDF chuẩn in ấn
                  </span>
                  <span className="tabular-nums">Trang 1 / 1</span>
                </div>
              )}

              {doc.readingPassage && (
                <section className="p-6 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] space-y-2">
                  <p className="text-xs font-semibold text-[#1E4D40]">Ngữ liệu đọc hiểu</p>
                  <div className="font-editorial text-[15px] leading-[1.85] text-[#1F2421] whitespace-pre-wrap">
                    {doc.readingPassage}
                  </div>
                </section>
              )}

              <section className="space-y-3">
                <p className="text-xs font-semibold text-[#1E4D40]">Yêu cầu đề bài</p>
                <div className="text-[15px] leading-[1.85] text-[#1F2421] whitespace-pre-wrap">
                  {doc.promptContent}
                </div>
              </section>
            </div>
          )}

          {/* Unlockable Outline / Sample Essay / Attached Answer Key Controls */}
          <div className="pt-6 border-t border-[#E8E4DD] space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleOpenSupportPanel('outline')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  !isUnlocked
                    ? 'bg-[#FAF8F5] text-[#5C645E] border-[#E8E4DD]'
                    : activeSupportPanel === 'outline'
                      ? 'bg-[#1E4D40] text-white border-[#1E4D40]'
                      : 'bg-white text-[#1E4D40] border-[#1E4D40]/30 hover:bg-[#1E4D40]/5'
                }`}
              >
                {isUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>Xem gợi ý / Dàn ý chi tiết</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSupportPanel('sample')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  !isUnlocked
                    ? 'bg-[#FAF8F5] text-[#5C645E] border-[#E8E4DD]'
                    : activeSupportPanel === 'sample'
                      ? 'bg-[#1E4D40] text-white border-[#1E4D40]'
                      : 'bg-white text-[#1E4D40] border-[#1E4D40]/30 hover:bg-[#1E4D40]/5'
                }`}
              >
                {isUnlocked ? <BookOpen className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>Xem bài văn mẫu</span>
              </button>

              {doc.answerKeyFile && (
                <button
                  type="button"
                  onClick={() => handleOpenSupportPanel('answerFile')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    !isUnlocked
                      ? 'bg-[#FAF8F5] text-[#5C645E] border-[#E8E4DD]'
                      : activeSupportPanel === 'answerFile'
                        ? 'bg-[#D97706] text-white border-[#D97706]'
                        : 'bg-white text-[#B45309] border-[#D97706]/40 hover:bg-[#D97706]/5'
                  }`}
                >
                  {isUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>File Đáp án đính kèm</span>
                </button>
              )}
            </div>

            {!isUnlocked && (
              <p className="text-xs text-[#5C645E]">
                Dàn ý chi tiết, bài văn mẫu và file hướng dẫn chấm được khóa để rèn tư duy tự lập — hệ thống sẽ tự động mở khóa ngay sau khi em bấm <strong>Nộp bài</strong>.
              </p>
            )}

            {isUnlocked && activeSupportPanel === 'outline' && (
              <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] space-y-2">
                <p className="text-xs font-semibold text-[#1E4D40]">
                  Gợi ý & Dàn ý chi tiết chuẩn GDPT 2018
                </p>
                <div className="text-sm leading-relaxed text-[#1F2421] whitespace-pre-wrap">
                  {doc.detailedOutline}
                </div>
              </div>
            )}

            {isUnlocked && activeSupportPanel === 'sample' && (
              <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] space-y-2">
                <p className="text-xs font-semibold text-[#1E4D40]">
                  Bài văn mẫu tham khảo
                </p>
                <div className="font-editorial text-[15px] leading-[1.85] text-[#1F2421] whitespace-pre-wrap">
                  {doc.sampleEssay}
                </div>
              </div>
            )}

            {isUnlocked && activeSupportPanel === 'answerFile' && doc.answerKeyFile && (
              <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1E4D40]">
                      File Đáp án / Hướng dẫn chấm đính kèm
                    </p>
                    <p className="text-xs text-[#5C645E] mt-0.5">
                      {doc.answerKeyFile.name} ({formatFileSize(doc.answerKeyFile.size)})
                    </p>
                  </div>
                  {doc.answerKeyFile.url && (
                    <a
                      href={doc.answerKeyFile.url}
                      download={doc.answerKeyFile.name}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E4D40] text-white text-xs font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải file đáp án</span>
                    </a>
                  )}
                </div>
                {doc.answerKeyFile.url && doc.answerKeyFile.type === 'pdf' ? (
                  <iframe
                    src={doc.answerKeyFile.url}
                    title="File đáp án PDF"
                    className="w-full h-[380px] rounded-lg border border-[#E8E4DD] bg-white"
                  />
                ) : (
                  <div className="text-sm leading-relaxed text-[#1F2421] whitespace-pre-wrap">
                    {doc.answerKeyFile.extractedText ||
                      'Nội dung file đáp án đã được mở khóa để học sinh đối chiếu.'}
                  </div>
                )}
              </div>
            )}
          </div>
        </article>

        {/* Student Practice Workspace (Right Column) */}
        {role === 'student' && (
          <section className="lg:col-span-6 paper-card rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8E4DD]">
              <div>
                <h2 className="text-lg font-bold text-[#1F2421]">Khung làm bài của em</h2>
                <p className="text-xs text-[#5C645E] mt-0.5">
                  Học sinh: <span className="font-medium text-[#1F2421]">{activeStudent.name}</span> · Chọn gõ bài trực tiếp hoặc tải ảnh bài viết tay
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD]">
                <button
                  type="button"
                  onClick={() => setAnswerTab('text')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    answerTab === 'text'
                      ? 'bg-white text-[#1E4D40] shadow-xs'
                      : 'text-[#5C645E] hover:text-[#1F2421]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Gõ bài trực tiếp</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerTab('image')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    answerTab === 'image'
                      ? 'bg-white text-[#1E4D40] shadow-xs'
                      : 'text-[#5C645E] hover:text-[#1F2421]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Tải ảnh bài viết tay</span>
                </button>
              </div>
            </div>

            {!hasStarted && !isSubmitted ? (
              <div className="py-12 px-6 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] text-center space-y-4">
                <Clock className="w-9 h-9 text-[#1E4D40] mx-auto" />
                <div className="space-y-1">
                  <p className="font-editorial text-lg font-bold text-[#1F2421]">
                    Sẵn sàng cho bài luyện đề {doc.durationMinutes} phút?
                  </p>
                  <p className="text-sm text-[#5C645E] max-w-md mx-auto">
                    Bấm bắt đầu để kích hoạt đồng hồ đếm ngược, mở khóa khung làm bài và lưu bài nộp trực tiếp gửi giáo viên chấm.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHasStarted(true);
                    setIsTimerRunning(true);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Bắt đầu làm đề ({doc.durationMinutes} phút)</span>
                </button>
              </div>
            ) : answerTab === 'text' ? (
              <div className="space-y-3">
                <textarea
                  rows={16}
                  disabled={isSubmitted}
                  value={essayText}
                  onChange={(e) => setEssayText(e.target.value)}
                  placeholder="Bắt đầu viết bài văn của em tại đây... (Gợi ý: Lập dàn ý nhanh ra giấy nháp 5 phút trước khi viết mở bài)"
                  className="w-full p-5 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] font-editorial text-[15px] leading-[1.85] text-[#1F2421] focus:outline-none focus:border-[#1E4D40] focus:bg-white disabled:opacity-80"
                />
                <div className="flex items-center justify-between text-xs text-[#5C645E]">
                  <span className="tabular-nums">
                    Số từ hiện tại: <strong className="text-[#1F2421]">{wordCount}</strong> từ
                  </span>
                  <span>
                    {isSubmitted
                      ? 'Bài đã nộp cho giáo viên'
                      : 'Tự động lưu bản nháp trong phiên làm việc'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div
                  onClick={() => {
                    if (!isSubmitted) imageInputRef.current?.click();
                  }}
                  className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                    isSubmitted
                      ? 'border-[#E8E4DD] bg-[#FAF8F5]'
                      : 'border-[#D5CEC2] bg-[#FAF8F5] hover:border-[#1E4D40] cursor-pointer'
                  }`}
                >
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handlePhotoSelect(file);
                      e.target.value = '';
                    }}
                  />

                  {uploadedPhotoUrl ? (
                    <div className="space-y-3">
                      <img
                        src={uploadedPhotoUrl}
                        alt="Ảnh bài làm viết tay của học sinh"
                        referrerPolicy="no-referrer"
                        className="max-h-[380px] mx-auto rounded-lg border border-[#E8E4DD] object-contain bg-white"
                      />
                      {!isSubmitted && (
                        <p className="text-xs font-medium text-[#1E4D40]">
                          Bấm vào khung để chọn ảnh bài viết tay khác
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="py-6 space-y-2">
                      <Upload className="w-7 h-7 text-[#1E4D40] mx-auto" />
                      <p className="text-sm font-semibold text-[#1F2421]">
                        Tải ảnh chụp bài viết tay ra giấy của em
                      </p>
                      <p className="text-xs text-[#5C645E]">
                        Hỗ trợ ảnh chụp từ điện thoại hoặc máy tính (.jpg, .png) — Chụp rõ nét, đủ ánh sáng để cô dễ chấm bài
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C645E] mb-1">
                    Ghi chú gửi giáo viên (tùy chọn)
                  </label>
                  <textarea
                    rows={3}
                    disabled={isSubmitted}
                    value={essayText}
                    onChange={(e) => setEssayText(e.target.value)}
                    placeholder="Ví dụ: Em viết tay 3 trang giấy thi, nhờ cô xem giúp em phần dẫn chứng đoạn 2 ạ..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] bg-white text-sm text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
                  />
                </div>
              </div>
            )}

            {/* Bottom Submit Action */}
            {hasStarted && !isSubmitted && (
              <div className="pt-4 border-t border-[#E8E4DD] flex items-center justify-between gap-4">
                <p className="text-xs text-[#5C645E]">
                  Nộp bài sẽ tự động mở khóa <strong>Dàn ý chi tiết</strong> & <strong>Bài văn mẫu</strong>.
                </p>
                <button
                  type="button"
                  onClick={handleStudentSubmit}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Nộp bài</span>
                </button>
              </div>
            )}

            {isSubmitted && (
              <div className="p-4 rounded-xl bg-[#1E4D40]/8 border border-[#1E4D40]/20 text-sm text-[#1E4D40] flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Đã nộp bài thành công!</p>
                  <p className="text-xs text-[#1E4D40]/85 mt-0.5">
                    Em có thể mở xem Dàn ý chi tiết, Bài văn mẫu ở cột bên trái ngay bây giờ. Giáo viên đã nhận được bài trong mục Chấm bài.
                  </p>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

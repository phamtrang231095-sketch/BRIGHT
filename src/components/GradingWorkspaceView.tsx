import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Loader2,
  Send,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { QUICK_GRADING_TAGS } from '../data/mockData';
import {
  AiFeedbackSuggestion,
  LiteratureDocument,
  Student,
  Submission,
} from '../types';

interface GradingWorkspaceViewProps {
  submissions: Submission[];
  students: Student[];
  documents: LiteratureDocument[];
  selectedSubmissionId: string;
  onSelectSubmission: (id: string) => void;
  onSaveGrade: (
    submissionId: string,
    payload: {
      score: number;
      selectedTags: string[];
      teacherComment: string;
    }
  ) => void;
  onNotify: (msg: string) => void;
}

export const GradingWorkspaceView: React.FC<GradingWorkspaceViewProps> = ({
  submissions,
  students,
  documents,
  selectedSubmissionId,
  onSelectSubmission,
  onSaveGrade,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'graded'>('all');
  const [imageZoom, setImageZoom] = useState<number>(1);
  const [showPrompt, setShowPrompt] = useState(false);

  const activeSubmission =
    submissions.find((s) => s.id === selectedSubmissionId) ?? submissions[0];

  const [scoreInput, setScoreInput] = useState<string>(
    activeSubmission?.score !== undefined ? String(activeSubmission.score) : '8.0'
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    activeSubmission?.selectedTags ?? []
  );
  const [teacherComment, setTeacherComment] = useState<string>(
    activeSubmission?.teacherComment ?? ''
  );

  // Real Gemini AI feedback suggestion state
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiFeedbackSuggestion | null>(null);

  useEffect(() => {
    if (!activeSubmission) return;
    setScoreInput(
      activeSubmission.score !== undefined ? String(activeSubmission.score) : '8.0'
    );
    setSelectedTags(activeSubmission.selectedTags ?? []);
    setTeacherComment(activeSubmission.teacherComment ?? '');
    setImageZoom(1);
    setAiResult(null);
    setAiError(null);
  }, [activeSubmission?.id]);

  const filteredSubmissions = submissions.filter((sub) => {
    if (statusFilter === 'pending') return sub.status === 'pending';
    if (statusFilter === 'graded') return sub.status === 'graded';
    return true;
  });

  const activeStudent = activeSubmission
    ? students.find((s) => s.id === activeSubmission.studentId)
    : undefined;
  const activeDoc = activeSubmission
    ? documents.find((d) => d.id === activeSubmission.documentId)
    : undefined;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleRequestAiFeedback = async () => {
    if (!activeSubmission || !activeDoc) return;
    setIsAnalyzingAi(true);
    setAiError(null);

    try {
      const response = await fetch('/api/ai/suggest-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: activeStudent?.name,
          grade: activeStudent ? `Lớp ${activeStudent.grade}` : undefined,
          examTitle: activeDoc.title,
          examPrompt: `${activeDoc.readingPassage}\n\n${activeDoc.promptContent}`,
          submissionType: activeSubmission.submissionType,
          essayText: activeSubmission.essayText,
          handwrittenImageUrl: activeSubmission.handwrittenImageUrl,
          handwrittenImageBase64: activeSubmission.handwrittenImageBase64,
          handwrittenMimeType: activeSubmission.handwrittenMimeType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setAiError(
          data?.error || 'Không thể lấy gợi ý nhận xét từ AI. Vui lòng thử lại.'
        );
        return;
      }

      setAiResult(data as AiFeedbackSuggestion);
      onNotify('AI đã phân tích xong lỗi diễn đạt và đề xuất lời phê khích lệ.');
    } catch {
      setAiError(
        'Mất kết nối tới máy chủ phân tích AI. Vui lòng kiểm tra lại kết nối và thử lại.'
      );
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const handleApplyAiSuggestion = () => {
    if (!aiResult) return;
    if (typeof aiResult.suggestedScore === 'number') {
      const clamped = Math.min(10, Math.max(0, aiResult.suggestedScore));
      setScoreInput(clamped.toFixed(2).replace(/\.00$/, '.0'));
    }
    const validTags = (aiResult.recommendedTags || []).filter((t) =>
      QUICK_GRADING_TAGS.includes(t)
    );
    if (validTags.length > 0) {
      setSelectedTags((prev) => Array.from(new Set([...prev, ...validTags])));
    }
    if (aiResult.encouragingComment) {
      setTeacherComment(aiResult.encouragingComment);
    }
    onNotify('Đã áp dụng điểm tham khảo, thẻ nhận xét và lời phê vào khung chấm bài.');
  };

  const handleSave = () => {
    if (!activeSubmission) return;
    const numericScore = Number(scoreInput);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > 10) {
      onNotify('Vui lòng nhập điểm hợp lệ từ 0 đến 10.');
      return;
    }
    onSaveGrade(activeSubmission.id, {
      score: numericScore,
      selectedTags,
      teacherComment: teacherComment.trim(),
    });
  };

  const wordCount = activeSubmission?.essayText.trim()
    ? activeSubmission.essayText.trim().split(/\s+/).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2421]">
            Không gian Chấm bài & Nhận xét Ngữ Văn
          </h1>
          <p className="text-sm text-[#5C645E] mt-1">
            Đọc bài làm (văn bản hoặc ảnh chụp viết tay) bên trái, chấm điểm kèm thẻ nhận xét nhanh & AI phân tích lỗi diễn đạt bên phải.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E8E4DD] shrink-0">
          {[
            { id: 'all', label: `Tất cả (${submissions.length})` },
            {
              id: 'pending',
              label: `Chờ chấm (${submissions.filter((s) => s.status === 'pending').length})`,
            },
            {
              id: 'graded',
              label: `Đã chấm (${submissions.filter((s) => s.status === 'graded').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setStatusFilter(tab.id as 'all' | 'pending' | 'graded')
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#1E4D40] text-white'
                  : 'text-[#5C645E] hover:text-[#1F2421]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal Submission Selector Strip */}
      <div className="flex items-stretch gap-3 overflow-x-auto pb-1">
        {filteredSubmissions.map((sub) => {
          const st = students.find((s) => s.id === sub.studentId);
          const doc = documents.find((d) => d.id === sub.documentId);
          const isSelected = sub.id === activeSubmission?.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => onSelectSubmission(sub.id)}
              className={`min-w-[240px] max-w-[270px] text-left p-3.5 rounded-xl border transition-all shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-[#1E4D40] text-white border-[#1E4D40] shadow-sm'
                  : 'bg-white border-[#E8E4DD] text-[#1F2421] hover:border-[#1E4D40]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold truncate">{st?.name}</span>
                <span
                  className={`tabular-nums shrink-0 ${
                    isSelected
                      ? 'text-amber-300 font-semibold'
                      : sub.status === 'pending'
                        ? 'text-[#D97706] font-semibold'
                        : 'text-[#1E4D40] font-semibold'
                  }`}
                >
                  {sub.status === 'graded' && sub.score !== undefined
                    ? `${sub.score.toFixed(2)}đ`
                    : 'Chờ chấm'}
                </span>
              </div>
              <p
                className={`text-xs mt-1 truncate ${
                  isSelected ? 'text-white/80' : 'text-[#5C645E]'
                }`}
              >
                {doc?.title}
              </p>
              <div
                className={`flex items-center gap-2 text-[11px] mt-1.5 ${
                  isSelected ? 'text-white/75' : 'text-[#5C645E]'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {sub.submissionType === 'image' ? (
                    <>
                      <ImageIcon className="w-3 h-3" />
                      Ảnh viết tay
                    </>
                  ) : (
                    <>
                      <FileText className="w-3 h-3" />
                      Văn bản
                    </>
                  )}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{sub.submittedAt}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Grading Workspace */}
      {activeSubmission && activeDoc && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Student's Essay / Handwritten Photo */}
          <section className="lg:col-span-7 paper-card rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8E4DD] bg-[#FAF8F5] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#1E4D40]">
                  Bài làm của {activeStudent?.name} · Lớp {activeStudent?.grade}
                </p>
                <h2 className="font-editorial text-base font-bold text-[#1F2421] mt-0.5">
                  {activeDoc.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowPrompt((prev) => !prev)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#E8E4DD] text-xs font-medium text-[#1E4D40] hover:bg-[#F3EFE8] cursor-pointer"
                >
                  {showPrompt ? 'Ẩn đề bài' : 'Xem đề bài'}
                </button>
                {activeSubmission.submissionType === 'image' && (
                  <div className="flex items-center gap-1 bg-white border border-[#E8E4DD] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setImageZoom((z) => Math.max(0.8, z - 0.2))}
                      className="p-1 text-[#5C645E] hover:text-[#1F2421] cursor-pointer"
                      aria-label="Thu nhỏ ảnh"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-medium px-1 tabular-nums">
                      {Math.round(imageZoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setImageZoom((z) => Math.min(2, z + 0.2))}
                      className="p-1 text-[#5C645E] hover:text-[#1F2421] cursor-pointer"
                      aria-label="Phóng to ảnh"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {showPrompt && (
              <div className="px-6 py-4 bg-[#FAF8F5] border-b border-[#E8E4DD] text-xs text-[#1F2421] leading-relaxed whitespace-pre-wrap">
                <p className="font-semibold text-[#1E4D40] mb-1">Tóm tắt yêu cầu đề bài:</p>
                {activeDoc.promptContent}
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-5">
              {activeSubmission.submissionType === 'image' &&
              activeSubmission.handwrittenImageUrl ? (
                <div className="space-y-4">
                  <div className="overflow-auto rounded-xl border border-[#E8E4DD] bg-[#F3EFE8] p-4 max-h-[600px]">
                    <img
                      src={activeSubmission.handwrittenImageUrl}
                      alt={`Bài viết tay của ${activeStudent?.name}`}
                      referrerPolicy="no-referrer"
                      style={{
                        transform: `scale(${imageZoom})`,
                        transformOrigin: 'top center',
                      }}
                      className="w-full max-w-[540px] mx-auto rounded-lg shadow-sm transition-transform duration-150"
                    />
                  </div>
                  {activeSubmission.essayText && (
                    <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] text-sm text-[#1F2421]">
                      <p className="text-xs font-semibold text-[#1E4D40] mb-1">
                        Ghi chú kèm theo của học sinh:
                      </p>
                      <p className="leading-relaxed">{activeSubmission.essayText}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#5C645E] pb-3 border-b border-[#E8E4DD] tabular-nums">
                    <span>Thời gian làm bài: {activeSubmission.timeSpentMinutes} phút</span>
                    <span>Độ dài: {wordCount} từ</span>
                  </div>
                  <div className="font-editorial text-[15px] leading-[1.95] text-[#1F2421] whitespace-pre-wrap">
                    {activeSubmission.essayText}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Right Pane: AI Feedback Suggestions + Quick Tags + Score & Teacher Comment */}
          <aside className="lg:col-span-5 paper-card rounded-2xl p-6 space-y-6 lg:sticky lg:top-6">
            {/* AI Feedback Assistant Section */}
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#1E4D40]">
                    AI Gợi ý nhận xét Ngữ Văn
                  </h3>
                  <p className="text-xs text-[#5C645E] mt-0.5">
                    Tự động phân tích lỗi diễn đạt, chính tả và gợi ý lời phê khích lệ chuẩn sư phạm.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isAnalyzingAi}
                onClick={() => void handleRequestAiFeedback()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E4D40] text-white text-xs font-semibold hover:bg-[#173D33] disabled:opacity-70 transition-colors cursor-pointer"
              >
                {isAnalyzingAi ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang phân tích diễn đạt & lập luận...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>AI Gợi ý nhận xét</span>
                  </>
                )}
              </button>

              {aiError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}

              {aiResult && (
                <div className="space-y-3.5 pt-3 border-t border-[#E8E4DD] text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1F2421]">
                      Điểm AI tham khảo:
                    </span>
                    <span className="text-base font-bold text-[#1E4D40] tabular-nums">
                      {aiResult.suggestedScore.toFixed(2)} / 10
                    </span>
                  </div>

                  {aiResult.strengths?.length > 0 && (
                    <div className="space-y-1">
                      <p className="font-semibold text-[#1E4D40]">Điểm sáng trong bài:</p>
                      <ul className="space-y-1 text-[#1F2421] list-disc pl-4 leading-relaxed">
                        {aiResult.strengths.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {aiResult.expressionErrors?.length > 0 && (
                    <div className="space-y-2">
                      <p className="font-semibold text-[#B45309]">
                        Phân tích lỗi diễn đạt & gợi ý sửa:
                      </p>
                      <div className="space-y-2">
                        {aiResult.expressionErrors.map((errItem, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg bg-white border border-[#E8E4DD] space-y-1"
                          >
                            <p className="font-medium text-[#1F2421]">
                              “{errItem.excerpt}”
                            </p>
                            <p className="text-[#5C645E]">
                              <strong>Nhận diện:</strong> {errItem.issue}
                            </p>
                            <p className="text-[#1E4D40]">
                              <strong>Gợi ý viết hay hơn:</strong> {errItem.suggestion}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {aiResult.encouragingComment && (
                    <div className="p-3 rounded-lg bg-white border border-[#1E4D40]/20 space-y-1">
                      <p className="font-semibold text-[#1E4D40]">
                        Lời phê khích lệ đề xuất:
                      </p>
                      <p className="text-[#1F2421] leading-relaxed italic">
                        “{aiResult.encouragingComment}”
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleApplyAiSuggestion}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D97706]/12 text-[#B45309] border border-[#D97706]/30 font-semibold hover:bg-[#D97706]/20 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Áp dụng điểm & lời phê này vào khung chấm</span>
                  </button>
                </div>
              )}
            </div>

            {/* Score Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#1F2421]">
                  Điểm số bài làm (Thang 10)
                </label>
                <div className="flex items-center gap-1">
                  {['7.5', '8.0', '8.5', '9.0'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setScoreInput(preset)}
                      className="px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-[#E8E4DD] text-[11px] font-medium text-[#5C645E] hover:border-[#1E4D40] hover:text-[#1E4D40] tabular-nums cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                min={0}
                max={10}
                step={0.25}
                value={scoreInput}
                onChange={(e) => setScoreInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E8E4DD] text-lg font-bold text-[#1E4D40] tabular-nums focus:outline-none focus:border-[#1E4D40]"
              />
            </div>

            {/* Quick Tags */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#1F2421]">
                Thẻ nhận xét nhanh (Quick Tags)
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_GRADING_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E4D40] text-white border-[#1E4D40]'
                          : 'bg-[#FAF8F5] text-[#5C645E] border-[#E8E4DD] hover:border-[#1E4D40]/40 hover:text-[#1F2421]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personal Teacher Feedback */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1F2421]">
                Lời phê riêng của giáo viên
              </label>
              <textarea
                rows={5}
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                placeholder="Viết nhận xét chi tiết, động viên và định hướng sửa bài cho học sinh..."
                className="w-full px-4 py-3 rounded-xl border border-[#E8E4DD] bg-white text-sm leading-relaxed text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
              />
            </div>

            {/* Save & Return Button */}
            <button
              type="button"
              onClick={handleSave}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors cursor-pointer"
            >
              {activeSubmission.status === 'graded' ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Cập nhật điểm & lời phê</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Lưu điểm & Trả bài cho học sinh</span>
                </>
              )}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};

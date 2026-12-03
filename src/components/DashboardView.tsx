import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FilePenLine,
  FileText,
  Image as ImageIcon,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  ClassGroup,
  LiteraryQuote,
  LiteratureDocument,
  Student,
  Submission,
  UserRole,
} from '../types';

interface DashboardViewProps {
  role: UserRole;
  quote: LiteraryQuote;
  onNextQuote: () => void;
  classes: ClassGroup[];
  students: Student[];
  documents: LiteratureDocument[];
  submissions: Submission[];
  activeStudent: Student;
  onQuickAttendance: (classId: string) => void;
  onQuickGrade: (submissionId: string) => void;
  onOpenDocumentFocus: (docId: string, autoStartExam?: boolean) => void;
  onNavigateTab: (tab: 'library' | 'classes' | 'students' | 'grading') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  role,
  quote,
  onNextQuote,
  classes,
  students,
  documents,
  submissions,
  activeStudent,
  onQuickAttendance,
  onQuickGrade,
  onOpenDocumentFocus,
  onNavigateTab,
}) => {
  const pendingSubmissions = submissions.filter((s) => s.status === 'pending');

  // Monthly attendance rate across all students
  const totalPresent = students.reduce((acc, s) => acc + s.sessionsAttendedMonth, 0);
  const totalPossible = students.reduce(
    (acc, s) =>
      acc +
      s.sessionsAttendedMonth +
      s.sessionsExcusedMonth +
      s.sessionsUnexcusedMonth,
    0
  );
  const attendanceRate =
    totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 96;

  // Student-specific data
  const studentClass = classes.find((c) => c.id === activeStudent.classId);
  const assignedDocs = documents.filter((d) =>
    d.assignedClassIds.includes(activeStudent.classId)
  );
  const studentSubmissions = submissions.filter(
    (s) => s.studentId === activeStudent.id
  );
  const latestScore =
    activeStudent.scoreHistory[activeStudent.scoreHistory.length - 1]?.score ??
    activeStudent.entryScore;

  return (
    <div className="space-y-8">
      {/* Daily Literary Quote Hero Banner */}
      <section className="paper-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-[#5C645E] tracking-wide">
                Trích dẫn văn học hôm nay · {quote.source}
              </p>
              <button
                type="button"
                onClick={onNextQuote}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E4D40] hover:text-[#173D33] px-2.5 py-1.5 rounded-lg hover:bg-[#1E4D40]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Đổi trích dẫn truyền cảm hứng"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Đổi câu trích</span>
              </button>
            </div>

            <blockquote className="font-editorial text-xl sm:text-2xl leading-relaxed text-[#1F2421] italic">
              “{quote.text}”
            </blockquote>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E8E4DD]">
            <div>
              <p className="text-sm font-semibold text-[#1E4D40]">— {quote.author}</p>
              <p className="text-xs text-[#5C645E] mt-0.5">
                {role === 'teacher'
                  ? 'Chào cô giáo · Chúc một ngày lên lớp thật nhiều cảm hứng văn chương.'
                  : `Xin chào ${activeStudent.name} · ${studentClass?.name ?? 'Lớp Ngữ Văn'}`}
              </p>
            </div>

            {role === 'teacher' ? (
              <button
                type="button"
                onClick={() => onNavigateTab('library')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E4D40] text-white text-sm font-medium hover:bg-[#173D33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Mở kho đề Ngữ Văn</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const firstDoc = assignedDocs[0] ?? documents[0];
                  if (firstDoc) onOpenDocumentFocus(firstDoc.id, true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-medium hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FilePenLine className="w-4 h-4" />
                <span>Bắt đầu luyện đề mới nhất</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 relative min-h-[180px] lg:min-h-full bg-[#1E4D40]/10 overflow-hidden">
          <img
            src="/src/assets/images/literary_editorial_still_life_1796196078837.jpg"
            alt="Không gian sách văn học và bút máy cổ điển"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E4D40]/45 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <p className="text-xs font-medium opacity-95">
              Chương trình Ngữ Văn GDPT 2018
            </p>
            <p className="font-editorial text-sm font-bold mt-0.5">
              Đọc sâu · Nghĩ chín · Viết sáng rõ
            </p>
          </div>
        </div>
      </section>

      {role === 'teacher' ? (
        <>
          {/* Teacher KPI Row */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="paper-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-[#5C645E]">
                <span className="text-sm font-medium">Học sinh đang theo học</span>
                <Users className="w-4 h-4 text-[#1E4D40]" />
              </div>
              <div>
                <p className="text-3xl font-bold text-[#1F2421] tabular-nums">
                  {students.length}
                </p>
                <p className="text-xs text-[#5C645E] mt-1">
                  Trải đều tại {classes.length} nhóm lớp THCS & THPT
                </p>
              </div>
            </div>

            <div className="paper-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-[#5C645E]">
                <span className="text-sm font-medium">Số lớp dạy trong tuần</span>
                <CalendarCheck className="w-4 h-4 text-[#1E4D40]" />
              </div>
              <div>
                <p className="text-3xl font-bold text-[#1F2421] tabular-nums">
                  {classes.length}
                </p>
                <p className="text-xs text-[#5C645E] mt-1">
                  7 ca dạy chính khóa / tuần
                </p>
              </div>
            </div>

            <div className="paper-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-[#5C645E]">
                <span className="text-sm font-medium">Bài tập mới chờ chấm</span>
                <FilePenLine className="w-4 h-4 text-[#D97706]" />
              </div>
              <div>
                <p className="text-3xl font-bold text-[#D97706] tabular-nums">
                  {pendingSubmissions.length}
                </p>
                <p className="text-xs text-[#5C645E] mt-1">
                  Gồm bài gõ trực tuyến & ảnh viết tay
                </p>
              </div>
            </div>

            <div className="paper-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-[#5C645E]">
                <span className="text-sm font-medium">Tỷ lệ chuyên cần tháng</span>
                <CheckCircle2 className="w-4 h-4 text-[#1E4D40]" />
              </div>
              <div>
                <p className="text-3xl font-bold text-[#1E4D40] tabular-nums">
                  {attendanceRate}%
                </p>
                <p className="text-xs text-[#5C645E] mt-1 tabular-nums">
                  {totalPresent}/{totalPossible} lượt đi học đầy đủ
                </p>
              </div>
            </div>
          </section>

          {/* Teacher 2-column Workspace: Today's Schedule + Recent Submissions */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Today's Schedule */}
            <div className="lg:col-span-6 paper-card rounded-2xl p-6 flex flex-col">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E8E4DD]">
                <div>
                  <h2 className="text-lg font-bold text-[#1F2421]">Lịch dạy hôm nay</h2>
                  <p className="text-xs text-[#5C645E] mt-0.5">
                    Chọn lớp để mở bảng điểm danh 1 chạm ngay lập tức
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('classes')}
                  className="text-xs font-medium text-[#1E4D40] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Tất cả lớp
                </button>
              </div>

              <div className="divide-y divide-[#E8E4DD] mt-2 flex-1">
                {classes.map((cls) => {
                  const classCount = students.filter((s) => s.classId === cls.id).length;
                  return (
                    <div
                      key={cls.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-sm font-semibold text-[#1F2421] truncate">
                          {cls.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C645E]">
                          <span className="inline-flex items-center gap-1 tabular-nums font-medium text-[#1E4D40]">
                            <Clock className="w-3.5 h-3.5" />
                            {cls.todayTime || cls.scheduleLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{cls.room}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{classCount} học sinh</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onQuickAttendance(cls.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <CalendarCheck className="w-3.5 h-3.5" />
                        <span>Điểm danh ngay</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Latest Submissions */}
            <div className="lg:col-span-6 paper-card rounded-2xl p-6 flex flex-col">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E8E4DD]">
                <div>
                  <h2 className="text-lg font-bold text-[#1F2421]">Bài nộp mới nhất</h2>
                  <p className="text-xs text-[#5C645E] mt-0.5">
                    Hỗ trợ chấm trực tiếp kèm thẻ nhận xét nhanh & AI phân tích diễn đạt
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('grading')}
                  className="text-xs font-medium text-[#1E4D40] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Kho bài nộp
                </button>
              </div>

              <div className="divide-y divide-[#E8E4DD] mt-2 flex-1">
                {submissions.slice(0, 4).map((sub) => {
                  const st = students.find((s) => s.id === sub.studentId);
                  const doc = documents.find((d) => d.id === sub.documentId);
                  return (
                    <div
                      key={sub.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#1F2421]">
                          <span className="truncate">{st?.name ?? 'Học sinh'}</span>
                          <span className="text-xs font-normal text-[#5C645E] shrink-0">
                            · Lớp {st?.grade}
                          </span>
                        </div>
                        <p className="text-xs text-[#5C645E] truncate">
                          {doc?.title ?? 'Bài tập Ngữ Văn'}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-[#5C645E]">
                          <span className="inline-flex items-center gap-1">
                            {sub.submissionType === 'image' ? (
                              <>
                                <ImageIcon className="w-3.5 h-3.5 text-[#1E4D40]" />
                                <span>Ảnh viết tay</span>
                              </>
                            ) : (
                              <>
                                <FileText className="w-3.5 h-3.5 text-[#1E4D40]" />
                                <span>Bài gõ trực tiếp</span>
                              </>
                            )}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{sub.submittedAt}</span>
                          {sub.status === 'graded' && typeof sub.score === 'number' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#1E4D40] tabular-nums">
                                Đã chấm {sub.score.toFixed(2)}đ
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onQuickGrade(sub.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          sub.status === 'pending'
                            ? 'bg-[#1E4D40] text-white hover:bg-[#173D33]'
                            : 'bg-[#FAF8F5] text-[#1E4D40] border border-[#E8E4DD] hover:bg-[#F3EFE8]'
                        }`}
                      >
                        <span>{sub.status === 'pending' ? 'Chấm bài ngay' : 'Xem lại bài'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      ) : (
        /* Student Dashboard Mode */
        <>
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="paper-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <span className="text-sm font-medium text-[#5C645E]">Đề được giao</span>
              <div>
                <p className="text-3xl font-bold text-[#1F2421] tabular-nums">
                  {assignedDocs.length}
                </p>
                <p className="text-xs text-[#5C645E] mt-1">
                  Theo chương trình {studentClass?.name}
                </p>
              </div>
            </div>

            <div className="paper-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <span className="text-sm font-medium text-[#5C645E]">Bài đã nộp</span>
              <div>
                <p className="text-3xl font-bold text-[#1E4D40] tabular-nums">
                  {studentSubmissions.length}
                </p>
                <p className="text-xs text-[#5C645E] mt-1">
                  Mở khóa dàn ý & bài văn mẫu sau khi nộp
                </p>
              </div>
            </div>

            <div className="paper-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <span className="text-sm font-medium text-[#5C645E]">Điểm gần nhất</span>
              <div>
                <p className="text-3xl font-bold text-[#1F2421] tabular-nums">
                  {latestScore.toFixed(2)}
                </p>
                <p className="text-xs text-[#5C645E] mt-1 tabular-nums">
                  Tăng +{(latestScore - activeStudent.entryScore).toFixed(2)} điểm so với đầu vào
                </p>
              </div>
            </div>

            <div className="paper-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <span className="text-sm font-medium text-[#5C645E]">Mục tiêu kỳ thi</span>
              <div>
                <p className="text-3xl font-bold text-[#D97706] tabular-nums">
                  {activeStudent.targetScore.toFixed(2)}
                </p>
                <p className="text-xs text-[#5C645E] mt-1 tabular-nums">
                  Chuyên cần tháng này: {activeStudent.sessionsAttendedMonth} buổi
                </p>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 paper-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E8E4DD]">
                <div>
                  <h2 className="text-lg font-bold text-[#1F2421]">Đề thi & Bài tập được giao</h2>
                  <p className="text-xs text-[#5C645E] mt-0.5">
                    Chế độ Tập trung (Focus Mode) tự động mở khi bạn bắt đầu làm đề
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('library')}
                  className="text-xs font-medium text-[#1E4D40] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Xem toàn bộ kho
                </button>
              </div>

              <div className="divide-y divide-[#E8E4DD] mt-2">
                {assignedDocs.map((doc) => {
                  const alreadySubmitted = studentSubmissions.some(
                    (s) => s.documentId === doc.id
                  );
                  return (
                    <div
                      key={doc.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="font-editorial text-sm font-bold text-[#1F2421]">
                          {doc.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C645E]">
                          <span>{doc.topicCategory}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{doc.durationMinutes} phút</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {alreadySubmitted
                              ? 'Đã nộp bài (đã mở khóa đáp án)'
                              : 'Chưa nộp bài'}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenDocumentFocus(doc.id, !alreadySubmitted)}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          alreadySubmitted
                            ? 'bg-[#FAF8F5] text-[#1E4D40] border border-[#E8E4DD] hover:bg-[#F3EFE8]'
                            : 'bg-[#D97706] text-white hover:bg-[#B45309]'
                        }`}
                      >
                        <span>{alreadySubmitted ? 'Xem lại & Dàn ý' : 'Bắt đầu làm đề'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 paper-card rounded-2xl p-6">
              <div className="pb-4 border-b border-[#E8E4DD]">
                <h2 className="text-lg font-bold text-[#1F2421]">Nhận xét từ giáo viên</h2>
                <p className="text-xs text-[#5C645E] mt-0.5">
                  Theo dõi lời phê và bài nộp gần đây của em
                </p>
              </div>

              <div className="space-y-4 mt-4">
                {studentSubmissions.length === 0 ? (
                  <p className="text-sm text-[#5C645E] py-6 text-center">
                    Em chưa nộp bài nào. Hãy chọn một đề bên trái để bắt đầu luyện viết!
                  </p>
                ) : (
                  studentSubmissions.map((sub) => {
                    const doc = documents.find((d) => d.id === sub.documentId);
                    return (
                      <div
                        key={sub.id}
                        className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-[#1F2421]">
                            {doc?.title ?? 'Bài làm Ngữ Văn'}
                          </p>
                          <span className="text-xs font-semibold text-[#1E4D40] tabular-nums whitespace-nowrap shrink-0">
                            {sub.status === 'graded' && typeof sub.score === 'number'
                              ? `${sub.score.toFixed(2)} / 10`
                              : 'Đang chờ chấm'}
                          </span>
                        </div>
                        <p className="text-xs text-[#5C645E]">Nộp lúc: {sub.submittedAt}</p>
                        {sub.teacherComment ? (
                          <p className="text-sm text-[#1F2421] leading-relaxed pt-1 border-t border-[#E8E4DD]">
                            “{sub.teacherComment}”
                          </p>
                        ) : (
                          <p className="text-xs text-[#5C645E] italic">
                            Giáo viên đang đọc và nhận xét bài làm của em.
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

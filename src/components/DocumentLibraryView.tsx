import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Clock,
  Download,
  Eye,
  FilePenLine,
  FileText,
  FileUp,
  Lock,
  Plus,
  RefreshCcw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  ClassGroup,
  LevelFilter,
  LiteratureDocument,
  TopicFilter,
  UserRole,
} from '../types';
import {
  downloadDocumentAsPrintableFile,
  formatFileSize,
} from '../utils/documentHelpers';

interface DocumentLibraryViewProps {
  role: UserRole;
  documents: LiteratureDocument[];
  classes: ClassGroup[];
  onOpenFocus: (docId: string, autoStartExam?: boolean) => void;
  onToggleFavorite: (docId: string) => void;
  onAssignClasses: (docId: string, classIds: string[]) => void;
  onOpenUploadNew: () => void;
  onOpenReplaceFile: (doc: LiteratureDocument) => void;
  onDeleteDocument: (docId: string) => void;
  onNotify: (message: string) => void;
}

const LEVEL_FILTERS: LevelFilter[] = [
  'Tất cả',
  'Lớp 6-9',
  'Ôn thi vào 10',
  'Lớp 10-12',
  'Luyện thi Tốt nghiệp THPT',
];

const TOPIC_FILTERS: TopicFilter[] = [
  'Tất cả',
  'Đọc hiểu văn bản',
  'Nghị luận xã hội',
  'Nghị luận văn học',
  'Kiến thức Tiếng Việt',
  'Tổng hợp',
];

export const DocumentLibraryView: React.FC<DocumentLibraryViewProps> = ({
  role,
  documents,
  classes,
  onOpenFocus,
  onToggleFavorite,
  onAssignClasses,
  onOpenUploadNew,
  onOpenReplaceFile,
  onDeleteDocument,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('Tất cả');
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('Tất cả');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [assigningDoc, setAssigningDoc] = useState<LiteratureDocument | null>(null);
  const [draftClassIds, setDraftClassIds] = useState<string[]>([]);
  const [confirmDeleteDoc, setConfirmDeleteDoc] = useState<LiteratureDocument | null>(
    null
  );

  const filteredDocs = documents.filter((doc) => {
    const matchesLevel =
      levelFilter === 'Tất cả' || doc.levelCategory === levelFilter;
    const matchesTopic =
      topicFilter === 'Tất cả' || doc.topicCategory === topicFilter;
    const matchesFav = !favoritesOnly || doc.isFavorite;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      doc.title.toLowerCase().includes(q) ||
      doc.readingPassage.toLowerCase().includes(q) ||
      doc.promptContent.toLowerCase().includes(q);
    return matchesLevel && matchesTopic && matchesFav && matchesQuery;
  });

  const openAssignModal = (doc: LiteratureDocument) => {
    setAssigningDoc(doc);
    setDraftClassIds(doc.assignedClassIds);
  };

  const handleConfirmAssign = () => {
    if (!assigningDoc) return;
    onAssignClasses(assigningDoc.id, draftClassIds);
    setAssigningDoc(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2421]">
            Kho Bài giảng & Đề thi Ngữ Văn
          </h1>
          <p className="text-sm text-[#5C645E] mt-1">
            Ngữ liệu ngoài SGK chuẩn GDPT 2018 · Hỗ trợ tải lên file Word (.docx/.doc) tự động bóc tách & trình xem PDF trực tiếp.
          </p>
        </div>

        {role === 'teacher' && (
          <button
            type="button"
            onClick={onOpenUploadNew}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tải lên Đề thi / Tài liệu</span>
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="paper-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5C645E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên đề, ngữ liệu, tác giả hoặc chủ đề nghị luận..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] text-sm text-[#1F2421] focus:outline-none focus:border-[#1E4D40] focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              favoritesOnly
                ? 'bg-[#1E4D40] text-white border-[#1E4D40]'
                : 'bg-white text-[#5C645E] border-[#E8E4DD] hover:border-[#1E4D40]/40'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Đã lưu yêu thích</span>
          </button>
        </div>

        {/* Level Filter Buttons */}
        <div className="space-y-2.5 pt-2 border-t border-[#E8E4DD]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5C645E] mr-1">Cấp học:</span>
            {LEVEL_FILTERS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setLevelFilter(level)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  levelFilter === level
                    ? 'bg-[#1E4D40] text-white'
                    : 'bg-[#FAF8F5] text-[#5C645E] hover:bg-[#F3EFE8] hover:text-[#1F2421]'
                }`}
              >
                {level}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5C645E] mr-1">Dạng bài:</span>
            {TOPIC_FILTERS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setTopicFilter(topic)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  topicFilter === topic
                    ? 'bg-[#1E4D40]/12 text-[#1E4D40] font-semibold'
                    : 'bg-transparent text-[#5C645E] hover:bg-[#FAF8F5] hover:text-[#1F2421]'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#5C645E]">
        <span>
          Đang hiển thị <strong className="text-[#1F2421] tabular-nums">{filteredDocs.length}</strong> tài liệu & đề thi
        </span>
        {(levelFilter !== 'Tất cả' ||
          topicFilter !== 'Tất cả' ||
          favoritesOnly ||
          searchQuery.trim()) && (
          <button
            type="button"
            onClick={() => {
              setLevelFilter('Tất cả');
              setTopicFilter('Tất cả');
              setFavoritesOnly(false);
              setSearchQuery('');
            }}
            className="text-[#1E4D40] font-medium hover:underline cursor-pointer"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Document Cards Grid */}
      {filteredDocs.length === 0 ? (
        <div className="paper-card rounded-2xl p-12 text-center space-y-3">
          <FileText className="w-8 h-8 text-[#5C645E] mx-auto" />
          <p className="font-editorial text-base font-bold text-[#1F2421]">
            Chưa tìm thấy đề thi phù hợp
          </p>
          <p className="text-sm text-[#5C645E]">
            Thử đổi bộ lọc hoặc tải lên đề thi Word/PDF mới vào kho tài liệu.
          </p>
          {role === 'teacher' && (
            <button
              type="button"
              onClick={onOpenUploadNew}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              <span>Tải lên Đề thi mới</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredDocs.map((doc) => {
            const assignedNames = classes
              .filter((c) => doc.assignedClassIds.includes(c.id))
              .map((c) => c.name.split('—')[0].trim());

            return (
              <article
                key={doc.id}
                className="paper-card hover-lift rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  {/* Quiet Editorial Metadata Line (Zero-Pill Discipline) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C645E]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[#1E4D40]">
                        {doc.levelCategory}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.topicCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {doc.durationMinutes} phút
                      </span>
                    </div>

                    <span className="text-[11px] font-medium text-[#5C645E] tabular-nums">
                      {doc.sourceType === 'pdf'
                        ? 'PDF Viewer'
                        : doc.sourceType === 'docx'
                          ? 'Word'
                          : 'Biên soạn'}{' '}
                      · v{doc.version}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-editorial text-lg font-bold text-[#1F2421] leading-snug">
                    {doc.title}
                  </h3>

                  {/* Passage Preview */}
                  <p className="text-sm text-[#5C645E] line-clamp-2 leading-relaxed">
                    {doc.readingPassage || doc.promptContent}
                  </p>

                  {/* File & Assignment Info */}
                  <div className="pt-2 space-y-1.5 text-xs text-[#5C645E]">
                    {doc.fileName && (
                      <p className="truncate">
                        Tệp gốc: <span className="text-[#1F2421] font-medium">{doc.fileName}</span>
                        {doc.fileSize ? ` (${formatFileSize(doc.fileSize)})` : ''}
                      </p>
                    )}
                    {doc.answerKeyFile && (
                      <p className="inline-flex items-center gap-1.5 text-[#1E4D40] font-medium">
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          Kèm file đáp án riêng: {doc.answerKeyFile.name} (mở sau khi nộp)
                        </span>
                      </p>
                    )}
                    <p className="truncate">
                      Đã giao:{' '}
                      <span className="text-[#1F2421] font-medium">
                        {assignedNames.length > 0
                          ? assignedNames.join(', ')
                          : 'Chưa giao cho lớp nào'}
                      </span>
                      <span className="text-[#5C645E]"> · Cập nhật {doc.updatedAt}</span>
                    </p>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-4 border-t border-[#E8E4DD] space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {role === 'teacher' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenFocus(doc.id, false)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E4D40] text-white text-xs font-semibold hover:bg-[#173D33] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem chi tiết</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openAssignModal(doc)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Giao cho lớp</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenFocus(doc.id, true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <FilePenLine className="w-3.5 h-3.5" />
                        <span>Bắt đầu làm đề</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(doc.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        doc.isFavorite
                          ? 'bg-[#D97706]/10 text-[#B45309] border-[#D97706]/30'
                          : 'bg-white text-[#5C645E] border-[#E8E4DD] hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${doc.isFavorite ? 'fill-current' : ''}`}
                      />
                      <span>{doc.isFavorite ? 'Đã lưu' : 'Lưu yêu thích'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        downloadDocumentAsPrintableFile(doc);
                        onNotify(`Đã tải xuống tài liệu "${doc.title}".`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E8E4DD] text-xs font-medium text-[#5C645E] hover:bg-[#FAF8F5] hover:text-[#1F2421] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải PDF</span>
                    </button>
                  </div>

                  {/* Teacher Version Update & Delete Row */}
                  {role === 'teacher' && (
                    <div className="flex items-center justify-between pt-2 border-t border-[#E8E4DD]/60 text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenReplaceFile(doc)}
                        className="inline-flex items-center gap-1.5 text-[#1E4D40] font-medium hover:underline cursor-pointer"
                      >
                        <RefreshCcw className="w-3.5 h-3.5" />
                        <span>Cập nhật file mới</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteDoc(doc)}
                        className="inline-flex items-center gap-1 text-[#5C645E] hover:text-red-700 font-medium transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Assign to Class Modal */}
      {assigningDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E8E4DD] rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E8E4DD] flex items-center justify-between bg-[#FAF8F5]">
              <h3 className="font-editorial text-base font-bold text-[#1F2421]">
                Giao đề cho lớp học
              </h3>
              <button
                type="button"
                onClick={() => setAssigningDoc(null)}
                className="p-1.5 rounded-lg text-[#5C645E] hover:bg-[#E8E4DD]/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm font-medium text-[#1F2421] leading-snug">
                {assigningDoc.title}
              </p>
              <div className="space-y-2">
                {classes.map((cls) => {
                  const selected = draftClassIds.includes(cls.id);
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() =>
                        setDraftClassIds((prev) =>
                          prev.includes(cls.id)
                            ? prev.filter((id) => id !== cls.id)
                            : [...prev, cls.id]
                        )
                      }
                      className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E4D40]/8 border-[#1E4D40] text-[#1E4D40]'
                          : 'bg-white border-[#E8E4DD] text-[#1F2421] hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{cls.name}</p>
                        <p className="text-xs text-[#5C645E] mt-0.5">{cls.scheduleLabel}</p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                          selected
                            ? 'bg-[#1E4D40] border-[#1E4D40] text-white'
                            : 'border-[#D5CEC2]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-[#E8E4DD] bg-[#FAF8F5] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssigningDoc(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#5C645E] hover:bg-[#E8E4DD]/60 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleConfirmAssign}
                className="px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] cursor-pointer"
              >
                Xác nhận giao đề
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E8E4DD] rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="p-6 space-y-3">
              <h3 className="font-editorial text-base font-bold text-[#1F2421]">
                Xác nhận xóa tài liệu?
              </h3>
              <p className="text-sm text-[#5C645E] leading-relaxed">
                Tài liệu <strong className="text-[#1F2421]">“{confirmDeleteDoc.title}”</strong> sẽ bị gỡ khỏi kho đề thi. Cô có chắc chắn muốn tiếp tục?
              </p>
            </div>
            <div className="px-6 py-3.5 border-t border-[#E8E4DD] bg-[#FAF8F5] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteDoc(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#5C645E] hover:bg-[#E8E4DD]/60 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteDocument(confirmDeleteDoc.id);
                  setConfirmDeleteDoc(null);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
              >
                Xóa tài liệu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCheck,
  Copy,
  Download,
  FileSpreadsheet,
  Plus,
  Users,
  X,
} from 'lucide-react';
import {
  AttendanceRecord,
  AttendanceStatus,
  ClassGroup,
  EducationTier,
  Student,
} from '../types';
import {
  buildAttendanceReportText,
  downloadAttendanceCsv,
  formatCurrencyVnd,
} from '../utils/documentHelpers';

interface ClassesAttendanceViewProps {
  classes: ClassGroup[];
  students: Student[];
  selectedClassId: string;
  onSelectClass: (classId: string) => void;
  attendanceByClass: Record<string, AttendanceRecord[]>;
  onUpdateAttendanceStatus: (
    classId: string,
    studentId: string,
    status: AttendanceStatus
  ) => void;
  onUpdateAttendanceNote: (
    classId: string,
    studentId: string,
    note: string
  ) => void;
  onMarkAllPresent: (classId: string) => void;
  onCreateClass: (newClass: Omit<ClassGroup, 'id'>) => void;
  onNotify: (msg: string) => void;
}

const STATUS_BUTTONS: Array<{
  value: AttendanceStatus;
  label: string;
  activeClass: string;
  idleClass: string;
}> = [
  {
    value: 'present',
    label: 'Có mặt',
    activeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold',
    idleClass: 'bg-white text-[#5C645E] border-[#E8E4DD] hover:bg-emerald-50/70',
  },
  {
    value: 'excused',
    label: 'Có phép',
    activeClass: 'bg-amber-100 text-amber-900 border-amber-300 font-semibold',
    idleClass: 'bg-white text-[#5C645E] border-[#E8E4DD] hover:bg-amber-50/70',
  },
  {
    value: 'unexcused',
    label: 'Không phép',
    activeClass: 'bg-rose-100 text-rose-800 border-rose-300 font-semibold',
    idleClass: 'bg-white text-[#5C645E] border-[#E8E4DD] hover:bg-rose-50/70',
  },
  {
    value: 'late',
    label: 'Đi muộn',
    activeClass: 'bg-orange-100 text-orange-800 border-orange-300 font-semibold',
    idleClass: 'bg-white text-[#5C645E] border-[#E8E4DD] hover:bg-orange-50/70',
  },
];

export const ClassesAttendanceView: React.FC<ClassesAttendanceViewProps> = ({
  classes,
  students,
  selectedClassId,
  onSelectClass,
  attendanceByClass,
  onUpdateAttendanceStatus,
  onUpdateAttendanceNote,
  onMarkAllPresent,
  onCreateClass,
  onNotify,
}) => {
  const [sessionDate, setSessionDate] = useState('02/12/2026');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  // New class form state
  const [newClassName, setNewClassName] = useState('');
  const [newClassLevel, setNewClassLevel] = useState<EducationTier>('THCS');
  const [newClassGrade, setNewClassGrade] = useState(9);
  const [newClassSchedule, setNewClassSchedule] = useState('Thứ 2 & Thứ 6 · 17:30 – 19:30');
  const [newClassRoom, setNewClassRoom] = useState('Phòng Trúc Xanh (Tầng 2)');
  const [newClassTuition, setNewClassTuition] = useState(180000);
  const [newClassDesc, setNewClassDesc] = useState('');

  const activeClass =
    classes.find((c) => c.id === selectedClassId) ?? classes[0];
  const classStudents = students.filter((s) => s.classId === activeClass?.id);
  const records = attendanceByClass[activeClass?.id || ''] ?? [];

  const getRecord = (studentId: string): AttendanceRecord =>
    records.find((r) => r.studentId === studentId) ?? {
      studentId,
      status: 'present',
      note: '',
    };

  const countByStatus = (status: AttendanceStatus) =>
    classStudents.filter((s) => getRecord(s.id).status === status).length;

  const reportText = activeClass
    ? buildAttendanceReportText(activeClass, classStudents, records, sessionDate)
    : '';

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) {
      onNotify('Vui lòng nhập tên lớp dạy thêm.');
      return;
    }
    onCreateClass({
      name: newClassName.trim(),
      level: newClassLevel,
      grade: newClassGrade,
      scheduleLabel: newClassSchedule.trim() || 'Thứ 3 & Thứ 5 · 18:00 – 20:00',
      todayTime: '18:00 – 20:00',
      room: newClassRoom.trim() || 'Phòng Mặc Hương',
      tuitionPerSession: Number(newClassTuition) || 180000,
      sessionsThisMonth: 1,
      description:
        newClassDesc.trim() || 'Lớp bồi dưỡng và luyện đề Ngữ Văn chuẩn GDPT 2018.',
    });
    setShowCreateModal(false);
    setNewClassName('');
    setNewClassDesc('');
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopiedReport(true);
      onNotify('Đã sao chép báo cáo chuyên cần để gửi phụ huynh.');
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      onNotify('Không thể sao chép tự động, vui lòng bôi đen nội dung trong khung.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2421]">
            Quản lý Lớp dạy thêm & Điểm danh 1 chạm
          </h1>
          <p className="text-sm text-[#5C645E] mt-1">
            Chạm chọn lớp để điểm danh trong 1 giây, tự động tổng hợp số buổi trong tháng và xuất báo cáo gửi phụ huynh.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo lớp mới</span>
        </button>
      </div>

      {/* Class Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {classes.map((cls) => {
          const isSelected = cls.id === activeClass?.id;
          const count = students.filter((s) => s.classId === cls.id).length;
          return (
            <button
              key={cls.id}
              type="button"
              onClick={() => onSelectClass(cls.id)}
              className={`text-left rounded-2xl p-5 border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#1E4D40] text-white border-[#1E4D40] shadow-md'
                  : 'paper-card hover-lift text-[#1F2421]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className={isSelected ? 'text-white/80' : 'text-[#1E4D40] font-semibold'}>
                  {cls.level} · Khối {cls.grade}
                </span>
                <span
                  className={`inline-flex items-center gap-1 tabular-nums ${
                    isSelected ? 'text-white/90' : 'text-[#5C645E]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  {count} HS
                </span>
              </div>
              <h3 className="font-editorial text-base font-bold mt-2 leading-snug">
                {cls.name}
              </h3>
              <p
                className={`text-xs mt-2 ${
                  isSelected ? 'text-white/80' : 'text-[#5C645E]'
                }`}
              >
                {cls.scheduleLabel}
              </p>
              <p
                className={`text-xs mt-1 tabular-nums ${
                  isSelected ? 'text-white/75' : 'text-[#5C645E]'
                }`}
              >
                {cls.room} · {formatCurrencyVnd(cls.tuitionPerSession)}/buổi
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Class Attendance Sheet */}
      {activeClass && (
        <section className="paper-card rounded-2xl overflow-hidden">
          {/* Toolbar */}
          <div className="p-5 sm:p-6 border-b border-[#E8E4DD] bg-[#FAF8F5] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#1F2421]">
                Bảng điểm danh: {activeClass.name}
              </h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C645E] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#1E4D40]" />
                  Buổi học ngày:
                  <input
                    type="text"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-24 px-2 py-0.5 rounded-md border border-[#E8E4DD] bg-white text-[#1F2421] font-medium"
                  />
                </span>
                <span>
                  Có mặt: <strong className="text-emerald-700">{countByStatus('present')}</strong>
                </span>
                <span>
                  Có phép: <strong className="text-amber-700">{countByStatus('excused')}</strong>
                </span>
                <span>
                  Không phép: <strong className="text-rose-700">{countByStatus('unexcused')}</strong>
                </span>
                <span>
                  Đi muộn: <strong className="text-orange-700">{countByStatus('late')}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onMarkAllPresent(activeClass.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap cursor-pointer"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Điểm danh tất cả có mặt</span>
              </button>

              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E4D40] text-white text-xs font-semibold hover:bg-[#173D33] transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Xuất báo cáo chuyên cần</span>
              </button>
            </div>
          </div>

          {/* Attendance Rows */}
          {classStudents.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5C645E]">
              Lớp này chưa có danh sách học sinh. Hãy thêm học sinh vào lớp để bắt đầu điểm danh.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-[#E8E4DD] text-xs font-semibold text-[#5C645E] bg-white">
                    <th className="py-3.5 px-5">Học sinh</th>
                    <th className="py-3.5 px-4">Trạng thái buổi hôm nay</th>
                    <th className="py-3.5 px-4">Ghi chú nhanh lý do</th>
                    <th className="py-3.5 px-5 text-right">Thống kê tháng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E4DD]">
                  {classStudents.map((student, idx) => {
                    const rec = getRecord(student.id);
                    const totalAbsent =
                      student.sessionsExcusedMonth + student.sessionsUnexcusedMonth;

                    return (
                      <tr
                        key={student.id}
                        className="hover:bg-[#FAF8F5]/70 transition-colors"
                      >
                        <td className="py-4 px-5">
                          <p className="text-sm font-semibold text-[#1F2421]">
                            <span className="text-xs text-[#5C645E] mr-2 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            {student.name}
                          </p>
                          <p className="text-xs text-[#5C645E] mt-0.5 pl-6">
                            {student.school} · PH: {student.parentPhone}
                          </p>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {STATUS_BUTTONS.map((btn) => {
                              const isActive = rec.status === btn.value;
                              return (
                                <button
                                  key={btn.value}
                                  type="button"
                                  onClick={() =>
                                    onUpdateAttendanceStatus(
                                      activeClass.id,
                                      student.id,
                                      btn.value
                                    )
                                  }
                                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors whitespace-nowrap cursor-pointer ${
                                    isActive ? btn.activeClass : btn.idleClass
                                  }`}
                                >
                                  {btn.label}
                                </button>
                              );
                            })}
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <input
                            type="text"
                            value={rec.note}
                            onChange={(e) =>
                              onUpdateAttendanceNote(
                                activeClass.id,
                                student.id,
                                e.target.value
                              )
                            }
                            placeholder="Nhập lý do nghỉ / nhận xét buổi học..."
                            className="w-full min-w-[200px] px-3 py-1.5 rounded-xl border border-[#E8E4DD] bg-white text-xs text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
                          />
                        </td>

                        <td className="py-4 px-5 text-right tabular-nums">
                          <p className="text-sm font-semibold text-[#1E4D40]">
                            {student.sessionsAttendedMonth} buổi học
                          </p>
                          <p className="text-xs text-[#5C645E] mt-0.5">
                            Nghỉ: {totalAbsent} · Muộn: {student.sessionsLateMonth}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Create New Class Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateSubmit}
            className="bg-white border border-[#E8E4DD] rounded-2xl w-full max-w-lg shadow-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E8E4DD] bg-[#FAF8F5] flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#1F2421]">
                Tạo lớp dạy thêm mới
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-[#5C645E] hover:bg-[#E8E4DD]/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Tên lớp học
                </label>
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Ví dụ: Lớp 8 Nâng cao Ngữ Văn — Nhóm 2"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] text-sm focus:outline-none focus:border-[#1E4D40]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                    Cấp học
                  </label>
                  <select
                    value={newClassLevel}
                    onChange={(e) => {
                      const val = e.target.value as EducationTier;
                      setNewClassLevel(val);
                      setNewClassGrade(val === 'THCS' ? 9 : 12);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E4DD] text-sm bg-white"
                  >
                    <option value="THCS">THCS</option>
                    <option value="THPT">THPT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                    Khối lớp
                  </label>
                  <select
                    value={newClassGrade}
                    onChange={(e) => setNewClassGrade(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8E4DD] text-sm bg-white tabular-nums"
                  >
                    {(newClassLevel === 'THCS' ? [6, 7, 8, 9] : [10, 11, 12]).map(
                      (g) => (
                        <option key={g} value={g}>
                          Lớp {g}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                    Lịch học hàng tuần
                  </label>
                  <input
                    type="text"
                    value={newClassSchedule}
                    onChange={(e) => setNewClassSchedule(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                    Học phí / buổi (VNĐ)
                  </label>
                  <input
                    type="number"
                    step={10000}
                    value={newClassTuition}
                    onChange={(e) => setNewClassTuition(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DD] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Phòng học & Mục tiêu lớp
                </label>
                <input
                  type="text"
                  value={newClassRoom}
                  onChange={(e) => setNewClassRoom(e.target.value)}
                  placeholder="Phòng học"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8E4DD] text-sm mb-2"
                />
                <textarea
                  rows={2}
                  value={newClassDesc}
                  onChange={(e) => setNewClassDesc(e.target.value)}
                  placeholder="Mô tả trọng tâm chương trình ôn luyện..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8E4DD] text-sm"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E8E4DD] bg-[#FAF8F5] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#5C645E] hover:bg-[#E8E4DD]/60 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] cursor-pointer"
              >
                Tạo lớp học
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Attendance Report Export Modal */}
      {showReportModal && activeClass && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E8E4DD] rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8E4DD] bg-[#FAF8F5] flex items-center justify-between">
              <div>
                <h3 className="font-editorial text-lg font-bold text-[#1F2421]">
                  Báo cáo chuyên cần gửi phụ huynh
                </h3>
                <p className="text-xs text-[#5C645E] mt-0.5">
                  {activeClass.name} · Ngày {sessionDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-1.5 rounded-lg text-[#5C645E] hover:bg-[#E8E4DD]/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <pre className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] text-xs leading-relaxed text-[#1F2421] whitespace-pre-wrap max-h-[320px] overflow-y-auto font-sans">
                {reportText}
              </pre>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyReport()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#E8E4DD] text-xs font-semibold text-[#1E4D40] hover:bg-[#FAF8F5] cursor-pointer"
                >
                  {copiedReport ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Đã sao chép tin nhắn</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Sao chép gửi Zalo phụ huynh</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadAttendanceCsv(
                      activeClass,
                      classStudents,
                      records,
                      sessionDate
                    );
                    onNotify('Đã tải xuống file báo cáo chuyên cần (.csv).');
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1E4D40] text-white text-xs font-semibold hover:bg-[#173D33] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải bảng tính (.CSV)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

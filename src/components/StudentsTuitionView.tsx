import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Phone,
  Search,
  Target,
  TrendingUp,
  User,
  Wallet,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ClassGroup, Student } from '../types';
import { formatCurrencyVnd } from '../utils/documentHelpers';

interface StudentsTuitionViewProps {
  classes: ClassGroup[];
  students: Student[];
  onToggleTuitionPaid: (studentId: string) => void;
}

export const StudentsTuitionView: React.FC<StudentsTuitionViewProps> = ({
  classes,
  students,
  onToggleTuitionPaid,
}) => {
  const [classFilter, setClassFilter] = useState<string>('all');
  const [tuitionFilter, setTuitionFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students[0]?.id ?? ''
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((st) => {
      const matchClass = classFilter === 'all' || st.classId === classFilter;
      const matchTuition =
        tuitionFilter === 'all' ||
        (tuitionFilter === 'paid' && st.tuitionPaid) ||
        (tuitionFilter === 'unpaid' && !st.tuitionPaid);
      const matchSearch =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.parentName.toLowerCase().includes(q) ||
        st.parentPhone.includes(q) ||
        st.school.toLowerCase().includes(q);
      return matchClass && matchTuition && matchSearch;
    });
  }, [students, classFilter, tuitionFilter, searchQuery]);

  const selectedStudent =
    students.find((s) => s.id === selectedStudentId) ??
    filteredStudents[0] ??
    students[0];

  const getClassForStudent = (student: Student) =>
    classes.find((c) => c.id === student.classId);

  const tuitionStats = useMemo(() => {
    let collected = 0;
    let pending = 0;
    let paidCount = 0;
    students.forEach((st) => {
      const cls = classes.find((c) => c.id === st.classId);
      const amount = st.sessionsAttendedMonth * (cls?.tuitionPerSession ?? 180000);
      if (st.tuitionPaid) {
        collected += amount;
        paidCount += 1;
      } else {
        pending += amount;
      }
    });
    return { collected, pending, paidCount };
  }, [students, classes]);

  const selectedClass = selectedStudent
    ? getClassForStudent(selectedStudent)
    : undefined;
  const selectedLatestScore = selectedStudent
    ? selectedStudent.scoreHistory[selectedStudent.scoreHistory.length - 1]?.score ??
      selectedStudent.entryScore
    : 0;
  const selectedGain = selectedStudent
    ? selectedLatestScore - selectedStudent.entryScore
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2421]">
            Hồ sơ Học sinh, Tiến độ điểm & Học phí
          </h1>
          <p className="text-sm text-[#5C645E] mt-1">
            Theo dõi biểu đồ tiến bộ điểm Ngữ Văn của từng em và quản lý thu học phí theo số buổi thực học trong tháng.
          </p>
        </div>

        {/* Tuition Summary Strip */}
        <div className="flex flex-wrap items-center gap-4 text-xs bg-white border border-[#E8E4DD] rounded-2xl px-4 py-3 tabular-nums">
          <div>
            <span className="text-[#5C645E] block">Đã đóng ({tuitionStats.paidCount}/{students.length} HS)</span>
            <span className="text-sm font-bold text-[#1E4D40]">
              {formatCurrencyVnd(tuitionStats.collected)}
            </span>
          </div>
          <div className="h-7 w-px bg-[#E8E4DD]" />
          <div>
            <span className="text-[#5C645E] block">Chưa đóng</span>
            <span className="text-sm font-bold text-[#D97706]">
              {formatCurrencyVnd(tuitionStats.pending)}
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="paper-card rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#5C645E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên học sinh, phụ huynh hoặc số điện thoại..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] text-sm focus:outline-none focus:border-[#1E4D40] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8E4DD] bg-white text-xs font-medium text-[#1F2421] focus:outline-none focus:border-[#1E4D40]"
          >
            <option value="all">Tất cả lớp học</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD]">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'paid', label: 'Đã đóng' },
              { id: 'unpaid', label: 'Chưa đóng' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setTuitionFilter(item.id as 'all' | 'paid' | 'unpaid')
                }
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  tuitionFilter === item.id
                    ? 'bg-white text-[#1E4D40] shadow-xs font-semibold'
                    : 'text-[#5C645E] hover:text-[#1F2421]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Student Table & Tuition (Left) + Student Profile & Line Chart (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Roster & Tuition Table */}
        <div className="xl:col-span-7 paper-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[#E8E4DD] bg-[#FAF8F5] text-xs font-semibold text-[#5C645E]">
                  <th className="py-3.5 px-4">Học sinh & Lớp</th>
                  <th className="py-3.5 px-3 text-right">Điểm mới nhất</th>
                  <th className="py-3.5 px-3 text-right">Số buổi tháng</th>
                  <th className="py-3.5 px-4 text-right">Học phí tháng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E4DD]">
                {filteredStudents.map((student) => {
                  const cls = getClassForStudent(student);
                  const latest =
                    student.scoreHistory[student.scoreHistory.length - 1]?.score ??
                    student.entryScore;
                  const amount =
                    student.sessionsAttendedMonth *
                    (cls?.tuitionPerSession ?? 180000);
                  const isSelected = selectedStudent?.id === student.id;

                  return (
                    <tr
                      key={student.id}
                      onClick={() => setSelectedStudentId(student.id)}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#1E4D40]/6'
                          : 'hover:bg-[#FAF8F5]/80'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <p className="text-sm font-semibold text-[#1F2421]">
                          {student.name}
                        </p>
                        <p className="text-xs text-[#5C645E] mt-0.5">
                          Lớp {student.grade} · {student.school}
                        </p>
                      </td>

                      <td className="py-3.5 px-3 text-right tabular-nums">
                        <span className="text-sm font-bold text-[#1E4D40]">
                          {latest.toFixed(2)}
                        </span>
                        <span className="block text-[11px] text-[#5C645E]">
                          Mục tiêu {student.targetScore.toFixed(1)}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right tabular-nums">
                        <span className="text-sm font-semibold text-[#1F2421]">
                          {student.sessionsAttendedMonth} buổi
                        </span>
                        <span className="block text-[11px] text-[#5C645E]">
                          {formatCurrencyVnd(amount)}
                        </span>
                      </td>

                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          role="switch"
                          aria-checked={student.tuitionPaid}
                          onClick={() => onToggleTuitionPaid(student.id)}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                            student.tuitionPaid
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          <span
                            className={`w-6 h-3.5 rounded-full relative transition-colors inline-block ${
                              student.tuitionPaid ? 'bg-emerald-600' : 'bg-amber-400'
                            }`}
                          >
                            <span
                              className={`w-2.5 h-2.5 rounded-full bg-white absolute top-0.5 transition-transform ${
                                student.tuitionPaid ? 'translate-x-3' : 'translate-x-0.5'
                              }`}
                            />
                          </span>
                          <span>
                            {student.tuitionPaid ? 'Đã đóng học phí' : 'Chưa đóng'}
                          </span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Detailed Student Profile & Score Progression Chart */}
        {selectedStudent && (
          <aside className="xl:col-span-5 paper-card rounded-2xl p-6 space-y-6 xl:sticky lg:top-6">
            {/* Profile Identity */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E8E4DD]">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#1E4D40]">
                  Hồ sơ học tập · {selectedClass?.name}
                </p>
                <h2 className="font-editorial text-xl font-bold text-[#1F2421]">
                  {selectedStudent.name}
                </h2>
                <p className="text-xs text-[#5C645E]">
                  {selectedStudent.school} · Khối {selectedStudent.grade}
                </p>
              </div>

              <div className="w-11 h-11 rounded-2xl bg-[#1E4D40]/10 text-[#1E4D40] flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
            </div>

            {/* Parent Contact & Tuition */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] space-y-1">
                <span className="text-[#5C645E] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#1E4D40]" />
                  Liên hệ phụ huynh
                </span>
                <p className="text-sm font-semibold text-[#1F2421]">
                  {selectedStudent.parentName}
                </p>
                <p className="text-xs text-[#1E4D40] font-medium tabular-nums">
                  {selectedStudent.parentPhone}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8E4DD] space-y-1">
                <span className="text-[#5C645E] flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-[#1E4D40]" />
                  Học phí tháng này
                </span>
                <p className="text-sm font-semibold text-[#1F2421] tabular-nums">
                  {formatCurrencyVnd(
                    selectedStudent.sessionsAttendedMonth *
                      (selectedClass?.tuitionPerSession ?? 180000)
                  )}
                </p>
                <p className="text-xs text-[#5C645E] tabular-nums">
                  {selectedStudent.sessionsAttendedMonth} buổi ·{' '}
                  <strong
                    className={
                      selectedStudent.tuitionPaid
                        ? 'text-emerald-700'
                        : 'text-[#D97706]'
                    }
                  >
                    {selectedStudent.tuitionPaid ? 'Đã đóng' : 'Chưa đóng'}
                  </strong>
                </p>
              </div>
            </div>

            {/* Entry vs Current vs Target Score */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl border border-[#E8E4DD] bg-white">
                <p className="text-[11px] text-[#5C645E]">Đầu vào</p>
                <p className="text-lg font-bold text-[#1F2421] tabular-nums mt-0.5">
                  {selectedStudent.entryScore.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[#1E4D40]/25 bg-[#1E4D40]/5">
                <p className="text-[11px] text-[#1E4D40] font-medium flex items-center justify-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Hiện tại
                </p>
                <p className="text-lg font-bold text-[#1E4D40] tabular-nums mt-0.5">
                  {selectedLatestScore.toFixed(2)}
                </p>
                <p className="text-[11px] text-emerald-700 font-medium tabular-nums">
                  +{selectedGain.toFixed(2)}đ
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[#E8E4DD] bg-white">
                <p className="text-[11px] text-[#5C645E] flex items-center justify-center gap-1">
                  <Target className="w-3 h-3 text-[#D97706]" />
                  Mục tiêu
                </p>
                <p className="text-lg font-bold text-[#D97706] tabular-nums mt-0.5">
                  {selectedStudent.targetScore.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Line Chart: Score Progression */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1F2421]">
                  Biểu đồ tiến độ điểm số qua các bài kiểm tra
                </h3>
                <span className="text-xs text-[#5C645E] tabular-nums">
                  Thang 10 điểm
                </span>
              </div>

              <div className="h-[220px] w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={selectedStudent.scoreHistory}
                    margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DD" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: '#5C645E' }}
                      axisLine={{ stroke: '#E8E4DD' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[4, 10]}
                      ticks={[4, 5, 6, 7, 8, 9, 10]}
                      tick={{ fontSize: 11, fill: '#5C645E' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E8E4DD',
                        borderRadius: '12px',
                        fontSize: '12px',
                        boxShadow: '0 6px 18px rgba(30,77,64,0.1)',
                      }}
                      formatter={(val: unknown) => [
                        `${Number(val).toFixed(2)} điểm`,
                        'Kết quả',
                      ]}
                      labelFormatter={(label, payload) => {
                        const testName = payload?.[0]?.payload?.testName;
                        return testName ? `${testName} (${label})` : String(label);
                      }}
                    />
                    <ReferenceLine
                      y={selectedStudent.targetScore}
                      stroke="#D97706"
                      strokeDasharray="4 4"
                      label={{
                        value: `Mục tiêu ${selectedStudent.targetScore}`,
                        position: 'insideTopRight',
                        fill: '#D97706',
                        fontSize: 11,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#1E4D40"
                      strokeWidth={2.5}
                      dot={{ r: 4.5, fill: '#1E4D40', stroke: '#FFFFFF', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#D97706' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Quick Tuition Action inside profile */}
            <div className="pt-4 border-t border-[#E8E4DD] flex items-center justify-between gap-3">
              <span className="text-xs text-[#5C645E]">
                Trạng thái học phí của {selectedStudent.name}
              </span>
              <button
                type="button"
                onClick={() => onToggleTuitionPaid(selectedStudent.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  selectedStudent.tuitionPaid
                    ? 'bg-[#FAF8F5] border border-[#E8E4DD] text-[#1E4D40] hover:bg-[#F3EFE8]'
                    : 'bg-[#1E4D40] text-white hover:bg-[#173D33]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {selectedStudent.tuitionPaid
                    ? 'Đánh dấu chưa đóng'
                    : 'Xác nhận đã đóng học phí'}
                </span>
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

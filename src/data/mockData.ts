import {
  AttendanceRecord,
  ClassGroup,
  LiteraryQuote,
  LiteratureDocument,
  Student,
  Submission,
} from '../types';

export const QUICK_GRADING_TAGS: string[] = [
  'Diễn đạt giàu cảm xúc',
  'Lập luận sắc bén',
  'Dẫn chứng thuyết phục',
  'Cần sửa lỗi diễn đạt/chính tả',
  'Mở bài chưa sâu',
  'Bố cục mạch lạc',
  'Cần mở rộng liên hệ thực tế',
];

export const LITERARY_QUOTES: LiteraryQuote[] = [
  {
    id: 'q1',
    text: 'Văn chương không chỉ là chuyện chữ nghĩa, mà là cách ta học nhìn sâu vào nỗi đau, niềm vui và vẻ đẹp thầm lặng của kiếp người.',
    author: 'Nam Cao',
    source: 'Cảm hứng từ tuyên ngôn nghệ thuật hiện thực',
  },
  {
    id: 'q2',
    text: 'Ở trên đời này, có những vẻ đẹp chỉ hiện ra khi người viết chịu chậm lại, lắng nghe tiếng thở của đất trời và của lòng mình.',
    author: 'Nguyễn Tuân',
    source: 'Tinh thần tài hoa trong tùy bút Việt Nam',
  },
  {
    id: 'q3',
    text: 'Đọc một trang văn hay cũng như trò chuyện cùng một tâm hồn lớn — ta bước ra với ánh mắt bao dung và ngôn từ giàu sức sống hơn.',
    author: 'Hoài Thanh',
    source: 'Tinh hoa phê bình văn học',
  },
  {
    id: 'q4',
    text: 'Mỗi bài văn nghị luận tốt bắt đầu từ một suy nghĩ trung thực, được nâng đỡ bởi lý lẽ sáng rõ và sưởi ấm bằng trải nghiệm sống thực.',
    author: 'Tinh thần GDPT 2018',
    source: 'Định hướng phát triển năng lực Ngữ Văn',
  },
];

export const INITIAL_CLASSES: ClassGroup[] = [
  {
    id: 'cls-9a',
    name: 'Lớp 9 Ôn thi vào 10 — Nhóm 1',
    level: 'THCS',
    grade: 9,
    scheduleLabel: 'Thứ 3 & Thứ 5 · 17:30 – 19:30',
    todayTime: '17:30 – 19:30',
    room: 'Phòng Trúc Xanh (Tầng 2)',
    tuitionPerSession: 180000,
    sessionsThisMonth: 8,
    description:
      'Luyện chuyên sâu Đọc hiểu ngữ liệu ngoài SGK và Nghị luận xã hội chuẩn cấu trúc tuyển sinh lớp 10 công lập.',
  },
  {
    id: 'cls-12a',
    name: 'Lớp 12 Luyện thi Tốt nghiệp THPT',
    level: 'THPT',
    grade: 12,
    scheduleLabel: 'Thứ 2, Thứ 4 & Thứ 6 · 19:00 – 21:00',
    todayTime: '19:30 – 21:15',
    room: 'Phòng Mặc Hương (Tầng 3)',
    tuitionPerSession: 220000,
    sessionsThisMonth: 10,
    description:
      'Luyện đề tổng hợp 120 phút chuẩn đề minh họa Bộ GD&ĐT 2025, rèn kỹ năng viết đoạn NLXH 200 chữ và bài NLVH 600 chữ.',
  },
  {
    id: 'cls-10a',
    name: 'Lớp 10 Nền tảng Ngữ Văn GDPT 2018',
    level: 'THPT',
    grade: 10,
    scheduleLabel: 'Thứ 7 & Chủ nhật · 15:00 – 17:00',
    todayTime: '15:00 – 17:00',
    room: 'Phòng Trúc Xanh (Tầng 2)',
    tuitionPerSession: 160000,
    sessionsThisMonth: 7,
    description:
      'Xây dựng tư duy tiếp nhận thể loại thơ, truyện, kịch và củng cố phương pháp lập dàn ý nghị luận bài bản ngay từ đầu cấp THPT.',
  },
];

export const INITIAL_STUDENTS: Student[] = [
  // Lớp 9 Ôn thi vào 10 (5 học sinh)
  {
    id: 'st-01',
    name: 'Trần Gia Huy',
    classId: 'cls-9a',
    grade: 9,
    school: 'THCS Nguyễn Trường Tộ',
    parentName: 'Anh Trần Minh Tuấn',
    parentPhone: '0912 458 921',
    entryScore: 6.25,
    targetScore: 8.5,
    scoreHistory: [
      { testName: 'Khảo sát đầu vào', date: '05/09', score: 6.25 },
      { testName: 'Đề Đọc hiểu số 1', date: '22/09', score: 6.75 },
      { testName: 'NLXH Lắng nghe', date: '10/10', score: 7.25 },
      { testName: 'Thi thử giữa kỳ I', date: '28/10', score: 7.5 },
      { testName: 'Tổng hợp đề số 4', date: '18/11', score: 8.0 },
    ],
    sessionsAttendedMonth: 8,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 1,
    tuitionPaid: true,
  },
  {
    id: 'st-02',
    name: 'Vũ Hoàng Nam',
    classId: 'cls-9a',
    grade: 9,
    school: 'THCS Chu Văn An',
    parentName: 'Chị Nguyễn Thu Hằng',
    parentPhone: '0983 221 740',
    entryScore: 6.75,
    targetScore: 8.75,
    scoreHistory: [
      { testName: 'Khảo sát đầu vào', date: '05/09', score: 6.75 },
      { testName: 'Đề Đọc hiểu số 1', date: '22/09', score: 7.0 },
      { testName: 'NLXH Lắng nghe', date: '10/10', score: 7.5 },
      { testName: 'Thi thử giữa kỳ I', date: '28/10', score: 7.75 },
      { testName: 'Tổng hợp đề số 4', date: '18/11', score: 8.25 },
    ],
    sessionsAttendedMonth: 7,
    sessionsExcusedMonth: 1,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: true,
  },
  {
    id: 'st-03',
    name: 'Đỗ Bảo Ngọc',
    classId: 'cls-9a',
    grade: 9,
    school: 'THCS Giảng Võ',
    parentName: 'Chị Lê Hồng Nhung',
    parentPhone: '0904 619 332',
    entryScore: 7.5,
    targetScore: 9.25,
    scoreHistory: [
      { testName: 'Khảo sát đầu vào', date: '05/09', score: 7.5 },
      { testName: 'Đề Đọc hiểu số 1', date: '22/09', score: 8.0 },
      { testName: 'NLXH Lắng nghe', date: '10/10', score: 8.25 },
      { testName: 'Thi thử giữa kỳ I', date: '28/10', score: 8.75 },
      { testName: 'Tổng hợp đề số 4', date: '18/11', score: 9.0 },
    ],
    sessionsAttendedMonth: 8,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: true,
  },
  {
    id: 'st-04',
    name: 'Hoàng Minh Đức',
    classId: 'cls-9a',
    grade: 9,
    school: 'THCS Trưng Vương',
    parentName: 'Anh Hoàng Quốc Bảo',
    parentPhone: '0976 304 118',
    entryScore: 5.5,
    targetScore: 8.0,
    scoreHistory: [
      { testName: 'Khảo sát đầu vào', date: '05/09', score: 5.5 },
      { testName: 'Đề Đọc hiểu số 1', date: '22/09', score: 6.0 },
      { testName: 'NLXH Lắng nghe', date: '10/10', score: 6.5 },
      { testName: 'Thi thử giữa kỳ I', date: '28/10', score: 6.75 },
      { testName: 'Tổng hợp đề số 4', date: '18/11', score: 7.25 },
    ],
    sessionsAttendedMonth: 6,
    sessionsExcusedMonth: 1,
    sessionsUnexcusedMonth: 1,
    sessionsLateMonth: 1,
    tuitionPaid: false,
  },
  {
    id: 'st-05',
    name: 'Bùi Thảo Vy',
    classId: 'cls-9a',
    grade: 9,
    school: 'THCS Ngô Sĩ Liên',
    parentName: 'Chị Phạm Thanh Mai',
    parentPhone: '0936 812 504',
    entryScore: 7.0,
    targetScore: 8.75,
    scoreHistory: [
      { testName: 'Khảo sát đầu vào', date: '05/09', score: 7.0 },
      { testName: 'Đề Đọc hiểu số 1', date: '22/09', score: 7.25 },
      { testName: 'NLXH Lắng nghe', date: '10/10', score: 7.75 },
      { testName: 'Thi thử giữa kỳ I', date: '28/10', score: 8.0 },
      { testName: 'Tổng hợp đề số 4', date: '18/11', score: 8.5 },
    ],
    sessionsAttendedMonth: 8,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: false,
  },

  // Lớp 12 Luyện thi THPT (6 học sinh)
  {
    id: 'st-06',
    name: 'Nguyễn Minh Khuê',
    classId: 'cls-12a',
    grade: 12,
    school: 'THPT Chu Văn An',
    parentName: 'Chị Vũ Lan Phương',
    parentPhone: '0918 773 205',
    entryScore: 7.25,
    targetScore: 9.25,
    scoreHistory: [
      { testName: 'Đánh giá đầu năm', date: '08/09', score: 7.25 },
      { testName: 'Đọc hiểu Thơ tự do', date: '26/09', score: 7.75 },
      { testName: 'NLVH Truyện hiện đại', date: '14/10', score: 8.25 },
      { testName: 'Thi thử lần 1', date: '02/11', score: 8.5 },
      { testName: 'Thi thử lần 2', date: '20/11', score: 8.75 },
    ],
    sessionsAttendedMonth: 10,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: true,
  },
  {
    id: 'st-07',
    name: 'Lê Ngọc Anh',
    classId: 'cls-12a',
    grade: 12,
    school: 'THPT Phan Đình Phùng',
    parentName: 'Anh Lê Văn Hải',
    parentPhone: '0903 442 681',
    entryScore: 6.5,
    targetScore: 8.5,
    scoreHistory: [
      { testName: 'Đánh giá đầu năm', date: '08/09', score: 6.5 },
      { testName: 'Đọc hiểu Thơ tự do', date: '26/09', score: 7.0 },
      { testName: 'NLVH Truyện hiện đại', date: '14/10', score: 7.25 },
      { testName: 'Thi thử lần 1', date: '02/11', score: 7.75 },
      { testName: 'Thi thử lần 2', date: '20/11', score: 8.0 },
    ],
    sessionsAttendedMonth: 9,
    sessionsExcusedMonth: 1,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: true,
  },
  {
    id: 'st-08',
    name: 'Phan Đức Anh',
    classId: 'cls-12a',
    grade: 12,
    school: 'THPT Việt Đức',
    parentName: 'Chị Đặng Thu Thủy',
    parentPhone: '0989 115 602',
    entryScore: 6.0,
    targetScore: 8.25,
    scoreHistory: [
      { testName: 'Đánh giá đầu năm', date: '08/09', score: 6.0 },
      { testName: 'Đọc hiểu Thơ tự do', date: '26/09', score: 6.5 },
      { testName: 'NLVH Truyện hiện đại', date: '14/10', score: 7.0 },
      { testName: 'Thi thử lần 1', date: '02/11', score: 7.25 },
      { testName: 'Thi thử lần 2', date: '20/11', score: 7.5 },
    ],
    sessionsAttendedMonth: 8,
    sessionsExcusedMonth: 1,
    sessionsUnexcusedMonth: 1,
    sessionsLateMonth: 1,
    tuitionPaid: false,
  },
  {
    id: 'st-09',
    name: 'Nguyễn Phương Linh',
    classId: 'cls-12a',
    grade: 12,
    school: 'THPT Kim Liên',
    parentName: 'Anh Nguyễn Trọng Nghĩa',
    parentPhone: '0945 901 234',
    entryScore: 7.75,
    targetScore: 9.5,
    scoreHistory: [
      { testName: 'Đánh giá đầu năm', date: '08/09', score: 7.75 },
      { testName: 'Đọc hiểu Thơ tự do', date: '26/09', score: 8.25 },
      { testName: 'NLVH Truyện hiện đại', date: '14/10', score: 8.5 },
      { testName: 'Thi thử lần 1', date: '02/11', score: 8.75 },
      { testName: 'Thi thử lần 2', date: '20/11', score: 9.25 },
    ],
    sessionsAttendedMonth: 10,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: true,
  },
  {
    id: 'st-10',
    name: 'Trịnh Quang Minh',
    classId: 'cls-12a',
    grade: 12,
    school: 'THPT Yên Hòa',
    parentName: 'Chị Ngô Bích Ngọc',
    parentPhone: '0962 738 410',
    entryScore: 6.25,
    targetScore: 8.0,
    scoreHistory: [
      { testName: 'Đánh giá đầu năm', date: '08/09', score: 6.25 },
      { testName: 'Đọc hiểu Thơ tự do', date: '26/09', score: 6.75 },
      { testName: 'NLVH Truyện hiện đại', date: '14/10', score: 7.0 },
      { testName: 'Thi thử lần 1', date: '02/11', score: 7.25 },
      { testName: 'Thi thử lần 2', date: '20/11', score: 7.75 },
    ],
    sessionsAttendedMonth: 9,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 1,
    tuitionPaid: true,
  },
  {
    id: 'st-11',
    name: 'Đinh Hà My',
    classId: 'cls-12a',
    grade: 12,
    school: 'THPT Trần Phú',
    parentName: 'Chị Trương Mỹ Hạnh',
    parentPhone: '0915 284 776',
    entryScore: 7.0,
    targetScore: 8.75,
    scoreHistory: [
      { testName: 'Đánh giá đầu năm', date: '08/09', score: 7.0 },
      { testName: 'Đọc hiểu Thơ tự do', date: '26/09', score: 7.5 },
      { testName: 'NLVH Truyện hiện đại', date: '14/10', score: 7.75 },
      { testName: 'Thi thử lần 1', date: '02/11', score: 8.25 },
      { testName: 'Thi thử lần 2', date: '20/11', score: 8.5 },
    ],
    sessionsAttendedMonth: 9,
    sessionsExcusedMonth: 1,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: false,
  },

  // Lớp 10 Nền tảng (4 học sinh)
  {
    id: 'st-12',
    name: 'Phạm Khánh Linh',
    classId: 'cls-10a',
    grade: 10,
    school: 'THPT Thăng Long',
    parentName: 'Chị Đoàn Thanh Vân',
    parentPhone: '0908 551 912',
    entryScore: 7.25,
    targetScore: 9.0,
    scoreHistory: [
      { testName: 'Kiểm tra đầu vào', date: '12/09', score: 7.25 },
      { testName: 'Thần thoại & Sử thi', date: '29/09', score: 7.75 },
      { testName: 'Thơ Đường luật', date: '18/10', score: 8.0 },
      { testName: 'Giữa học kỳ I', date: '06/11', score: 8.5 },
      { testName: 'Đọc hiểu tổng hợp', date: '24/11', score: 8.75 },
    ],
    sessionsAttendedMonth: 7,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: true,
  },
  {
    id: 'st-13',
    name: 'Ngô Tùng Lâm',
    classId: 'cls-10a',
    grade: 10,
    school: 'THPT Lê Quý Đôn',
    parentName: 'Anh Ngô Xuân Sơn',
    parentPhone: '0971 392 845',
    entryScore: 6.25,
    targetScore: 8.25,
    scoreHistory: [
      { testName: 'Kiểm tra đầu vào', date: '12/09', score: 6.25 },
      { testName: 'Thần thoại & Sử thi', date: '29/09', score: 6.75 },
      { testName: 'Thơ Đường luật', date: '18/10', score: 7.0 },
      { testName: 'Giữa học kỳ I', date: '06/11', score: 7.5 },
      { testName: 'Đọc hiểu tổng hợp', date: '24/11', score: 7.75 },
    ],
    sessionsAttendedMonth: 6,
    sessionsExcusedMonth: 1,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: true,
  },
  {
    id: 'st-14',
    name: 'Cao Diệp Chi',
    classId: 'cls-10a',
    grade: 10,
    school: 'THPT Nhân Chính',
    parentName: 'Chị Lưu Kim Oanh',
    parentPhone: '0934 607 219',
    entryScore: 7.5,
    targetScore: 9.0,
    scoreHistory: [
      { testName: 'Kiểm tra đầu vào', date: '12/09', score: 7.5 },
      { testName: 'Thần thoại & Sử thi', date: '29/09', score: 7.75 },
      { testName: 'Thơ Đường luật', date: '18/10', score: 8.25 },
      { testName: 'Giữa học kỳ I', date: '06/11', score: 8.5 },
      { testName: 'Đọc hiểu tổng hợp', date: '24/11', score: 8.75 },
    ],
    sessionsAttendedMonth: 7,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 0,
    sessionsLateMonth: 0,
    tuitionPaid: false,
  },
  {
    id: 'st-15',
    name: 'Đào Nhật Anh',
    classId: 'cls-10a',
    grade: 10,
    school: 'THPT Cầu Giấy',
    parentName: 'Anh Đào Mạnh Hùng',
    parentPhone: '0984 712 093',
    entryScore: 6.5,
    targetScore: 8.5,
    scoreHistory: [
      { testName: 'Kiểm tra đầu vào', date: '12/09', score: 6.5 },
      { testName: 'Thần thoại & Sử thi', date: '29/09', score: 6.75 },
      { testName: 'Thơ Đường luật', date: '18/10', score: 7.25 },
      { testName: 'Giữa học kỳ I', date: '06/11', score: 7.5 },
      { testName: 'Đọc hiểu tổng hợp', date: '24/11', score: 8.0 },
    ],
    sessionsAttendedMonth: 6,
    sessionsExcusedMonth: 0,
    sessionsUnexcusedMonth: 1,
    sessionsLateMonth: 1,
    tuitionPaid: true,
  },
];

export const INITIAL_ATTENDANCE: Record<string, AttendanceRecord[]> = {
  'cls-9a': [
    { studentId: 'st-01', status: 'present', note: '' },
    { studentId: 'st-02', status: 'present', note: '' },
    { studentId: 'st-03', status: 'present', note: 'Phát biểu xây dựng bài tốt' },
    { studentId: 'st-04', status: 'late', note: 'Muộn 10 phút do kẹt xe' },
    { studentId: 'st-05', status: 'excused', note: 'Phụ huynh xin nghỉ ôn thi đội tuyển' },
  ],
  'cls-12a': [
    { studentId: 'st-06', status: 'present', note: '' },
    { studentId: 'st-07', status: 'present', note: '' },
    { studentId: 'st-08', status: 'unexcused', note: 'Đã nhắn tin nhắc phụ huynh' },
    { studentId: 'st-09', status: 'present', note: '' },
    { studentId: 'st-10', status: 'late', note: 'Muộn 5 phút' },
    { studentId: 'st-11', status: 'present', note: '' },
  ],
  'cls-10a': [
    { studentId: 'st-12', status: 'present', note: '' },
    { studentId: 'st-13', status: 'present', note: '' },
    { studentId: 'st-14', status: 'present', note: '' },
    { studentId: 'st-15', status: 'excused', note: 'Nghỉ ốm có giấy bác sĩ' },
  ],
};

export const INITIAL_DOCUMENTS: LiteratureDocument[] = [
  {
    id: 'doc-01',
    title: 'Đề thi thử vào lớp 10 — Đọc hiểu thơ hiện đại & Nghị luận xã hội về "Nghệ thuật lắng nghe"',
    educationTier: 'THCS',
    grade: 9,
    levelCategory: 'Ôn thi vào 10',
    topicCategory: 'Nghị luận xã hội',
    durationMinutes: 120,
    sourceType: 'docx',
    fileName: 'De_Thi_Thu_Vao_10_Nghe_Thuat_Lang_Nghe.docx',
    fileSize: 428000,
    readingPassage: `Đọc đoạn trích sau (ngữ liệu ngoài SGK):

"Trong nhịp sống hối hả hôm nay, con người nói rất nhiều nhưng lắng nghe lại quá ít. Ta thường nghe để chờ tới lượt mình phản biện, chứ hiếm khi nghe để thực sự chạm vào những điều chưa kịp cất thành lời trong lòng người đối diện. Một cái gật đầu chậm rãi, một ánh mắt không vội phán xét đôi khi có sức chữa lành mạnh mẽ hơn hàng trăm lời khuyên răn sắc sảo. Lắng nghe không phải là sự im lặng thụ động; đó là một cử chỉ văn hóa đòi hỏi sự khiêm nhường và lòng trắc ẩn."

(Trích "Những khoảng lặng cần thiết", Tạp chí Văn học & Đời sống đương đại)`,
    promptContent: `PHẦN I. ĐỌC HIỂU (4,0 điểm)
Câu 1 (0,75 điểm): Xác định phương thức biểu đạt chính và luận đề của đoạn trích trên.
Câu 2 (0,75 điểm): Theo tác giả, sự khác biệt giữa "nghe để phản biện" và "lắng nghe thực sự" là gì?
Câu 3 (1,25 điểm): Phân tích tác dụng của biện pháp tu từ đối lập trong câu: "Con người nói rất nhiều nhưng lắng nghe lại quá ít."
Câu 4 (1,25 điểm): Em có đồng tình với quan điểm "Lắng nghe không phải là sự im lặng thụ động" không? Lý giải trong 5–7 dòng.

PHẦN II. VIẾT (6,0 điểm)
Từ gợi dẫn của ngữ liệu trên, em hãy viết một bài văn nghị luận xã hội (khoảng 400–500 chữ) bàn về vai trò của "Nghệ thuật lắng nghe" trong gia đình và mối quan hệ giữa người trẻ hiện nay.`,
    detailedOutline: `I. HƯỚNG DẪN PHẦN ĐỌC HIỂU (4,0 điểm)
- Câu 1: Phương thức biểu đạt chính: Nghị luận. Luận đề: Giá trị và bản chất của sự lắng nghe chân thành trong đời sống hiện đại.
- Câu 2: "Nghe để phản biện" là nghe hời hợt nhằm bảo vệ cái tôi; "lắng nghe thực sự" là đặt mình vào vị trí đối phương để thấu hiểu cả những nỗi niềm chưa kịp nói ra.
- Câu 3: Phép đối lập ("nói rất nhiều" >< "lắng nghe quá ít") tạo nhịp điệu tương phản mạnh, nhấn mạnh nghịch lý giao tiếp thời hiện đại và khơi gợi suy ngẫm nơi người đọc.
- Câu 4: Học sinh bày tỏ quan điểm rõ ràng, lập luận thuyết phục (lắng nghe đòi hỏi sự tập trung, đồng cảm và dũng khí tạm gác cái tôi).

II. DÀN Ý CHI TIẾT BÀI NGHỊ LUẬN XÃ HỘI (6,0 điểm)
1. Mở bài: Dẫn dắt từ thực tế kết nối số ồn ào hôm nay để giới thiệu vấn đề "nghệ thuật lắng nghe".
2. Thân bài:
   - Giải thích: Lắng nghe là tiếp nhận bằng cả thính giác, tâm trí và sự thấu cảm, không phán xét vội vàng.
   - Bàn luận — Vai trò trong gia đình: Hóa giải khoảng cách thế hệ giữa cha mẹ và con cái; xây dựng mái ấm an toàn về cảm xúc.
   - Vai trò với người trẻ: Giúp mở rộng tri thức, hoàn thiện kỹ năng hợp tác, tránh cái tôi bảo thủ.
   - Phản đề: Phê phán thói quen thờ ơ, dán mắt vào màn hình điện thoại khi trò chuyện, hoặc nghe chỉ để áp đặt.
   - Bài học nhận thức & hành động: Tập đặt điện thoại xuống trong bữa cơm gia đình; luyện thói quen hỏi han và lắng nghe trọn vẹn trước khi góp ý.
3. Kết bài: Khẳng định lắng nghe là chiếc cầu nối giản dị nhưng bền bỉ nhất giữa con người với con người.`,
    sampleEssay: `Giữa một thế giới không ngừng phát ra âm thanh từ mạng xã hội, tin nhắn và những cuộc tranh luận bất tận, dường như con người đang ngày càng giỏi nói nhưng lại dần quên cách lắng nghe. Chính vì thế, "nghệ thuật lắng nghe" trở thành một phẩm chất quý giá, giữ vai trò như sợi dây gắn kết bền chặt nhất trong gia đình cũng như đời sống của người trẻ hôm nay.

Lắng nghe không đơn thuần là hành động tiếp nhận âm thanh bằng đôi tai, mà là sự hiện diện trọn vẹn của tâm trí và lòng trắc ẩn trước câu chuyện của người khác. Khi ta thực sự lắng nghe, ta tạm gác lại sự vội vàng muốn phán xét hay chứng tỏ bản thân để hiểu điều người đối diện đang thực sự trải qua.

Trong mái ấm gia đình, nghệ thuật lắng nghe là chiếc chìa khóa hóa giải khoảng cách thế hệ. Không ít mâu thuẫn giữa cha mẹ và con cái tuổi mới lớn bắt nguồn từ việc cả hai phía đều chỉ nói điều mình lo lắng mà chưa chịu nghe điều người kia mong mỏi. Một bữa cơm tối không có tiếng thông báo điện thoại, nơi cha mẹ kiên nhẫn nghe con kể chuyện trường lớp và con cái mở lòng đón nhận nỗi vất vả của đấng sinh thành, sẽ nuôi dưỡng một điểm tựa tinh thần vô giá.

Đối với người trẻ trong học tập và công việc, biết lắng nghe là biểu hiện của bản lĩnh và sự khiêm nhường. Những người biết lắng nghe góp ý sẽ nhanh chóng nhận ra giới hạn của mình để trưởng thành hơn. Trái lại, sự nóng vội ngắt lời, thái độ khép kín hay thói quen "nghe để phản bác" chỉ khiến ta đánh mất những bài học sâu sắc và làm rạn nứt các mối quan hệ xung quanh.

Học cách lắng nghe không đòi hỏi điều gì lớn lao. Nó bắt đầu từ những cử chỉ nhỏ bé mỗi ngày: nhìn vào mắt người đang nói chuyện, đặt điện thoại xuống khi ở bên người thân và cho phép mình chậm lại một nhịp trước khi đưa ra lời khuyên. Khi mỗi người biết trao đi sự lắng nghe chân thành, chúng ta không chỉ chữa lành cho người khác mà còn làm giàu thêm chiều sâu tâm hồn của chính mình.`,
    assignedClassIds: ['cls-9a'],
    isFavorite: true,
    updatedAt: '28/11/2026',
    version: 2,
  },
  {
    id: 'doc-02',
    title: 'Đề luyện thi Tốt nghiệp THPT — Truyện ngắn ngoài SGK "Bến đò xưa" & Bản lĩnh người trẻ trước áp lực đồng trang lứa',
    educationTier: 'THPT',
    grade: 12,
    levelCategory: 'Luyện thi Tốt nghiệp THPT',
    topicCategory: 'Nghị luận văn học',
    durationMinutes: 120,
    sourceType: 'docx',
    fileName: 'De_Luyen_Thi_THPT_Ben_Do_Xua_GDPT2018.docx',
    fileSize: 564000,
    readingPassage: `Đọc văn bản sau (ngữ liệu ngoài SGK):

"Mùa nước nổi năm ấy, ông Tư vẫn ngồi bên mũi xuồng cũ chờ những chuyến khách thưa thớt sang sông. Người trong ấp bảo cầu bê tông sắp nối xong hai bờ, đò ngang rồi cũng thành kỷ niệm. Ông chỉ cười hiền, tay vẫn đều đặn xảm lại từng mạch gỗ cho khỏi rỉ nước. 'Còn một người cần sang sông lúc sớm tinh mơ thì con đò này còn phải sạch sẽ, chắc chắn.' Nắng sớm thả dài trên mặt sông phù sa, soi rõ đôi bàn tay gân guốc nhưng bình thản lạ thường của người giữ bến."

(Trích truyện ngắn "Bến đò xưa", Tuyển tập truyện ngắn đương đại Nam Bộ)`,
    promptContent: `PHẦN I. ĐỌC HIỂU (4,0 điểm)
Câu 1 (0,5 điểm): Xác định ngôi kể và điểm nhìn trần thuật trong đoạn trích.
Câu 2 (0,75 điểm): Chỉ ra những chi tiết khắc họa thái độ sống của nhân vật ông Tư trước tin sắp xây cầu mới.
Câu 3 (1,25 điểm): Phân tích ý nghĩa hình ảnh "đôi bàn tay gân guốc nhưng bình thản lạ thường" ở cuối đoạn trích.
Câu 4 (1,5 điểm): Từ câu nói của ông Tư, anh/chị rút ra thông điệp gì về giá trị của sự tận tâm trong lao động?

PHẦN II. VIẾT (6,0 điểm)
Câu 1 (2,0 điểm): Viết đoạn văn nghị luận (khoảng 200 chữ) phân tích vẻ đẹp tâm hồn nhân vật ông Tư trong đoạn trích trên.
Câu 2 (4,0 điểm): Viết bài văn nghị luận xã hội (khoảng 600 chữ) bày tỏ suy nghĩ của anh/chị về cách người trẻ giữ vững bản lĩnh trước áp lực đồng trang lứa (peer pressure) trong xã hội hiện đại.`,
    detailedOutline: `I. ĐOẠN VĂN NGHỊ LUẬN VĂN HỌC (2,0 điểm)
- Giới thiệu ngắn gọn nhân vật ông Tư trong đoạn trích "Bến đò xưa".
- Phân tích vẻ đẹp tâm hồn:
  + Tấm lòng tận tụy, trân trọng công việc dù biết nghề lái đò sắp nhường chỗ cho cây cầu mới ("vẫn đều đặn xảm lại từng mạch gỗ").
  + Phong thái an nhiên, bao dung và trọng chữ tín với từng hành khách nhỏ bé nhất.
- Nghệ thuật khắc họa: Lời thoại mộc mạc, chi tiết tả ngoại hình giàu sức gợi, không gian sông nước phù sa ấm áp.

II. BÀI VĂN NGHỊ LUẬN XÃ HỘI — ÁP LỰC ĐỒNG TRANG LỨA (4,0 điểm)
1. Mở bài: Nêu thực trạng người trẻ dễ rơi vào tâm lý so sánh khi nhìn thấy thành công rực rỡ của bạn bè trên mạng xã hội.
2. Thân bài:
   - Giải thích "áp lực đồng trang lứa" và "bản lĩnh người trẻ".
   - Hai mặt của áp lực: Động lực tích cực để cố gắng vs. Gánh nặng tự ti, chạy theo chuẩn mực không thuộc về mình.
   - Giải pháp giữ vững bản lĩnh:
     + Thấu hiểu giá trị cốt lõi và nhịp độ trưởng thành riêng của bản thân.
     + Biến sự ngưỡng mộ thành tinh thần học hỏi lành mạnh thay vì đố kỵ.
     + Lựa chọn môi trường kết nối tích cực, rèn kỹ năng tự phản tư.
   - Phản biện: Không nhầm lẫn giữa "sống theo nhịp riêng" với thái độ bằng lòng, trì trệ, thiếu chí tiến thủ.
3. Kết bài: Mỗi người có một múi giờ trưởng thành riêng; bản lĩnh là dám kiên nhẫn đi trọn hành trình của chính mình.`,
    sampleEssay: `Trong kỷ nguyên kết nối toàn cầu, chỉ với một cú chạm màn hình, người trẻ lập tức chứng kiến vô vàn thành tựu rực rỡ của bạn bè cùng trang lứa: những học bổng danh giá, mức thu nhập ấn tượng hay những chuyến đi đáng mơ ước. Từ đó, "áp lực đồng trang lứa" trở thành nỗi ám ảnh quen thuộc, đặt ra bài toán lớn về bản lĩnh sống của thế hệ trẻ hôm nay.

Áp lực đồng trang lứa là cảm giác căng thẳng, lo âu khi ta đặt mình lên bàn cân so sánh với tốc độ thành công của những người xung quanh. Trên thực tế, áp lực ấy không hoàn toàn tiêu cực. Nếu được nhìn nhận tỉnh táo, thành quả của bạn bè có thể thắp lên ngọn lửa khát vọng, nhắc ta bước ra khỏi vùng an toàn để học hỏi nghiêm túc hơn.

Tuy nhiên, khi thiếu bản lĩnh nội tại, sự so sánh ấy rất dễ biến thành vòng xoáy tự ti và kiệt sức. Không ít bạn trẻ vội vàng chọn ngành học hay công việc chỉ vì "bạn bè ai cũng làm thế", để rồi đánh mất niềm vui thực sự của bản thân. Giữ vững bản lĩnh trước áp lực đồng trang lứa chính là giữ được sự sáng suốt để phân biệt đâu là mục tiêu đích thực của mình, đâu chỉ là ánh hào quang vay mượn.

Để làm được điều đó, trước hết mỗi người cần hiểu rõ thế mạnh, hoàn cảnh và nhịp điệu phát triển riêng. Không có hai hạt giống nào nảy mầm cùng một ngày nếu đặt trên hai mảnh đất khác nhau. Bên cạnh đó, chúng ta cần học cách chuyển hóa sự ghen tị thành lòng ngưỡng mộ chân thành và tinh thần cầu thị. Thay vì hỏi "Tại sao mình chưa giỏi như họ?", hãy hỏi "Mình có thể học được kỷ luật nào từ hành trình của họ?". Đồng thời, cũng cần tránh ngộ nhận rằng không chạy theo số đông nghĩa là cho phép bản thân lười biếng hay thỏa hiệp với sự tầm thường.

Tuổi trẻ đáng quý không phải vì ta về đích sớm nhất, mà vì ta hiểu mình đang đi về đâu và kiên trì tiến bước mỗi ngày. Khi biết lắng nghe tiếng nói bên trong và vững vàng trên con đường đã chọn, áp lực đồng trang lứa sẽ không còn là xiềng xích mà hóa thành làn gió đẩy cánh buồm trưởng thành vươn xa.`,
    assignedClassIds: ['cls-12a'],
    isFavorite: true,
    updatedAt: '01/12/2026',
    version: 3,
  },
  {
    id: 'doc-03',
    title: 'Chuyên đề Đọc hiểu Thơ tự do & Văn bản thông tin — Chuẩn cấu trúc GDPT 2018 (Khối 10–12)',
    educationTier: 'THPT',
    grade: 10,
    levelCategory: 'Lớp 10-12',
    topicCategory: 'Đọc hiểu văn bản',
    durationMinutes: 90,
    sourceType: 'pdf',
    fileName: 'Chuyen_De_Doc_Hieu_Tho_Tu_Do_GDPT2018.pdf',
    fileSize: 1280000,
    readingPassage: `Đọc khổ thơ sau (ngữ liệu ngoài SGK):

"Có những buổi chiều đi qua phố cũ
Hàng sấu già rụng lá kín vai đường
Ta chợt nhớ một thời chưa biết vội
Ngồi nghe mưa rơi đếm giọt ngoài hiên

Thành phố lớn thêm từng tầng ánh sáng
Lòng người đôi khi lại chật hơn xưa
Chỉ mong giữ một khoảng trời thật chậm
Để kịp gọi tên những điều giản dị chưa phai."

(Trích "Phố cũ chiều mưa", Tuyển tập thơ trẻ Việt Nam)`,
    promptContent: `PHẦN I. NHẬN BIẾT & THÔNG HIỂU (5,0 điểm)
Câu 1 (1,0 điểm): Xác định thể thơ và dấu hiệu nhận biết thể thơ của đoạn trích trên.
Câu 2 (1,0 điểm): Tìm những hình ảnh gợi nhắc ký ức bình yên trong khổ thơ đầu.
Câu 3 (1,5 điểm): Phân tích hiệu quả thẩm mỹ của nghệ thuật tương phản trong hai dòng thơ:
"Thành phố lớn thêm từng tầng ánh sáng / Lòng người đôi khi lại chật hơn xưa".
Câu 4 (1,5 điểm): Cảm nhận của em về ước mong "giữ một khoảng trời thật chậm" của nhân vật trữ tình.

PHẦN II. VẬN DỤNG (5,0 điểm)
Viết đoạn văn (khoảng 250 chữ) phân tích cảm hứng chủ đạo và giọng điệu trữ tình của bài thơ trên.`,
    detailedOutline: `1. Thể thơ: Thơ tự do (số tiếng mỗi dòng linh hoạt 8–9 tiếng, gieo vần tự nhiên, ngắt nhịp giàu nhạc tính).
2. Hình ảnh ký ức: phố cũ, hàng sấu già rụng lá, thời chưa biết vội, ngồi nghe mưa rơi đếm giọt ngoài hiên.
3. Tương phản "thành phố lớn thêm" >< "lòng người chật hơn xưa": Phản ánh nghịch lý giữa sự phồn hoa vật chất và sự thu hẹp không gian tâm hồn trong đời sống đô thị.
4. Đoạn văn 250 chữ: Nêu rõ cảm hứng hoài niệm sâu lắng kết hợp lời tự nhắc sống chậm, trân trọng giá trị giản dị; giọng thơ nhẹ nhàng, thủ thỉ mà thấm thía.`,
    sampleEssay: `Đoạn thơ "Phố cũ chiều mưa" lay động người đọc bằng giọng điệu thủ thỉ, trầm lắng và cảm hứng hoài niệm sâu sắc trước nhịp sống đô thị đang đổi thay từng ngày. Mở đầu bằng hình ảnh "hàng sấu già rụng lá kín vai đường" cùng âm thanh tiếng mưa rơi ngoài hiên, tác giả đánh thức miền ký ức êm đềm của một thuở "chưa biết vội". Thế nhưng, điểm nhấn giàu sức gợi nhất nằm ở phép tương phản tinh tế giữa không gian bên ngoài đang "lớn thêm từng tầng ánh sáng" với nội tâm con người đôi khi lại "chật hơn xưa". Từ nghịch lý ấy, ước mong "giữ một khoảng trời thật chậm" vang lên như một lời tự nhủ dịu dàng mà tha thiết: giữa guồng quay hiện đại, mỗi người cần nâng niu những điều bình dị để tâm hồn không bị khô cằn.`,
    assignedClassIds: ['cls-10a', 'cls-12a'],
    isFavorite: false,
    updatedAt: '25/11/2026',
    version: 1,
  },
  {
    id: 'doc-04',
    title: 'Đề ôn tập Ngữ Văn 8–9 — Biện pháp tu từ, Liên kết câu & Nghị luận về sự tử tế thầm lặng',
    educationTier: 'THCS',
    grade: 9,
    levelCategory: 'Lớp 6-9',
    topicCategory: 'Kiến thức Tiếng Việt',
    durationMinutes: 90,
    sourceType: 'text',
    readingPassage: `Đọc đoạn văn sau:

"Sự tử tế không phải lúc nào cũng cần đến ánh đèn sân khấu hay những lời ngợi ca vang dội. Đôi khi, nó chỉ là bình trà đá miễn phí đặt gọn bên gốc bàng trưa nắng, là bàn tay đỡ vội giỏ hàng cho bà cụ qua đường, hay một lời hỏi thăm chân thành khi bạn bè gặp chuyện buồn. Những việc làm ấy nhỏ bé như giọt sương mai, nhưng khi gom góp lại, chúng làm dịu mát cả một mùa hè oi ả."`,
    promptContent: `PHẦN I. TIẾNG VIỆT & ĐỌC HIỂU (5,0 điểm)
Câu 1 (1,0 điểm): Xác định phép liên kết hình thức được sử dụng giữa câu (1) và câu (2) trong đoạn văn trên.
Câu 2 (1,5 điểm): Chỉ ra và phân tích tác dụng của biện pháp tu từ liệt kê và so sánh trong đoạn văn.
Câu 3 (1,5 điểm): Tìm một thành phần biệt lập hoặc trạng ngữ chỉ thời gian/nơi chốn và nêu chức năng ngữ pháp của chúng.
Câu 4 (1,0 điểm): Đặt một nhan đề phù hợp cho đoạn văn trên và giải thích lý do.

PHẦN II. TẬP LÀM VĂN (5,0 điểm)
Viết đoạn văn (khoảng 200 chữ) trình bày suy nghĩ của em về ý nghĩa của những hành động tử tế thầm lặng trong cuộc sống hằng ngày.`,
    detailedOutline: `1. Liên kết hình thức: Phép thế ("nó" ở câu 2 thay thế cho "Sự tử tế" ở câu 1).
2. Liệt kê ("bình trà đá miễn phí...", "bàn tay đỡ vội...", "lời hỏi thăm chân thành") làm nổi bật vẻ đẹp gần gũi, đời thường của lòng tốt; So sánh ("nhỏ bé như giọt sương mai") gợi vẻ thanh khiết và sức lan tỏa dịu dàng.
3. Đoạn văn 200 chữ: Giải thích sự tử tế thầm lặng -> Nêu ý nghĩa (lan tỏa niềm tin, làm đẹp cộng đồng, nuôi dưỡng nhân cách người cho đi) -> Dẫn chứng đời thực -> Liên hệ bản thân.`,
    sampleEssay: `Trong đời sống thường nhật, những hành động tử tế thầm lặng tuy không ồn ào phô trương nhưng lại mang sức mạnh ấm áp lạ kỳ. Tử tế thầm lặng là khi ta sẵn sàng giúp đỡ người khác xuất phát từ lòng trắc ẩn tự nhiên mà không mong cầu sự ghi nhận hay đền đáp. Một cử chỉ nhường ghế trên xe buýt, một lời cảm ơn gửi tới cô lao công hay sự sẻ chia lặng lẽ cùng người bạn đang gặp khó khăn đều góp phần dệt nên niềm tin tốt đẹp giữa người với người. Không chỉ mang lại niềm vui cho người nhận, lòng tử tế còn giúp chính người trao đi cảm thấy tâm hồn thanh thản và trưởng thành hơn. Giữa nhịp sống bận rộn, giữ cho mình thói quen làm việc tốt từ những điều nhỏ nhất chính là cách mỗi học sinh gieo mầm yêu thương cho xã hội.`,
    assignedClassIds: ['cls-9a'],
    isFavorite: false,
    updatedAt: '20/11/2026',
    version: 1,
  },
  {
    id: 'doc-05',
    title: 'Đề tổng hợp Tốt nghiệp THPT — So sánh hai đoạn trích văn xuôi hiện thực & "Sống chậm giữa kỷ nguyên số"',
    educationTier: 'THPT',
    grade: 12,
    levelCategory: 'Luyện thi Tốt nghiệp THPT',
    topicCategory: 'Tổng hợp',
    durationMinutes: 120,
    sourceType: 'pdf',
    fileName: 'De_Tong_Hop_THPT_So_Sanh_Van_Xuoi_2026.pdf',
    fileSize: 1840000,
    readingPassage: `Ngữ liệu A: Trích đoạn miêu tả ánh sáng cuối ngày trong một xóm nhỏ miền Trung sau cơn bão, nơi người dân san sẻ từng bó củi khô nhóm bếp.
Ngữ liệu B: Trích đoạn hồi ức của một người con xa quê nhớ về mùi khói rơm chiều cuối năm và dáng mẹ lặng lẽ bên hiên nhà.

Cả hai văn bản đều khắc họa vẻ đẹp tình người Việt Nam qua những chi tiết đời thường giàu sức lay động.`,
    promptContent: `PHẦN I. ĐỌC HIỂU (4,0 điểm)
Thực hiện các yêu cầu nhận biết chi tiết nghệ thuật, điểm nhìn và thông điệp chung của hai đoạn trích.

PHẦN II. VIẾT (6,0 điểm)
Câu 1 (2,0 điểm): Viết đoạn văn nghị luận (200 chữ) bàn về giá trị của việc "Sống chậm giữa kỷ nguyên số".
Câu 2 (4,0 điểm): Viết bài văn nghị luận (600 chữ) so sánh nét tương đồng và khác biệt trong cách thể hiện tình người qua hai đoạn trích văn xuôi trên.`,
    detailedOutline: `1. Đoạn NLXH 200 chữ: Sống chậm không phải là tụt hậu mà là sống có chủ đích, dành thời gian cho cảm xúc thật và tư duy sâu.
2. Bài NLVH so sánh 600 chữ:
   - Điểm tương đồng: Đều hướng về vẻ đẹp ấm áp của tình thân, tình làng nghĩa xóm; chọn chi tiết giàu sức gợi (ánh lửa, khói bếp).
   - Điểm khác biệt: Ngữ liệu A thiên về giọng trần thuật khách quan, giàu tính cộng đồng trong hoạn nạn; Ngữ liệu B đậm chất trữ tình hoài niệm, hướng nội qua ký ức cá nhân.
   - Đánh giá: Hai phong cách nghệ thuật bổ sung cho nhau, cùng khẳng định sức sống bền bỉ của nhân văn trong văn học Việt Nam.`,
    sampleEssay: `Hai đoạn trích văn xuôi tuy xuất phát từ hai bối cảnh và điểm nhìn khác nhau nhưng cùng gặp gỡ ở mạch nguồn nhân văn ấm áp về tình người Việt Nam. Nếu đoạn trích thứ nhất chạm tới trái tim người đọc bằng tinh thần tương thân tương ái của cả xóm nhỏ giữa gian khó sau bão, thì đoạn trích thứ hai lại lắng đọng qua nỗi nhớ quê hương tha thiết gắn với hình ảnh người mẹ và làn khói rơm chiều cuối năm. Sự kết hợp giữa bút pháp tả thực mộc mạc ở văn bản đầu và giọng văn trữ tình giàu nhạc điệu ở văn bản sau đã cho thấy: vẻ đẹp bền vững nhất của văn chương luôn bắt nguồn từ lòng yêu thương con người chân thành.`,
    assignedClassIds: ['cls-12a'],
    isFavorite: true,
    updatedAt: '29/11/2026',
    version: 1,
  },
  {
    id: 'doc-06',
    title: 'Bộ đề Nghị luận xã hội trọng tâm vào 10 — Chủ đề "Tự học và khát vọng cống hiến của thế hệ trẻ"',
    educationTier: 'THCS',
    grade: 9,
    levelCategory: 'Ôn thi vào 10',
    topicCategory: 'Nghị luận xã hội',
    durationMinutes: 90,
    sourceType: 'docx',
    fileName: 'Bo_De_NLXH_Tu_Hoc_Khat_Vong_Lop_9.docx',
    fileSize: 392000,
    readingPassage: `Đọc nhận định sau:

"Nhà trường trao cho ta chiếc chìa khóa đầu tiên, nhưng chính tinh thần tự học mới mở ra những cánh cửa tri thức suốt đời. Một người trẻ chỉ thực sự trưởng thành khi biết nối liền hành trình tự hoàn thiện bản thân với khát vọng tạo ra giá trị hữu ích cho cộng đồng."`,
    promptContent: `PHẦN I. ĐỌC HIỂU (3,0 điểm)
Câu 1 (1,0 điểm): Giải thích hình ảnh ẩn dụ "chiếc chìa khóa đầu tiên" và "những cánh cửa tri thức".
Câu 2 (2,0 điểm): Theo em, vì sao tinh thần tự học lại đặc biệt quan trọng trong thời đại trí tuệ nhân tạo phát triển mạnh mẽ hiện nay?

PHẦN II. NGHỊ LUẬN XÃ HỘI (7,0 điểm)
Viết bài văn nghị luận trình bày suy nghĩ của em về mối quan hệ giữa "Tinh thần tự học" và "Khát vọng cống hiến" đối với học sinh THCS hiện nay.`,
    detailedOutline: `1. Giải thích: Tự học là chủ động tìm tòi, chiếm lĩnh và vận dụng tri thức; Khát vọng cống hiến là mong muốn đem năng lực của mình đóng góp tích cực cho xã hội.
2. Phân tích mối quan hệ hai chiều:
   - Tự học là nền tảng để có đủ năng lực biến khát vọng cống hiến thành hiện thực.
   - Khát vọng cống hiến tạo ra động lực cao đẹp giúp việc tự học không trở nên vụ lợi hay nhàm chán.
3. Phản đề: Phê phán lối học thụ động, ỷ lại vào bài giải có sẵn hoặc lối sống ích kỷ, thờ ơ.
4. Liên hệ bản thân học sinh lớp 9 trước kỳ thi chuyển cấp.`,
    sampleEssay: `Mỗi bước tiến của xã hội đều in dấu bước chân của những người trẻ không ngừng học hỏi và khao khát cống hiến. Với học sinh đang đứng trước ngưỡng cửa chuyển cấp, tinh thần tự học và khát vọng cống hiến không phải hai khái niệm tách rời, mà là đôi cánh nâng bước hành trình trưởng thành. Tự học giúp ta chủ động làm chủ tri thức, rèn tư duy độc lập thay vì học vẹt hay phụ thuộc. Khi năng lực tự học được dẫn dắt bởi mong muốn đóng góp những điều tốt đẹp cho gia đình và cộng đồng, mỗi giờ đọc sách hay làm bài đều trở nên giàu ý nghĩa hơn.`,
    assignedClassIds: ['cls-9a', 'cls-10a'],
    isFavorite: false,
    updatedAt: '27/11/2026',
    version: 1,
  },
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: 'sub-01',
    studentId: 'st-06',
    documentId: 'doc-02',
    submittedAt: 'Hôm nay · 09:42',
    submissionType: 'image',
    essayText:
      'Ghi chú của học sinh Nguyễn Minh Khuê: Em viết tay ra giấy thi để luyện tốc độ và căn dòng chuẩn 120 phút. Nhờ cô xem giúp em phần chuyển ý giữa đoạn 2 và đoạn 3 ạ.',
    handwrittenImageUrl: '/src/assets/images/handwritten_essay_sample_1796196079578.jpg',
    timeSpentMinutes: 108,
    status: 'pending',
    selectedTags: [],
    teacherComment: '',
  },
  {
    id: 'sub-02',
    studentId: 'st-01',
    documentId: 'doc-01',
    submittedAt: 'Hôm nay · 08:15',
    submissionType: 'text',
    essayText: `Trong xã hội ngày nay khi mà công nghệ thông tin ngày càng phát triển rất nhanh chóng thì con người lại càng ít lắng nghe nhau hơn. Nhiều bạn trẻ bây giờ chỉ thích cầm điện thoại lướt mạng xã hội chứ không muốn nói chuyện với bố mẹ. Vì thế nên nghệ thuật lắng nghe có vai trò cực kỳ quan trọng trong cuộc sống.

Trước hết, lắng nghe là việc chúng ta chịu khó nghe người khác nói hết câu chuyện của họ bằng sự tôn trọng và thấu hiểu. Khi ở trong gia đình, nếu bố mẹ lắng nghe con cái thì bố mẹ sẽ hiểu áp lực học tập của con, còn con cái lắng nghe bố mẹ thì sẽ biết thương bố mẹ hơn. Thực tế em thấy có nhiều gia đình hay cãi nhau cũng chỉ vì ai cũng muốn nói phần đúng về mình mà không ai chịu nghe ai cả.

Trong mối quan hệ bạn bè ở trường lớp, việc biết lắng nghe giúp chúng ta có thêm những người bạn thật sự thân thiết. Khi bạn mình buồn mà mình chịu ngồi bên cạnh nghe bạn tâm sự thì bạn sẽ thấy nhẹ lòng đi rất nhiều. Tuy nhiên vẫn còn nhiều bạn hay ngắt lời người khác, hoặc vừa nghe vừa bấm điện thoại trông rất thiếu lịch sự và vô tâm.

Tóm lại thì lắng nghe là một kỹ năng rất cần thiết đối với tất cả mọi người. Là một học sinh lớp 9 đang chuẩn bị thi vào 10, em nghĩ bản thân mình cần phải tập lắng nghe thầy cô giảng bài kỹ hơn và biết lắng nghe bố mẹ nhiều hơn mỗi ngày để cuộc sống tốt đẹp hơn.`,
    timeSpentMinutes: 82,
    status: 'pending',
    selectedTags: [],
    teacherComment: '',
  },
  {
    id: 'sub-03',
    studentId: 'st-07',
    documentId: 'doc-02',
    submittedAt: 'Hôm qua · 21:18',
    submissionType: 'text',
    essayText: `Áp lực đồng trang lứa đang trở thành một cụm từ quen thuộc với thế hệ Gen Z. Mỗi lần mở mạng xã hội, ta dễ dàng bắt gặp hình ảnh bạn cùng tuổi đạt IELTS 8.0, giành học bổng du học hay khởi nghiệp thành công. Điều đó khiến không ít người trẻ cảm thấy hoang mang, tự ti và lo sợ mình đang bị bỏ lại phía sau.

Tuy nhiên, nếu nhìn ở góc độ tích cực, áp lực đồng trang lứa cũng giống như một tấm gương soi để ta tự hỏi mình đã thực sự nỗ lực hết sức chưa. Vấn đề không nằm ở việc bạn bè giỏi giang, mà nằm ở bản lĩnh đón nhận của chính chúng ta. Người trẻ có bản lĩnh sẽ không chạy theo thành công của người khác một cách mù quáng, mà biết phân tích xem đâu là giá trị phù hợp với năng lực và đam mê của bản thân.

Có một câu nói rất hay rằng mỗi loài hoa đều có mùa nở riêng. Thay vì ghen tị hay thu mình lại trong nỗi lo âu, chúng ta nên biến sự ngưỡng mộ thành động lực học hỏi phương pháp làm việc kỷ luật từ những người xung quanh. Khi kiên trì hoàn thiện mình từng bước nhỏ mỗi ngày, ta sẽ tìm thấy sự tự tin bền vững mà không một cuộc so sánh nào có thể lung lay.`,
    timeSpentMinutes: 96,
    status: 'pending',
    selectedTags: [],
    teacherComment: '',
  },
  {
    id: 'sub-04',
    studentId: 'st-02',
    documentId: 'doc-04',
    submittedAt: '27/11 · 19:50',
    submissionType: 'text',
    essayText: `Những hành động tử tế thầm lặng giống như những mạch nước ngầm nuôi dưỡng vẻ đẹp của xã hội. Không cần ồn ào hay ghi hình đăng lên mạng, một chiếc ô che vội cho người lạ dưới cơn mưa bất chợt hay việc nhặt giúp một mảnh rác trên sân trường đều thể hiện nhân cách đẹp. Sự tử tế khi xuất phát từ trái tim chân thành sẽ tự nhiên lan tỏa, khiến người nhận cảm thấy ấm áp và muốn tiếp tục trao đi yêu thương.`,
    timeSpentMinutes: 55,
    status: 'graded',
    score: 8.5,
    selectedTags: ['Diễn đạt giàu cảm xúc', 'Bố cục mạch lạc'],
    teacherComment:
      'Hoàng Nam viết rất mượt mà, hình ảnh so sánh "những mạch nước ngầm" ở câu mở đoạn giàu sức gợi. Em chỉ cần thêm 1 dẫn chứng thực tế cụ thể nữa là đoạn văn sẽ đạt điểm tối đa!',
  },
  {
    id: 'sub-05',
    studentId: 'st-12',
    documentId: 'doc-03',
    submittedAt: '26/11 · 20:10',
    submissionType: 'text',
    essayText: `Khổ thơ "Phố cũ chiều mưa" mang đến một nốt trầm đầy suy tư giữa nhịp sống hiện đại. Bằng thể thơ tự do phóng khoáng và phép đối lập tinh tế giữa "thành phố lớn thêm" với "lòng người chật hơn xưa", tác giả không chỉ gợi nỗi nhớ về miền ký ức êm đềm mà còn khẽ nhắc người đọc biết dừng lại để nâng niu những điều bình dị quanh mình.`,
    timeSpentMinutes: 64,
    status: 'graded',
    score: 8.75,
    selectedTags: ['Lập luận sắc bén', 'Diễn đạt giàu cảm xúc'],
    teacherComment:
      'Khánh Linh cảm thụ thơ rất tinh tế, nắm chắc đặc trưng thể thơ tự do và phân tích trúng phép tương phản. Giữ vững phong độ này em nhé!',
  },
];

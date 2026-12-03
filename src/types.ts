export type UserRole = 'teacher' | 'student';

export type NavTab =
  | 'dashboard'
  | 'library'
  | 'classes'
  | 'students'
  | 'grading';

export type EducationTier = 'THCS' | 'THPT';

export type LevelFilter =
  | 'Tất cả'
  | 'Lớp 6-9'
  | 'Ôn thi vào 10'
  | 'Lớp 10-12'
  | 'Luyện thi Tốt nghiệp THPT';

export type TopicFilter =
  | 'Tất cả'
  | 'Đọc hiểu văn bản'
  | 'Nghị luận xã hội'
  | 'Nghị luận văn học'
  | 'Kiến thức Tiếng Việt'
  | 'Tổng hợp';

export type AttendanceStatus = 'present' | 'excused' | 'unexcused' | 'late';

export interface LiteraryQuote {
  id: string;
  text: string;
  author: string;
  source: string;
}

export interface ClassGroup {
  id: string;
  name: string;
  level: EducationTier;
  grade: number;
  scheduleLabel: string;
  todayTime?: string;
  room: string;
  tuitionPerSession: number;
  sessionsThisMonth: number;
  description: string;
}

export interface ScorePoint {
  testName: string;
  date: string;
  score: number;
}

export interface Student {
  id: string;
  name: string;
  classId: string;
  grade: number;
  school: string;
  parentName: string;
  parentPhone: string;
  entryScore: number;
  targetScore: number;
  scoreHistory: ScorePoint[];
  sessionsAttendedMonth: number;
  sessionsExcusedMonth: number;
  sessionsUnexcusedMonth: number;
  sessionsLateMonth: number;
  tuitionPaid: boolean;
}

export interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
  note: string;
}

export interface AttachedFileMeta {
  name: string;
  size: number;
  type: 'pdf' | 'docx' | 'doc';
  url?: string;
  extractedText?: string;
}

export interface LiteratureDocument {
  id: string;
  title: string;
  educationTier: EducationTier;
  grade: number;
  levelCategory: Exclude<LevelFilter, 'Tất cả'>;
  topicCategory: Exclude<TopicFilter, 'Tất cả'>;
  durationMinutes: number;
  sourceType: 'text' | 'docx' | 'pdf';
  fileName?: string;
  fileSize?: number;
  pdfUrl?: string;
  readingPassage: string;
  promptContent: string;
  detailedOutline: string;
  sampleEssay: string;
  answerKeyFile?: AttachedFileMeta;
  assignedClassIds: string[];
  isFavorite: boolean;
  updatedAt: string;
  version: number;
}

export interface Submission {
  id: string;
  studentId: string;
  documentId: string;
  submittedAt: string;
  submissionType: 'text' | 'image';
  essayText: string;
  handwrittenImageUrl?: string;
  handwrittenImageBase64?: string;
  handwrittenMimeType?: string;
  timeSpentMinutes: number;
  status: 'pending' | 'graded';
  score?: number;
  selectedTags: string[];
  teacherComment: string;
}

export interface AiFeedbackSuggestion {
  suggestedScore: number;
  strengths: string[];
  expressionErrors: Array<{
    excerpt: string;
    issue: string;
    suggestion: string;
  }>;
  recommendedTags: string[];
  encouragingComment: string;
}

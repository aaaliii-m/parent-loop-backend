export type UserRole = 'parent' | 'teacher' | 'admin';

export interface User {
  _id: string;
  role: UserRole;
  email: string;
  name: string;
  locale: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Student {
  _id: string;
  schoolId: string;
  classId: string;
  firstName: string;
  lastName: string;
  dob: Date;
  guardianIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Class {
  _id: string;
  schoolId: string;
  name: string;
  teacherId: string;
  studentIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Homework {
  _id: string;
  classId: string;
  title: string;
  instructions: string;
  dueAt: Date;
  attachments: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type HomeworkStatus = 'assigned' | 'done_at_home' | 'submitted_in_class';

export interface HomeworkStatusEntry {
  _id: string;
  hwId: string;
  studentId: string;
  status: HomeworkStatus;
  updatedAt: Date;
}

export interface Assessment {
  _id: string;
  classId: string;
  title: string;
  date: Date;
  max: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Grade {
  _id: string;
  assessmentId: string;
  studentId: string;
  score: number;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface Attendance {
  _id: string;
  classId: string;
  studentId: string;
  date: string; // YYYY-MM-DD format
  status: AttendanceStatus;
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MessageTopic = 'homework' | 'behavior' | 'logistics';

export interface Message {
  _id: string;
  threadId: string;
  topic: MessageTopic;
  from: string;
  to: string[];
  body: string;
  attachments: string[];
  createdAt: Date;
  updatedAt: Date;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Request types
export interface CreateUserRequest {
  role: UserRole;
  email: string;
  name: string;
  locale?: string;
}

export interface CreateStudentRequest {
  schoolId: string;
  classId: string;
  firstName: string;
  lastName: string;
  dob: string;
  guardianIds: string[];
}

export interface CreateHomeworkRequest {
  classId: string;
  title: string;
  instructions: string;
  dueAt: string;
  attachments?: string[];
}

export interface UpdateHomeworkStatusRequest {
  status: HomeworkStatus;
}

export interface CreateAssessmentRequest {
  classId: string;
  title: string;
  date: string;
  max: number;
}

export interface CreateGradeRequest {
  assessmentId: string;
  studentId: string;
  score: number;
  comment?: string;
}

export interface CreateAttendanceRequest {
  classId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  reason?: string;
}

export interface CreateMessageRequest {
  threadId: string;
  topic: MessageTopic;
  to: string[];
  body: string;
  attachments?: string[];
} 
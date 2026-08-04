export interface PagedResponsee<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}
export enum EnrollmentStatus {
  Pending,
  Approved,
  Rejected,
}
export interface Enrollment {
  id: number;
  studentId: number;
  studentName: string;
  courseId: number;
  courseTitle: string;
  status: EnrollmentStatus;
  enrolledAt: Date;
}

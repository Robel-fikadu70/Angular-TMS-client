export interface Enrollment {
    id: string;
    studentId: number;
    studetName: string;
    courseId: number;
    courseName: string;
    status: 'Pending'| 'Approved' | 'Rejected';
    enrolledAt: string;
}
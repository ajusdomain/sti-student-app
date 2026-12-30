import axios from 'axios';
import { GOOGLE_DATA_API } from './config';
import { StudentData } from '@/types/student';

export const fetchStudentData = async (
  studentId: string,
  rollNo: string
): Promise<StudentData> => {
  try {
    const response = await axios.get<StudentData>(
      `${GOOGLE_DATA_API}?student=${encodeURIComponent(studentId)}&roll=${encodeURIComponent(rollNo)}`
    );

    if ((response.data as any).error) {
      throw new Error((response.data as any).error);
    }

    return response.data;
  } catch (error: any) {
    console.error('Error fetching student data:', error);
    throw new Error(
      error?.message || 'Failed to fetch student data. Please try again.'
    );
  }
};

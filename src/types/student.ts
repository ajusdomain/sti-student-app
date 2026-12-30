export interface ContentItem {
  id: string;
  language: string;
  subject: string;
  grade: string;
  exam: string;
  year: string;
  type: string;
  url: string;
}

export interface StudentProfile {
  id: string;
  name?: string;
  rollNo: string;
}

export interface StudentSelection {
  language: string;
  subject: string;
  grade: string;
  exam: string;
  itemId: string;
}

export interface StudentData {
  student?: {
    id: string;
    name?: string;
    rollNo: string;
  };
  items: ContentItem[];
}

export interface StudentContextType {
  profile: StudentProfile | null;
  data: StudentData | null;
  selection: StudentSelection;
  setProfile: (profile: StudentProfile) => void;
  setData: (data: StudentData) => void;
  updateSelection: (selection: Partial<StudentSelection>) => void;
  logout: () => void;
}

export type CurriculumId = 'zimsec' | 'cambridge';

export type Qualification = {
  id: string;
  curriculumId: CurriculumId;
  name: string;
  shortName: string;
  description: string;
};

export type Curriculum = {
  id: CurriculumId;
  name: string;
  shortName: string;
  description: string;
  accent: 'gold' | 'green';
};

export type StudySubject = {
  id: string;
  curriculumId: CurriculumId;
  qualificationId: string;
  name: string;
  shortName?: string;
  category: 'Sciences' | 'Commerce' | 'Humanities' | 'Languages' | 'Technical' | 'Arts';
};

export const CURRICULA: Curriculum[] = [
  {
    id: 'zimsec',
    name: 'ZIMSEC',
    shortName: 'ZIMSEC',
    description: 'Zimbabwe School Examinations Council — O-Level and A-Level pathways.',
    accent: 'gold',
  },
  {
    id: 'cambridge',
    name: 'Cambridge International',
    shortName: 'Cambridge',
    description: 'Cambridge IGCSE, AS Level and A Level pathways.',
    accent: 'green',
  },
];

export const QUALIFICATIONS: Qualification[] = [
  {
    id: 'zimsec-o-level',
    curriculumId: 'zimsec',
    name: 'ZIMSEC O-Level',
    shortName: 'O-Level',
    description: 'Lower secondary qualification, typically Form 1–4.',
  },
  {
    id: 'zimsec-a-level',
    curriculumId: 'zimsec',
    name: 'ZIMSEC A-Level',
    shortName: 'A-Level',
    description: 'Upper secondary qualification, typically Lower and Upper Sixth.',
  },
  {
    id: 'cambridge-igcse',
    curriculumId: 'cambridge',
    name: 'Cambridge IGCSE',
    shortName: 'IGCSE',
    description: 'International lower secondary programme.',
  },
  {
    id: 'cambridge-as-level',
    curriculumId: 'cambridge',
    name: 'Cambridge AS Level',
    shortName: 'AS Level',
    description: 'First half of the Cambridge A Level programme.',
  },
  {
    id: 'cambridge-a-level',
    curriculumId: 'cambridge',
    name: 'Cambridge A Level',
    shortName: 'A Level',
    description: 'Full Cambridge advanced-level programme.',
  },
];

const subject = (
  id: string,
  curriculumId: CurriculumId,
  qualificationId: string,
  name: string,
  category: StudySubject['category'],
  shortName?: string,
): StudySubject => ({ id, curriculumId, qualificationId, name, category, shortName });

export const STUDY_SUBJECTS: StudySubject[] = [
  subject('zimsec-o-maths', 'zimsec', 'zimsec-o-level', 'Mathematics', 'Sciences'),
  subject('zimsec-o-english', 'zimsec', 'zimsec-o-level', 'English Language', 'Languages'),
  subject('zimsec-o-combined-science', 'zimsec', 'zimsec-o-level', 'Combined Science', 'Sciences'),
  subject('zimsec-o-biology', 'zimsec', 'zimsec-o-level', 'Biology', 'Sciences'),
  subject('zimsec-o-chemistry', 'zimsec', 'zimsec-o-level', 'Chemistry', 'Sciences'),
  subject('zimsec-o-physics', 'zimsec', 'zimsec-o-level', 'Physics', 'Sciences'),
  subject('zimsec-o-history', 'zimsec', 'zimsec-o-level', 'History', 'Humanities'),
  subject('zimsec-o-geography', 'zimsec', 'zimsec-o-level', 'Geography', 'Humanities'),
  subject('zimsec-o-shona', 'zimsec', 'zimsec-o-level', 'Shona', 'Languages'),
  subject('zimsec-o-ndebele', 'zimsec', 'zimsec-o-level', 'Ndebele', 'Languages'),
  subject('zimsec-o-commerce', 'zimsec', 'zimsec-o-level', 'Commerce', 'Commerce'),
  subject('zimsec-o-accounts', 'zimsec', 'zimsec-o-level', 'Principles of Accounts', 'Commerce'),
  subject('zimsec-o-economics', 'zimsec', 'zimsec-o-level', 'Economics', 'Commerce'),
  subject('zimsec-o-computer-science', 'zimsec', 'zimsec-o-level', 'Computer Science', 'Technical'),
  subject('zimsec-o-agriculture', 'zimsec', 'zimsec-o-level', 'Agriculture', 'Sciences'),
  subject('zimsec-o-literature', 'zimsec', 'zimsec-o-level', 'Literature in English', 'Humanities'),

  subject('zimsec-a-maths', 'zimsec', 'zimsec-a-level', 'Mathematics', 'Sciences'),
  subject('zimsec-a-pure-maths', 'zimsec', 'zimsec-a-level', 'Pure Mathematics', 'Sciences'),
  subject('zimsec-a-statistics', 'zimsec', 'zimsec-a-level', 'Statistics', 'Sciences'),
  subject('zimsec-a-biology', 'zimsec', 'zimsec-a-level', 'Biology', 'Sciences'),
  subject('zimsec-a-chemistry', 'zimsec', 'zimsec-a-level', 'Chemistry', 'Sciences'),
  subject('zimsec-a-physics', 'zimsec', 'zimsec-a-level', 'Physics', 'Sciences'),
  subject('zimsec-a-geography', 'zimsec', 'zimsec-a-level', 'Geography', 'Humanities'),
  subject('zimsec-a-history', 'zimsec', 'zimsec-a-level', 'History', 'Humanities'),
  subject('zimsec-a-economics', 'zimsec', 'zimsec-a-level', 'Economics', 'Commerce'),
  subject('zimsec-a-business', 'zimsec', 'zimsec-a-level', 'Business Studies', 'Commerce'),
  subject('zimsec-a-accounting', 'zimsec', 'zimsec-a-level', 'Accounting', 'Commerce'),
  subject('zimsec-a-literature', 'zimsec', 'zimsec-a-level', 'Literature in English', 'Humanities'),
  subject('zimsec-a-shona', 'zimsec', 'zimsec-a-level', 'Shona', 'Languages'),
  subject('zimsec-a-ndebele', 'zimsec', 'zimsec-a-level', 'Ndebele', 'Languages'),
  subject('zimsec-a-computer-science', 'zimsec', 'zimsec-a-level', 'Computer Science', 'Technical'),

  subject('cambridge-igcse-maths', 'cambridge', 'cambridge-igcse', 'Mathematics', 'Sciences'),
  subject('cambridge-igcse-additional-maths', 'cambridge', 'cambridge-igcse', 'Additional Mathematics', 'Sciences'),
  subject('cambridge-igcse-english', 'cambridge', 'cambridge-igcse', 'English Language', 'Languages'),
  subject('cambridge-igcse-biology', 'cambridge', 'cambridge-igcse', 'Biology', 'Sciences'),
  subject('cambridge-igcse-chemistry', 'cambridge', 'cambridge-igcse', 'Chemistry', 'Sciences'),
  subject('cambridge-igcse-physics', 'cambridge', 'cambridge-igcse', 'Physics', 'Sciences'),
  subject('cambridge-igcse-ict', 'cambridge', 'cambridge-igcse', 'Information & Communication Technology', 'Technical'),
  subject('cambridge-igcse-computer-science', 'cambridge', 'cambridge-igcse', 'Computer Science', 'Technical'),
  subject('cambridge-igcse-business', 'cambridge', 'cambridge-igcse', 'Business Studies', 'Commerce'),
  subject('cambridge-igcse-economics', 'cambridge', 'cambridge-igcse', 'Economics', 'Commerce'),
  subject('cambridge-igcse-geography', 'cambridge', 'cambridge-igcse', 'Geography', 'Humanities'),
  subject('cambridge-igcse-history', 'cambridge', 'cambridge-igcse', 'History', 'Humanities'),
  subject('cambridge-igcse-literature', 'cambridge', 'cambridge-igcse', 'Literature in English', 'Humanities'),
  subject('cambridge-igcse-art', 'cambridge', 'cambridge-igcse', 'Art & Design', 'Arts'),
  subject('cambridge-igcse-music', 'cambridge', 'cambridge-igcse', 'Music', 'Arts'),
  subject('cambridge-igcse-agriculture', 'cambridge', 'cambridge-igcse', 'Agriculture', 'Sciences'),

  subject('cambridge-as-maths', 'cambridge', 'cambridge-as-level', 'Mathematics', 'Sciences'),
  subject('cambridge-as-further-maths', 'cambridge', 'cambridge-as-level', 'Further Mathematics', 'Sciences'),
  subject('cambridge-as-biology', 'cambridge', 'cambridge-as-level', 'Biology', 'Sciences'),
  subject('cambridge-as-chemistry', 'cambridge', 'cambridge-as-level', 'Chemistry', 'Sciences'),
  subject('cambridge-as-physics', 'cambridge', 'cambridge-as-level', 'Physics', 'Sciences'),
  subject('cambridge-as-economics', 'cambridge', 'cambridge-as-level', 'Economics', 'Commerce'),
  subject('cambridge-as-business', 'cambridge', 'cambridge-as-level', 'Business', 'Commerce'),
  subject('cambridge-as-accounting', 'cambridge', 'cambridge-as-level', 'Accounting', 'Commerce'),
  subject('cambridge-as-computer-science', 'cambridge', 'cambridge-as-level', 'Computer Science', 'Technical'),
  subject('cambridge-as-geography', 'cambridge', 'cambridge-as-level', 'Geography', 'Humanities'),
  subject('cambridge-as-history', 'cambridge', 'cambridge-as-level', 'History', 'Humanities'),
  subject('cambridge-as-literature', 'cambridge', 'cambridge-as-level', 'Literature in English', 'Humanities'),
  subject('cambridge-as-psychology', 'cambridge', 'cambridge-as-level', 'Psychology', 'Humanities'),
  subject('cambridge-as-sociology', 'cambridge', 'cambridge-as-level', 'Sociology', 'Humanities'),

  subject('cambridge-a-maths', 'cambridge', 'cambridge-a-level', 'Mathematics', 'Sciences'),
  subject('cambridge-a-biology', 'cambridge', 'cambridge-a-level', 'Biology', 'Sciences'),
  subject('cambridge-a-chemistry', 'cambridge', 'cambridge-a-level', 'Chemistry', 'Sciences'),
  subject('cambridge-a-physics', 'cambridge', 'cambridge-a-level', 'Physics', 'Sciences'),
  subject('cambridge-a-economics', 'cambridge', 'cambridge-a-level', 'Economics', 'Commerce'),
  subject('cambridge-a-business', 'cambridge', 'cambridge-a-level', 'Business', 'Commerce'),
  subject('cambridge-a-accounting', 'cambridge', 'cambridge-a-level', 'Accounting', 'Commerce'),
  subject('cambridge-a-computer-science', 'cambridge', 'cambridge-a-level', 'Computer Science', 'Technical'),
  subject('cambridge-a-geography', 'cambridge', 'cambridge-a-level', 'Geography', 'Humanities'),
  subject('cambridge-a-history', 'cambridge', 'cambridge-a-level', 'History', 'Humanities'),
  subject('cambridge-a-literature', 'cambridge', 'cambridge-a-level', 'Literature in English', 'Humanities'),
  subject('cambridge-a-psychology', 'cambridge', 'cambridge-a-level', 'Psychology', 'Humanities'),
];

export const POPULAR_SUBJECT_IDS = [
  'zimsec-o-maths',
  'zimsec-o-combined-science',
  'zimsec-o-english',
  'zimsec-a-maths',
  'cambridge-igcse-maths',
  'cambridge-as-biology',
];

export function getCurriculum(id: string) {
  return CURRICULA.find((entry) => entry.id === id);
}

export function getQualification(id: string) {
  return QUALIFICATIONS.find((entry) => entry.id === id);
}

export function getSubject(id: string) {
  return STUDY_SUBJECTS.find((entry) => entry.id === id);
}

export function getSubjectsFor(curriculumId?: CurriculumId, qualificationId?: string) {
  return STUDY_SUBJECTS.filter(
    (entry) =>
      (!curriculumId || entry.curriculumId === curriculumId) &&
      (!qualificationId || entry.qualificationId === qualificationId),
  );
}

export function getQualificationsFor(curriculumId: CurriculumId) {
  return QUALIFICATIONS.filter((entry) => entry.curriculumId === curriculumId);
}

import { http } from '@education/request';

export type Difficulty = 'BASIC' | 'IMPROVE' | 'TRICKY';
export type CardStatus = 'KNOWN' | 'FUZZY' | 'UNKNOWN';

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface StudyUnit {
  id: number;
  subject: string;
  textbookVersion: string;
  semester: string;
  unitNo: number;
  title: string;
  isCurrent: boolean;
  sortOrder: number;
  status: number;
  vocabularyCount: number;
}

export interface UnitQuery {
  page?: number;
  pageSize?: number;
  subject?: string;
  semester?: string;
  keyword?: string;
}

export interface StudentUnitQuery {
  subject?: string;
}

export interface UnitSavePayload {
  subject: string;
  textbookVersion: string;
  semester: string;
  unitNo: number;
  title: string;
  isCurrent: boolean;
  sortOrder?: number;
  status?: number;
}

export interface StudentUnit {
  id: number;
  subject: string;
  textbookVersion: string;
  semester: string;
  unitNo: number;
  title: string;
  isCurrent: boolean;
  vocabularyCount: number;
  studiedCount: number;
  masteredCount: number;
}

export interface Vocabulary {
  id: number;
  unitId: number;
  word: string;
  phonetic: string | null;
  partOfSpeech: string | null;
  meaning: string;
  example: string | null;
  collocation: string | null;
  difficulty: Difficulty;
  audioUrl: string | null;
  sortOrder: number;
}

export interface VocabularyQuery {
  unitId?: number;
  keyword?: string;
  page?: number;
  pageSize?: number;
}

export interface VocabularySavePayload {
  unitId: number;
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  meaning: string;
  example?: string;
  collocation?: string;
  difficulty?: Difficulty;
  audioUrl?: string;
  sortOrder?: number;
}

export interface ImportError {
  row: number;
  message: string;
}

export interface VocabularyImportResult {
  successCount: number;
  failedCount: number;
  errors: ImportError[];
}

export interface StudentVocabulary extends Vocabulary {
  mastery: number;
  cardStatus: CardStatus | null;
  dictationCorrectCount: number;
  dictationWrongCount: number;
  lastStudyAt: string | null;
}

export interface LearningState {
  vocabularyId: number;
  mastery: number;
  cardStatus: CardStatus | null;
  dictationCorrectCount: number;
  dictationWrongCount: number;
  lastStudyAt: string | null;
}

export interface DictationResult {
  correct: boolean;
  correctAnswer: string;
  mastery: number;
  dictationCorrectCount: number;
  dictationWrongCount: number;
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  BASIC: '基础',
  IMPROVE: '提高',
  TRICKY: '易错',
};

export const MASTERY_LABELS: Record<number, string> = {
  0: '未学',
  1: '认识',
  2: '会拼',
  3: '会用',
};

export const CARD_STATUS_LABELS: Record<CardStatus, string> = {
  KNOWN: '认识',
  FUZZY: '模糊',
  UNKNOWN: '不认识',
};

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export function fetchUnits(query: UnitQuery = {}): Promise<PageResult<StudyUnit>> {
  return http.get<PageResult<StudyUnit>>(`/admin/units${buildQuery({ ...query })}`);
}

export function createUnit(payload: UnitSavePayload): Promise<StudyUnit> {
  return http.post<StudyUnit>('/admin/units', payload);
}

export function updateUnit(id: number, payload: UnitSavePayload): Promise<StudyUnit> {
  return http.put<StudyUnit>(`/admin/units/${id}`, payload);
}

export function deleteUnit(id: number): Promise<void> {
  return http.delete<void>(`/admin/units/${id}`);
}

export function fetchVocabularies(query: VocabularyQuery = {}): Promise<PageResult<Vocabulary>> {
  return http.get<PageResult<Vocabulary>>(`/admin/vocabularies${buildQuery({ ...query })}`);
}

export function createVocabulary(payload: VocabularySavePayload): Promise<Vocabulary> {
  return http.post<Vocabulary>('/admin/vocabularies', payload);
}

export function updateVocabulary(id: number, payload: VocabularySavePayload): Promise<Vocabulary> {
  return http.put<Vocabulary>(`/admin/vocabularies/${id}`, payload);
}

export function deleteVocabulary(id: number): Promise<void> {
  return http.delete<void>(`/admin/vocabularies/${id}`);
}

export function downloadVocabularyTemplate(): Promise<Blob> {
  return http.get<Blob>('/admin/vocabularies/import-template', { responseType: 'blob' });
}

export function importVocabularies(unitId: number, file: File): Promise<VocabularyImportResult> {
  const formData = new FormData();
  formData.append('file', file);
  return http.post<VocabularyImportResult>(`/admin/vocabularies/import?unitId=${unitId}`, formData);
}

export function fetchStudentUnits(query: StudentUnitQuery = {}): Promise<StudentUnit[]> {
  return http.get<StudentUnit[]>(`/student/units${buildQuery({ subject: query.subject })}`);
}

export function fetchStudentUnitVocabularies(unitId: number): Promise<StudentVocabulary[]> {
  return http.get<StudentVocabulary[]>(`/student/units/${unitId}/vocabularies`);
}

export function submitCardStudy(
  vocabularyId: number,
  cardStatus: CardStatus,
): Promise<LearningState> {
  return http.post<LearningState>(`/student/vocabularies/${vocabularyId}/card`, { cardStatus });
}

export function submitDictation(vocabularyId: number, answer: string): Promise<DictationResult> {
  return http.post<DictationResult>(`/student/vocabularies/${vocabularyId}/dictation`, { answer });
}

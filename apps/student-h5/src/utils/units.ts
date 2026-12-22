import type { StudentUnit } from '@education/api';
import { findSubjectByLabel, type SubjectConfig } from '@education/common';

/**
 * 返回当前学习单元：优先 isCurrent，其次列表首个；无单元返回 undefined。
 */
export function getCurrentUnit(units: StudentUnit[]): StudentUnit | undefined {
  return units.find((unit) => unit.isCurrent) ?? units[0];
}

/**
 * 按单元所属学科中文名反查学科配置，用于拼接学科路由 key。
 */
export function getUnitSubject(unit: StudentUnit | undefined): SubjectConfig | undefined {
  if (!unit) return undefined;
  return findSubjectByLabel(unit.subject);
}

/**
 * 统一单元标题格式：第 N 单元 · 标题。
 */
export function formatUnitTitle(unit: Pick<StudentUnit, 'unitNo' | 'title'>): string {
  return `第 ${unit.unitNo} 单元 · ${unit.title}`;
}

/**
 * 计算英语学习进度百分比（0-100 取整），无单词返回 0。
 */
export function calcStudiedPercent(
  unit: Pick<StudentUnit, 'vocabularyCount' | 'studiedCount'>,
): number {
  if (unit.vocabularyCount <= 0) return 0;
  return Math.round((unit.studiedCount / unit.vocabularyCount) * 100);
}

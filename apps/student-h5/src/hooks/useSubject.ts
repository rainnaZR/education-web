import { useOutletContext } from 'react-router';
import type { SubjectConfig } from '@education/common';

/**
 * 在 SubjectGate 的子路由中读取当前学科配置。
 */
export function useSubject(): SubjectConfig {
  return useOutletContext<SubjectConfig>();
}

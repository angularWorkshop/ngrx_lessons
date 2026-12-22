export type MaterialKind = 'pdf' | 'video' | 'link';

/**
 * Материал урока в редакторе курса: слайды, запись, ссылка на статью.
 *
 * Этот файл менять не нужно.
 */
export interface Material {
  id: number;
  title: string;
  kind: MaterialKind;
}

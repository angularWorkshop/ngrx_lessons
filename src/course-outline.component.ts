import { Component, inject } from '@angular/core';

import { CourseEditorStore } from './course-editor-store';

/**
 * Структура курса в редакторе.
 *
 * TODO: покажи под каждым разделом его уроки (<li> в <ol>), в заголовке раздела — число уроков в скобках,
 * добавь кнопку Remove section и строку итогов <p data-testid="totals">Sections: N · Lessons: M</p>.
 */
@Component({
  selector: 'app-course-outline',
  template: `
    @for (section of store.outline(); track section.id) {
      <section data-testid="section">
        <h2>{{ section.title }}</h2>
      </section>
    }
  `,
})
export class CourseOutlineComponent {
  protected readonly store = inject(CourseEditorStore);
}

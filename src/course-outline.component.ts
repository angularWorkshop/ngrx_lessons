import { Component, inject } from '@angular/core';

import { CourseEditorStore } from './course-editor-store';

@Component({
  selector: 'app-course-outline',
  template: `
    @for (section of store.outline(); track section.id) {
      <section data-testid="section">
        <h2>{{ section.title }} ({{ section.lessons.length }})</h2>
        <button type="button" (click)="store.removeSection(section.id)">Remove section</button>
        <ol>
          @for (lesson of section.lessons; track lesson.id) {
            <li>{{ lesson.title }}</li>
          }
        </ol>
      </section>
    }
    <p data-testid="totals">Sections: {{ store.sectionIds().length }} · Lessons: {{ store.lessonIds().length }}</p>
  `,
})
export class CourseOutlineComponent {
  protected readonly store = inject(CourseEditorStore);
}

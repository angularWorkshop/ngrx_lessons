import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { QuizStore } from './quiz-store';

/**
 * Редактор теста. OnPush: шаблон перерисовывается, только когда сигнал из стора сообщил об изменении.
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-quiz-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 data-testid="title">{{ store.title() }}</h2>
    @for (question of store.questions(); track question.id) {
      <section data-testid="question">
        <h3>{{ question.text }}</h3>
        <ul>
          @for (answer of question.answers; track answer.id) {
            <li [class.correct]="answer.correct">{{ answer.text }}</li>
          }
        </ul>
      </section>
    }
    <p data-testid="invalid">Questions without one correct answer: {{ store.invalidCount() }}</p>
  `,
})
export class QuizEditorComponent {
  protected readonly store = inject(QuizStore);
}

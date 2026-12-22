import type { CanDeactivateFn } from '@angular/router';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const LEAVE_MESSAGE = 'You have unsaved changes. Leave the page?';

/**
 * TODO: guard всегда отпускает со страницы. Если у компонента есть несохранённые изменения,
 * спроси пользователя через ConfirmService (./lesson-text) с текстом LEAVE_MESSAGE.
 */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = () => true;

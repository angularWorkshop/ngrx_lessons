import { inject } from '@angular/core';
import type { CanDeactivateFn } from '@angular/router';

import { ConfirmService } from './lesson-text';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const LEAVE_MESSAGE = 'You have unsaved changes. Leave the page?';

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  component.hasUnsavedChanges() ? inject(ConfirmService).ask(LEAVE_MESSAGE) : true;

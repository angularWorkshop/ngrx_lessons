import { Component, inject } from '@angular/core';

import { EnrollmentStore } from './enrollment-store';

@Component({
  selector: 'app-header',
  template: `<p data-testid="my-courses">My courses: {{ enrollment.count() }}</p>`,
})
export class HeaderComponent {
  protected readonly enrollment = inject(EnrollmentStore);
}

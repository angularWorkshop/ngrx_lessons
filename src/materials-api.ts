import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import type { Material } from './materials.models';

/**
 * API материалов урока. Сервера в StackBlitz нет, ответ собирается здесь же с задержкой как у сети.
 * В тестах вместо него ненастоящий API: тест сам решает, когда и чем ответит каждый запрос.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class MaterialsApi {
  load(): Observable<Material[]> {
    return of<Material[]>([
      { id: 1, title: 'Intro slides', kind: 'pdf' },
      { id: 2, title: 'Lecture recording', kind: 'video' },
      { id: 3, title: 'Further reading', kind: 'link' },
    ]).pipe(delay(400));
  }

  delete(_id: number): Observable<void> {
    return of(undefined).pipe(delay(800));
  }
}

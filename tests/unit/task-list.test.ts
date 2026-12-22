import { isWritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { Task } from '../../src/task';
import { TaskListComponent } from '../../src/task-list.component';
import { TaskSummaryComponent } from '../../src/task-summary.component';

function renderList() {
  const fixture = TestBed.createComponent(TaskListComponent);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const list = fixture.componentInstance;
  const titles = () => [...el.querySelectorAll('[data-testid="task"]')].map((li) => li.textContent?.trim());
  const text = (testId: string) => el.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? null;
  const act = (change: () => void) => {
    change();
    fixture.detectChanges();
  };
  const click = (testId: string) => act(() => (el.querySelector(`[data-testid="${testId}"]`) as HTMLElement).click());
  return { fixture, el, list, titles, text, act, click };
}

describe('TaskListComponent: the list follows the tasks and the filter', () => {
  it('shows every task at start and only active ones after the Active button', () => {
    const { titles, click } = renderList();
    expect(titles()).toEqual(['Record the intro video', 'Write lesson 3 theory', 'Review student questions', 'Publish the course page']);
    click('filter-active');
    expect(titles()).toEqual(['Write lesson 3 theory', 'Review student questions']);
  });

  it('a task toggled under the Active filter leaves the list at once', () => {
    const { list, titles, click, act } = renderList();
    click('filter-active');
    act(() => list.toggle(2));
    expect(titles()).toEqual(['Review student questions']);
  });

  it('a new task is active: it is not shown under Done, but is shown under Active', () => {
    const { list, titles, click, act } = renderList();
    click('filter-done');
    act(() => list.add('Plan the next sprint'));
    expect(titles()).toEqual(['Record the intro video', 'Publish the course page']);
    click('filter-active');
    expect(titles()).toEqual(['Write lesson 3 theory', 'Review student questions', 'Plan the next sprint']);
  });

  it('add trims the title, gives the next id and ignores an empty title', () => {
    const { list, act } = renderList();
    act(() => list.add('  Plan the next sprint '));
    act(() => list.add('   '));
    expect(list.tasks()).toHaveLength(5);
    expect(list.tasks().at(-1)).toEqual({ id: 5, title: 'Plan the next sprint', done: false });
  });

  it('a renamed or removed task changes in the list under any filter', () => {
    const { list, titles, click, act } = renderList();
    click('filter-done');
    act(() => list.rename(1, 'Record the trailer'));
    expect(titles()).toEqual(['Record the trailer', 'Publish the course page']);
    act(() => list.remove(4));
    expect(titles()).toEqual(['Record the trailer']);
  });
});

describe('TaskListComponent: the selected task', () => {
  it('the details show the selected task and follow a rename and a toggle', () => {
    const { el, list, text, act } = renderList();
    act(() => (el.querySelectorAll('[data-testid="task"]')[1] as HTMLElement).click());
    expect(text('details')).toBe('Write lesson 3 theory (active)');
    act(() => list.rename(2, 'Write lesson 4 theory'));
    act(() => list.toggle(2));
    expect(text('details')).toBe('Write lesson 4 theory (done)');
  });

  it('removing the selected task hides the details', () => {
    const { list, text, act } = renderList();
    act(() => list.select(3));
    act(() => list.remove(3));
    expect(list.selectedTask()).toBeNull();
    expect(text('details')).toBeNull();
  });
});

describe('TaskListComponent: derived values are computed, not stored', () => {
  it('visibleTasks and selectedTask cannot be written from outside', () => {
    const { list } = renderList();
    expect(isWritableSignal(list.tasks)).toBe(true);
    expect(isWritableSignal(list.visibleTasks)).toBe(false);
    expect(isWritableSignal(list.selectedTask)).toBe(false);
  });

  it('visibleTasks keeps the same array until a source changes', () => {
    const { list, act } = renderList();
    act(() => list.setFilter('active'));
    const before = list.visibleTasks();
    act(() => list.select(2));
    expect(list.visibleTasks()).toBe(before);
    act(() => list.toggle(3));
    expect(list.visibleTasks()).not.toBe(before);
    expect(list.visibleTasks().map((task) => task.id)).toEqual([2]);
  });
});

describe('TaskSummaryComponent', () => {
  const task = (id: number, done: boolean): Task => ({ id, title: `Task ${id}`, done });

  function renderSummary(tasks: Task[]) {
    const fixture = TestBed.createComponent(TaskSummaryComponent);
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const text = (testId: string) => el.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? null;
    const setTasks = (next: Task[]) => {
      fixture.componentRef.setInput('tasks', next);
      fixture.detectChanges();
    };
    return { text, setTasks };
  }

  it('counts done tasks and follows a new input value', () => {
    const { text, setTasks } = renderSummary([task(1, true), task(2, false), task(3, false)]);
    expect(text('summary')).toBe('1 of 3 done');
    setTasks([task(1, true), task(2, true), task(3, false), task(4, false)]);
    expect(text('summary')).toBe('2 of 4 done');
  });

  it('shows All done only when every task is done, and No tasks for an empty list', () => {
    const { text, setTasks } = renderSummary([task(1, true), task(2, false)]);
    expect(text('all-done')).toBeNull();
    setTasks([task(1, true), task(2, true)]);
    expect(text('all-done')).toBe('All done');
    setTasks([]);
    expect(text('summary')).toBe('No tasks');
    expect(text('all-done')).toBeNull();
  });

  it('inside the list the summary follows a toggle', () => {
    const { list, text, act } = renderList();
    expect(text('summary')).toBe('2 of 4 done');
    act(() => list.toggle(2));
    act(() => list.toggle(3));
    expect(text('summary')).toBe('4 of 4 done');
    expect(text('all-done')).toBe('All done');
  });
});

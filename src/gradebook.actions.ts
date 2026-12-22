export class SelectGroup {
  static readonly type = '[Gradebook] Select Group';
  constructor(readonly groupId: number) {}
}

export class ClearGroup {
  static readonly type = '[Gradebook] Clear Group';
}

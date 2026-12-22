export class LoadCatalog {
  static readonly type = '[Catalog] Load';
}

export class AddToCart {
  static readonly type = '[Cart] Add';
  constructor(readonly productId: number) {}
}

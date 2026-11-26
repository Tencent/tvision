export class IdManager {
  static count = 1;
  id: string;
  constructor() {
    this.id = `${IdManager.count}`;
  }
  public getId() {
    return this.id;
  }
}


interface DateItem {
  msg?: string | number;
  count: number; // 数量
  time: number; // 时间长度
  speed?: number; // 每秒钟count的增长
}
/**
 * 记录一段时间内的计数
 */
export default class ChartPerformance {
  count = 0;
  data: DateItem[] = [];
  // 计数+1
  public add() {
    this.count = this.count + 1;
  }

  /**
   * 开始打点
   */
  public record(msg?: string | number) {
    // 当前时间戳
    const now = new Date().getTime();
    let speed ;
    if (this.data.length > 0) {
      const last = this.data[this.data.length - 1];
      // 距上次增加的量
      const added = this.count -  last.count;
      // 经过了好几秒
      const time = (now - last.time) / 1000;
      // 平均每秒增加的计数
      speed = added / time;
      if (time === 0) {
        speed = 0;
      }
    }
    this.data.push({
      msg,
      time: now,
      count: this.count,
      speed,
    });
  }
  // 打印打点数据
  print() {
    const arr = [];
    for (let i = 1; i < this.data.length; i++) {
      arr.push(this.data[i].speed);
    }
    const str = arr.join(',');
    console.log(str);
  }
  // 打点并打印
  recordAndPrint() {
    this.record();
    this.print();
  }
}

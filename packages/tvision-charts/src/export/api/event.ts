/**
 * 图表支持的事件，通过 dispatchAction 触发。
 */

export interface IAction {
  /**
     * 事件类型
     * highlight 高亮某条曲线
     * downplay  恢复全部高亮
     * saveAsImage 保存图片
     * reset 重置图表到初始视图（火焰图：清空下钻选中与高亮）
     */
  type: 'highlight' | 'downplay' | 'saveAsImage' | 'changeTheme' | 'select' | 'unselect' | 'reset',

  /**
     * 系列名称，可以是一个数组指定多个系列
     */
  seriesName?: string | string[],

  /**
      *  Axis.data的索引 dataIndex?: number
      *  目前是select事件使用
      */
  dataIndex?: number,

  /**
      * saveAsImage 导出拓扑图时的内边距（像素），默认 20
      * 对齐 v2 MR!395 修复缩放拓扑图保存图片不完整
      */
  padding?: number,

  /**
      * saveAsImage 导出图片的背景色，默认 #FFFFFF
      */
  backgroundColor?: string,

  /**
      * saveAsImage 导出完成后的回调：直接返回 dataURL，不再触发内置下载（对齐 v2 MR!410）
      * @param imgURL   图片 dataURL
      * @param filename 用户传入的 fileName（未含扩展名）
      * @param mimeType 图片类型，如 'image/png'
      */
  onGetImage?: (imgURL: string, filename: string, mimeType: string) => void,
}

<template>
  <div class="color-suggestion">
    <div class="suggestion-wraper suggestion-header">
      <div class="icon"></div>
      <div class="question">我的图表配色的意义是？</div>
      <div class="suggestion"></div>
    </div>
    <div
      class="suggestion-wraper"
      v-for="item in suggestion"
      :key="item.title"
    >
      <div class="icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M13.5 7.04492C13.5 3.45507 10.5899 0.544922 7 0.544922C3.41015 0.544922 0.5 3.45507 0.5 7.04492C0.5 10.6348 3.41015 13.5449 7 13.5449C10.5899 13.5449 13.5 10.6348 13.5 7.04492ZM9.79477 4.56974L10.5019 5.27684L6.25924 9.51949L3.43081 6.69106L4.13792 5.98395L6.25924 8.10527L9.79477 4.56974Z" fill="#00A870"/>
        </svg>
      </div>
      <div class="question">{{ item.title }}</div>
      <div class="suggestion">{{ item.suggestion }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'suggestion',
  data () {
    return {
      suggestion: [
        { title: '是否能提升图表信息可读性？', suggestion: '' },
        { title: '是否增加了不必要的理解成本？', suggestion: '' },
        { title: '是否与当前图表类型相契合？', suggestion: '' },
        { title: '是否符合 TVision 的设计价值观？', suggestion: '' },
        { title: '我的图表配色的无障碍可用性？', suggestion: '请根据项目实际情况出发考量' },
        { title: '是否考虑到信息区分度与无障碍可用性*？', suggestion: '' },
        { title: '是否在各端上都能有正常展示效果？', suggestion: '' }
      ]
    }
  }

}
</script>

<style lang="less">
.color-suggestion {
  .suggestion-wraper {
    height: 46px;
    background: var(--bg-color-secondarycontainer, rgba(24, 24, 24, 0.05));
    font-family: 'PingFang SC';
    font-style: normal;
    font-weight: 400;
    font-size: 14px;
    line-height: 22px;
    color: var(--text-primary, rgba(0, 0, 0, 0.9));
    display: flex;
    border-bottom: 1px solid var(--component-border, #E7E7E7);
    .icon {
      width: 46px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .question {
      padding-left: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .suggestion {
      font-family: 'PingFang SC';
      font-style: normal;
      font-weight: 400;
      font-size: 12px;
      line-height: 20px;
      color: var(--text-secondary, rgba(0, 0, 0, 0.6));
      display: flex;
      align-items: center;
      justify-content: flex-end;
      flex: 1;
      text-align: right;
      padding: 15px;
    }
  }

  .suggestion-header {
    background: var(--bg-color-card-user, #DCDCDC);
    border-radius: 6px 6px 0px 0px;
    height: 46px;
    font-style: normal;
    font-weight: 400;
    font-size: 16px;
    line-height: 24px;
    color: var(--text-primary, rgba(0, 0, 0, 0.9));
  }
}
</style>

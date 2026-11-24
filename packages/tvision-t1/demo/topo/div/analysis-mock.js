window.mockdata = {
  options: {
    grid: { left: 300, right: 0, bottom: 0, top: 100, containLabel: true },
    hooks: {
      // 自定义绘制节点对象
      locationChanged: (pipelines) => {
        console.log("pipelines=>", pipelines);
      },
    },
    link: {},
    tooltip: {
      trigger: "item",
      formatter: (item) => {
        const content = `${item.name}`;
        return content;
      },
    },
  },
  nodes: [
    {
      group: "nodes",
      style: {
        width: 104,
        height: 46,
      },
      position: { x: 300, y: 200 },
      data: {
        id: "analysis1",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 104,
            height: 46,
            backgroundColor: "#ffffff",
            borderColor: "#E6E9EF",
            borderRadius: 4,
          },
          hoverStyle:{
            borderColor: '#0052D9',
            borderWidth: 1,
          },
          selectedStyle: {
            borderColor: '#0052D9',
            borderWidth: 2,
          },
          children: [
            // 卡片上部分文本内容样式
            {
              // 文本内容的padding和高度
              direction: "horizontal",
              style: {
                flexDirection: "row",
                paddingTop: 12,
                paddingRight: 12,
                paddingLeft: 12,
                height: 30,
              },
              children: [
                {
                  style: {
                    fontWeight: 600,
                    fontSize: 12,
                    paddingRight: 12,
                    // 左侧对其
                    textAlign: "left",
                    textBaseline: "top",
                  },
                  horizontalAlign: "left",
                  text: "开始根因分析",
                },
              ],
            },
          ],
        },
        grabbable: false,
      },
    },
    {
      group: "nodes",
      style: {
        width: 80,
        height: 36,
      },
      position: { x: 500, y: 200 },
      data: {
        id: "analysis2",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 80,
            height: 36,
            backgroundColor: "#ffffff",
            borderColor: "#E6E9EF",
            borderRadius: 4,
          },
          selectedStyle: {
            backgroundColor: "#8697ab",
            color: "#fff",
          },
          children: [
            // 卡片上部分文本内容样式
            {
              // 文本内容的padding和高度
              direction: "horizontal",
              style: {
                flexDirection: "row",
                paddingTop: 12,
                paddingRight: 12,
                paddingLeft: 12,
                height: 30,
              },
              children: [
                {
                  style: {
                    fontWeight: 600,
                    fontSize: 12,
                    paddingRight: 12,
                    // 左侧对其
                    textAlign: "left",
                    textBaseline: "top",
                  },
                  horizontalAlign: "left",
                  text: "假设调查",
                },
              ],
            },
          ],
        },
        grabbable: false,
      },
    },
    {
      group: "nodes",
      style: {
        width: 200,
        height: 94,
      },
      position: { x: 300, y: 500 },
      data: {
        id: "analysis3",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 200,
            height: 94,
            backgroundColor: "#ffffff",
            borderColor: '#E6E9EF',
            borderRadius: 4,
          },
          selectedStyle: {
            backgroundColor: "#8697ab",
            color: "#fff",
          },
          children: [
            // 卡片上部分文本内容样式
            {
              // 文本内容的padding和高度
              direction: "horizontal",
              style: {
                flexDirection: "row",
                paddingTop: 12,
                paddingRight: 12,
                paddingLeft: 12,
                height: 30,
              },
              children: [
                {
                  style: {
                    fontWeight: 600,
                    fontSize: 12,
                    paddingRight: 12,
                    // 左侧对其
                    textAlign: "left",
                    textBaseline: "top",
                  },
                  horizontalAlign: "left",
                  text: "执行查询",
                },
              ],
            },
            {
              style: {
                backgroundColor: "#fff",
                width: 198,
                height: 62,
                lineHeight: 30,
                paddingRight: 8,
                paddingLeft: 8,
                paddingTop: 12,
                borderRadius: 4,
                marginLeft: 1,
              },
              children: [
                {
                  direction: "vertical",
                  style: {},
                  children: [
                    {
                      style: {
                        color: "rgba(0, 0, 0, 0.5)",
                        // 左侧对其
                        textAlign: "left",
                        textBaseline: "top",
                        lineHeight: 20, 
                      },
                      text: `Dashboard/Trace/log`,
                      horizontalAlign: "left",
                      verticalAlign: "bottom",
                    },
                    {
                        direction: "row",
                        style: {
                          flexDirection: "row",
                          paddingTop: 12,
                          paddingBottom: 6,
                          height: 40,
                        }
                      ,
                      children: [
                        {
                          style: {
                            backgroundImage: "url(./confirm.svg)",
                            width: 20,
                            height: 20,
                          },
                        },
                        {
                          style: {
                            color: "rgba(0, 0, 0, 0.5)",
                            // 左侧对其
                            textAlign: "left",
                            textBaseline: "top",
                            lineHeight: 20, 
                          },
                          text: `已完成 3 steps`,
                          horizontalAlign: "left",
                          verticalAlign: "bottom",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        grabbable: false,
      },
    },
    {
      group: "nodes",
      style: {
        width: 200,
        height: 114,
      },
      position: { x: 600, y: 500 },
      data: {
        id: "analysis4",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 200,
            height: 114,
            backgroundColor: "#ffffff",
            borderColor: '#E6E9EF',
            borderRadius: 4,
          },
          selectedStyle: {
            backgroundColor: "#8697ab",
            color: "#fff",
          },
          children: [
            // 卡片上部分文本内容样式
            {
              // 文本内容的padding和高度
              direction: "horizontal",
              style: {
                flexDirection: "row",
                paddingTop: 12,
                paddingRight: 12,
                paddingLeft: 12,
                height: 30,
              },
              children: [
                {
                  style: {
                    fontWeight: 600,
                    fontSize: 12,
                    paddingRight: 12,
                    // 左侧对其
                    textAlign: "left",
                    textBaseline: "top",
                  },
                  horizontalAlign: "left",
                  text: "提取上下文",
                },
              ],
            },
            {
              style: {
                backgroundColor: "#fff",
                width: 198,
                height: 82,
                lineHeight: 30,
                paddingRight: 8,
                paddingLeft: 8,
                paddingTop: 12,
                borderRadius: 4,
                marginLeft: 1,
              },
              children: [
                {
                  direction: "vertical",
                  style: {},
                  children: [
                    {
                      style: {
                        color: "rgba(0, 0, 0, 0.5)",
                        // 左侧对其
                        textAlign: "left",
                        textBaseline: "top",
                        lineHeight: 20, 
                      },
                      text: `log分析内容log分析内容log分析\n内容log分析内容`,
                      horizontalAlign: "left",
                      verticalAlign: "bottom",
                    },
                    {
                        direction: "row",
                        style: {
                          flexDirection: "row",
                          paddingTop: 12,
                          paddingBottom: 6,
                          height: 40,
                        }
                      ,
                      children: [
                        {
                          style: {
                            backgroundImage: "url(./confirm.svg)",
                            width: 20,
                            height: 20,
                          },
                        },
                        {
                          style: {
                            color: "rgba(0, 0, 0, 0.5)",
                            // 左侧对其
                            textAlign: "left",
                            textBaseline: "top",
                            lineHeight: 20, 
                          },
                          text: `已完成 3 steps`,
                          horizontalAlign: "left",
                          verticalAlign: "bottom",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        grabbable: false,
      },
    },
    {
      group: "nodes",
      style: {
        width: 200,
        height: 114,
      },
      position: { x: 900, y: 500 },
      data: {
        id: "analysis5",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 200,
            height: 114,
            backgroundColor: "#ffffff",
            borderColor: '#E6E9EF',
            borderRadius: 4,
          },
          selectedStyle: {
            backgroundColor: "#8697ab",
            color: "#fff",
          },
          children: [
            // 卡片上部分文本内容样式
            {
              // 文本内容的padding和高度
              direction: "horizontal",
              style: {
                flexDirection: "row",
                paddingTop: 12,
                paddingRight: 12,
                paddingLeft: 12,
                height: 30,
              },
              children: [
                {
                  style: {
                    fontWeight: 600,
                    fontSize: 12,
                    paddingRight: 12,
                    // 左侧对其
                    textAlign: "left",
                    textBaseline: "top",
                  },
                  horizontalAlign: "left",
                  text: "溯源分析",
                },
              ],
            },
            {
              style: {
                backgroundColor: "#fff",
                width: 198,
                height: 82,
                lineHeight: 30,
                paddingRight: 8,
                paddingLeft: 8,
                paddingTop: 12,
                borderRadius: 4,
                marginLeft: 1,
              },
              children: [
                {
                  direction: "vertical",
                  style: {},
                  children: [
                    {
                      style: {
                        color: "rgba(0, 0, 0, 0.5)",
                        // 左侧对其
                        textAlign: "left",
                        textBaseline: "top",
                        lineHeight: 20, 
                      },
                      text: `Trece分析XXXXXXXXXXXXXXX\n Trece调查XXXXXX`,
                      horizontalAlign: "left",
                      verticalAlign: "bottom",
                    },
                    {
                        direction: "row",
                        style: {
                          flexDirection: "row",
                          paddingTop: 12,
                          paddingBottom: 6,
                          height: 40,
                        }
                      ,
                      children: [
                        {
                          style: {
                            backgroundImage: "url(./confirm.svg)",
                            width: 20,
                            height: 20,
                          },
                        },
                        {
                          style: {
                            color: "rgba(0, 0, 0, 0.5)",
                            // 左侧对其
                            textAlign: "left",
                            textBaseline: "top",
                            lineHeight: 20, 
                          },
                          text: `已完成 3 steps`,
                          horizontalAlign: "left",
                          verticalAlign: "bottom",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        grabbable: false,
      },
    },
    {
      group: "nodes",
      style: {
        width: 405,
        height: 64,
      },
      position: { x: 500, y: 700 },
      data: {
        id: "analysis6",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 405,
            height: 64,
            backgroundColor: "#ffffff",
            borderColor: '#E6E9EF',
            borderRadius: 4,
          },
          selectedStyle: {
            backgroundColor: "#8697ab",
            color: "#fff",
          },
          children: [
            // 卡片上部分文本内容样式
            {
              // 文本内容的padding和高度
              direction: "horizontal",
              style: {
                flexDirection: "row",
                paddingTop: 12,
                paddingRight: 12,
                paddingLeft: 12,
                height: 30,
              },
              children: [
                {
                  style: {
                    fontWeight: 600,
                    fontSize: 12,
                    paddingRight: 12,
                    paddingLeft: 12,
                    backgroundColor: '#E3ECFF',
                    // 左侧对其
                    textAlign: "left",
                    textBaseline: "top",
                    borderRadius: 4,
                    padding: 4,
                  },
                  horizontalAlign: "left",
                  text: "初步发现",
                },
              ],
            },
            {
              style: {
                backgroundColor: "#fff",
                width: 403,
                height: 32,
                lineHeight: 30,
                paddingRight: 8,
                paddingLeft: 8,
                paddingTop: 12,
                borderRadius: 4,
                marginLeft: 1,
              },
              children: [
                {
                  direction: "vertical",
                  style: {},
                  children: [
                    {
                      style: {
                        color: "rgba(0, 0, 0, 0.5)",
                        // 左侧对其
                        textAlign: "left",
                        textBaseline: "top",
                        lineHeight: 20, 
                      },
                      text: `实例存在剧烈的CPU活动（92%），触发了阈值为 > 90% 的告警规则`,
                      horizontalAlign: "left",
                      verticalAlign: "bottom",
                    },
                  ],
                },
              ],
            },
          ],
        },
        grabbable: false,
      },
    },
  ],
};

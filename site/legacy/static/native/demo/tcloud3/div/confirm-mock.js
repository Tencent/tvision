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
        width: 280,
        height: 88,
      },
      position: { x: 300, y: 200 },
      data: {
        id: "confirm1",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 280,
            height: 88,
            backgroundColor: "#ffffff",
            borderColor: "#A3E7C2",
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
                  text: "下游服务超时导致错误",
                },
              ],
            },
            {
              style: {
                backgroundColor: "#fff",
                width: 278,
                height: 56,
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
                      text: `下游payment-service响g超时引发retcode返\n回码错误下游payment-service响应超时引发`,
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
      attachments:[{id: 'confirmIcon', image:'confirmIcon', imageStyle:'auto', position:{ layout: 'left',offset: { x: -208, y: 0 }} }],
    },
    {
      group: "nodes",
      style: {
        width: 280,
        height: 88,
      },
      position: { x: 300, y: 500 },
      data: {
        id: "confirm2",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 280,
            height: 88,
            backgroundColor: "#ffffff",
            borderColor: 'rgba(0, 0, 0, 0.3)',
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
                  text: "下游服务超时导致错误",
                },
              ],
            },
            {
              style: {
                backgroundColor: "#fff",
                width: 278,
                height: 56,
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
                      text: `下游payment-service响g超时引发retcode返\n回码错误下游payment-service响应超时引发`,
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
      attachments:[{id: 'exclude', image:'exclude', imageStyle:'auto', position:{ layout: 'left',offset: { x: -208, y: 0 }} }],
    },
    {
      group: "nodes",
      style: {
        width: 280,
        height: 88,
      },
      position: { x: 700, y: 300 },
      data: {
        id: "confirm3",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 280,
            height: 88,
            backgroundColor: "#ffffff",
            borderColor: '#9AADFF',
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
                  text: "下游服务超时导致错误",
                },
              ],
            },
            {
              style: {
                backgroundColor: "#fff",
                width: 278,
                height: 56,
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
                      text: `下游payment-service响g超时引发retcode返\n回码错误下游payment-service响应超时引发`,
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
      attachments:[{id: 'uncertain', image:'uncertain', imageStyle:'auto', position:{ layout: 'left',offset: { x: -208, y: 0 }} }],
    },
  ],
};

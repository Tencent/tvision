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
        width: 396,
        height: 158,
      },
      position: { x: 300, y: 300 },
      data: {
        id: "abc",
        name: "RESULT_SINK",
        parentId: "Fragment 0",
        content: {
          // 卡片整体样式
          style: {
            width: 396,
            height: 158,
            backgroundColor: "#e7f8f0",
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
              direction: "row",
              style: {
                flexDirection: "row",
                paddingTop: 12,
                paddingRight: 12,
                paddingBottom: 6,
                paddingLeft: 12,
                height: 40,
              },
              children: [
                {
                  style: {
                    backgroundImage: "url(./confirm.svg)",
                    width: 20,
                    height: 20,
                  },
                  // horizontalAlign: "left",
                },
                {
                  style: {
                    fontWeight: 600,
                    fontSize: 12,
                    paddingRight: 12,
                    paddingLeft: 8,
                    // 左侧对其
                    textAlign: "left",
                    textBaseline: "top",
                  },
                  horizontalAlign: "left",
                  text: "结论调查",
                },
              ],
            },
            {
              style: {
                backgroundColor: "#fff",
                width: 394,
                height: 115,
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
                      horizontalAlign: "left",
                      text: "本次告警的根本原因是：",
                      verticalAlign: "bottom",
                    },
                    {
                      style: {
                        color: "rgba(0, 0, 0, 0.9)",
                        // 左侧对其
                        textAlign: "left",
                        textBaseline: "top",
                        lineHeight: 20, 
                      },
                      text: `Flight-search API latency due to DB quer...
• SELECT flights query latency spiked to secondSELECT flights 
• resource_search duration driven by slow SELECT
• Recent index dependency on DB slowness `,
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

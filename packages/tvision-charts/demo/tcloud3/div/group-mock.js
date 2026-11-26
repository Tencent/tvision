window.mockdata = {
  groups: [
    {
      group: "groups",
      data: { 
        id: "level-group-1",
         name: "", 
         collapsed: false,
         content: {
            "direction": "horizontal",
            "style": {
                "width": 320,
                "height": 44,
                "backgroundColor": "#fff",
                "borderColor": "#E6E9EF",
                "borderRadius": 4,
                "paddingTop": 12,
                "paddingRight": 40,
                "paddingBottom": 12,
                "paddingLeft": 12,
                "borderWidth": 1
            },
            "hoverStyle": {
                "borderColor": "#0052D9",
                "borderWidth": 1
            },
            "selectedStyle": {
                "borderColor": "#0052D9",
                "borderWidth": 2
            },
            "children": [
                {
                    "direction": "horizontal",
                    "widthGrow": 1,
                    "widthShrink": 1,
                    "children": [
                        {
                            "style": {
                                "color": "#000000",
                                "fontWeight": 500,
                                "fontSize": 12,
                                "marginLeft": 8
                            },
                            "horizontalAlign": "left",
                            "text": "111.287us",
                            "verticalAlign": "bottom"
                        }
                    ]
                },
                {
                    "direction": "horizontal",
                    "widthGrow": 0,
                    "widthShrink": 0,
                    "style": {
                        "width": 70,
                        "backgroundColor": "#fff",
                        "borderColor": "#E6E9EF",
                        "borderWidth": 1,
                        "borderRadius": 20,
                        "height": 20,
                        "paddingLeft": 8,
                        "paddingRight": 8
                    },
                    "children": [
                        {
                            "style": {
                                "color": "#000000",
                                "fontWeight": 500,
                                "fontSize": 12
                            },
                            "text": "15",
                            "verticalAlign": "middle"
                        },
                        {
                            "style": {
                                "color": "#808080",
                                "fontWeight": 400,
                                "fontSize": 12,
                                "marginLeft": 6
                            },
                            "text": "Steps",
                            "verticalAlign": "middle"
                        }
                    ]
                }
            ]
        },
        
        },
      style: {
        border: 1,
        color: "#F4F7FC",
        borderRadius: 2,
        backgroundColor: "#DAE4F5",
        backgroundOpacity: 0.3,
      },
      // 使用卫星 attachment 渲染“展开”图标（替换原最后一个元素），并支持点击
      attachments: [
        {
          id: "foldedGroup",
          imageUrl: "./FullscreenExit.svg",
          imageStyle: "auto",
          position: { layout: "right:middle", offset: { x: -8, y: -8 } },
        },
      ],
    },
  ],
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
    hoverToggle: {
      enable: true,
    },
  },
  nodes: [
    {
      group: "nodes",
      style: {
        width: 200,
        height: 94,
      },
      position: { x: 300, y: 300 },
      data: {
        id: "analysis3",
        name: "RESULT_SINK",
        parentId: "level-group-1",
        content: {
          // 卡片整体样式
          style: {
            width: 200,
            height: 94,
            backgroundColor: "#ffffff",
            borderColor: "#E6E9EF",
            borderRadius: 4,
          },
          hoverStyle: {
            borderColor: "#0052D9",
            borderWidth: 1,
          },
          selectedStyle: {
            borderColor: "#0052D9",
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
                      },
                      children: [
                        {
                          style: {
                            backgroundImage: "url(./check.svg)",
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
                          // verticalAlign: "bottom",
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
  ],
  edges: [
  ],
};

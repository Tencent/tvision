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
    {
      group: "groups",
      data: { 
        id: "level-group-2", 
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
          id: "foldedGroup1",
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
        width: 104,
        height: 46,
      },
      position: { x: 600, y: 100 },
      data: {
        id: "analysis1",
        name: "RESULT_SINK",
        content: {
          // 卡片整体样式
          style: {
            width: 104,
            height: 46,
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
    {
      group: "nodes",
      style: {
        width: 200,
        height: 114,
      },
      position: { x: 600, y: 300 },
      data: {
        id: "analysis4",
        name: "RESULT_SINK",
        parentId: "level-group-1",
        content: {
          // 卡片整体样式
          style: {
            width: 200,
            height: 114,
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
    {
      group: "nodes",
      style: {
        width: 200,
        height: 114,
      },
      position: { x: 900, y: 300 },
      data: {
        id: "analysis5",
        name: "RESULT_SINK",
        parentId: "level-group-1",
        content: {
          // 卡片整体样式
          style: {
            width: 200,
            height: 114,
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
    {
      group: "nodes",
      style: {
        width: 405,
        height: 64,
      },
      position: { x: 600, y: 500 },
      data: {
        id: "analysis6",
        name: "RESULT_SINK",
        parentId: "level-group-1",
        content: {
          // 卡片整体样式
          style: {
            width: 405,
            height: 64,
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
                    paddingLeft: 12,
                    backgroundColor: "#E3ECFF",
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
    {
      group: "nodes",
      style: {
        width: 80,
        height: 36,
      },
      position: { x: 600, y: 630 },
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
        width: 280,
        height: 88,
      },
      position: { x: 300, y: 800 },
      data: {
        id: "confirm1",
        name: "RESULT_SINK",
        parentId: "level-group-2",
        content: {
          // 卡片整体样式
          style: {
            width: 280,
            height: 88,
            backgroundColor: "#ffffff",
            borderColor: "#A3E7C2",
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
      attachments: [
        {
          id: "confirmIcon",
          image: "confirmIcon",
          imageStyle: "auto",
          position: { layout: "left", offset: { x: -288, y: 0 } },
        },
      ],
    },
    {
      group: "nodes",
      style: {
        width: 280,
        height: 88,
      },
      position: { x: 700, y: 800 },
      data: {
        id: "confirm2",
        name: "RESULT_SINK",
        parentId: "level-group-2",
        content: {
          // 卡片整体样式
          style: {
            width: 280,
            height: 88,
            backgroundColor: "#ffffff",
            borderColor: "rgba(0, 0, 0, 0.3)",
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
      attachments: [
        {
          id: "exclude",
          image: "exclude",
          imageStyle: "auto",
          position: { layout: "left", offset: { x: -288, y: 0 } },
        },
      ],
    },
    {
      group: "nodes",
      style: {
        width: 280,
        height: 88,
      },
      position: { x: 1100, y: 800 },
      data: {
        id: "confirm3",
        name: "RESULT_SINK",
        parentId: "level-group-2",
        content: {
          // 卡片整体样式
          style: {
            width: 280,
            height: 88,
            backgroundColor: "#ffffff",
            borderColor: "#9AADFF",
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
      attachments: [
        {
          id: "uncertain",
          image: "uncertain",
          imageStyle: "auto",
          position: { layout: "left", offset: { x: -288, y: 0 } },
        },
      ],
    },
    {
      group: "nodes",
      style: {
        width: 396,
        height: 158,
      },
      position: { x: 600, y: 1050 },
      data: {
        id: "result",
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
                        paddingBottom: 4,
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
  edges: [
    {
      group: "edges",
      data: {
        id: "1111",
        source: "analysis1",
        target: "analysis3",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "2222",
        source: "analysis1",
        target: "analysis4",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "33333",
        source: "analysis1",
        target: "analysis5",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "4444",
        source: "analysis3",
        target: "analysis6",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "5555",
        source: "analysis4",
        target: "analysis6",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "6666",
        source: "analysis5",
        target: "analysis6",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "7777",
        source: "analysis6",
        target: "analysis2",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "8888",
        source: "analysis2",
        target: "confirm1",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "9999",
        source: "analysis2",
        target: "confirm2",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "10000",
        source: "analysis2",
        target: "confirm3",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "10001",
        source: "confirm1",
        target: "result",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "10002",
        source: "confirm2",
        target: "result",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
    {
      group: "edges",
      data: {
        id: "10003",
        source: "confirm3",
        target: "result",
        selectable: true,
      },
      style: {
        color: "#BCC4D0",
        width: 1,
        curveStyle: "visio",
        cornerRadius: 16,
      },
    },
  ],
};

window.G6.registerNode("iconfont", {
    draw(cfg, group) {
      const keyShape = group.addShape("circle", {
        attrs: {
          x: 0,
          y: 0,
          r: cfg.size / 2,
          size: 40,
          fill: "#fff",
          stroke: cfg.color
        },
        // must be assigned in G6 3.3 and later versions. it can be any value you want
        name: "circle-shape"
      });
      const labelY = cfg.size / 2 + 10;
      group.addShape("text", {
        attrs: {
          x: 0,
          y: labelY,
          textAlign: "center",
          textBaseline: "middle",
          fill: "#666",
          text: cfg.label
        },
        // must be assigned in G6 3.3 and later versions. it can be any value you want
        name: "text-shape1"
      });
      return keyShape;
    },
    afterDraw(cfg,group){
      // icon font 在draw之后弄上去，不需要每次都更新
      group.addShape("text", {
        attrs: {
          x: 0,
          y: 0,
          fontFamily: "iconfont", // 对应css里面的font-family: "iconfont";
          textAlign: "center",
          textBaseline: "middle",
          text: cfg.text,
          fontSize: 16,
          fill: "#529dff"
        },
        // must be assigned in G6 3.3 and later versions. it can be any value you want
        name: "text-shape1"
      });
    },
    update(cfg, node){

    }
  });

const initRenderData = () => {
    const rowCount = 100;
    const columnCount = 100;
    var i = 0,
      j = 0,
      name;
    let nodeCount = 0;
    const nodeList = [];
    const linkList = [];
    for (j = 0; j < rowCount; j++) {
      for (i = 0; i < columnCount; i++) {
        name = "G6_" + j + "_" + i;
        nodeList.push({
          id: name,
          label: name,
          x: 30 + i * 70,
          y: 30 + j * 70,
          size: 40,
          color: "#529dff",
          text: "\ue67c"
          // img: "./images/icon.svg"
        });
        nodeCount = nodeCount + 1;
      }
    }

    let linkCount = 0;
    for (j = 0; j < rowCount; j++) {
      for (i = 0; i < columnCount; i++) {
        try {
          if (i > 0) {
            const sourceNode = nodeList[i + j * rowCount];
            const targetNode = nodeList[i - 1 + j * rowCount];
            if (sourceNode && targetNode) {
              linkList.push({
                source: sourceNode.id,
                target: targetNode.id
              });
            } else {
              console.log("节点数据异常", sourceNode, targetNode);
            }

            linkCount++;
          }
          if (j > 0) {
            const sourceNode = nodeList[i + j * rowCount];
            const targetNode = nodeList[i + (j - 1) * rowCount];
            if (sourceNode && targetNode) {
              linkList.push({
                source: sourceNode.id,
                target: targetNode.id
              });
            } else {
              console.log("节点数据异常");
            }

            linkCount++;
          }
        } catch (error) {}
      }
    }
    const data = {
      nodes: nodeList,
      edges: linkList
    };
    console.log("构建的节点数据： ", data, linkCount);
    return data;
};
export const initData = initRenderData();
window.g6Graph = null;
export const renderG6 = (onRendeAfter) => {
  const data = initData;
  let startTime = 0,layoutTime, startRender, renderTime;
  if(window.g6Graph){
    window.g6Graph.off();
    window.g6Graph.destroy();
  }
  const dom = document.querySelector('#g6');
  const tooltip = new G6.Tooltip({
  offsetX: 0,
  offsetY: 0,
  getContent(e) {
    return `节点ID:${e.item.getModel().id}`
  },
  itemTypes: ['node']
});
  window.g6Graph = new G6.Graph({
    container: "g6", // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
    width: dom.offsetWidth, // Number，必须，图的宽度
    height: dom.offsetHeight, // Number，必须，图的高度
    plugins: [tooltip], // 配置 Tooltip 插件
    modes:{
        default: ['drag-canvas', 'zoom-canvas', 'drag-node'], // 允许拖拽画布、放缩画布、拖拽节点
    },
    defaultNode: {
      type: 'iconfont',
    },
    defaultEdge: {
        style:{
            endArrow:true
        }
    },
    nodeStateStyles:{
      selected:{
        lineWidth: 2
      }
    },
  });
  g6Graph.data(data); // 读取 Step 2 中的数据源到图上
  g6Graph.on('beforelayout',()=>{
    startTime = performance.now();
  })
  g6Graph.on('afterlayout',()=>{
    layoutTime = performance.now() - startTime;
    console.log('布局时间：', layoutTime+'毫秒');
  });

  g6Graph.on('beforerender',()=>{
    startRender = performance.now();
  })
  g6Graph.on('afterrender',()=>{
    renderTime = performance.now() - startRender;
    console.log('渲染时间：', renderTime+'毫秒');
    if(onRendeAfter){
      onRendeAfter(renderTime);
    }
  })
  g6Graph.render(); // 渲染图
  
};
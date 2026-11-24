---
order: 0
title: 词云
---


````jsx
import { Wordcloud } from 'tvision-charts-component';

var dataSource = [
    {
        name:'词云',
        type: 'wordcloud',
        data: [
          {
            name: 'words',
            value: 40,
            // fontSize: 40,
            // color: 'red'
          },
          {
            name: 'positioning',
            value: 45,
          },
          {
            name: 'without',
            value: 35,
          },
        ]
    }
];
ReactDOM.render(
  <div>
    <Wordcloud 
      dataSource={dataSource}>
    </Wordcloud>
  </div>
, mountNode);
````

import React from 'react';
import ReactDom from 'react-dom';
import Page from './page';

window.onload = function () {
  const dom = document.getElementById('test');
  ReactDom.render(
    <Page />,
    dom,
  );
};

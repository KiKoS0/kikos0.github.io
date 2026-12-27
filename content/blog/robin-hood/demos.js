for (const frame of document.querySelectorAll('iframe')) {
  function fit() {
    const body = frame.contentDocument.body;
    const resize = () => frame.style.height = Math.ceil(body.getBoundingClientRect().height) + 'px';
    new ResizeObserver(resize).observe(body);
    resize();
  }
  frame.addEventListener('load', fit);
  if (frame.contentDocument.readyState === 'complete') fit();
}

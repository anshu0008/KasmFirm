export default function debounce(fn, wait = 0) {
  let timer;
  function wrapped(...args) {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn.apply(this, args), wait);
  }
  wrapped.cancel = () => window.clearTimeout(timer);
  return wrapped;
}

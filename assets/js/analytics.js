// Vercel Web Analytics (cookieless page views). The script is served by Vercel
// at /_vercel/insights/script.js once Analytics is enabled for the project, so
// skip it on local servers, where that path does not exist.
(function () {
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:') return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  var s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  document.head.appendChild(s);
})();

// Measure the published demo only, not local development or embedded previews.
if (
  location.origin === "https://1008k.github.io" &&
  window.self === window.top
) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-5BNJZS95";
  document.head.append(script);
}

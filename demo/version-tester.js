const form = document.querySelector("#settings");
const preview = document.querySelector("#preview");
function load() {
  const params = new URLSearchParams(new FormData(form));
  const url = new URL("./version-preview.html", location.href);
  url.search = params;
  preview.src = url.href;
  document.querySelector("#standalone").href = url.href;
  document.querySelector("#source").textContent = params.get("version") + " / " + params.get("placement");
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  load();
});
load();

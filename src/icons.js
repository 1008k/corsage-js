const paths = {
  share:"M8.7 10.5l6.6-4M8.7 13.5l6.6 4M9 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM21 5a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM21 19a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z",
  copy:"M9 9h11v11H9zM15 9V4H4v11h5",
  google:"M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z",
  auto:"M3 4h18v13H3zM8 21h8m-4-4v4",
  light:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2",
  dark:"M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z",
  rss:"M4 5a15 15 0 0 1 15 15M4 12a8 8 0 0 1 8 8M4 19h1v1H4z",
  link:"M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
  close:"m6 6 12 12M18 6 6 18",
  language:"M3 5h12M9 3v2M5 8c1 4 4 7 8 9m0-12C12 11 8 15 3 17m11 4 4-10 4 10m-6-3h4",
  theme:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v18m0-5 6-6m-6 1 4-4",
  privacy:"M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z",
  terms:"M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"
};
export function icon(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("part","icon icon-"+id);
  svg.setAttribute("aria-hidden","true");
  const path = document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",paths[id] || paths.link);
  path.setAttribute("fill","none");
  path.setAttribute("stroke","currentColor");
  path.setAttribute("stroke-width","1.8");
  path.setAttribute("stroke-linecap","round");
  path.setAttribute("stroke-linejoin","round");
  svg.append(path);
  return svg;
}

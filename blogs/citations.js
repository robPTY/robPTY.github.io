async function renderCitations() {
  const Cite = require("citation-js");
  const response = await fetch("references.bib");
  if (!response.ok) throw new Error(response.statusText);
  const library = new Cite(await response.text());
  const entries = new Map(library.data.map(entry => [entry.id, entry]));
  const references = document.querySelector("#references ol");
  const cited = new Map();

  function citation(key) {
    const entry = entries.get(key);
    if (!entry) {
      console.warn("Unknown citation key:", key);
      return "?" + key;
    }

    if (!cited.has(key)) {
      const item = document.createElement("li");
      item.id = "ref-" + key;
      item.textContent = new Cite(entry).format("bibliography", {
        template: "apa", format: "text"
      }).trim();
      if (entry.DOI) {
        const doi = document.createElement("a");
        doi.href = "https://doi.org/" + entry.DOI;
        doi.textContent = doi.href;
        item.textContent = item.textContent.split("https://doi.org/")[0].trim();
        item.append(" ", doi);
      }
      references.append(item);
      cited.set(key, { item, number: cited.size + 1, count: 0 });
    }

    const ref = cited.get(key);
    const link = document.createElement("a");
    link.id = "cite-" + key + "-" + ++ref.count;
    link.href = "#" + ref.item.id;
    link.textContent = ref.number;
    link.title = entry.title;
    link.setAttribute("role", "doc-biblioref");

    const back = document.createElement("a");
    back.href = "#" + link.id;
    back.textContent = "\u21a9";
    back.setAttribute("aria-label", "Return to citation " + ref.number + ", occurrence " + ref.count);
    ref.item.append(" ", back);
    return link;
  }

  const walker = document.createTreeWalker(document.querySelector(".blog-post"), NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.data.includes("\\cite{") && !node.parentElement.closest("a, code, pre, script, #references")) {
      nodes.push(node);
    }
  }
  for (const node of nodes) {
    const fragment = document.createDocumentFragment();
    let start = 0;
    for (const match of node.data.matchAll(/\\cite\{([^}]+)\}/g)) {
      fragment.append(node.data.slice(start, match.index), "[");
      match[1].split(",").forEach((key, index) => {
        if (index) fragment.append(", ");
        fragment.append(citation(key.trim()));
      });
      fragment.append("]");
      start = match.index + match[0].length;
    }
    fragment.append(node.data.slice(start));
    node.replaceWith(fragment);
  }
  if (/^#(ref|cite)-/.test(location.hash)) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}

renderCitations().catch(error => {
  console.error(error);
  document.querySelector("#references").append("Could not load references. ", Object.assign(document.createElement("a"), {
    href: "references.bib", textContent: "View bibliography"
  }));
});

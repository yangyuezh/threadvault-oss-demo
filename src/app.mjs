import {parseArchive, searchVault} from "./library.mjs";
import {readAll, saveRecords, clearVault} from "./vault.mjs";

const ui = Object.fromEntries(["sample", "pick", "file", "query", "list", "count", "reader", "status", "clear"].map(id => [id, document.getElementById(id)]));
let items = [];
let selected = null;
let view = "transcript";

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function status(text, failed = false) {
  ui.status.textContent = text;
  ui.status.toggleAttribute("data-error", failed);
}

function drawReader(record) {
  ui.reader.replaceChildren();
  if (!record) {
    const empty = element("div", undefined, "empty");
    empty.append(element("h2", items.length ? "No matching conversation" : "Open your first conversation"),
      element("p", items.length ? "Try a different title, provider, or phrase from a message." : "Load the synthetic sample, then search for “basil” to find the garden notebook."));
    ui.reader.append(empty);
    return;
  }
  const meta = element("p", record.source + " · " + record.messages.length + (record.messages.length === 1 ? " message" : " messages"), "meta");
  const switcher = element("div", undefined, "switcher");
  const toggle = element("button", view === "transcript" ? "Open original JSON" : "Back to transcript");
  toggle.type = "button";
  toggle.addEventListener("click", () => {
    view = view === "transcript" ? "original" : "transcript";
    drawReader(record);
    ui.reader.querySelector("button").focus();
  });
  switcher.append(toggle);
  ui.reader.append(element("h2", record.title), meta, switcher);
  if (view === "original") {
    ui.reader.append(element("p", record.importFile, "original-label"),
      element("pre", JSON.stringify(record.originalRecord, null, 2), "record"));
  } else {
    for (const message of record.messages) {
      const line = element("section", undefined, "message");
      line.append(element("small", message.role), element("p", message.content));
      ui.reader.append(line);
    }
  }
}

function render() {
  const results = searchVault(items, ui.query.value);
  if (!results.some(record => record.id === selected)) {
    selected = results[0]?.id ?? null;
    view = "transcript";
  }
  ui.count.textContent = results.length + (ui.query.value ? " of " + items.length : "") + (items.length === 1 && !ui.query.value ? " record" : " records");
  ui.list.replaceChildren();
  for (const record of results) {
    const button = element("button", undefined, "result");
    button.type = "button";
    button.setAttribute("aria-pressed", String(record.id === selected));
    button.append(element("strong", record.title), element("small", record.source));
    button.addEventListener("click", () => {
      selected = record.id;
      view = "transcript";
      for (const entry of ui.list.children) entry.setAttribute("aria-pressed", String(entry === button));
      drawReader(record);
    });
    ui.list.append(button);
  }
  ui.clear.hidden = items.length === 0;
  drawReader(results.find(record => record.id === selected));
}

async function loadInput(getText, filename) {
  const records = await parseArchive(await getText(), filename);
  await saveRecords(records);
  items = await readAll();
  selected = records[0].id;
  view = "transcript";
  ui.query.value = "";
  render();
  status("Imported " + records.length + (records.length === 1 ? " conversation" : " conversations") + " from " + filename + ".");
}

async function action(fn) {
  ui.sample.disabled = ui.pick.disabled = ui.clear.disabled = true;
  try { await fn(); }
  catch (error) {
    const message = error instanceof SyntaxError ? "This file is not valid JSON." : error.message || "The operation failed.";
    status(message, true);
  } finally { ui.sample.disabled = ui.pick.disabled = ui.clear.disabled = false; }
}

ui.query.addEventListener("input", () => { view = "transcript"; render(); });
ui.sample.addEventListener("click", () => action(() => loadInput(async () => {
  const response = await fetch("./fixtures/synthetic-notes.json");
  if (!response.ok) throw new Error("The sample file is unavailable.");
  return response.text();
}, "synthetic-notes.json")));
ui.pick.addEventListener("click", () => ui.file.click());
ui.file.addEventListener("change", () => {
  const file = ui.file.files[0];
  ui.file.value = "";
  if (file) action(() => loadInput(() => file.text(), file.name));
});
ui.clear.addEventListener("click", () => {
  if (!window.confirm("Remove all imported conversations from this demo in this browser?")) return;
  action(async () => {
    await clearVault();
    items = [];
    selected = null;
    ui.query.value = "";
    render();
    status("Local library cleared.");
  });
});
await action(async () => {
  items = await readAll();
  render();
  status(items.length ? "Library restored from this browser." : "Try the synthetic sample online. Run the app locally for your own exports.");
});

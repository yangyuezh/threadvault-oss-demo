import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {parseArchive, searchVault} from "../src/library.mjs";

const sample = await readFile(new URL("../fixtures/synthetic-notes.json", import.meta.url), "utf8");

test("the synthetic archive can be searched by message text and traced back to source", async () => {
  const parsed = await parseArchive(sample, "synthetic-notes.json");
  assert.equal(parsed.length, 4);
  const [match, ...extra] = searchVault(parsed, " BASIL ");
  assert.equal(extra.length, 0);
  assert.equal(match.title, "A fictional garden notebook");
  assert.deepEqual(match.originalRecord, JSON.parse(sample)[1]);
  assert.equal(match.messages.length, 2);
  assert.ok(searchVault(parsed, "Algorithms").some(row => row.title.includes("sorting")));
  const importedAgain = await parseArchive(sample, "synthetic-notes.json");
  assert.deepEqual(parsed.map(x => x.id), importedAgain.map(x => x.id));
});

test("JSON exports from ChatGPT and Claude normalize to readable messages", async () => {
  const input = {data:[
    {id:"g1", title:"Mapping test", mapping:{root:{}, one:{message:{id:"m", author:{role:"system"}, content:{parts:["Invented directions"]},create_time:1000}}}},
    {uuid:"c1", name:"Claude format test", chat_messages:[{sender:"human",text:"Fictional sample"}]}
  ]};
  const [first, second] = await parseArchive(JSON.stringify(input),"two.json");
  assert.equal(first.source, "ChatGPT");
  assert.equal(first.messages[0].role, "system");
  assert.equal(second.source, "Claude");
  assert.equal(second.messages[0].role, "user");
  assert.deepEqual(first.originalRecord, input.data[0]);
});

test("records without IDs receive stable keys and invalid inputs report errors", async () => {
  const text = JSON.stringify({messages:[{role:"user",content:"A toy note"}]});
  const [a] = await parseArchive(text,"toy.json");
  const [b] = await parseArchive(text,"toy.json");
  assert.equal(a.id,b.id);
  await assert.rejects(() => parseArchive("{", "broken.json"), SyntaxError);
  await assert.rejects(() => parseArchive('{"messages":[]}',"empty.json"), /No conversations/);
});

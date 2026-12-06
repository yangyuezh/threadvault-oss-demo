# ThreadVault OSS Demo

[Open the live demo](https://yangyuezh.github.io/threadvault-oss-demo/) and select **Load sample**. ThreadVault turns conversation JSON into a searchable library while preserving each original record for inspection. This public, browser-only edition runs on static files and uses IndexedDB on your device.

## Try the sample

1. Select **Load sample** to import four invented conversations.
2. Search for **basil**. The title *A fictional garden notebook* matches through a word in the conversation.
3. Select the result to read both messages. Choose **Open original JSON** to inspect the record as imported, including its source fields.
4. Reload to check that the library persists. **Clear local library** removes only this demo's records on this browser and origin.

The [synthetic sample](fixtures/synthetic-notes.json) can also be downloaded and passed to **Import JSON**. Reimporting the same sample updates those four records.

## Run on your own device

Download and unpack the source, or clone this repository. In its root, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/> in a modern browser. No package installation or build is required. Use the synthetic sample on the hosted site and run a local copy for your own exports. Imported messages are handled in your browser and persisted in the dedicated IndexedDB database `threadvault-public-demo-v1`. The only data file the page requests is its bundled sample when you select **Load sample**.

## Supported input

- A JSON array of conversations, an object containing a `conversations` or `data` array, or a single conversation object.
- Text conversations from a ChatGPT export's `conversations.json` (extract the official ZIP first), Claude JSON exports with `chat_messages`, and generic records with `messages`.
- Search covers titles, sources, imported tags, and normalized message text. The original view displays the selected record as formatted JSON, retaining its fields and values. Chats with alternate branches are displayed as a chronological text list; the saved JSON keeps the original branch structure.

## Code and license

The adapters, vault storage and search derive from the MIT-licensed ThreadVault OSS project by Yang Yue. This edition adds a dependency-free reader and preserves imported source records beside the normalized messages. See [provenance](NOTICE.md) and the [MIT license](LICENSE).

With Node.js 20 or later, run the adapter and search tests:

```sh
node --test test/library.test.mjs
```

// Static site: the node serves `dist` (see 21ci.toml [assets]) and falls back to index.html for
// SPA routes. This handler only runs for requests the assets layer does not answer.
export default {
  fetch(): Response {
    return new Response("Not found", { status: 404 });
  },
};

# Park UI preset (vendored)

[Park UI](https://park-ui.com) 1.0's Panda CSS preset: its recipes, slot recipes and theme. Copied unchanged from
[chakra-ui/park-ui](https://github.com/chakra-ui/park-ui) `packages/preset/src`, MIT (see `LICENSE`), at commit
`102769cc91a9d36753dbc5893c74b7954b495efe` (Park UI 1.0, 2026-02-21).

This is the kit's stock theme. `withRaParkUi` includes it by default, so `pnpm add park-ui-admin-kit` is all a stock-looking
app needs. An app with its own Park UI recipes passes `theme: 'none'` and supplies them instead.

## Rules

- **Upstream code, not ours.** Don't edit files here; customize in your own preset on top. It needs no line-by-line
  review.
- **Update only by syncing**, so every change is a plain diff against upstream:

```sh
git clone https://github.com/chakra-ui/park-ui /tmp/park-ui
git -C /tmp/park-ui checkout <commit>
pnpm --filter park-ui-admin-kit sync-preset /tmp/park-ui
```

Then update the commit above.

Park UI no longer publishes its preset to npm (the last release, `@park-ui/panda-preset` 0.43.1, predates 1.0; since
1.0 its CLI copies recipes into each app). Vendoring it here keeps the kit self-contained.

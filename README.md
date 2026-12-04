# react-scroll-anchor

Restore scroll position by **anchor item**, not by pixels, so Back navigation lands in the right place even when the list loads asynchronously or item heights change.

> **Status:** early development. Not yet published to npm. The API may change.

<!-- Add a before/after GIF here once the demo app exists -->

## The problem

When a user scrolls a list, opens an item, and presses Back, the browser restores a pixel offset. In real apps this often lands on the wrong item or at the top, because:

- the list content loads after the page renders,
- infinite lists haven't fetched the pages the user had scrolled through,
- item heights change between visits (images, fonts, collapsed content).

## The approach

Instead of saving `scrollTop: 4820`, save *"item `order-1042`, 20px below the top of the viewport"*. On return, find that item and scroll so it sits at the same offset. If the content shifted, the position still lands on the right item.

## Usage

```tsx
import { useScrollAnchor } from 'react-scroll-anchor'

function OrderList({ orders }: { orders: { id: string; title: string }[] }) {
  const ref = useScrollAnchor<HTMLDivElement>({
    locationKey: window.location.pathname + window.location.search,
    scopeId: 'orders-list',
  })

  return (
    <div ref={ref} style={{ height: '100vh', overflowY: 'auto' }}>
      {orders.map((o) => (
        <div key={o.id} data-anchor-key={o.id}>
          {o.title}
        </div>
      ))}
    </div>
  )
}
```

Mark each list item with a stable `data-anchor-key` (a database id, not an array index).

### Options

| Option | Type | Description |
|---|---|---|
| `locationKey` | `string` | Identifies the page. Use your router's location key, or pathname plus search. |
| `scopeId` | `string` | Identifies the scroll container, so a page can have several. |
| `store` | `AnchorStore` | Optional. Defaults to sessionStorage with a 30-minute TTL, falling back to memory. |

## Roadmap

- [x] Anchor selection and scroll math (pure, unit-tested)
- [x] Storage with TTL and safe fallbacks
- [x] `useScrollAnchor` hook (restores when the anchor already exists)
- [ ] Wait for the anchor to appear (async content)
- [ ] `loadUntil(key)` for infinite lists
- [ ] TanStack Virtual adapter
- [ ] Browser tests (Playwright) and demo app
- [ ] npm release

## Development

```bash
npm install
npm test            # run unit tests
npm run typecheck
npm run build
```

## License

MIT
# Prompt API Demo App

A demo app showcasing the Prompt API with tech writer, chat routing, and sentiment analysis.


To install dependencies:

```bash
bun install
```

To start a development server:

```bash
bun dev
```

To run for production:

```bash
bun start
```

This project was created using `bun init` in bun v1.2.21. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

## Navigation and routes

The app now uses client-side routing with React Router.

- Home/Tech Writer: `/` or `/writer`
- Chat: `/chat`
- Sentiment Analysis: `/sentiment`

Deep links and refreshes work because the Bun server serves `index.html` for all routes.

### Adding a new page
1. Create a new component in `src/` (for example, `MyPage.tsx`).
2. Add a `<NavLink>` in `src/App.tsx`'s nav.
3. Add a new `<Route>` in `src/App.tsx` inside the `<Routes>` block.

Routes are lazy-loaded using `React.lazy` for faster initial loads.

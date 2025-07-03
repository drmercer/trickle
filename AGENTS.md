If you haven't already, run `yarn install` before running any yarn commands. Use `yarn lint && yarn typecheck` to check your work.

Please read [the project README](./README.md) for additional context; it gives an essential overview of the architecture and implementation.

Do NOT include ANY custom styles for your components - no style files, no CSS, no `style` attributes. It will feel weird, that's okay. `techstyle.css` provides global styles using semantic HTML plus a few utility classes:
- `t-card` makes something a card with a border
- `t-tinted` should be applied to an emoji span to make cheap themed icons
- `t-fullheight` makes an element occupy the full screen vertically, with an optional `<header>` and `<footer>`, and the rest of the content centered (only use this when asked)
- `t-sidebyside` provides a multi-column flex layout on wide screens (only use this when asked)

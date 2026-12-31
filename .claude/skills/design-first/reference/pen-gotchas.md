# pen.dev gotchas

For the `execute` API of `bun run pen interactive`. Each one cost a wasted round. What breaks
between library and leaf is in [SKILL.md](../SKILL.md). Full API: `read_skill({ path: "execute.md" })`.

## The `execute` call

- Only `Print(...)` reaches the output.
- Variables assigned without `const`/`let` persist to the next `execute`; functions don't.
- An error rolls back the whole block. `Get("<missing id>")` is an error.
- `Insert` generates the ids (any `id` you pass is ignored) and returns the new one. Pass the
  children nested in the same call.
- Read the warnings. The ones about a disabled node (`enabled: false`) are harmless.

## Reading

- `Get(id, (node, ctx) => …)` walks the tree: `ctx.bounds`, `ctx.problems`, `ctx.depth`,
  `ctx.skipChildren()`. It doesn't enter instances unless `{resolveInstances: true}`.
- `ctx.bounds` of an instance created or changed in the same call is wrong. Read it in the next.

## Editing

- `Update` with `type` wipes the subtree. To swap a node, use `Replace`.
- `Update(instance, {descendants})` replaces the whole map, and gives new ids to every child in its
  slots. To change one node inside an instance, use its path: `Update("instanceId/atomic:nodeId", {…})`.
- Changing the `variant` of a nested instance drops the overrides the component gave it: write them
  again.
- An override can't be removed. `Replace` the instance.
- `variant` replaces the previous one: list every axis that isn't on its first value.
- Overrides reach nested instances by path (`"rowId/ringId"`), and can change their `variant`.
- `Update(id, {theme})` replaces the whole theme: `{mode: "dark"}` alone drops the `habit` of the frame.
- `children` in an override replaces the children: that is how a list takes its own rows.
- `Copy` of a component is a linked instance, not a new component.

## Layout

- Set `layout` on every frame. `layout: "none"` for children placed by `x`/`y`.
- Sizes are a number, `"fill_container"` or `"fit_content"`. A `fill_container` child of a
  `fit_content` parent collapses, and an absolute child can't fill.
- Flex doesn't wrap: draw each line as a row.
- A stroke takes no space, unlike a CSS border. Dividers here are `strokeWidth: {top: 1}` with
  `strokeAlignment: "outer"` in a list with `gap: 1`.
- No negative margin: use a narrower frame with `layout: "none"` and let its child overflow.
- No scroll and no `position: sticky`: a long screen is a tall frame.

## Drawing

- **Emoji text draws in one color.** Use an image fill from `docs/design/emoji/`.
- **`strikethrough` and `underline` on text are dropped**, neither drawn nor saved. A done task's
  line is a rectangle, `strike`, whose width follows the title.
- An icon node has no stroke width and no separate fill. Lucide icons the app fills (`flame`,
  `flag`) are paths.
- An icon name lucide doesn't have there draws a `?` in a circle, without a warning. `clock` is one:
  use `clock-4`.
- A shadow has no `spread`: the property is rejected.
- Line height is a multiple of the font size; letter spacing is in pixels.
- Gradient `rotation` is counterclockwise from up: 270 is `to right`, 180 is `to bottom`.
- A progress ring is an ellipse with `innerRadius`, `startAngle: 90` and `sweepAngle: -360 * p`.
  It is one number to override; its ends are flat, the app's are round.
- A color variable has no opacity control. `--accent/20` is a variable of its own, checked
  against `--accent` by `pen:lint`. The leaf can only use the ones the library has: another draws
  black, without a warning.

## Files and export

- Image URLs are relative to the file.
- A `fill_container` node exported alone can come out blank: export its parent.
- The CLI is always the newest (`bunx …@latest`): an old one reads a newer format as empty, and
  its `save()` writes that.
- `--frames a,b,c` is separated by commas.
- `pen:inventory` reads any backticked word of five or six letters or digits in a DESIGN_MAP as an
  id. Don't put ordinary words of that size in backticks there.

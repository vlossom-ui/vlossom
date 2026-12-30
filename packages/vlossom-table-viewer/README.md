# vlossom-table-viewer

A Vue 3 component that renders any data as nested tables.

> [!WARNING]
> This package is under development. Options for formatting and selecting values are not available yet.

## Requirements

The package uses these peer dependencies. The app must also load `vlossom/styles`, because this package has no CSS reset of its own.

- `vlossom` 2.4.1 or later
- `vue` 3.5 or later

## Props

| Prop          | Type                              | Default | Required | Description                                           |
| ------------- | --------------------------------- | ------- | -------- | ----------------------------------------------------- |
| `value`       | `unknown`                         | -       | Yes      | Data to show                                          |
| `colorScheme` | `ColorScheme`                     | -       | -        | Vlossom color scheme                                  |
| `styleSet`    | `string \| VsTableViewerStyleSet` | -       | -        | Name of a registered style set, or a style set object |

`VsTableViewerStyleSet` accepts CSS properties for the root element.

## Rendering

| Value                               | Shown as                                                     |
| ----------------------------------- | ------------------------------------------------------------ |
| Object, class instance              | Table with one row for each own field. Getters are not shown |
| Array of objects or class instances | Table with one column for each field                         |
| Other array, `Set`                  | Table with one row for each item                             |
| `Map`                               | Table with `Key` and `Value` columns                         |
| `Date`                              | `YYYY-MM-DD HH:mm:ss` in local time                          |
| Value that contains itself          | `[Circular]`                                                 |
| Other values                        | Text                                                         |

- The table fills the width of its container.
- Table headers stay in view while you scroll inside the component, up to the third level. Limit the height to use this: `:style-set="{ maxHeight: '30rem' }"`.
- Click a table header to fold or unfold it. Tables from the sixth level start folded.
- A table shows 300 rows at first. A nested array, `Set` or `Map` shows 10. "Show more" adds 300 rows.

## Local Development

Run the commands from `packages/vlossom-table-viewer`.

| Command       | Description                                    |
| ------------- | ---------------------------------------------- |
| `pnpm dev`    | Start the playground                           |
| `pnpm build`  | Check types and build the library into `dist`  |
| `pnpm test`   | Run the unit tests                             |
| `pnpm lint`   | Run oxlint and ESLint                          |
| `pnpm format` | Format the source and playground with Prettier |

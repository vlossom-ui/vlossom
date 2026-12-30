# vlossom-table-viewer

A Vue 3 component that renders any data as nested tables.

> [!WARNING]
> This package is under development. `VsTableViewer` is a placeholder that prints `value` as text.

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

## Local Development

Run the commands from `packages/vlossom-table-viewer`.

| Command       | Description                                    |
| ------------- | ---------------------------------------------- |
| `pnpm dev`    | Start the playground                           |
| `pnpm build`  | Check types and build the library into `dist`  |
| `pnpm test`   | Run the unit tests                             |
| `pnpm lint`   | Run oxlint and ESLint                          |
| `pnpm format` | Format the source and playground with Prettier |

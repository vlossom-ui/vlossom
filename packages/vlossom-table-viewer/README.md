# @vlossom/table-viewer

A Vue 3 component that renders any data as nested tables.

## Requirements

The package uses these peer dependencies. The app must also load `vlossom/styles`, because this package has no CSS reset of its own.

- `vlossom` 2.5.0 or later
- `vue` 3.5 or later

## Usage

```ts
import { createApp } from 'vue';
import { createVlossom } from 'vlossom';
import { createVsTableViewer } from '@vlossom/table-viewer';
import 'vlossom/styles';
import '@vlossom/table-viewer/styles';

createApp(App)
    .use(createVlossom({ components: {} }))
    .use(createVsTableViewer())
    .mount('#app');
```

`createVsTableViewer()` registers `VsTableViewer` globally. You can also import `VsTableViewer` and register it locally.

```html
<template>
    <vs-table-viewer
        :value="users"
        :options="[
            { path: '', title: 'Users', keys: ['name', 'createdAt', 'orders'] },
            { path: '[].createdAt', format: 'YYYY-MM-DD', timezone: 'Asia/Seoul' },
            { path: '[].orders', open: false },
            { path: '[].orders.[].price', decimal: 2, locales: 'en-US' },
        ]"
    />
</template>
```

## Props

| Prop             | Type                              | Default | Required | Description                                           |
| ---------------- | --------------------------------- | ------- | -------- | ----------------------------------------------------- |
| `value`          | `unknown`                         | -       | Yes      | Data to show                                          |
| `options`        | `VsTableViewerOption[]`           | `[]`    | -        | Options for the values at a path                      |
| `openDepth`      | `number`                          | `5`     | -        | Number of table levels that start open                |
| `showMore`       | `number`                          | `300`   | -        | Rows to show first, and to add with "Show more"       |
| `nestedShowMore` | `number`                          | `10`    | -        | Rows that a nested array, `Set` or `Map` shows first  |
| `colorScheme`    | `ColorScheme`                     | -       | -        | Vlossom color scheme                                  |
| `styleSet`       | `string \| VsTableViewerStyleSet` | -       | -        | Name of a registered style set, or a style set object |

`VsTableViewerStyleSet` accepts CSS properties for the root element, and these keys.

| Key             | Type                    | Applies to                                                                                           |
| --------------- | ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `$header`       | `CSSProperties`         | Table title rows. Use `$headerHeight` for the height                                                 |
| `$headerHeight` | `string`                | Height of title rows and minimum height of column and row names. Sticky headers stack at this height |
| `$search`       | `VsSearchInputStyleSet` | Search input. Its default `width` is `15rem`                                                         |
| `$key`          | `CSSProperties`         | Column and row names                                                                                 |
| `$cell`         | `CSSProperties`         | Value cells, including the cells that hold a nested table                                            |

### Global Options

`createVlossom()` accepts `VsTableViewer` in the global `colorScheme` and `styleSet` options.

```ts
createVlossom({
    components: {},
    colorScheme: { VsTableViewer: 'blue' },
    styleSet: { compact: { VsTableViewer: { maxHeight: '30rem' } } },
});
```

Use a registered style set by its name: `<vs-table-viewer :value="users" style-set="compact" />`.

## Slots

| Slot      | Position                                                                                         | Shown in      |
| --------- | ------------------------------------------------------------------------------------------------ | ------------- |
| `toolbar` | Table header, after the title and copy button and before the `openStep` buttons and search input | Every table   |
| `actions` | Column at the end of each row, after the row copy button                                         | Object arrays |

Both slots receive the same values as a `path` function. Use `depth` to tell the outermost table from nested tables.

| Slot prop | `toolbar`                                   | `actions`                                  |
| --------- | ------------------------------------------- | ------------------------------------------ |
| `value`   | Value of the table                          | Item of the row                            |
| `path`    | Path of the table. `['']` for the outermost | Path of the row, for example `['', '[3]']` |
| `depth`   | Depth of the table. `0` for the outermost   | Depth of the table + 1                     |

```html
<vs-table-viewer :value="users" :options="[{ path: '[].orders', actions: false }]">
    <template #toolbar="{ value, depth }">
        <button v-if="depth === 0" type="button" @click="openEditor(value)">Edit</button>
    </template>
    <template #actions="{ value, path }">
        <button type="button" @click="openDetail(value, path)">Detail</button>
    </template>
</vs-table-viewer>
```

- The `actions` slot adds a column to every object array, even where the slot renders nothing. Set the `actions` option to `false` for the tables that do not need it.
- Items that are not objects have no `actions` slot.
- Table headers are `1.8rem` high and stack at that height while you scroll. For taller content in `toolbar`, set `$headerHeight`: `:style-set="{ $headerHeight: '2.5rem' }"`.

## Options

When more than one option matches a value, the later option wins.

### Path

| Path                                  | Matches                                           |
| ------------------------------------- | ------------------------------------------------- |
| `''`                                  | The whole value                                   |
| `'user.name'`                         | `name` of `user`                                  |
| `'[].name'`                           | `name` of every item                              |
| `'[0,2].name'`                        | `name` of items 0 and 2                           |
| `'[2].children.[1].age'`              | Nested path. Put a dot before each bracket        |
| `'id\|name'`                          | Several paths                                     |
| `({ path, value, depth }) => boolean` | Every value for which the function returns `true` |

Use a function for a key that contains `.` or `|`. `path` starts with `''`, for example `['', '[0]', 'name']`.

### Fields

Each field except `path`, `type` and `formatter` also accepts a function that receives the value and returns the field value.

| Field           | Applies to                | Description                                                                                                        |
| --------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `type`          | All                       | Type to use instead of the detected type, for example `'date'` for a timestamp. Ignored for `null` and `undefined` |
| `style`         | All                       | CSS properties for the value, the table or an object array row                                                     |
| `copy`          | All                       | Whether to show a copy button. It copies the original value, and a table or an object array row as JSON            |
| `title`         | Tables                    | Title in the table header                                                                                          |
| `open`          | Tables                    | Whether the table starts open                                                                                      |
| `showMore`      | Tables                    | Same as the `showMore` prop, for this table                                                                        |
| `search`        | Tables                    | Whether to show a search input in the table header                                                                 |
| `keys`          | Objects and object arrays | Fields to show, in this order. Can include getters                                                                 |
| `actions`       | Object arrays             | Whether to show the `actions` slot in the rows. Defaults to `true`                                                 |
| `openStep`      | Tables                    | Whether to show buttons in the table header that open or close the nested tables one level at a time               |
| `formatter`     | Values                    | Function that receives the value and returns the text                                                              |
| `format`        | Dates                     | [Day.js format](https://day.js.org/docs/en/display/format)                                                         |
| `timezone`      | Dates                     | Time zone name, for example `'Asia/Seoul'`                                                                         |
| `decimal`       | Numbers                   | Maximum number of decimal places                                                                                   |
| `locales`       | Numbers                   | Locale for the number format                                                                                       |
| `zeroCharacter` | Numbers                   | Text to show for `0`                                                                                               |
| `url`           | Values                    | Address to open when the value is clicked. Can be a relative path                                                  |
| `linkText`      | Values                    | Text to show instead of the value when the value is a link                                                         |

A date or number is shown as its original value when `timezone`, `decimal` or `locales` is not valid.

`open` and `showMore` set the initial state. A later change does not affect tables that are already on the screen.

## Rendering

| Value                                     | Shown as                                                          |
| ----------------------------------------- | ----------------------------------------------------------------- |
| Object, class instance                    | Table with one row for each own field. Use `keys` to show getters |
| Array of objects or class instances       | Table with one column for each field                              |
| Other array, `Set`                        | Table with one row for each item                                  |
| `Map`                                     | Table with `Key` and `Value` columns                              |
| Boolean                                   | `true` in green, `false` in red                                   |
| `Date`                                    | `YYYY-MM-DD HH:mm:ss` in local time                               |
| String that is a web or `mailto:` address | Link that opens in a new tab                                      |
| Value that contains itself                | `[Circular]`                                                      |
| Other values                              | Text                                                              |

- The table fills the width of its container.
- Table headers stay in view while you scroll inside the component, up to the third level. Limit the height to use this: `:style-set="{ maxHeight: '30rem' }"`.
- Text keeps its line breaks. Set `type` to `'multi-line'` (`ValueElement.MultiLine`) to show `<br>` as a line break too. Other HTML is shown as text.
- Links accept only `http`, `https`, `ftp`, `mailto` and `tel` addresses. A value with another address, such as `javascript:`, is shown as text.
- `search` shows only the rows that match. It also finds text in folded tables and in rows behind "Show more". It searches the shown text, the original value and the row names, but not the column names.
- Set `copy` on the path of the items, such as `'[]'`, to copy a row of an object array. The button appears at the end of the row on hover or focus, and also copies the fields that `keys` hides.
- Click a table header to fold or unfold it.
- With `openStep`, the expand button opens the shallowest closed tables, and the collapse button closes the deepest open tables. They apply to the tables on the screen inside that table. Nested tables that appear later follow the last level, not `open` or `openDepth`.

## Other Exports

The package also exports the parts that `VsTableViewer` uses, so that you can build on them.

- **Components:** `VsTableViewerNode`, `VsTableViewerCopyButton` and `VsTableViewerOpenStep`. `VsTableViewerNode` and `VsTableViewerOpenStep` work only inside a component that provides `TABLE_VIEWER_CONTEXT`.
- **Composable:** `useValuePath(path)` returns `getNextPath` and `isPathInvolved`.
- **Utilities:** for example `getValueType`, `formatValue`, `toText`, `getLink` and `createTableModel`.

## Local Development

Run the commands from `packages/vlossom-table-viewer`.

| Command       | Description                                    |
| ------------- | ---------------------------------------------- |
| `pnpm dev`    | Start the playground                           |
| `pnpm build`  | Check types and build the library into `dist`  |
| `pnpm test`   | Run the unit tests                             |
| `pnpm lint`   | Run oxlint and ESLint                          |
| `pnpm format` | Format the source and playground with Prettier |

# slate-bootstrap

Editor de texto enriquecido para React basado en [Slate](https://docs.slatejs.org/), con UI de [react-bootstrap](https://react-bootstrap.github.io/).

Incluye formato de texto, encabezados, listas, enlaces, imágenes, tablas editables, colores, tipografías, historial (undo/redo) y una vista HTML del documento.

## Requisitos

- **React** `>=18` y **react-dom** `>=18`
- **react-bootstrap** `>=2`
- **Bootstrap 5** cargado en tu app (CSS). react-bootstrap 2 usa Bootstrap 5, no 4:
  ```html
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
  ```
- **Slate** `>=0.100.0`, **slate-react** `>=0.121.0`, **slate-dom** `>=0.141.0`,
  **slate-history** `>=0.114.3`, **slate-table** `>=0.1.1` (peer dependencies)
- `@victorequena22/component-bootstrap` `>=2`

Todos son **peer dependencies**: instálalos explícitamente para evitar copias duplicadas.

## Instalación

```shell
npm install @victorequena22/slate-bootstrap slate slate-react slate-dom slate-history slate-table react-bootstrap @victorequena22/component-bootstrap
```

## Uso básico

```tsx
import { useState } from 'react'
import { Texto, TextToHTML, defaultBlock, type BlockElement } from '@victorequena22/slate-bootstrap'

export function Editor() {
  const [value, setValue] = useState<BlockElement[]>(defaultBlock)

  return (
    <>
      <Texto
        value={value}
        onChange={setValue}
        id="documento"
        colores={['#000000', '#0d6efd', '#dc3545']}
      />

      {/* Vista HTML del documento (solo lectura) */}
      <TextToHTML text={value} />
    </>
  )
}
```

`getHTML(id)` devuelve el HTML renderizado del editor (útil para guardar el resultado):

```ts
const html = getHTML('documento')
```

## Modal con editor

`EditModal` muestra una previsualización y abre el editor en un modal.

```tsx
import { EditModal } from '@victorequena22/slate-bootstrap'

<EditModal title="Descripción" value={value} onChange={setValue} />
```

## Funciones del editor

| Acción | Cómo |
| --- | --- |
| Negrita / cursiva / subrayado | `Ctrl+B` / `Ctrl+I` / `Ctrl+U` |
| Deshacer / rehacer | `Ctrl+Z` / `Ctrl+Shift+Z` |
| Indentar / desindentar | `Tab` / `Shift+Tab` |
| Navegar celdas de tabla | Flechas, `Tab`, `Shift+Tab` |
| Enlaces | Botón de enlace: URL o texto. Las URLs pegadas se convierten en enlace automáticamente |
| Imágenes | Botón de imagen: por URL o subiendo un archivo |
| Tablas | Botón de tabla: insertar, unir/separar celdas, filas/columnas, borrar |
| Colores de celda | Botón de celda (visible dentro de una tabla) |

## API

### Componentes

- **`Texto`** — editor principal. Props: `value`, `onChange`, `id?`, `error?`, `colores?`
- **`EditModal`** — editor dentro de un modal. Props: las de `Texto` + `title`, `size?`
- **`TextToHTML`** — render de solo lectura del documento
- **`TextToHTMLVer`** — alias de `TextToHTML` desde el módulo de vista
- **`VerNode`**, **`VerElement`**, **`VerLeaf`**, **`VerCell`** — renderers de la vista HTML
- **`Element`**, **`Leaf`** — renderers de Slate (`renderElement` / `renderLeaf`)
- **Menús de toolbar**: `MarkMenu`, `AlingMenu`, `TypeMenu`, `ListMenu`, `LinkMenu`,
  `ImageMenu`, `TableMenu`, `CellMenu`, `ColorButton`, `BackButton`, `FontStyle`,
  `FontsFamily`, `FontSize`, `MarkButton`, `TabsMenu`

### Helpers de marcas y bloques

```ts
toggleMark, isBlockProps, getBlockProps, setProps, setPropsOrRemove,
getTabs, setTabs, getProp, getMatch,
useMarkProp, useBlockProps, useIsBlockProps
```

### Enlaces

```ts
insertLink(editor, url, text?), isLinkActive(editor), unwrapLink(editor),
wrapLink(editor, url, text?), getLinkUrl(editor), withInlines
```

### Listas

```ts
createOrChageList(editor, type), indentItem(editor), undentItem(editor),
indentItemEnter(editor), undentItemBack(editor), liftNodes(editor), withLists
```

### Imágenes

```ts
insertImage(editor, url), isImageUrl(url)
```

### Tablas

```ts
tableBlocks, withTable, TableEditor, TableCursor, useCellProps
```

Si construyes tu propio editor, usa la misma cadena de plugins y opciones que `<Texto>`:

```ts
import { createEditor } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import { withTable } from 'slate-table'
import { withInlines, withLists, tableBlocks } from '@victorequena22/slate-bootstrap'

const editor = withTable(
  withLists(withInlines(withReact(withHistory(createEditor())))),
  { blocks: tableBlocks },
)
```

### Datos y utilidades

```ts
defaultBlock, defaultChild, defaulHtml, characters, getText, setText, getTextFormat
```

- `getText` / `setText` escapan y restauran comillas (`"` ↔ `¤`) para el almacenamiento.
- `characters` y `getTextFormat` recorren el documento completo, incluidas tablas.

### Tipos

`BlockElement`, `ImageElement`, `LinkElement`, `TableElement`, `TableRowElement`,
`TableCellElement`, `TableSectionElement`, `NodeElement`, `Child`, `BockType`, `Align`,
`List`, `Tabs`, `NodeElement`, y `slateProps`.

## Modelo de datos

Los documentos son un arreglo de nodos de Slate:

```ts
type BlockElement = {
  type: 'paragraph' | 'heading-one' | 'heading-two' | 'heading-tre' | 'heading-for'
  align: 'left' | 'right' | 'center' | 'justify'
  tabs: 0 | 1 | ... | 9
  list: 'paragraph' | 'bulleted-list' | 'numbered-list' | 'list-item'
  children: Array<Child | LinkElement>
}
```

Nodos soportados además de los bloques: `link` (inline), `image` (void) y
`table` / `table-head` / `table-body` / `table-footer` / `table-row` /
`header-cell` / `table-cell`.

## Migración de 1.x a 2.x

> 2.0.0 es una versión mayor: actualiza React, Slate y react-bootstrap.

1. **React 18 → 19** y **react-bootstrap 1 → 2**. react-bootstrap 2 usa **Bootstrap 5**;
   si venías de Bootstrap 4, revisa las clases (`ml-*` → `ms-*`, `float-right` → `float-end`, etc.).
2. **Slate 0.72 → 0.147**: agrega los peers nuevos `slate-dom` y `slate-table`.
3. La API de `<Texto>` **no cambia**: sigue usando `value` + `onChange`.
4. `component-bootstrap` pasa a `>=2` (se eliminaron las dependencias de MUI).
5. Se agregaron: enlaces, imágenes, listas ordenadas, tablas, undo/redo y el menú de celdas.

## Licencia

ISC © Victor Requena

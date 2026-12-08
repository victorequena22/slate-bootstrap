import { Editor, Transforms } from 'slate'

const onlyUnique = (value: any, index: number, self: any[]) => self.indexOf(value) === index

const setProp = (editor: Editor, prop: string, value: string | number, path: any) => {
  Transforms.setNodes(editor, { [prop]: value } as any, { at: path })
}

export const useCellProps = (editor: Editor, prop: string): [any, (s: any) => void] => {
  const cells = Editor.nodes(editor, {
    match: (n: any) => n.type === 'table-cell' || n.type === 'header-cell',
  })
  const cellsArray = Array.from(cells)
  if (cellsArray.length > 0) {
    const setPropValue = (value: string) => cellsArray.forEach(([, path]) => setProp(editor, prop, value, path))
    const values = cellsArray.map(([node]) => (node as any)[prop]).filter(onlyUnique)
    if (values.length === 1) return [values[0], setPropValue]
    return [undefined, setPropValue]
  }
  return [undefined, () => {}]
}

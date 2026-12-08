import { Editor, Transforms, Range, Point } from 'slate'

const defaultMax = 5

const isList = (n: any) => n.type === 'bulleted-list' || n.type === 'numbered-list'
const isBlock = (n: any) =>
  n.type === 'paragraph' ||
  n.type === 'heading-one' ||
  n.type === 'heading-two' ||
  n.type === 'heading-tre' ||
  n.type === 'heading-for'

export const withLists = (editor: any) => {
  const { insertBreak, deleteBackward } = editor
  const backspace = (callback: () => void) => {
    const { selection } = editor
    if (selection && Range.isCollapsed(selection)) {
      const [match] = Editor.nodes(editor, {
        match: (n: any) =>
          n.type === 'list-item' && n.children && n.children[0] && (!n.children[0].text || n.children[0].text === ''),
      })
      if (match) {
        const [, path] = match
        const start = Editor.start(editor, path)
        if (Point.equals(selection.anchor, start)) {
          liftNodes(editor)
          const [listMatch] = Editor.nodes(editor, { match: isList })
          if (!listMatch) {
            Transforms.setNodes(editor, { type: 'paragraph' } as any, { match: (n: any) => n.type === 'list-item' })
          }
          return
        }
      }
    }
    callback()
  }
  editor.insertBreak = () => backspace(insertBreak)
  editor.deleteBackward = (unit: 'character' | 'word' | 'line' | 'block') => backspace(() => deleteBackward(unit))
  return editor
}

export const liftNodes = (editor: any) => {
  const [listMatch] = Editor.nodes(editor, { match: isList })
  if (listMatch) Transforms.liftNodes(editor, { match: (n: any) => n.type === 'list-item' })
}

const lowestList = (editor: any): any[] | undefined => {
  const entries = Array.from(Editor.nodes(editor, { mode: 'lowest', match: isList })) as any[]
  return entries[0]
}

export const undentItem = (editor: any) => {
  const { selection } = editor
  if (!(selection && Range.isCollapsed(selection))) return
  const [match] = Editor.nodes(editor, { match: (n: any) => n.type === 'list-item' })
  if (!match) return
  liftNodes(editor)
  const [listMatch] = Editor.nodes(editor, { match: isList })
  if (!listMatch) {
    Transforms.setNodes(editor, { type: 'paragraph' } as any, { match: (n: any) => n.type === 'list-item' })
  }
}

export const indentItem = (editor: any, maxDepth = defaultMax) => {
  const { selection } = editor
  if (!(selection && Range.isCollapsed(selection))) return
  const [match] = Editor.nodes(editor, { match: (n: any) => n.type === 'list-item' })
  if (!match) return
  const li = lowestList(editor)
  if (li && li[1].length <= maxDepth) {
    Transforms.liftNodes(editor, { match: isBlock })
    Transforms.wrapNodes(editor, { type: li[0].type, children: [] } as any)
    Transforms.wrapNodes(editor, { type: 'list-item', children: [] } as any)
  }
}

export const indentItemEnter = (editor: any, maxDepth = defaultMax) => {
  const { selection } = editor
  if (!(selection && Range.isCollapsed(selection))) return
  const [match] = Editor.nodes(editor, { match: (n: any) => n.type === 'list-item' })
  if (!match) return
  const li = lowestList(editor)
  if (li && li[1].length <= maxDepth) {
    Transforms.liftNodes(editor, { match: isBlock })
    Transforms.wrapNodes(editor, { type: 'list-item', children: [] } as any)
  }
}

export const undentItemBack = (editor: any, maxDepth = defaultMax) => {
  const { selection } = editor
  if (!(selection && Range.isCollapsed(selection))) return
  const [match] = Editor.nodes(editor, { match: (n: any) => n.type === 'list-item' })
  if (!match) return
  const li = lowestList(editor)
  if (li && li[1].length <= maxDepth) {
    Transforms.liftNodes(editor, { match: isBlock })
    Transforms.liftNodes(editor, { match: isBlock })
  }
}

export const createOrChageList = (editor: any, type: 'bulleted-list' | 'numbered-list') => {
  const { selection } = editor
  if (!(selection && Range.isCollapsed(selection))) return
  const [match] = Editor.nodes(editor, { match: (n: any) => n.type === 'list-item' })
  if (!match) {
    Transforms.wrapNodes(editor, { type, children: [] } as any)
    Transforms.wrapNodes(editor, { type: 'list-item', children: [] } as any)
  } else {
    const list = Array.from(Editor.nodes(editor, { match: isList })) as any[]
    if (list.length > 0) {
      const [, path] = list[list.length - 1]
      Transforms.setNodes(editor, { type } as any, { at: path })
    }
  }
}

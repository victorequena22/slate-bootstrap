import isHotkey from 'is-hotkey'
import { HistoryEditor } from 'slate-history'
import { TableCursor, TableEditor } from 'slate-table'
import { toggleMark } from './MarkProps'
import { getTabs, setTabs } from './BlockUtils'
import { indentItem, undentItem } from './List'

type hkeyM = 'mod+b' | 'mod+i' | 'mod+u'

const hotKeysMarks: Record<hkeyM, string> = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+u': 'underline',
}

const inList = (editor: any): boolean =>
  Array.from(editor.nodes({ match: (n: any) => n.type === 'list-item' })).length > 0

export const hotKeysValue = (editor: any, event: any): void => {
  // Table navigation
  if (TableCursor.isInTable(editor)) {
    if (isHotkey('down', event as any) && TableCursor.isOnEdge(editor, 'bottom')) {
      event.preventDefault()
      TableCursor.downward(editor)
    }
    if (isHotkey('up', event as any) && TableCursor.isOnEdge(editor, 'top')) {
      event.preventDefault()
      TableCursor.upward(editor)
    }
    if (isHotkey('right', event as any) && TableCursor.isOnEdge(editor, 'end')) {
      event.preventDefault()
      TableCursor.forward(editor)
    }
    if (isHotkey('left', event as any) && TableCursor.isOnEdge(editor, 'start')) {
      event.preventDefault()
      TableCursor.backward(editor)
    }
    if (isHotkey('tab', event as any)) {
      event.preventDefault()
      if (TableCursor.isInLastCell(editor)) TableEditor.insertRow(editor)
      TableCursor.forward(editor, { mode: 'all' })
    }
    if (isHotkey('shift+tab', event as any)) {
      event.preventDefault()
      TableCursor.backward(editor, { mode: 'all' })
    }
    return
  }

  // Marks
  for (const hotkey of Object.keys(hotKeysMarks)) {
    if (isHotkey(hotkey, event as any)) {
      event.preventDefault()
      toggleMark(editor, hotKeysMarks[hotkey as hkeyM])
      return
    }
  }

  // History
  if (isHotkey('mod+z', event as any)) {
    event.preventDefault()
    HistoryEditor.undo(editor)
    return
  }
  if (isHotkey('mod+shift+z', event as any)) {
    event.preventDefault()
    HistoryEditor.redo(editor)
    return
  }

  // Tab: indent inside a list, otherwise fall back to tabs prop
  if (isHotkey('tab', event as any)) {
    event.preventDefault()
    if (inList(editor)) indentItem(editor)
    else setTabs(editor, getTabs(editor) + 1)
    return
  }
  if (isHotkey('shift+tab', event as any)) {
    event.preventDefault()
    if (inList(editor)) undentItem(editor)
    else setTabs(editor, getTabs(editor) - 1)
  }
}

import isUrl from 'is-url'
import { Editor, Element as SlateElement, Range, Transforms } from 'slate'
import { LinkElement } from './Data'

export const withInlines = (editor: any) => {
  const { insertData, insertText, isInline } = editor

  editor.isInline = (element: any) => ['link', 'button', 'badge'].includes(element.type) || isInline(element)

  editor.insertText = (text: any) => {
    if (text && isUrl(text)) wrapLink(editor, text)
    else insertText(text)
  }

  editor.insertData = (data: any) => {
    const text = data.getData('text/plain')
    if (text && isUrl(text)) wrapLink(editor, text)
    else insertData(data)
  }

  return editor
}

export const insertLink = (editor: any, url: string, text?: string) => {
  if (!editor.selection) return
  if (text) {
    const { selection } = editor
    if (selection && !Range.isCollapsed(selection)) Transforms.delete(editor)
    wrapLink(editor, url, text)
    return
  }
  wrapLink(editor, url)
}

export const isLinkActive = (editor: any): boolean => {
  const [link] = Editor.nodes(editor, {
    match: (n: any) => !Editor.isEditor(n) && SlateElement.isElement(n) && (n as any).type === 'link',
  })
  return !!link
}

export const unwrapLink = (editor: any) => {
  Transforms.unwrapNodes(editor, {
    match: (n: any) => !Editor.isEditor(n) && SlateElement.isElement(n) && (n as any).type === 'link',
  })
}

export const getLinkUrl = (editor: any): string => {
  const [link] = Editor.nodes(editor, {
    match: (n: any) => !Editor.isEditor(n) && SlateElement.isElement(n) && (n as any).type === 'link',
  })
  return link ? (link[0] as any).url : ''
}

export const wrapLink = (editor: any, url: string, text?: string) => {
  if (isLinkActive(editor)) unwrapLink(editor)

  const { selection } = editor
  const isCollapsed = selection && Range.isCollapsed(selection)
  const link: LinkElement = {
    type: 'link',
    url,
    children: isCollapsed ? [{ text: text ?? url } as any] : [],
  } as any

  if (isCollapsed) {
    Transforms.insertNodes(editor, link)
  } else {
    Transforms.wrapNodes(editor, link, { split: true })
    Transforms.collapse(editor, { edge: 'end' })
  }
}

import extensions from 'image-extensions'
import isUrl from 'is-url'
import { Transforms } from 'slate'
import { ImageElement } from './Data'

export const isImageUrl = (url: string): boolean => {
  if (!url) return false
  if (!isUrl(url)) return false
  const ext = new URL(url).pathname.split('.').pop()
  return extensions.includes(ext ?? '')
}

export const insertImage = (editor: any, url: string) => {
  const image: ImageElement = { type: 'image', url, children: [{ text: '' } as any] }
  Transforms.insertNodes(editor, image as any)
  Transforms.insertNodes(editor, {
    type: 'paragraph',
    align: 'left',
    tabs: 0,
    list: 'paragraph',
    children: [{ text: '' }],
  } as any)
}

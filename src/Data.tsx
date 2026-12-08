export type BockType = 'heading-one' | 'heading-two' | 'heading-tre' | 'heading-for' | 'paragraph'
export type Align = 'left' | 'right' | 'center' | 'justify'
export type Tabs = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type List = 'bulleted-list' | 'numbered-list' | 'list-item' | 'paragraph'

export interface Child {
  backgroundColor?: string
  color: string
  fontFamily: string
  fontSize?: number
  bold: boolean
  italic: boolean
  underline: boolean
  text: string
}

export interface ImageElement {
  type: 'image'
  url: string
  children: Child[]
}

export interface LinkElement {
  type: 'link'
  url: string
  children: Child[]
}

export interface BlockElement {
  type: BockType
  align: Align
  tabs: Tabs
  list: List
  children: Array<Child | LinkElement>
}

export interface TableCellElement {
  type: 'table-cell' | 'header-cell'
  rowSpan?: number
  colSpan?: number
  cellColor?: string
  cellBorder?: string
  cellBorderWidth?: number
  children: BlockElement[]
}

export interface TableRowElement {
  type: 'table-row'
  children: TableCellElement[]
}

export interface TableSectionElement {
  type: 'table-head' | 'table-body' | 'table-footer'
  children: TableRowElement[]
}

export interface TableElement {
  type: 'table'
  children: TableSectionElement[]
}

export type NodeElement =
  BlockElement | ImageElement | LinkElement | TableElement | TableSectionElement | TableRowElement | TableCellElement

export const characters = (text: NodeElement[]): string => joinText(text).join(' ')

const joinText = (nodes: any[]): string[] =>
  nodes.map((n) => {
    if (typeof n.text === 'string') return n.text
    if (Array.isArray(n.children)) return joinText(n.children).join('')
    return ''
  })

const mapText = (nodes: any[], fn: (t: string) => string): any[] =>
  nodes.map((n) => {
    if (typeof n.text === 'string') return { ...n, text: fn(n.text) }
    if (Array.isArray(n.children)) return { ...n, children: mapText(n.children, fn) }
    return n
  })

export const defaulHtml = `<p class='text-left' style="width: 100%;"></p>`
export const defaultChild: Child[] = [
  { color: '#000000', fontFamily: 'Arial', bold: false, italic: false, underline: false, text: '' },
]
export const defaultBlock: BlockElement[] = [
  { type: 'paragraph', list: 'paragraph', align: 'left', tabs: 0, children: defaultChild },
]
export const t = `data-slate-node="text"`
export const t1 = `data-slate-node="element"`
export const t2 = `data-slate-leaf="true"`
export const t3 = `data-slate-string="true"`

export function getHTML(id?: string | number) {
  const div = document.getElementById('slate' + id)
  if (div !== null) return div.innerHTML.replaceAll(t, '').replaceAll(t1, '').replaceAll(t2, '').replaceAll(t3, '')
  return ''
}

type TextMap = (text: NodeElement[]) => any[]
export const getText: TextMap = (text) => mapText(text as any[], (s) => s.replaceAll('"', '¤'))
export const setText: TextMap = (text) => mapText(text as any[], (s) => s.replaceAll('¤', '"'))
export const getTextFormat = (text: NodeElement[]) => joinText(text as any[]).join('\n')

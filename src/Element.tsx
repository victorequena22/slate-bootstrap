import React from 'react'
import { CSSProperties } from 'react'
import { Button } from 'react-bootstrap'
import { ReactEditor, useFocused, useSelected, useSlateStatic } from 'slate-react'
import { Transforms } from 'slate'
import { TableCursor } from 'slate-table'
import { BlockElement, BockType, Child, ImageElement, LinkElement } from './Data'

export const Element = (p: any) => <List {...p} />

const Block = ({ attributes, children, element }: any) => {
  switch (element.type) {
    case 'heading-one':
      return (
        <h1 style={getCSS(element)} {...attributes}>
          {children}
        </h1>
      )
    case 'heading-two':
      return (
        <h2 style={getCSS(element)} {...attributes}>
          {children}
        </h2>
      )
    case 'heading-tre':
      return (
        <h3 style={getCSS(element)} {...attributes}>
          {children}
        </h3>
      )
    case 'heading-for':
      return (
        <h4 style={getCSS(element)} {...attributes}>
          {children}
        </h4>
      )
    default:
      return (
        <p style={getCSS(element)} {...attributes}>
          {children}
        </p>
      )
  }
}

const List = (p: any) => {
  const { attributes, children, element } = p
  switch (element.type) {
    case 'table':
      return (
        <TableElement attributes={attributes} element={element}>
          {children}
        </TableElement>
      )
    case 'table-head':
      return (
        <thead className='table-light' {...attributes}>
          {children}
        </thead>
      )
    case 'table-body':
      return <tbody {...attributes}>{children}</tbody>
    case 'table-footer':
      return <tfoot {...attributes}>{children}</tfoot>
    case 'table-row':
      return <tr {...attributes}>{children}</tr>
    case 'header-cell':
      return (
        <Th attributes={attributes} element={element}>
          {children}
        </Th>
      )
    case 'table-cell':
      return (
        <Td attributes={attributes} element={element}>
          {children}
        </Td>
      )
    case 'image':
      return (
        <ImageElementView attributes={attributes} element={element}>
          {children}
        </ImageElementView>
      )
    case 'link':
      return (
        <LinkElementView attributes={attributes} element={element}>
          {children}
        </LinkElementView>
      )
    default:
      return (
        <Block attributes={attributes} element={element}>
          <ListElement attributes={attributes} element={element}>
            {children}
          </ListElement>
        </Block>
      )
  }
}

const TableElement = ({ attributes, children }: any) => {
  const editor = useSlateStatic()
  const [isSelecting] = Array.from(TableCursor.selection(editor))
  return (
    <table
      className={`table table-bordered ${isSelecting ? 'table-select-none' : ''}`}
      style={{ tableLayout: 'fixed', width: '100%' }}
      {...attributes}
    >
      {children}
    </table>
  )
}

const cellStyle = (element: any, selected: boolean): CSSProperties => {
  const { cellColor = 'transparent', cellBorder = '#ced4da', cellBorderWidth } = element
  return {
    backgroundColor: selected ? (cellColor === 'transparent' ? '#dbeafe' : cellColor) : cellColor,
    borderColor: cellBorder === 'transparent' ? 'transparent' : cellBorder,
    borderWidth: cellBorderWidth ?? 1,
    verticalAlign: 'top',
  }
}

const Th = ({ attributes, children, element }: any) => {
  const editor = useSlateStatic()
  const selected = TableCursor.isSelected(editor, element)
  return (
    <th {...attributes} rowSpan={element.rowSpan} colSpan={element.colSpan} style={cellStyle(element, selected)}>
      {children}
    </th>
  )
}

const Td = ({ attributes, children, element }: any) => {
  const editor = useSlateStatic()
  const selected = TableCursor.isSelected(editor, element)
  return (
    <td {...attributes} rowSpan={element.rowSpan} colSpan={element.colSpan} style={cellStyle(element, selected)}>
      {children}
    </td>
  )
}

const ImageElementView = ({ attributes, children, element }: any) => {
  const editor = useSlateStatic()
  const path = ReactEditor.findPath(editor as any, element)
  const selected = useSelected()
  const focused = useFocused()
  const { url } = element as ImageElement
  return (
    <div {...attributes} style={{ position: 'relative', width: '100%' }}>
      <div contentEditable={false}>
        <Button
          size='sm'
          variant='danger'
          style={{ position: 'absolute', right: 4, top: 4, zIndex: 2, padding: '0 .35rem' }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => Transforms.removeNodes(editor, { at: path })}
        >
          <i className='fas fa-times' />
        </Button>
        <img
          src={url}
          alt=''
          style={{
            display: 'block',
            width: '100%',
            boxShadow: selected && focused ? '0 0 0 3px #B4D5FF' : 'none',
          }}
        />
      </div>
      {children}
    </div>
  )
}

const LinkElementView = ({ attributes, children, element }: any) => {
  const selected = useSelected()
  const { url } = element as LinkElement
  return (
    <a
      {...attributes}
      href={url}
      style={{ color: '#0d6efd', textDecoration: 'underline', boxShadow: selected ? '0 0 0 3px #ddd' : '' }}
    >
      <InlineChromiumBugfix />
      {children}
      <InlineChromiumBugfix />
    </a>
  )
}

const InlineChromiumBugfix = () => (
  <span contentEditable={false} style={{ fontSize: 0 }}>
    {String.fromCodePoint(160)}
  </span>
)

const getCSS = ({ align, tabs, type, children }: BlockElement): CSSProperties => {
  const font = getFontUsa(type, children[0] as Child) / 10
  const t2 = tabs * 2
  const color = children[0] ? (children[0] as Child).color : '#000'
  return {
    float: 'right',
    textAlign: align,
    padding: '0 0 0 0',
    fontSize: `${font}rem`,
    minHeight: `${font}rem`,
    width: `calc(100% - ${t2}rem)`,
    margin: '.05rem .05rem .05rem .05rem',
    color,
    display: 'flex',
    justifyContent: align,
  }
}

const getFontSize = (type: BockType) => {
  if (type === 'heading-one') return 26
  if (type === 'heading-two') return 22
  if (type === 'heading-tre') return 18
  if (type === 'heading-for') return 14
  return 10
}

const getFontUsa = (type: BockType, children?: Child) => {
  const b = getFontSize(type)
  const c = children?.fontSize
  if (c) return c < b ? b : c
  return b
}

const ListElement = ({ element, children }: { element: BlockElement; attributes: any; children: any }) => {
  const { list } = element
  return list === 'paragraph' ? (
    <div style={getCSSNoList(element)}>{children}</div>
  ) : (
    <div style={getCSSList(element)}>{children}</div>
  )
}

const getCSSNoList = ({ align }: any): CSSProperties => {
  return {
    padding: '0 0 0 0',
    width: `fit-content`,
    textAlign: align,
  }
}

const getCSSList = ({ tabs, type, list, children, align }: BlockElement): CSSProperties => {
  const font = getFontUsa(type, children[0] as Child) / 10
  const t2 = tabs * 2
  const t = list === 'paragraph' ? t2 : t2 + font
  const s =
    list === 'paragraph' ? {} : { display: 'list-item', listStyleType: list === 'bulleted-list' ? 'disc' : 'square' }
  return {
    padding: '0 0 0 0',
    width: `fit-content`,
    ...s,
    marginLeft: `${t}rem`,
    textAlign: align,
  }
}

import React, { CSSProperties } from 'react'
import { BlockElement, BockType, Child, ImageElement, LinkElement, TableCellElement } from './Data'

export const VerLeaf = ({ leaf }: { leaf: Child }) => {
  const { color, backgroundColor, fontFamily, fontSize, bold, italic, underline, text } = leaf
  const style = {
    color,
    fontFamily,
    backgroundColor,
    fontSize: fontSize ? `${fontSize / 10}rem` : undefined,
    fontWeight: bold ? 'bold' : 'normal',
    fontStyle: italic ? 'italic' : 'normal',
    textDecoration: underline ? 'underline' : 'none',
  }
  return <span style={style} dangerouslySetInnerHTML={{ __html: (text ?? '').replaceAll('¤', '"') }} />
}

// Recursive renderer: handles text leaves, inline links and every block/table node.
export const VerNode = ({ node, keyProp }: { node: any; keyProp?: any }): any => {
  if (node == null) return null
  if (typeof node.text === 'string') return <VerLeaf key={keyProp} leaf={node} />
  return (
    <VerElement key={keyProp} element={node}>
      {(node.children ?? []).map((child: any, i: number) => (
        <VerNode key={i} keyProp={i} node={child} />
      ))}
    </VerElement>
  )
}

export const VerElement = (p: { element: any; children: any }) => <List {...p} />

const List = (p: { element: any; children: any }) => {
  const { children, element } = p
  switch (element.type) {
    case 'table':
      return <Table>{children}</Table>
    case 'table-head':
      return <thead>{children}</thead>
    case 'table-body':
      return <tbody>{children}</tbody>
    case 'table-footer':
      return <tfoot>{children}</tfoot>
    case 'table-row':
      return <tr>{children}</tr>
    case 'header-cell':
      return (
        <VerCell element={element} header>
          {children}
        </VerCell>
      )
    case 'table-cell':
      return <VerCell element={element}>{children}</VerCell>
    case 'image':
      return <VerImage element={element} />
    case 'link':
      return <VerLink element={element}>{children}</VerLink>
    default:
      return <Block element={element}>{children}</Block>
  }
}

const Table = ({ children }: { children: any }) => (
  <table style={{ tableLayout: 'fixed', width: '100%', borderCollapse: 'collapse' }}>{children}</table>
)

export const VerCell = ({
  element,
  header,
  children,
}: {
  element: TableCellElement
  header?: boolean
  children?: any
}) => {
  const { cellColor = 'transparent', cellBorder = '#ced4da', cellBorderWidth } = element
  const style: CSSProperties = {
    backgroundColor: cellColor,
    borderColor: cellBorder === 'transparent' ? 'transparent' : cellBorder,
    borderWidth: cellBorderWidth ?? 1,
    borderStyle: 'solid',
    verticalAlign: 'top',
    padding: '.25rem',
  }
  const Tag = (header ? 'th' : 'td') as any
  return (
    <Tag rowSpan={element.rowSpan} colSpan={element.colSpan} style={style}>
      {children ??
        (element.children ?? []).map((child: any, i: number) => <VerNode key={i} keyProp={i} node={child} />)}
    </Tag>
  )
}

const VerImage = ({ element }: { element: ImageElement }) => (
  <img src={element.url} alt='' style={{ display: 'block', width: '100%' }} />
)

const VerLink = ({ element, children }: { element: LinkElement; children: any }) => (
  <a href={element.url} style={{ color: '#0d6efd', textDecoration: 'underline' }}>
    {children}
  </a>
)

const Block = ({ element, children }: { element: BlockElement; children: any }) => {
  switch (element.type) {
    case 'heading-one':
      return <h1 style={getCSS(element)}>{children}</h1>
    case 'heading-two':
      return <h2 style={getCSS(element)}>{children}</h2>
    case 'heading-tre':
      return <h3 style={getCSS(element)}>{children}</h3>
    case 'heading-for':
      return <h4 style={getCSS(element)}>{children}</h4>
    default:
      return <p style={getCSS(element)}>{children}</p>
  }
}

export function TextToHTML({ text }: { text: BlockElement[] }) {
  return (
    <>
      {text.map((e, i) => (
        <VerNode key={i} keyProp={i} node={e} />
      ))}
    </>
  )
}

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

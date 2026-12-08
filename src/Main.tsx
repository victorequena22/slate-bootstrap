import { Col } from 'react-bootstrap'
import { Editable, withReact, Slate, ReactEditor } from 'slate-react'
import { createEditor } from 'slate'
import { useCallback, useMemo, useState, useEffect } from 'react'
import { withHistory } from 'slate-history'
import { withTable } from 'slate-table'
import { EditModal } from './Modal'
import { AlingMenu, ListMenu, TabsMenu, TypeMenu, LinkMenu, ImageMenu, TableMenu, CellMenu } from './BlockProps'
import { BlockElement, defaultBlock, getText, setText as st } from './Data'
import { Element } from './Element'
import { Leaf } from './Mark'
import { ColorButton, BackButton, FontStyle, MarkMenu } from './MarkProps'
import { hotKeysValue } from './HotKeys'
import { TextToHTML as TextToHTMLVer } from './Ver'
import { withInlines } from './HyperLink'
import { withLists } from './List'
import React from 'react'
export { EditModal }
export interface Props {
  value: BlockElement[]
  onChange: (value: BlockElement[]) => void
  id?: string | number
  error?: string
  colores?: string[]
}

export const tableBlocks = {
  table: 'table',
  thead: 'table-head',
  tbody: 'table-body',
  tfoot: 'table-footer',
  tr: 'table-row',
  th: 'header-cell',
  td: 'table-cell',
  content: 'paragraph',
} as const

export const Texto = ({ value, onChange, id, colores, error }: Props) => {
  const renderElement = useCallback((props: any) => <Element {...props} />, [])
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, [])
  const editor = useMemo(
    () =>
      withTable(withLists(withInlines(withReact(withHistory(createEditor() as ReactEditor)))), {
        blocks: tableBlocks as any,
      } as any),
    [],
  )
  const [text, setText] = useState(value.length ? st(value) : defaultBlock)
  const [up, setUP] = useState(false)
  const setHtml = useCallback(() => onChange(getText(text) as any), [text, onChange])
  useEffect(() => {
    setTimeout(() => setUP(!up), 1)
  }, [text])
  useEffect(() => setHtml(), [up])
  return (
    <Slate editor={editor} value={text as any} onChange={setText as any}>
      <Col className='d-flex flex-wrap' xs={12}>
        <MarkMenu />
        <ColorButton colores={colores} />
        <BackButton colores={colores} />
        <AlingMenu />
        <TabsMenu />
        <ListMenu />
        <TypeMenu />
        <LinkMenu />
        <ImageMenu />
        <TableMenu />
        <CellMenu />
        <FontStyle />
      </Col>
      <Col xs={12} className='mt-1'>
        {error ? <small style={{ color: '#dc3545' }}>{error}</small> : <></>}
        <Editable
          id={'slate' + id}
          spellCheck
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          onKeyDown={(event: any) => hotKeysValue(editor, event)}
          style={{
            padding: '.5rem .5rem .5rem .5rem',
            width: '100%',
            minWidth: '100px',
            maxHeight: '70vh',
            border: error ? 'solid 1px #dc3545' : 'solid 1px #ced4da',
            overflowX: 'hidden',
            minHeight: '30px',
            overflowY: 'auto',
            borderRadius: '.25rem',
          }}
        />
      </Col>
    </Slate>
  )
}

export function TextToHTML({ text }: { text: BlockElement[] }) {
  return <TextToHTMLVer text={text as any} />
}

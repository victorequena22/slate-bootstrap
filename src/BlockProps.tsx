import { ButtonGroup, Overlay, Popover, Button, FormControl } from 'react-bootstrap'
import { useSlate } from 'slate-react'
import { ButtonConfig } from '@victorequena22/component-bootstrap'
import React, { useCallback, useRef, useState } from 'react'
import { getTabs, setTabs, useIsBlockProps } from './BlockUtils'
import { createOrChageList } from './List'
import { getLinkUrl, insertLink, isLinkActive, unwrapLink } from './HyperLink'
import { insertImage, isImageUrl } from './Media'
import { TableCursor, TableEditor } from 'slate-table'
import { useCellProps } from './CellProps'

interface IProps {
  left?: number
}
//block menus
export const TabsMenu = ({ left = 2 }: IProps) => {
  const editor = useSlate()
  const tabs = getTabs(editor)
  return (
    <ButtonGroup className={`ms-${left}`}>
      <ButtonConfig
        tip='TABULAR TEXTO A LA IZQUIERDA'
        icon='fas fa-angle-left'
        action={() => setTabs(editor, tabs - 1)}
      />
      <ButtonConfig
        tip='TABULAR TEXTO A LA DERECHA'
        icon='fas fa-angle-right'
        action={() => setTabs(editor, tabs + 1)}
      />
    </ButtonGroup>
  )
}
export const AlingMenu = ({ left = 2 }: IProps) => {
  const [val, set] = useIsBlockProps('align')
  return (
    <ButtonGroup className={`ms-${left}`}>
      <ButtonConfig
        tip='ALINEAR TEXTO A LA IZQUIERDA'
        icon='fas fa-align-left'
        active={val('left')}
        action={() => set('left')}
      />
      <ButtonConfig
        tip='CENTRAR TEXTO'
        icon='fas fa-align-center'
        active={val('center')}
        action={() => set('center')}
      />
      <ButtonConfig
        tip='ALINEAR TEXTO A LA DERECHA'
        icon='fas fa-align-right'
        active={val('right')}
        action={() => set('right')}
      />
      <ButtonConfig
        tip='JUSTIFICAR TEXTO'
        icon='fas fa-align-justify'
        active={val('justify')}
        action={() => set('justify')}
      />
    </ButtonGroup>
  )
}
export const TypeMenu = ({ left = 2 }: IProps) => {
  const [val, set] = useIsBlockProps('type')
  return (
    <ButtonGroup className={`ms-${left}`}>
      <ButtonConfig
        tip='TITULO 1'
        icon='fas fa-heading'
        active={val('heading-one')}
        action={() => set('heading-one')}
      />
      <ButtonConfig tip='TITULO 2' icon='fas fa-h1' active={val('heading-two')} action={() => set('heading-two')} />
      <ButtonConfig tip='TITULO 3' icon='fas fa-h2' active={val('heading-tre')} action={() => set('heading-tre')} />
      <ButtonConfig tip='TITULO 4' icon='fas fa-h3' active={val('heading-for')} action={() => set('heading-for')} />
    </ButtonGroup>
  )
}
export const ListMenu = ({ left = 2 }: IProps) => {
  const editor = useSlate()
  const [val, set] = useIsBlockProps('list')
  return (
    <ButtonGroup className={`ms-${left}`}>
      <ButtonConfig
        tip='LISTA CON PUNTOS'
        icon='fas fa-list-ul'
        active={val('bulleted-list')}
        action={() => (val('bulleted-list') ? set('paragraph') : createOrChageList(editor, 'bulleted-list'))}
      />
      <ButtonConfig
        tip='LISTA ORDENADA'
        icon='fas fa-list-ol'
        active={val('numbered-list')}
        action={() => (val('numbered-list') ? set('paragraph') : createOrChageList(editor, 'numbered-list'))}
      />
      <ButtonConfig tip='SACAR DE LA LISTA' icon='fas fa-list' action={() => set('paragraph')} />
    </ButtonGroup>
  )
}

const usePopover = () => {
  const [target, setTarget] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const toggle = useCallback((e: React.MouseEvent) => {
    setTarget(e.currentTarget)
    setOpen((o) => !o)
  }, [])
  const close = useCallback(() => setOpen(false), [])
  return { target, open, toggle, close }
}

export const LinkMenu = ({ left = 2 }: IProps) => {
  const editor = useSlate()
  const { target, open, toggle, close } = usePopover()
  const [url, setUrl] = useState('')
  const [text, setText] = useState('')
  const active = isLinkActive(editor)
  const onOpen = (e: React.MouseEvent) => {
    setUrl(getLinkUrl(editor))
    setText('')
    toggle(e)
  }
  const add = () => {
    insertLink(editor, url, text || undefined)
    close()
  }
  return (
    <>
      <ButtonGroup className={`ms-${left}`}>
        <Button
          size='sm'
          variant={active ? 'dark' : 'outline-dark'}
          style={{ width: 32, height: 24 }}
          onClick={onOpen}
          data-tip='INSERTAR ENLACE'
        >
          <i className='fas fa-link' />
        </Button>
        <ButtonConfig
          tip='QUITAR ENLACE'
          icon='fas fa-link-slash'
          disabled={!active}
          action={() => unwrapLink(editor)}
        />
      </ButtonGroup>
      <Overlay target={target} show={open} placement='bottom-start' rootClose onHide={close}>
        {(props) => (
          <Popover id='link-popover' {...props}>
            <Popover.Body style={{ minWidth: 260 }}>
              <FormControl
                size='sm'
                placeholder='https://...'
                className='mb-2'
                value={url}
                onChange={(e) => setUrl(e.currentTarget.value)}
              />
              {!active && (
                <FormControl
                  size='sm'
                  placeholder='Texto'
                  className='mb-2'
                  value={text}
                  onChange={(e) => setText(e.currentTarget.value)}
                />
              )}
              <Button size='sm' variant='primary' className='w-100' disabled={!url} onClick={add}>
                <i className='fas fa-plus me-1' /> Agregar enlace
              </Button>
            </Popover.Body>
          </Popover>
        )}
      </Overlay>
    </>
  )
}

export const ImageMenu = ({ left = 2 }: IProps) => {
  const editor = useSlate()
  const { target, open, toggle, close } = usePopover()
  const [url, setUrl] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const add = () => {
    if (!isImageUrl(url)) return
    insertImage(editor, url)
    setUrl('')
    close()
  }
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      insertImage(editor, reader.result as string)
      close()
    }
    reader.readAsDataURL(file)
  }
  return (
    <>
      <ButtonGroup className={`ms-${left}`}>
        <Button
          size='sm'
          variant='outline-dark'
          style={{ width: 32, height: 24 }}
          onClick={toggle}
          data-tip='INSERTAR IMAGEN'
        >
          <i className='fas fa-image' />
        </Button>
      </ButtonGroup>
      <Overlay target={target} show={open} placement='bottom-start' rootClose onHide={close}>
        {(props) => (
          <Popover id='image-popover' {...props}>
            <Popover.Body style={{ minWidth: 260 }}>
              <FormControl
                size='sm'
                placeholder='https://.../imagen.png'
                className='mb-2'
                value={url}
                onChange={(e) => setUrl(e.currentTarget.value)}
              />
              <Button size='sm' variant='primary' className='w-100 mb-2' disabled={!isImageUrl(url)} onClick={add}>
                <i className='fas fa-plus me-1' /> Agregar por URL
              </Button>
              <Button size='sm' variant='secondary' className='w-100' onClick={() => fileRef.current?.click()}>
                <i className='fas fa-upload me-1' /> Subir archivo
              </Button>
              <input ref={fileRef} type='file' accept='image/*' style={{ display: 'none' }} onChange={onFile} />
            </Popover.Body>
          </Popover>
        )}
      </Overlay>
    </>
  )
}

export const TableMenu = ({ left = 2 }: IProps) => {
  const editor = useSlate()
  const { target, open, toggle, close } = usePopover()
  const inTable = TableCursor.isInTable(editor)
  const run = (fn: () => void) => () => {
    fn()
    close()
  }
  return (
    <>
      <ButtonGroup className={`ms-${left}`}>
        <Button
          size='sm'
          variant={inTable ? 'dark' : 'outline-dark'}
          style={{ width: 32, height: 24 }}
          onClick={toggle}
          data-tip='TABLA'
        >
          <i className='fas fa-table' />
        </Button>
      </ButtonGroup>
      <Overlay target={target} show={open} placement='bottom-start' rootClose onHide={close}>
        {(props) => (
          <Popover id='table-popover' {...props}>
            <Popover.Body style={{ minWidth: 240 }}>
              <Button
                size='sm'
                variant='outline-secondary'
                className='w-100 text-start mb-1'
                onClick={run(() => TableEditor.insertTable(editor, { rows: 3, cols: 3 }))}
              >
                <i className='fas fa-table me-2' /> Insertar tabla 3x3
              </Button>
              <Button
                size='sm'
                variant='outline-secondary'
                className='w-100 text-start mb-1'
                disabled={!TableEditor.canMerge(editor)}
                onClick={run(() => TableEditor.merge(editor))}
              >
                <i className='fas fa-object-group me-2' /> Unir celdas
              </Button>
              <Button
                size='sm'
                variant='outline-secondary'
                className='w-100 text-start mb-1'
                disabled={!inTable}
                onClick={run(() => TableEditor.split(editor))}
              >
                <i className='fas fa-object-ungroup me-2' /> Separar celdas
              </Button>
              <hr className='my-1' />
              <Button
                size='sm'
                variant='outline-secondary'
                className='w-100 text-start mb-1'
                disabled={!inTable}
                onClick={run(() => TableEditor.insertRow(editor, { before: true }))}
              >
                <i className='fas fa-arrow-up me-2' /> Fila arriba
              </Button>
              <Button
                size='sm'
                variant='outline-secondary'
                className='w-100 text-start mb-1'
                disabled={!inTable}
                onClick={run(() => TableEditor.insertRow(editor))}
              >
                <i className='fas fa-arrow-down me-2' /> Fila abajo
              </Button>
              <Button
                size='sm'
                variant='outline-secondary'
                className='w-100 text-start mb-1'
                disabled={!inTable}
                onClick={run(() => TableEditor.insertColumn(editor, { before: true }))}
              >
                <i className='fas fa-arrow-left me-2' /> Columna izquierda
              </Button>
              <Button
                size='sm'
                variant='outline-secondary'
                className='w-100 text-start mb-1'
                disabled={!inTable}
                onClick={run(() => TableEditor.insertColumn(editor))}
              >
                <i className='fas fa-arrow-right me-2' /> Columna derecha
              </Button>
              <hr className='my-1' />
              <Button
                size='sm'
                variant='outline-danger'
                className='w-100 text-start mb-1'
                disabled={!inTable}
                onClick={run(() => TableEditor.removeRow(editor))}
              >
                <i className='fas fa-trash me-2' /> Borrar fila
              </Button>
              <Button
                size='sm'
                variant='outline-danger'
                className='w-100 text-start mb-1'
                disabled={!inTable}
                onClick={run(() => TableEditor.removeColumn(editor))}
              >
                <i className='fas fa-trash me-2' /> Borrar columna
              </Button>
              <Button
                size='sm'
                variant='outline-danger'
                className='w-100 text-start'
                disabled={!inTable}
                onClick={run(() => TableEditor.removeTable(editor))}
              >
                <i className='fas fa-trash me-2' /> Borrar tabla
              </Button>
            </Popover.Body>
          </Popover>
        )}
      </Overlay>
    </>
  )
}

export const CellMenu = ({ left = 2 }: IProps) => {
  const editor = useSlate()
  const { target, open, toggle, close } = usePopover()
  const colors = ['transparent', '#cfe2ff', '#d1e7dd', '#fff3cd', '#f8d7da', '#e2d9f3', '#ced4da']
  const borders = ['transparent', '#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1', '#adb5bd']
  const [, setColor] = useCellProps(editor, 'cellColor')
  const [, setBorder] = useCellProps(editor, 'cellBorder')
  if (!TableCursor.isInTable(editor)) return <></>
  return (
    <>
      <ButtonGroup className={`ms-${left}`}>
        <Button size='sm' variant='outline-dark' style={{ width: 32, height: 24 }} onClick={toggle} data-tip='CELDA'>
          <i className='fas fa-table-cells-large' />
        </Button>
      </ButtonGroup>
      <Overlay target={target} show={open} placement='bottom-start' rootClose onHide={close}>
        {(props) => (
          <Popover id='cell-popover' {...props}>
            <Popover.Body style={{ minWidth: 200 }}>
              <div className='mb-1 small'>Color de celda</div>
              <div className='d-flex flex-wrap mb-2'>
                {colors.map((c) => (
                  <Button
                    key={c}
                    size='sm'
                    variant='outline-secondary'
                    className='me-1 mb-1'
                    style={{ width: 26, height: 26, backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
              <div className='mb-1 small'>Color de borde</div>
              <div className='d-flex flex-wrap'>
                {borders.map((c) => (
                  <Button
                    key={c}
                    size='sm'
                    variant='outline-secondary'
                    className='me-1 mb-1'
                    style={{ width: 26, height: 26, backgroundColor: c }}
                    onClick={() => setBorder(c)}
                  />
                ))}
              </div>
            </Popover.Body>
          </Popover>
        )}
      </Overlay>
    </>
  )
}

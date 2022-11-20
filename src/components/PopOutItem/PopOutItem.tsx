import React, {
  forwardRef,
  MutableRefObject,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import ReactDOM from 'react-dom'

import { MasonryLib } from '../../types'

type Props = {
  children: ReactNode
  onClose: () => void
  position: MasonryLib.Position
  size: MasonryLib.Size
  title: string
}

export const PopOutItem = forwardRef(
  ({ children, onClose, position, size, title }: Props, ref) => {
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    const externalWindowRef = useRef<Window | null>(null)

    useEffect(() => {
      const features = `width=${size.width}, height=${size.height}, left=${position}, top=${position}`

      externalWindowRef.current = window.open('', title, features)

      const externalWindow = externalWindowRef.current

      let containerElement = null
      let stylesTimeout: number
      if (externalWindow) {
        containerElement = externalWindow.document.createElement('div')

        externalWindow.document.body.appendChild(containerElement)

        stylesTimeout = window.setTimeout(() => {
          copyStyles(document, externalWindow.document)
        }, 50)

        externalWindow.document.title = title

        // Make sure the window closes when the component unloads
        externalWindow.addEventListener('beforeunload', onClose)
        // eslint-disable-next-line padding-line-between-statements
        ;(ref as MutableRefObject<Window | null>).current = externalWindow

        setContainer(containerElement)
      }

      return () => {
        if (stylesTimeout) {
          clearTimeout(stylesTimeout)
        }

        if (externalWindow) {
          externalWindow.close()
        }
      }
      // Do this once
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const closeWindow = useCallback(() => {
      if (!externalWindowRef.current || externalWindowRef.current.closed) {
        return
      }

      externalWindowRef.current.close()
    }, [])

    useEffect(() => {
      window.addEventListener('unload', closeWindow)

      return () => {
        window.removeEventListener('unload', closeWindow)
      }
    }, [closeWindow])

    if (!container) {
      return null
    }

    return <>{ReactDOM.createPortal(children, container)}</>
  },
)

function copyStyles(sourceDoc: Document, targetDoc: Document) {
  let inlineStyles = ''

  ;[...Array.from(sourceDoc.styleSheets)].forEach((styleSheet) => {
    try {
      ;[...Array.from(styleSheet.cssRules)].forEach(({ cssText }) => {
        inlineStyles += ` ${cssText}`
      })
    } catch (e) {
      if (styleSheet.href) {
        const newLinkEl = sourceDoc.createElement('link')

        newLinkEl.crossOrigin = 'anonymous'

        newLinkEl.rel = 'stylesheet'

        newLinkEl.href = styleSheet.href

        targetDoc.head.appendChild(newLinkEl)
      }
    }
  })

  const newStyleEl = sourceDoc.createElement('style')

  newStyleEl.appendChild(sourceDoc.createTextNode(inlineStyles))

  targetDoc.head.appendChild(newStyleEl)
}

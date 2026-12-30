import { useEffect, useRef } from 'react'

export default function Modal({ title, onCancel, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      // Escape: React state decides whether the dialog closes.
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          onCancel?.()
        }
      }}
      onCancel={(e) => e.preventDefault()}
    >
      <h2 id="modal-title">{title}</h2>
      {children}
    </dialog>
  )
}

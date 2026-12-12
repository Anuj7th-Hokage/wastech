import { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  open,
  title,
  description,
  onClose,
  children,
  wide,
  closeOnOverlay = true,
  showCloseButton = true,
  className = '',
  headerIcon,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  if (!open) return null;

  function handleBackdropClick(event) {
    if (!closeOnOverlay || event.target !== event.currentTarget) return;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    const { clientX, clientY } = event;
    if (clientX < left || clientX > right || clientY < top || clientY > bottom) onClose?.();
  }

  return (
    <dialog
      ref={dialogRef}
      className={['modal-card', wide && 'wide', className].filter(Boolean).join(' ')}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onClick={handleBackdropClick}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
    >
      <div className="modal-surface">
        {title && (
          <header className="modal-heading">
            {headerIcon}
            <h2 id={titleId}>{title}</h2>
            {showCloseButton && onClose && (
              <button type="button" className="btn btn-secondary modal-close" onClick={onClose} aria-label="Close dialog">
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </header>
        )}
        {description && <p id={descriptionId} className="modal-description">{description}</p>}
        {children}
      </div>
    </dialog>
  );
}

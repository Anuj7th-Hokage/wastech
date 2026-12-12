import { useEffect } from 'react';
import { Check } from 'lucide-react';
import Modal from './Modal';

export default function SuccessDialog({ open, title, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => onClose(), 3000);
    return () => clearTimeout(t);
  }, [open, onClose]);

  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      showCloseButton={false}
      className="modal-success"
      headerIcon={(
        <div className="success-check">
          <Check size={24} strokeWidth={2.5} aria-hidden="true" />
        </div>
      )}
    >
      <div className="modal-actions">
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Continue
        </button>
      </div>
      <div className="progress-bar-track" aria-hidden="true">
        <div className="progress-bar-fill" key={title} />
      </div>
    </Modal>
  );
}

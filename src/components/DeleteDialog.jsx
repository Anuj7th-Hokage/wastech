import Modal from './Modal';

export default function DeleteDialog({ open, onCancel, onConfirm, message }) {
  return (
    <Modal open={open} title="Delete this record?" description={message} onClose={onCancel} showCloseButton={false} className="modal-delete">
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>
          Delete
        </button>
      </div>
    </Modal>
  );
}

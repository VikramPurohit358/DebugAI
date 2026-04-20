import React from 'react';

export default function ConfirmModal({
  isOpen,
  message,
  onConfirm,
  onCancel,
  title = 'Confirm Action',
  confirmText = 'Confirm',
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-md rounded-lg border border-terracotta-200 bg-white p-5 shadow">
        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <div className="mt-5 flex gap-3">
          <button
            className="flex-1 rounded-md border border-terracotta-300 px-4 py-2 text-sm font-medium text-terracotta-700 hover:bg-terracotta-50"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="flex-1 rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white hover:bg-terracotta-700"
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";

interface AddInvoiceModalProps {
  isOpen: boolean;
  clientName: string;
  onClose: () => void;
  onSubmit: (
    description: string,
    expectedAmount: number,
    dueDate?: string,
  ) => Promise<void>;
}

export default function AddInvoiceModal({
  isOpen,
  clientName,
  onClose,
  onSubmit,
}: AddInvoiceModalProps) {
  const [description, setDescription] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [dueDate, setDueDate] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount) {
      setError("Description and expected amount are required");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await onSubmit(description, Number(amount), dueDate || undefined);
      // Reset form on success
      setDescription("");
      setAmount("");
      setDueDate("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create invoice");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background-custom/80 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border-custom rounded-lg w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-border-custom/50 pb-3">
          <div>
            <h3 className="text-lg font-bold">Create New Invoice</h3>
            <p className="text-xs text-text-secondary">For: {clientName}</p>
          </div>
          <button
            onClick={() => {
              onClose();
              setError(null);
            }}
            className="text-text-secondary hover:text-text-primary focus:outline-none flex items-center justify-center"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={16} />
            <p className="sr-only">cancel</p>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-status-unmatched/10 border border-status-unmatched/20 rounded text-status-unmatched text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label
              htmlFor="invoiceDescriptionInput"
              className="text-xs font-semibold text-text-secondary block"
            >
              Description
            </label>
            <input
              id="invoiceDescriptionInput"
              type="text"
              required
              aria-label="Invoice Description"
              title="Invoice Description"
              placeholder="e.g. Web Development Sprint 2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-background-custom border border-border-custom rounded px-3 py-2 text-sm focus:outline-none focus:border-brand text-text-primary"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="invoiceAmountInput"
              className="text-xs font-semibold text-text-secondary block"
            >
              Expected Amount (NGN)
            </label>
            <input
              id="invoiceAmountInput"
              type="number"
              required
              min="1"
              aria-label="Expected Amount"
              title="Expected Amount"
              placeholder="e.g. 150000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-background-custom border border-border-custom rounded px-3 py-2 text-sm focus:outline-none focus:border-brand text-text-primary"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="invoiceDueDateInput"
              className="text-xs font-semibold text-text-secondary block"
            >
              Due Date (Optional)
            </label>
            <input
              id="invoiceDueDateInput"
              type="date"
              aria-label="Due Date"
              title="Due Date"
              placeholder="yyyy-mm-dd"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-background-custom border border-border-custom rounded px-3 py-2 text-sm focus:outline-none focus:border-brand text-text-primary"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                setError(null);
              }}
              className="btn-secondary text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary text-xs"
            >
              {submitting ? "Creating..." : "Create Invoice"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

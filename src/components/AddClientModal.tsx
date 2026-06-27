import React, { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, email: string) => Promise<void>;
}

export default function AddClientModal({
  isOpen,
  onClose,
  onSubmit,
}: AddClientModalProps) {
  const [clientName, setClientName] = useState<string>("");
  const [clientEmail, setClientEmail] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setError("Client name is required");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await onSubmit(clientName, clientEmail);
      // Reset form on success
      setClientName("");
      setClientEmail("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add client");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background-custom/80 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border-custom rounded-lg w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-border-custom/50 pb-3">
          <h3 className="text-lg font-bold">Add New Client</h3>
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
              htmlFor="clientNameInput"
              className="text-xs font-semibold text-text-secondary block"
            >
              Client Name
            </label>
            <input
              id="clientNameInput"
              type="text"
              required
              aria-label="Client Name"
              title="Client Name"
              placeholder="e.g. Acme Corp"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full bg-background-custom border border-border-custom rounded px-3 py-2 text-sm focus:outline-none focus:border-brand text-text-primary"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="clientEmailInput"
              className="text-xs font-semibold text-text-secondary block"
            >
              Client Email (Optional)
            </label>
            <input
              id="clientEmailInput"
              type="email"
              aria-label="Client Email"
              title="Client Email"
              placeholder="e.g. billing@acme.com"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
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
              {submitting ? "Provisioning..." : "Add Client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

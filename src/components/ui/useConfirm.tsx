"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export function useConfirm() {
  const [state, setState] = useState<{
    open: boolean;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  function confirm(message: string, onConfirm: () => void) {
    setState({ open: true, message, onConfirm });
  }

  const dialog = state && (
    <Modal
      open={state.open}
      onClose={() => setState(null)}
      title="Are you sure?"
      width="max-w-sm"
    >
      <p className="text-sm text-text-secondary mb-5">{state.message}</p>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={() => setState(null)}>
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            state.onConfirm();
            setState(null);
          }}
        >
          Delete
        </Button>
      </div>
    </Modal>
  );

  return { confirm, dialog };
}

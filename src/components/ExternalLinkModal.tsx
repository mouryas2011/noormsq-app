import React from 'react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import { ExternalLinkRequest } from '../types';
import { APP_INFO } from '../constants/theme';

interface ExternalLinkModalProps {
  request: ExternalLinkRequest | null;
  customNoticeHindi?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ExternalLinkModal: React.FC<ExternalLinkModalProps> = ({
  request,
  customNoticeHindi,
  onCancel,
  onConfirm,
}) => {
  if (!request) return null;

  const hindiNote = customNoticeHindi || APP_INFO.linkNoticeHindi;

  return (
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="ext-link-title">
      <div className="modal-sheet stack" onClick={(e) => e.stopPropagation()} style={{ gap: 12 }}>
        <div className="row" style={{ gap: 8 }}>
          <ShieldAlert size={22} color="#C89B3C" style={{ flexShrink: 0 }} />
          <h3 id="ext-link-title" style={{ margin: 0, fontSize: '1.02rem' }}>
            External Website Notice
          </h3>
        </div>

        <div
          className="card card-gold stack"
          style={{ gap: 8, padding: 12 }}
        >
          <p className="hindi-text" style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>
            {hindiNote}
          </p>
          <div className="divider" />
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            You are leaving Noormsq to open <strong>{request.label}</strong> in your external browser. Noormsq is not affiliated with any government department and never saves any ID, OTP, or document.
          </p>
        </div>

        <div
          style={{
            background: 'var(--surface-alt)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '8px 10px',
            fontSize: '0.74rem',
            wordBreak: 'break-all',
            color: 'var(--forest)',
          }}
        >
          {request.url}
        </div>

        <div className="grid-2">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            <ExternalLink size={15} /> Continue to Official Site
          </button>
        </div>
      </div>
    </div>
  );
};

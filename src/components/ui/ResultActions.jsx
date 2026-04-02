import { useState } from 'react';
import { useAppSettings } from '../../contexts/AppSettingsContext';

function ResultActions({ title, lines }) {
  const { t } = useAppSettings();
  const [copyStatus, setCopyStatus] = useState('');

  const text = `${title}\n${lines.join('\n')}`;

  const onShare = async () => {
    if (navigator.share) {
      await navigator.share({ title, text });
      return;
    }

    await navigator.clipboard.writeText(text);
    setCopyStatus(t('copied'));
    setTimeout(() => setCopyStatus(''), 2000);
  };

  const onDownload = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${title.toLowerCase().replace(/\s+/g, '-')}-result.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const onCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus('Link copied');
      setTimeout(() => setCopyStatus(''), 2000);
    } catch {
      setCopyStatus('Unable to copy link');
      setTimeout(() => setCopyStatus(''), 2000);
    }
  };

  const onExportPdf = () => {
    const reportHtml = `
      <html>
        <head>
          <title>${title} - Loan Strategy Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
            h1 { margin: 0 0 12px; }
            .meta { margin-bottom: 16px; color: #475569; }
            ul { padding-left: 18px; }
            li { margin: 8px 0; }
            .note { margin-top: 20px; font-size: 12px; color: #64748b; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <p class="meta">Generated from Finance Tool Platform</p>
          <ul>${lines.map((line) => `<li>${line}</li>`).join('')}</ul>
          <p class="note">This report provides estimates only.</p>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      setCopyStatus('Popup blocked. Allow popups to export PDF.');
      setTimeout(() => setCopyStatus(''), 2500);
      return;
    }

    printWindow.document.write(reportHtml);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onShare}
          className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          {t('share')}
        </button>
        <button
          type="button"
          onClick={onDownload}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
        >
          {t('download')}
        </button>
        <button
          type="button"
          onClick={onCopyLink}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
        >
          Copy Link
        </button>
        <button
          type="button"
          onClick={onExportPdf}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
        >
          Export PDF
        </button>
      </div>
      {copyStatus && <p className="text-xs text-mint">{copyStatus}</p>}
    </div>
  );
}

export default ResultActions;

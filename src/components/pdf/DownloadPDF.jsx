/**
 * DownloadPDF — PDF download button using @react-pdf/renderer.
 * Uses PDFDownloadLink for one-click download.
 */


import { PDFDownloadLink } from '@react-pdf/renderer';
import { Loader2, FileDown } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import ResumePDF from '../pdf/ResumePDF';

const sanitize = (s) =>
  (s || '')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '_');

const DownloadPDF = () => {
  const { state } = useResume();

  const name = sanitize(state.personalInfo.name);
  const title = sanitize(state.personalInfo.targetTitle);
  const parts = [name, title, 'Resume'].filter(Boolean);
  const fileName = parts.length > 1 ? `${parts.join('_')}.pdf` : 'Resume.pdf';

  return (
    <PDFDownloadLink
      document={<ResumePDF resumeState={state} />}
      fileName={fileName}
      className="btn"
      style={{
        textDecoration: 'none',
        background: 'linear-gradient(to right, var(--color-accent-primary), var(--color-accent-secondary))',
        color: 'white',
        border: 'none',
        padding: '0.5rem 1rem',
        borderRadius: '0.5rem',
        fontWeight: '600',
        fontSize: '0.875rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        boxShadow: '0 4px 12px var(--color-accent-glow)',
        transition: 'all 0.2s ease',
      }}
    >
      {({ loading }) =>
        loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <FileDown size={16} />
            Export PDF
          </>
        )
      }
    </PDFDownloadLink>
  );
};

export default DownloadPDF;

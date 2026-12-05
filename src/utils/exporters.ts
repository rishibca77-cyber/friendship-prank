import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import {
  AwardItem,
  InvestigationScores,
  SubjectProfile,
} from '../types/investigation';

export async function exportElementAsPng(
  element: HTMLElement,
  filename: string
): Promise<boolean> {
  try {
    const dataUrl = await toPng(element, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#FFF8E9',
    });
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
    return true;
  } catch (err) {
    console.error('PNG export failed:', err);
    return false;
  }
}

export function exportInvestigationReportPdf(
  subject: SubjectProfile,
  scores: InvestigationScores,
  awards: AwardItem[],
  roasts: string[],
  courtDecision: 'accepted' | 'appealed' | null
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;

  // Cream dossier paper background
  doc.setFillColor(255, 248, 233);
  doc.rect(0, 0, pageWidth, doc.internal.pageSize.getHeight(), 'F');

  // Outer official border
  doc.setDrawColor(52, 42, 37);
  doc.setLineWidth(2);
  doc.rect(24, 24, pageWidth - 48, doc.internal.pageSize.getHeight() - 48);

  // Header Banner
  doc.setFillColor(255, 209, 102);
  doc.rect(margin, 44, contentWidth, 62, 'FD');

  doc.setTextColor(52, 42, 37);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('NOODLE BRAIN DETECTIVE AGENCY (NBDA)', margin + 14, 70);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    'CLASSIFIED FRIENDSHIP INVESTIGATION REPORT  ·  FOR COMEDY PURPOSES ONLY',
    margin + 14,
    90
  );

  // Red CLASSIFIED stamp box
  doc.setDrawColor(255, 112, 67);
  doc.setTextColor(255, 112, 67);
  doc.setLineWidth(2);
  doc.rect(pageWidth - margin - 110, 56, 98, 28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('CASE CLOSED', pageWidth - margin - 98, 74);

  // Subject Metadata
  let y = 132;
  doc.setTextColor(52, 42, 37);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`SUBJECT NAME: ${subject.name}`, margin, y);
  doc.text(`CASE ID: ${subject.caseId}`, margin + 280, y);

  y += 20;
  doc.setFont('helvetica', 'normal');
  doc.text(
    `KNOWN ALIAS: ${subject.nickname || 'Certified Noodle Suspect'}`,
    margin,
    y
  );
  doc.text('STATUS: COMPLETED', margin + 280, y);

  y += 16;
  doc.setDrawColor(52, 42, 37);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);

  // Findings Section
  y += 26;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('OFFICIAL INVESTIGATION FINDINGS', margin, y);

  const findings: [string, string][] = [
    ['Brain Activity Connection', `${scores.brainConnectionPct}% (${scores.thinkingSpeedLabel})`],
    ['Common Sense Status', scores.commonSenseStatus],
    ['Laziness / Sleep Mode', `${scores.metrics.laziness}% — ${scores.sleepModeLabel}`],
    ['Food Obsession Level', `${scores.foodObsessionPct}% (Food Sharing: ${scores.foodSharingPct}%)`],
    ['Friendship Performance', `${scores.friendshipLevelPct}% (Secrets: ${scores.secretKeepingLabel})`],
    ['Comedy Contribution Rating', `${scores.comedyRating}/100`],
    [
      'Comedy Court Record',
      courtDecision === 'appealed'
        ? 'Appealed loudly — Overruled with extra cake'
        : 'Charges Accepted — Sentenced to Birthday Celebration',
    ],
  ];

  y += 18;
  doc.setFontSize(10.5);
  for (const [label, value] of findings) {
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}:`, margin, y);
    doc.setFont('helvetica', 'normal');
    doc.text(value, margin + 175, y);
    y += 20;
  }

  // Official Verdict Box
  y += 10;
  doc.setFillColor(199, 249, 204);
  doc.setDrawColor(52, 42, 37);
  doc.setLineWidth(1.5);
  doc.rect(margin, y, contentWidth, 68, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`FINAL VERDICT: ${scores.verdictTitle}`, margin + 14, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const verdictLines = doc.splitTextToSize(
    scores.verdictSummary,
    contentWidth - 28
  );
  doc.text(verdictLines, margin + 14, y + 42);

  // Awards Earned
  y += 94;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('AWARDS & CITATIONS GRANTED', margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  for (const award of awards) {
    doc.text(`• ${award.title} — ${award.subtitle}`, margin + 8, y);
    y += 17;
  }

  // Roast Highlights
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('DETECTIVE ROAST NOTES', margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  for (const roast of roasts.slice(0, 4)) {
    const lines = doc.splitTextToSize(`"${roast}"`, contentWidth - 16);
    doc.text(lines, margin + 8, y);
    y += lines.length * 13 + 8;
  }

  // Birthday Note if provided
  if (subject.birthdayMessage.trim()) {
    y += 8;
    doc.setFillColor(255, 158, 181);
    doc.rect(margin, y, contentWidth, 52, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('CONFIDENTIAL BIRTHDAY MESSAGE:', margin + 12, y + 18);
    doc.setFont('helvetica', 'normal');
    const bdayLines = doc.splitTextToSize(
      subject.birthdayMessage.trim(),
      contentWidth - 24
    );
    doc.text(bdayLines, margin + 12, y + 34);
  }

  // Signatures footer
  const sigY = doc.internal.pageSize.getHeight() - 78;
  doc.setDrawColor(52, 42, 37);
  doc.line(margin, sigY, margin + 180, sigY);
  doc.line(pageWidth - margin - 180, sigY, pageWidth - margin, sigY);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(11);
  doc.text('Detective Noodle, NBDA', margin + 14, sigY - 8);
  doc.text('Hon. Judge Noodle', pageWidth - margin - 150, sigY - 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LEAD INVESTIGATOR SIGNATURE', margin + 14, sigY + 14);
  doc.text('SUPREME COURT APPROVAL', pageWidth - margin - 158, sigY + 14);

  const safeName = subject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'subject';
  doc.save(`nbda-classified-report-${safeName}.pdf`);
}

export async function shareInvestigationResult(
  subject: SubjectProfile,
  scores: InvestigationScores
): Promise<'shared' | 'copied' | 'failed'> {
  const shareText = `NBDA Case File ${subject.caseId} for ${subject.name}: Brain Connection ${scores.brainConnectionPct}%, Food Obsession ${scores.foodObsessionPct}%, Friendship Level ${scores.friendshipLevelPct}%! Verdict: ${scores.verdictTitle}.`;
  const shareUrl = window.location.href;

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: `Noodle Brain Investigation: ${subject.name}`,
        text: shareText,
        url: shareUrl,
      });
      return 'shared';
    } catch {
      // Fall through to clipboard copy
    }
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      return 'copied';
    }
  } catch {
    // Ignore clipboard failure
  }
  return 'failed';
}

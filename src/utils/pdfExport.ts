import {jsPDF} from 'jspdf';
import type {AppLanguage} from '../types';

export interface PdfReportInput {
  reportId: string;
  categoryTitle: string;
  phoneNumber: string;
  accountType: string;
  banType: string;
  recipientEmail: string;
  optionalEmail?: string;
  subject: string;
  body: string;
  notes?: string;
  statusLabel: string;
  templateLanguage?: AppLanguage;
  createdAt: string;
}

const NON_LATIN_RE = /[^\u0000-\u00FF]/;

function buildSafeFilename(phoneNumber: string, reportId: string): string {
  const digits = phoneNumber.replace(/[^0-9]/g, '').slice(-8);
  const datePart = new Date().toISOString().slice(0, 10);
  if (digits) {
    return `whatsapp-support-${digits}-${datePart}.pdf`;
  }
  const cleanId = reportId.replace(/[^a-zA-Z0-9-_]/g, '').slice(-10) || 'draft';
  return `whatsapp-support-${cleanId}-${datePart}.pdf`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        // Handle unusually long unbroken tokens
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

/**
 * Renders a crisp high-DPI A4 PDF using browser canvas text shaping when
 * Persian/Dari/Pashto or other non-Latin Unicode characters are present.
 */
function exportUnicodeCanvasPdf(input: PdfReportInput): void {
  const PAGE_W = 1240; // ~150 DPI A4 width
  const PAGE_H = 1754; // ~150 DPI A4 height
  const MARGIN = 88;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const FOOTER_ZONE = PAGE_H - 96;

  const isRtlBody =
    input.templateLanguage === 'fa' ||
    input.templateLanguage === 'ps' ||
    NON_LATIN_RE.test(input.body);

  const fontStack = '"Vazirmatn", "Inter", system-ui, -apple-system, sans-serif';

  const pages: HTMLCanvasElement[] = [];

  const createPageCanvas = (pageIndex: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    // Crisp white paper background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    if (pageIndex === 0) {
      // Dark navy header band + emerald accent divider
      ctx.fillStyle = '#060b14';
      ctx.fillRect(0, 0, PAGE_W, 184);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, 184, PAGE_W, 7);

      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 36px ${fontStack}`;
      ctx.fillText('WHATSAPP SUPPORT PRO', MARGIN, 84);

      ctx.fillStyle = '#94a3b8';
      ctx.font = `500 21px ${fontStack}`;
      ctx.fillText('Official Support Appeal & Report Draft', MARGIN, 126);

      ctx.textAlign = 'right';
      ctx.fillText(
        `Prepared: ${new Date(input.createdAt).toLocaleString('en-US')}`,
        PAGE_W - MARGIN,
        126,
      );
    }

    // Subtle page footer
    ctx.direction = 'ltr';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(MARGIN, FOOTER_ZONE - 22);
    ctx.lineTo(PAGE_W - MARGIN, FOOTER_ZONE - 22);
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = `400 17px ${fontStack}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      'Generated via WhatsApp Support Pro — Submission requires user review and confirmation in Gmail.',
      MARGIN,
      FOOTER_ZONE + 6,
    );
    ctx.textAlign = 'right';
    ctx.fillText(`Page ${pageIndex + 1}`, PAGE_W - MARGIN, FOOTER_ZONE + 6);

    pages.push(canvas);
    return ctx;
  };

  let ctx = createPageCanvas(0);
  let y = 236;

  // Case Metadata Card
  const metaRows: Array<[string, string]> = [
    ['Reference ID', input.reportId || 'Draft'],
    ['Phone Number', input.phoneNumber || 'Not specified'],
    ['Category', input.categoryTitle || 'WhatsApp Support'],
    ['Account Type', input.accountType || 'Personal WhatsApp'],
    ['Restriction / Issue', input.banType || 'Account Review'],
    ['Verified Recipient', input.recipientEmail || 'support@support.whatsapp.com'],
    ['Status', input.statusLabel || 'Draft'],
  ];
  if (input.optionalEmail?.trim()) {
    metaRows.push(['Contact Email', input.optionalEmail.trim()]);
  }

  const rowPairs = Math.ceil(metaRows.length / 2);
  const boxHeight = 36 + rowPairs * 64;

  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(MARGIN, y, CONTENT_W, boxHeight, 14);
  ctx.fill();
  ctx.stroke();

  const halfW = CONTENT_W / 2 - 36;
  for (let i = 0; i < metaRows.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = col === 0 ? MARGIN + 26 : MARGIN + CONTENT_W / 2 + 12;
    const rowY = y + 36 + row * 64;

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = `700 17px ${fontStack}`;
    ctx.fillText(metaRows[i][0].toUpperCase(), x, rowY);

    const val = metaRows[i][1];
    const valRtl = NON_LATIN_RE.test(val);
    ctx.fillStyle = '#0f172a';
    ctx.font = `500 20px ${fontStack}`;
    ctx.direction = valRtl ? 'rtl' : 'ltr';
    ctx.textAlign = valRtl ? 'right' : 'left';
    const clipped = val.length > 42 ? `${val.slice(0, 40)}…` : val;
    ctx.fillText(clipped, valRtl ? x + halfW : x, rowY + 28, halfW);
  }

  y += boxHeight + 48;

  // Subject Section
  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#047857';
  ctx.font = `700 19px ${fontStack}`;
  ctx.fillText('EMAIL SUBJECT', MARGIN, y);
  y += 34;

  const subjectRtl = NON_LATIN_RE.test(input.subject);
  ctx.font = `700 24px ${fontStack}`;
  ctx.fillStyle = '#0f172a';
  ctx.direction = subjectRtl ? 'rtl' : 'ltr';
  ctx.textAlign = subjectRtl ? 'right' : 'left';
  const subjectLines = wrapCanvasText(ctx, input.subject || 'WhatsApp Support Request', CONTENT_W);
  for (const line of subjectLines) {
    ctx.fillText(line, subjectRtl ? PAGE_W - MARGIN : MARGIN, y);
    y += 34;
  }

  y += 28;

  // Report Body Section
  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#047857';
  ctx.font = `700 19px ${fontStack}`;
  ctx.fillText('REPORT MESSAGE BODY', MARGIN, y);
  y += 34;

  ctx.font = `400 22px ${fontStack}`;
  ctx.fillStyle = '#1e293b';
  const bodyLines = wrapCanvasText(ctx, input.body || '', CONTENT_W);

  for (const line of bodyLines) {
    if (y > FOOTER_ZONE - 52) {
      ctx = createPageCanvas(pages.length);
      y = 104;
    }
    if (line === '') {
      y += 20;
      continue;
    }
    ctx.font = `400 22px ${fontStack}`;
    ctx.fillStyle = '#1e293b';
    ctx.direction = isRtlBody ? 'rtl' : 'ltr';
    ctx.textAlign = isRtlBody ? 'right' : 'left';
    ctx.fillText(line, isRtlBody ? PAGE_W - MARGIN : MARGIN, y);
    y += 34;
  }

  // Optional Manual Notes
  if (input.notes?.trim()) {
    if (y > FOOTER_ZONE - 140) {
      ctx = createPageCanvas(pages.length);
      y = 104;
    } else {
      y += 28;
    }
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#047857';
    ctx.font = `700 19px ${fontStack}`;
    ctx.fillText('TRACKING NOTES', MARGIN, y);
    y += 32;

    const notesRtl = NON_LATIN_RE.test(input.notes);
    ctx.font = `400 20px ${fontStack}`;
    ctx.fillStyle = '#334155';
    const noteLines = wrapCanvasText(ctx, input.notes.trim(), CONTENT_W);
    for (const line of noteLines) {
      if (y > FOOTER_ZONE - 52) {
        ctx = createPageCanvas(pages.length);
        y = 104;
      }
      ctx.font = `400 20px ${fontStack}`;
      ctx.fillStyle = '#334155';
      ctx.direction = notesRtl ? 'rtl' : 'ltr';
      ctx.textAlign = notesRtl ? 'right' : 'left';
      ctx.fillText(line, notesRtl ? PAGE_W - MARGIN : MARGIN, y);
      y += 30;
    }
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  const pdfW = doc.internal.pageSize.getWidth();
  const pdfH = doc.internal.pageSize.getHeight();

  pages.forEach((canvas, idx) => {
    if (idx > 0) doc.addPage();
    const imgData = canvas.toDataURL('image/png');
    doc.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH, undefined, 'FAST');
  });

  doc.save(buildSafeFilename(input.phoneNumber, input.reportId));
}

export function exportReportToPdf(input: PdfReportInput): void {
  const combinedText = [
    input.categoryTitle,
    input.banType,
    input.statusLabel,
    input.subject,
    input.body,
    input.notes || '',
  ].join(' ');

  // Automatically use native browser BiDi/RTL canvas rendering whenever Dari/Pashto/Unicode text is present
  if (
    typeof document !== 'undefined' &&
    (input.templateLanguage === 'fa' ||
      input.templateLanguage === 'ps' ||
      NON_LATIN_RE.test(combinedText))
  ) {
    exportUnicodeCanvasPdf(input);
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;

  const drawFooter = (pageNum: number) => {
    const footerY = pageHeight - 36;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Generated via WhatsApp Support Pro — Submission requires user review and confirmation in Gmail.',
      margin,
      footerY,
    );
    doc.text(`Page ${pageNum}`, pageWidth - margin, footerY, {align: 'right'});
  };

  // Header band
  doc.setFillColor(6, 11, 20);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setFillColor(16, 185, 129);
  doc.rect(0, 88, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('WHATSAPP SUPPORT PRO', margin, 40);

  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Official Support Appeal & Report Draft', margin, 60);
  doc.text(`Prepared: ${new Date(input.createdAt).toLocaleString('en-US')}`, pageWidth - margin, 60, {
    align: 'right',
  });

  let y = 118;

  // Metadata summary box
  const metaRows: Array<[string, string]> = [
    ['Reference ID', input.reportId || 'Draft'],
    ['Phone Number', input.phoneNumber || 'Not specified'],
    ['Category', input.categoryTitle || 'WhatsApp Support'],
    ['Account Type', input.accountType || 'Personal WhatsApp'],
    ['Restriction / Issue', input.banType || 'Account Review'],
    ['Verified Recipient', input.recipientEmail || 'support@support.whatsapp.com'],
    ['Current Status', input.statusLabel || 'Prepared (Draft)'],
  ];
  if (input.optionalEmail?.trim()) {
    metaRows.push(['Contact Email', input.optionalEmail.trim()]);
  }

  const rowPairs = Math.ceil(metaRows.length / 2);
  const boxHeight = 20 + rowPairs * 30;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, maxWidth, boxHeight, 6, 6, 'FD');

  doc.setFontSize(9.5);
  for (let i = 0; i < metaRows.length; i++) {
    const colX = i % 2 === 0 ? margin + 14 : margin + maxWidth / 2 + 8;
    const rowIdx = Math.floor(i / 2);
    const metaY = y + 20 + rowIdx * 30;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(`${metaRows[i][0]}:`, colX, metaY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(String(metaRows[i][1] || '—').slice(0, 42), colX, metaY + 12);
  }

  y += boxHeight + 24;

  // Subject section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(6, 95, 70);
  doc.text('EMAIL SUBJECT', margin, y);
  y += 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  const subjectLines = doc.splitTextToSize(input.subject || 'WhatsApp Support Request', maxWidth);
  doc.text(subjectLines, margin, y);
  y += subjectLines.length * 16 + 18;

  // Message body
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(6, 95, 70);
  doc.text('REPORT MESSAGE BODY', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  const bodyLines = doc.splitTextToSize(input.body || '', maxWidth);

  let currentPage = 1;
  for (const line of bodyLines) {
    if (y > pageHeight - 72) {
      drawFooter(currentPage);
      doc.addPage();
      currentPage += 1;
      y = 54;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(30, 41, 59);
    }
    doc.text(line, margin, y);
    y += 15;
  }

  // Optional Manual Notes
  if (input.notes?.trim()) {
    if (y > pageHeight - 110) {
      drawFooter(currentPage);
      doc.addPage();
      currentPage += 1;
      y = 54;
    } else {
      y += 16;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(6, 95, 70);
    doc.text('TRACKING NOTES', margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const noteLines = doc.splitTextToSize(input.notes.trim(), maxWidth);
    for (const line of noteLines) {
      if (y > pageHeight - 72) {
        drawFooter(currentPage);
        doc.addPage();
        currentPage += 1;
        y = 54;
      }
      doc.text(line, margin, y);
      y += 14;
    }
  }

  drawFooter(currentPage);
  doc.save(buildSafeFilename(input.phoneNumber, input.reportId));
}

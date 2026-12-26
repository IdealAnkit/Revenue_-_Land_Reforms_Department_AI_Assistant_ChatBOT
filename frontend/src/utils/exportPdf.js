/**
 * exportPdf.js - Export current chat conversation as a formatted PDF
 * Uses jsPDF + html2canvas to capture the rendered chat
 */

import { jsPDF } from 'jspdf';

/**
 * Export the chat messages as a formatted PDF
 * @param {Array<{role, content, timestamp}>} messages
 * @param {string} title - Chat session title
 */
export const exportChatAsPdf = async (messages, title = 'Chat Export') => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let yPos = margin;

  // --- Header ---
  doc.setFillColor(99, 102, 241); // Primary indigo
  doc.rect(0, 0, pageWidth, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Land Records AI Assistant (demo)', margin, 15);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(title, margin, 23);

  const dateStr = new Date().toLocaleString();
  doc.text(dateStr, pageWidth - margin, 23, { align: 'right' });

  yPos = 45;

  // --- Messages ---
  messages.forEach((msg) => {
    const isUser = msg.role === 'user';
    const label = isUser ? 'You' : 'GeminiChat AI';

    // Check for page overflow
    if (yPos > pageHeight - 40) {
      doc.addPage();
      yPos = margin;
    }

    // Label
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    if (isUser) {
      doc.setTextColor(99, 102, 241);
    } else {
      doc.setTextColor(168, 85, 247);
    }
    doc.text(label, margin, yPos);
    yPos += 5;

    // Timestamp
    if (msg.timestamp) {
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(150, 150, 160);
      doc.text(new Date(msg.timestamp).toLocaleTimeString(), margin, yPos);
      yPos += 4;
    }

    // Content box
    const cleanContent = msg.content
      .replace(/```[\s\S]*?```/g, '[code block]')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/#{1,6} /g, '')
      .replace(/`/g, '');

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 30, 50);

    const lines = doc.splitTextToSize(cleanContent, contentWidth - 10);

    // Background box
    const boxHeight = lines.length * 5 + 8;
    if (isUser) {
      doc.setFillColor(240, 241, 255);
    } else {
      doc.setFillColor(248, 248, 255);
    }
    doc.roundedRect(margin, yPos - 2, contentWidth, boxHeight, 3, 3, 'F');

    // Border
    if (isUser) {
      doc.setDrawColor(99, 102, 241);
    } else {
      doc.setDrawColor(168, 85, 247);
    }
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, yPos - 2, contentWidth, boxHeight, 3, 3, 'S');

    doc.text(lines, margin + 5, yPos + 4);
    yPos += boxHeight + 8;
  });

  // --- Footer on each page ---
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 160);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `GeminiChat Export | Page ${i} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
    doc.setDrawColor(220, 220, 230);
    doc.setLineWidth(0.1);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
  }

  // Save the PDF
  const filename = `LandRecordsChat_${title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.pdf`;
  doc.save(filename);
};

import PDFDocument from 'pdfkit';

type PDFDoc = InstanceType<typeof PDFDocument>;

function collect(doc: PDFDoc): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on('data', (c: any) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.end();
  });
}

export async function buildRequestPdf(r: any): Promise<Buffer> {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });

  doc.font('Helvetica-Bold').fontSize(14).text('RICHIESTA EMISSIONE FATTURA');
  doc.moveDown(0.5);

  doc.font('Helvetica').fontSize(10).text(`Progressivo: ${r.progressivo}   Stato: ${r.status}`);
  doc.moveDown();

  doc.font('Helvetica-Bold').fontSize(12).text('Testata');
  doc.font('Helvetica').fontSize(10);
  doc.text(`Rif. Commessa: ${r.rifCommessa ?? ''}`);
  doc.text(`Titolo: ${r.titolo ?? ''}`);
  doc.text(`RC/PM: ${r.rcPmRichiedente ?? ''}`);
  doc.text(`Data: ${r.data ?? ''}`);
  doc.moveDown();

  doc.font('Helvetica-Bold').fontSize(12).text('Cliente');
  doc.font('Helvetica').fontSize(10);
  doc.text(`Ragione sociale: ${r.clienteRagioneSociale ?? ''}`);
  doc.text(`P.IVA: ${r.clientePiva ?? ''}   CF: ${r.clienteCf ?? ''}`);
  doc.text(`PEC: ${r.clientePec ?? ''}`);
  doc.text(`SDI: ${r.clienteCodiceUnivocoSdi ?? ''}`);
  doc.moveDown();

  doc.font('Helvetica-Bold').fontSize(12).text('Descrizione');
  doc.font('Helvetica').fontSize(10).text(r.descrizione ?? '', { width: 520 });
  doc.moveDown(0.5);
  doc.text(`Imponibile: ${r.imponibile ?? ''}`);

  return collect(doc);
}
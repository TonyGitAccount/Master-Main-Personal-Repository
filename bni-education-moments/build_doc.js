#!/usr/bin/env node
// Generic builder for the weekly "BNI Education Moment" docx.
// Usage: node build_doc.js <data.json>
// data.json shape: see week-template.json in this folder.

const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak,
  AlignmentType, BorderStyle, Footer, PageNumber
} = require("docx");
const fs = require("fs");

const dataPath = process.argv[2];
if (!dataPath) {
  console.error("Usage: node build_doc.js <data.json>");
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));

const PAGE = { width: 12240, height: 15840 }; // US Letter

function scriptLine(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 220, line: 340 },
    children: [new TextRun({ text, size: 26, ...opts })], // 13pt
  });
}
function boldLine(text) {
  return scriptLine(text, { bold: true });
}
function meta(text) {
  return new Paragraph({
    spacing: { after: 300 },
    children: [new TextRun({ text, italics: true, size: 22, color: "555555" })],
  });
}
function sectionTitle(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { after: 80, before: 0 },
    children: [new TextRun({ text, bold: true, size: 34, color: "1F4E79" })],
  });
}
function divider() {
  return new Paragraph({
    spacing: { after: 300 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "1F4E79" } },
    children: [new TextRun({ text: "" })],
  });
}
function ctaBox(lines) {
  return lines.map((t, i) =>
    new Paragraph({
      spacing: { after: i === lines.length - 1 ? 260 : 100, line: 320 },
      shading: { fill: "F2F6FA" },
      children: [new TextRun({ text: t, bold: true, size: 26, color: "1F4E79" })],
    })
  );
}

// ---------- COVER PAGE ----------
const cover = [
  new Paragraph({
    spacing: { before: 1400, after: 200 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "BNI Education Moment", bold: true, size: 56, color: "1F4E79" })],
  }),
  new Paragraph({
    spacing: { after: 600 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Three Ready-to-Read Scripts for This Week's Meeting", size: 30, color: "444444" })],
  }),
  new Paragraph({
    spacing: { after: 120 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: `Researched Thursday evening \u00b7 Ready to read cold on ${data.dateLabel}`, size: 22, italics: true, color: "666666" })],
  }),
  new Paragraph({
    spacing: { before: 500, after: 200 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "How to use this document", bold: true, size: 24, color: "1F4E79" })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80, line: 300 },
    children: [new TextRun({ text: "Each option runs about 2\u20133 minutes read aloud at a natural, conversational pace.", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80, line: 300 },
    children: [new TextRun({ text: "Lines are broken the way you'd naturally pause \u2014 just read it top to bottom.", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80, line: 300 },
    children: [new TextRun({ text: "Pick the one that fits your chapter's mood this week, or the one you personally connect with most.", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 40, line: 300 },
    children: [new TextRun({ text: "Each ends with a one-week challenge \u2014 deliver it with energy, and let it land.", size: 22 })],
  }),
  new Paragraph({ children: [new PageBreak()] }),
];

// ---------- OPTIONS ----------
// Each option in data.options: { title, meta, body: [ string | {bold: string} | {cta: [string,...]} ], last: boolean }
const optionBlocks = data.options.map((opt, idx) => {
  const blocks = [sectionTitle(opt.title), meta(opt.meta), divider()];
  for (const item of opt.body) {
    if (typeof item === "string") blocks.push(scriptLine(item));
    else if (item.bold) blocks.push(boldLine(item.bold));
    else if (item.cta) blocks.push(...ctaBox(item.cta));
  }
  if (idx < data.options.length - 1) blocks.push(new Paragraph({ children: [new PageBreak()] }));
  return blocks;
});

const doc = new Document({
  sections: [
    {
      properties: { page: { size: PAGE, margin: { top: 1080, bottom: 1080, left: 1260, right: 1260 } } },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: "BNI Education Moment Script \u2014 Page ", size: 18, color: "888888" }),
                new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888" }),
              ],
            }),
          ],
        }),
      },
      children: [...cover, ...optionBlocks.flat()],
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(data.outputName, buf);
  console.log("written:", data.outputName);
});

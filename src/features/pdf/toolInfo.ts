import type { FaqItem } from "@/components/Faq";
import { PDF_TOOL_URLS } from "@/routes";

export type PdfToolKey = keyof typeof PDF_TOOL_URLS;

type PdfToolInfo = {
  name: string;
  tagline: string;
  heading: string;
  steps: [title: string, text: string][];
  faqs: FaqItem[];
};

const faq = (question: string, answer: string): FaqItem => ({
  question,
  answer,
});

const privacy = faq(
  "Are my files uploaded to a server?",
  "No. Your files are processed inside your browser and stay on your device.",
);
const account = faq(
  "Do I need an account?",
  "No. You can use this tool without signing up.",
);
const size = faq(
  "Is there a file size limit?",
  "Each PDF can be up to 100 MB. Very large files depend on your device's memory.",
);
const locked = faq(
  "Can I use a password-protected PDF?",
  "Unlock it first with the Unlock PDF tool, then use this tool.",
);
const asImages = faq(
  "Will I still be able to select or search the text?",
  "No. The new PDF stores each page as an image, so text selection, search and clickable links are lost. Keep your original file if you need them.",
);

export const PDF_TOOL_INFO: Record<PdfToolKey, PdfToolInfo> = {
  merge: {
    name: "Merge PDF",
    tagline: "Combine files into one",
    heading: "How to merge PDFs without uploading them",
    steps: [
      [
        "Add your PDFs",
        "Select two or more files, or drag them onto the page.",
      ],
      ["Arrange them", "Put the files in the order you want."],
      ["Merge", "Click Merge PDFs and the combined file downloads."],
    ],
    faqs: [
      privacy,
      faq(
        "Can I change the order of the files?",
        "Yes. Arrange them before you merge.",
      ),
      size,
      locked,
      account,
    ],
  },
  split: {
    name: "Split PDF",
    tagline: "Break a file into parts",
    heading: "How to split a PDF without uploading it",
    steps: [
      ["Add your PDF", "Choose one file or drag it onto the page."],
      ["Choose a mode", "Extract all pages, or enter ranges such as 1-3, 5."],
      ["Download", "Get a ZIP of single pages, or one PDF of your ranges."],
    ],
    faqs: [
      privacy,
      faq(
        "What do I get when I extract all pages?",
        "A ZIP file with one PDF for every page.",
      ),
      faq(
        "How do I enter page ranges?",
        "Separate pages and ranges with commas, for example 1-3, 5, 7-9.",
      ),
      size,
      locked,
    ],
  },
  compress: {
    name: "Compress PDF",
    tagline: "Make a file smaller",
    heading: "How to compress a PDF without uploading it",
    steps: [
      ["Add your PDF", "Choose one file or drag it onto the page."],
      ["Pick a level", "Select Extreme, Recommended or Less Compression."],
      ["Download", "Click Compress PDF and the new file downloads."],
    ],
    faqs: [
      privacy,
      faq(
        "How much smaller will my PDF be?",
        "It depends on the file. Scanned and image-heavy PDFs usually shrink the most. If the result would not be smaller, you get your original file back.",
      ),
      asImages,
      faq(
        "Which compression level should I choose?",
        "Start with Recommended. Choose Less Compression for clearer pages, or Extreme when size matters more than quality.",
      ),
      size,
      locked,
    ],
  },
  reorder: {
    name: "Reorder PDF",
    tagline: "Rearrange pages",
    heading: "How to reorder PDF pages",
    steps: [
      ["Add your PDF", "Choose one file and its pages appear as cards."],
      ["Drag pages", "Move the cards into the order you want."],
      ["Save", "Click Save Reordered PDF to download it."],
    ],
    faqs: [
      privacy,
      faq("How do I move a page?", "Drag its card to the new position."),
      asImages,
      size,
      locked,
    ],
  },
  rotate: {
    name: "Rotate PDF",
    tagline: "Fix page orientation",
    heading: "How to rotate PDF pages",
    steps: [
      ["Add your PDF", "Choose one file and its pages appear as cards."],
      ["Rotate", "Turn single pages, or rotate all pages together."],
      ["Download", "Apply the rotation to save your new PDF."],
    ],
    faqs: [
      privacy,
      faq(
        "Can I rotate only some pages?",
        "Yes. Rotate individual page cards, or choose a custom range.",
      ),
      faq(
        "Does rotating reduce quality?",
        "No. Only the page orientation changes.",
      ),
      size,
      locked,
    ],
  },
  deletePages: {
    name: "Delete Pages",
    tagline: "Remove unwanted pages",
    heading: "How to delete pages from a PDF",
    steps: [
      ["Add your PDF", "Choose one file and its pages appear as cards."],
      ["Remove pages", "Click the trash icon on each page you do not need."],
      ["Save", "Generate and download your updated PDF."],
    ],
    faqs: [
      privacy,
      faq(
        "Does this change my original file?",
        "No. A new PDF is downloaded and your original stays as it was.",
      ),
      asImages,
      size,
      locked,
    ],
  },
  extract: {
    name: "Extract Pages",
    tagline: "Keep selected pages",
    heading: "How to extract pages from a PDF",
    steps: [
      ["Add your PDF", "Choose one file and its pages appear as cards."],
      ["Select pages", "Click pages, pick odd or even, or enter a range."],
      ["Extract", "Download a new PDF with only the selected pages."],
    ],
    faqs: [
      privacy,
      faq(
        "Can I select odd or even pages at once?",
        "Yes. You can also select all pages or enter a range.",
      ),
      faq(
        "Will the text stay selectable?",
        "Pages are copied as they are, so their text stays selectable.",
      ),
      size,
      locked,
    ],
  },
  protect: {
    name: "Protect PDF",
    tagline: "Add a password",
    heading: "How to password-protect a PDF",
    steps: [
      ["Add your PDF", "Choose one file or drag it onto the page."],
      ["Set a password", "Enter it twice. A longer password is stronger."],
      ["Protect", "Download the password-protected copy."],
    ],
    faqs: [
      privacy,
      faq(
        "Is my password sent anywhere?",
        "No. The password is used inside your browser to encrypt the file.",
      ),
      faq(
        "What if I forget the password?",
        "FlagsDev does not store it and cannot recover it. Keep your original file or save the password somewhere safe.",
      ),
      size,
      account,
    ],
  },
  unlock: {
    name: "Unlock PDF",
    tagline: "Remove a known password",
    heading: "How to remove a password from a PDF",
    steps: [
      ["Add your PDF", "Choose the protected file."],
      ["Enter the password", "Type the password that opens the file."],
      ["Unlock", "Download a copy without the password."],
    ],
    faqs: [
      privacy,
      faq(
        "Can I unlock a PDF if I forgot the password?",
        "No. You need the correct password to unlock the file.",
      ),
      faq(
        "Is my password sent anywhere?",
        "No. It is used only inside your browser.",
      ),
      size,
      account,
    ],
  },
  pdfToImage: {
    name: "PDF to Image",
    tagline: "Save pages as images",
    heading: "How to convert a PDF to images",
    steps: [
      ["Add your PDF", "Choose one file or drag it onto the page."],
      ["Choose settings", "Pick the pages, format and resolution."],
      ["Convert", "Download one image, or a ZIP for several pages."],
    ],
    faqs: [
      privacy,
      faq("Which image formats can I choose?", "PNG, JPG and WebP."),
      faq(
        "Which resolution should I use?",
        "150 DPI suits most uses. Choose 300 DPI for printing, or 72 DPI for smaller files.",
      ),
      size,
      locked,
    ],
  },
  imageToPdf: {
    name: "Image to PDF",
    tagline: "Turn photos into a PDF",
    heading: "How to convert JPG and PNG images to PDF",
    steps: [
      ["Add images", "Select JPG or PNG files, or drag them onto the page."],
      ["Arrange them", "Drag the images into the order you want."],
      ["Convert", "Click Convert to PDF and the file downloads."],
    ],
    faqs: [
      privacy,
      faq("Which image formats work?", "JPG and PNG."),
      faq("Is there a file size limit?", "Each image can be up to 25 MB."),
      faq(
        "Can I put several images in one PDF?",
        "Yes. Each image becomes its own page, in the order shown.",
      ),
      account,
    ],
  },
};

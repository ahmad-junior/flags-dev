import {
  Combine,
  Scissors,
  Minimize2,
  ArrowUpDown,
  RotateCw,
  Trash2,
  FileOutput,
  Lock,
  LockOpen,
  FileImage,
  Images,
} from "lucide-react";
import { ToolTab } from "@/components/tool-layout/types";
import { PUBLIC_PATHS, PDF_TOOL_URLS } from "@/routes";

export type PdfToolCategory = "Organize" | "Optimize" | "Security" | "Convert";

export type PdfToolTab = ToolTab & { category: PdfToolCategory };

export const pdfToolTabs: PdfToolTab[] = [
  {
    id: "merge",
    category: "Organize",
    label: "Merge PDF",
    description: "Combine multiple PDF files into one document.",
    href: PDF_TOOL_URLS.merge,
    icon: Combine,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToMerge}`,
      label: "Learn more about merging PDFs",
    },
  },
  {
    id: "split",
    category: "Organize",
    label: "Split PDF",
    description: "Split a PDF into separate files or selected pages.",
    href: PDF_TOOL_URLS.split,
    icon: Scissors,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToSplit}`,
      label: "Learn more about splitting PDFs",
    },
  },
  {
    id: "compress",
    category: "Optimize",
    label: "Compress PDF",
    description: "Reduce PDF file size while keeping your document usable.",
    href: PDF_TOOL_URLS.compress,
    icon: Minimize2,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToCompress}`,
      label: "Learn more about compressing PDFs",
    },
  },
  {
    id: "reorder",
    category: "Organize",
    label: "Reorder PDF Pages",
    description: "Rearrange PDF pages into the order you need.",
    href: PDF_TOOL_URLS.reorder,
    icon: ArrowUpDown,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToReorder}`,
      label: "Learn more about reordering PDF pages",
    },
  },
  {
    id: "rotate",
    category: "Organize",
    label: "Rotate PDF",
    description: "Rotate individual pages or your entire PDF.",
    href: PDF_TOOL_URLS.rotate,
    icon: RotateCw,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToRotate}`,
      label: "Learn more about rotating PDF pages",
    },
  },
  {
    id: "delete",
    category: "Organize",
    label: "Delete PDF Pages",
    description: "Remove unwanted pages from a PDF document.",
    href: PDF_TOOL_URLS.deletePages,
    icon: Trash2,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToDeletePages}`,
      label: "Learn more about deleting PDF pages",
    },
  },
  {
    id: "extract",
    category: "Organize",
    label: "Extract PDF Pages",
    description: "Extract selected pages from a PDF into a new file.",
    href: PDF_TOOL_URLS.extract,
    icon: FileOutput,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToExtract}`,
      label: "Learn more about extracting PDF pages",
    },
  },
  {
    id: "protect",
    category: "Security",
    label: "Protect PDF",
    description: "Protect your PDF with a password and encryption.",
    href: PDF_TOOL_URLS.protect,
    icon: Lock,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToProtect}`,
      label: "Learn more about password-protecting PDFs",
    },
  },
  {
    id: "unlock",
    category: "Security",
    label: "Unlock PDF",
    description: "Remove password protection from a PDF you can access.",
    href: PDF_TOOL_URLS.unlock,
    icon: LockOpen,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToUnlock}`,
      label: "Learn more about unlocking PDFs",
    },
  },
  {
    id: "pdf-to-image",
    category: "Convert",
    label: "PDF to Image",
    description: "Convert PDF pages into high-quality images.",
    href: PDF_TOOL_URLS.pdfToImage,
    icon: FileImage,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToPdfToImage}`,
      label: "Learn more about converting PDFs to images",
    },
  },
  {
    id: "image-to-pdf",
    category: "Convert",
    label: "Image to PDF",
    description: "Convert JPG and PNG images into a PDF document.",
    href: PDF_TOOL_URLS.imageToPdf,
    icon: Images,
    help: {
      href: `${PUBLIC_PATHS.pdfHowToImageToPdf}`,
      label: "Learn more about converting images to PDF",
    },
  },
];

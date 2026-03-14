import type { ShelbyFile } from "@/lib/types";

export const initialFiles: ShelbyFile[] = [
  {
    id: "protocol-overview",
    name: "Protocol Overview.pdf",
    kind: "PDF",
    tag: "Research",
    updatedAt: "2 hours ago",
    access: "Private",
    sizeLabel: "18 MB",
    owner: "Shelby Team",
    previewText: "Architecture notes and protocol overview for internal review.",
  },
  {
    id: "pitch-deck",
    name: "Investor Pitch Deck.pptx",
    kind: "Slides",
    tag: "Investor",
    updatedAt: "Yesterday",
    access: "Link share",
    sizeLabel: "26 MB",
    owner: "Đông QN",
    previewText: "Deck with product strategy, GTM, and storage market positioning.",
  },
  {
    id: "launch-trailer",
    name: "Launch Trailer.mp4",
    kind: "Video",
    tag: "Media",
    updatedAt: "Yesterday",
    access: "Restricted",
    sizeLabel: "248 MB",
    owner: "Shelby Team",
    previewText: "High-resolution trailer optimized for read-heavy streaming delivery.",
  },
  {
    id: "supplier-contract",
    name: "Supplier Contract.docx",
    kind: "Document",
    tag: "Contracts",
    updatedAt: "Mar 11",
    access: "Private",
    sizeLabel: "3 MB",
    owner: "Ops",
    previewText: "Legal document draft with renewal, pricing, and compliance clauses.",
  },
];

export const tags = ["All", "Research", "Investor", "Media", "Contracts"];

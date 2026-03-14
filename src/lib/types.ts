export type AccessMode = "Private" | "Link share" | "Restricted";
export type FileKind = "PDF" | "Slides" | "Video" | "Image" | "Folder" | "Archive" | "Document";

export type ShelbyFile = {
  id: string;
  name: string;
  kind: FileKind;
  tag: string;
  updatedAt: string;
  access: AccessMode;
  sizeLabel: string;
  owner: string;
  previewText: string;
  uploadState?: "ready" | "uploading" | "complete";
  progress?: number;
  localOnly?: boolean;
};

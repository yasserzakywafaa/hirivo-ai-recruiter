"use client";

import { Box, Button, Typography } from "@mui/material";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  borderRadius,
  primaryColorOpaqueTen,
} from "@/src/lib/application/shared/themes";

import { UploadFileOutlined } from "@mui/icons-material";
import { useTranslations } from "next-intl";

interface FileUploadProps {
  initialFileName?: string; // Added prop for initial file name
  hasError?: boolean;
  mainText?: string;
  secondaryText?: string;
  fileTypeRestrictionsText?: string;
  acceptedExtensions?: string[]; // [".pdf", ".jpg", ".png"]
  acceptedMimeTypes?: string[]; // ["application/pdf", "image/jpeg"]
  maxFileSize?: number; // in bytes
  onFileAccepted: (file: File) => void;
  onFileRejected?: (rejectionReason: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = (props: FileUploadProps) => {
  const t = useTranslations();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const {
    hasError,
    maxFileSize,
    acceptedMimeTypes = [],
    acceptedExtensions = [],
    fileTypeRestrictionsText,
    initialFileName,
    mainText = t("COMPONENTS.FILE_UPLOADER.MAIN_TEXT"),
    secondaryText = t("COMPONENTS.FILE_UPLOADER.SECONDARY_TEXT"),
    onFileAccepted,
    onFileRejected,
  } = props;
  const [fileName, setFileName] = useState<string>(initialFileName || "");

  const constructAcceptString = () => {
    return [...acceptedExtensions, ...acceptedMimeTypes].join(",");
  };

  const validateFile = useCallback(
    (file: File): boolean => {
      if (
        acceptedMimeTypes.length > 0 &&
        !acceptedMimeTypes.includes(file.type)
      ) {
        const reason = `${t(
          "COMPONENTS.FILE_UPLOADER.MAIN_TEXT"
        )} ${acceptedMimeTypes.join(", ")}`;
        onFileRejected ? onFileRejected(reason) : alert(reason);
        return false;
      }

      // Fallback to extension check if MIME type check is not exhaustive or if only extensions are provided
      if (acceptedMimeTypes.length === 0 && acceptedExtensions.length > 0) {
        const fileExtension = `.${file.name.split(".").pop()?.toLowerCase()}`;
        if (
          !acceptedExtensions
            .map((ext) => ext.toLowerCase())
            .includes(fileExtension)
        ) {
          const reason = `${t(
            "COMPONENTS.FILE_UPLOADER.MAIN_TEXT"
          )} ${acceptedExtensions.join(", ")}`;
          onFileRejected ? onFileRejected(reason) : alert(reason);
          return false;
        }
      }

      if (maxFileSize && file.size > maxFileSize) {
        const reason = t("COMPONENTS.FILE_UPLOADER.ERRORS.FILE_TOO_LARGE", {
          maxFileSize: `${maxFileSize / 1024 / 1024}`,
        });
        onFileRejected ? onFileRejected(reason) : alert(reason);
        return false;
      }
      return true;
    },
    [acceptedMimeTypes, acceptedExtensions, maxFileSize, onFileRejected]
  );

  const processFile = useCallback(
    (file: File | null | undefined) => {
      if (file) {
        if (validateFile(file)) {
          setFileName(file.name);
          onFileAccepted(file);
        } else {
          setFileName(""); // Clear filename if validation fails
        }
      } else {
        setFileName("");
      }
    },
    [validateFile, onFileAccepted]
  );

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0]);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  useEffect(() => {
    setFileName(initialFileName || "");
  }, [initialFileName]);

  return (
    <Box
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      sx={{
        p: 4,
        minHeight: 150,
        borderRadius: `${borderRadius}px`,
        display: "flex",
        textAlign: "center",
        alignItems: "center",
        flexDirection: "column",
        justifyContent: "center",
        border: hasError ? `2px dashed red` : `2px dashed #a5a5a5`,
        backgroundColor: isDragging
          ? primaryColorOpaqueTen
          : hasError
          ? "#F4D8D9"
          : "transparent",
        transition: "border-color 0.3s, background-color 0.3s, box-shadow 0.3s",
      }}
    >
      <input
        hidden
        // required
        type="file"
        name="candidate-resume"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={constructAcceptString()}
      />
      <UploadFileOutlined sx={{ fontSize: 40, mb: 1, color: "grey.700" }} />

      <Typography variant="h6">{mainText}</Typography>

      <Button
        variant="outlined"
        onClick={handleUploadClick}
        sx={{ mt: 1, mb: 1 }}
      >
        {secondaryText}
      </Button>
      {fileTypeRestrictionsText && (
        <Typography variant="caption" sx={{ mt: 0.5 }}>
          {fileTypeRestrictionsText}
        </Typography>
      )}
      {fileName && (
        <Typography variant="subtitle1" color="primary" sx={{ mt: 2 }}>
          {fileName}
        </Typography>
      )}
    </Box>
  );
};

export default FileUpload;

import { Box, Chip, IconButton, Menu, MenuItem } from "@mui/material";
import React, { useState } from "react";

import { JobStatus } from "@/src/lib/types/job";
import { KeyboardArrowDown } from "@mui/icons-material";
import { getJobStatusInfo } from "@/src/lib/utils/jobStatusUtils";
import { useTranslations } from "next-intl";

interface JobStatusSelectorProps {
  currentStatus: JobStatus;
  onStatusChange: (newStatus: JobStatus) => void;
  disabled?: boolean;
  size?: "small" | "medium";
}

const JobStatusSelector: React.FC<JobStatusSelectorProps> = ({
  currentStatus,
  onStatusChange,
  disabled = false,
  size = "medium",
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const t = useTranslations();
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (!disabled) {
      setAnchorEl(event.currentTarget);
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleStatusSelect = (status: JobStatus) => {
    onStatusChange(status);
    handleClose();
  };

  const currentStatusInfo = getJobStatusInfo(currentStatus, t);

  const allStatuses = [JobStatus.ACTIVE, JobStatus.PAUSED];

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          cursor: disabled ? "default" : "pointer",
          opacity: disabled ? 0.6 : 1,
        }}
        onClick={handleClick}
      >
        <Chip
          label={currentStatusInfo.label}
          color={currentStatusInfo.color}
          size={size}
          variant="filled"
          sx={{
            fontWeight: "bold",
            fontSize: size === "small" ? "0.75rem" : "0.875rem",
          }}
        />
        {!disabled && (
          <IconButton
            size="small"
            sx={{
              p: 0.5,
              color: "text.secondary",
              "&:hover": {
                color: "text.primary",
              },
            }}
          >
            <KeyboardArrowDown />
          </IconButton>
        )}
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 100,
            boxShadow: (theme) => theme.shadows[8],
          },
        }}
      >
        {allStatuses.map((status) => {
          const statusInfo = getJobStatusInfo(status, t);
          if (status === currentStatus) return null;

          return (
            <MenuItem
              key={status}
              onClick={() => handleStatusSelect(status)}
              selected={status === currentStatus}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                py: 1.5,
                px: 2,
              }}
            >
              <Chip
                label={statusInfo.label}
                color={statusInfo.color}
                size="small"
                variant="filled"
                sx={{
                  fontWeight: "bold",
                  fontSize: "0.75rem",
                  minWidth: 80,
                }}
              />
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  );
};

export default JobStatusSelector;

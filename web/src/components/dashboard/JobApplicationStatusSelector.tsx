import {
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import React, { useState } from "react";

import { JobApplicationStatus } from "@/src/lib/types/job";
import { KeyboardArrowDown } from "@mui/icons-material";
import { getJobApplicationStatusInfo } from "@/src/lib/utils/jobApplicationStatusUtils";
import { useTranslations } from "next-intl";

interface JobApplicationStatusSelectorProps {
  currentStatus: JobApplicationStatus;
  onStatusChange: (newStatus: JobApplicationStatus) => void;
  disabled?: boolean;
  size?: "small" | "medium";
}

const JobApplicationStatusSelector: React.FC<
  JobApplicationStatusSelectorProps
> = ({ currentStatus, onStatusChange, disabled = false, size = "medium" }) => {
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

  const handleStatusSelect = (status: JobApplicationStatus) => {
    onStatusChange(status);
    handleClose();
  };

  const currentStatusInfo = getJobApplicationStatusInfo(currentStatus, t);

  const allStatuses = [
    JobApplicationStatus.PENDING_INTERVIEW,
    JobApplicationStatus.NOT_MATCHED,
    JobApplicationStatus.INTERVIEWED,
    JobApplicationStatus.REJECTED,
    JobApplicationStatus.SHORTLISTED,
  ];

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
            minWidth: size === "small" ? 80 : 100,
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
            minWidth: 200,
            boxShadow: (theme) => theme.shadows[8],
          },
        }}
      >
        {allStatuses.map((status) => {
          const statusInfo = getJobApplicationStatusInfo(status, t);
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
              {status === currentStatus && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ ml: "auto" }}
                >
                  Current
                </Typography>
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  );
};

export default JobApplicationStatusSelector;

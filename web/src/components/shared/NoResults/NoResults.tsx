import { Box, Typography } from "@mui/material";

const NoResultsFound: React.FC = () => {
  return (
    <>
      <Box component="div" className="no-results-container" width="100%">
        <Box
          sx={{ p: 3 }}
          display="flex"
          component="div"
          alignItems="center"
          flexDirection="column"
          justifyContent="center"
          className="no-results-wrapper "
        >
          <Box
            display="flex"
            component="div"
            alignItems="center"
            flexDirection="column"
            justifyContent="center"
            className="unauthorized-card-wrapper"
          >
            <Typography variant="h5">No Results Found</Typography>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default NoResultsFound;

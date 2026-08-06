import {
  FacebookShareButton,
  InstagramShareButton,
  TelegramShareButton,
  TwitterShareButton,
  WhatsAppShareButton,
} from "./ShareComponents";

import { Box } from "@mui/material";
import { CopyLink } from "./CopyLink";

interface Share {
  url?: string;
}

const Share = (props: Share) => {
  const url = props.url || window.location.href;

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      flexWrap="wrap"
      my={2}
      gap={1}
    >
      <CopyLink url={url} />
      <WhatsAppShareButton url={url} />
      <FacebookShareButton url={url} />
      <InstagramShareButton url={url} />
      <TwitterShareButton url={url} />
      <TelegramShareButton url={url} />
    </Box>
  );
};

export default Share;

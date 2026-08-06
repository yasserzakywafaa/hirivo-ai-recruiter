import {
  Box,
  Button,
  Container,
  Grid,
  SvgIcon,
  SvgIconProps,
  Typography,
} from "@mui/material";
import { borderRadius, theme } from "@/src/lib/application/shared/themes";

import routes from "@/src/lib/application/routes";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { withLocale } from "@/src/lib/utils/url";

const PlayArrowIcon = (props: SvgIconProps) => (
  <SvgIcon
    {...props}
    viewBox="0 0 9 10"
    sx={{ width: "12px", height: "12px", ...props.sx }}
  >
    <path
      d="M8.80404 4.99996L0.195953 9.90813V0.0917969L8.80404 4.99996Z"
      fill="currentColor"
    />
  </SvgIcon>
);

interface FeatureItemData {
  id: string;
  title: string;
  description: string;
  videoPosterUrl: string;
  videoUrls: { mp4: string; webm: string };
  buttonText: string;
  buttonLink: string;
  isReversed?: boolean;
}

const featureData: FeatureItemData[] = [
  {
    id: "job-description",
    title: "Post a job description",
    description:
      "Once you post a job description or opportunity, our AI analyzes the requirements and automatically prepares tailored assessment tests and evaluation metrics to identify and shortlist the most qualified candidates.",
    videoPosterUrl:
      // "https://images.pexels.com/videos/946146/free-video-946146.jpg",
      null as any,
    videoUrls: {
      // mp4: "https://videos.pexels.com/video-files/946146/946146-hd_1920_1080_30fps.mp4",
      // webm: "https://videos.pexels.com/video-files/946146/946146-hd_1920_1080_30fps.webm",
      mp4: null as any,
      webm: null as any,
    },
    buttonText: "Try the Demo",
    buttonLink: routes.tryDemo,
    isReversed: false,
  },
  {
    id: "job-application",
    title: "Generate a job application link",
    description:
      "You can either embed the job application into your existing ATS or create it directly on Hirivo, enabling candidates to apply through a unique link.",
    videoPosterUrl: " ",
    videoUrls: {
      // mp4: "https://videos.pexels.com/video-files/5054428/5054428-uhd_1440_2732_25fps.mp4",
      // webm: "https://videos.pexels.com/video-files/5054428/5054428-uhd_1440_2732_25fps.webm",
      mp4: null as any,
      webm: null as any,
    },
    buttonText: "Try the Demo",
    buttonLink: routes.tryDemo,
    isReversed: true,
  },
  {
    id: "ai-screening",
    title: "Let the AI Handle initial screening and interviews",
    description:
      "No more spending hours on pre-screening interviews with large volumes of candidates. Let the AI filter the most relevant talent first, then shortlist them through targeted interviews.",
    videoPosterUrl: " ",
    videoUrls: {
      // mp4: "https://cdn.replica.tavus.io/20258/7202eb45.mp4",
      // webm: "https://cdn.replica.tavus.io/20258/7202eb45.webm",
      mp4: null as any,
      webm: null as any,
    },
    buttonText: "Try the Demo",
    buttonLink: routes.tryDemo,
    isReversed: false,
  },
  {
    id: "assessment-report",
    title: "Get Assessment report",
    description:
      "You’ll gain insight into the candidate's overall score, their shortlisting status, along with behavioral cues, emotional state, appearance, a full interview transcript, and completed questionnaire.",
    videoPosterUrl:
      // "https://static.vecteezy.com/system/resources/thumbnails/031/739/126/large/statistic-progress-infographic-chart-free-video.jpg",
      null as any,
    videoUrls: {
      // mp4: "https://static.vecteezy.com/system/resources/previews/031/739/126/mp4/statistic-progress-infographic-chart-free-video.mp4",
      // webm: "https://static.vecteezy.com/system/resources/previews/031/739/126/mp4/statistic-progress-infographic-chart-free-video.webm",
      mp4: null as any,
      webm: null as any,
    },
    buttonText: "Try the Demo",
    buttonLink: routes.tryDemo,
    isReversed: true,
  },
];
const HowItWorks = () => {
  const router = useRouter();
  const locale = useLocale();

  const handleCtaButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();

    router.push(routes.tryDemo);
  };

  return (
    <Container sx={{ py: { xs: 8, sm: 12 } }} id="how-it-works">
      <Typography
        variant="h2"
        component="h2"
        textAlign="center"
        sx={{ mb: { xs: 6, sm: 10 } }}
      >
        How It Works
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: { xs: 6, md: 10 },
        }}
      >
        {featureData.map((item) => (
          <Grid
            container
            key={item.id}
            spacing={{ xs: 2, md: 6 }}
            direction={item.isReversed ? "row-reverse" : "row"}
            alignItems="center"
          >
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  width: "100%",
                  height: { xs: 300, sm: 350, md: 400 },
                  borderRadius: `${borderRadius}px`,
                  overflow: "hidden",
                  position: "relative",
                  boxShadow: theme.shadows[6],
                }}
              >
                <video
                  loop
                  muted
                  autoPlay
                  playsInline
                  controls={false}
                  poster={item.videoPosterUrl}
                  style={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    top: 0,
                    left: 0,
                    objectFit: "cover",
                  }}
                >
                  <source src={item.videoUrls.mp4} type="video/mp4" />
                  <source src={item.videoUrls.webm} type="video/webm" />
                  Your browser does not support the video tag.
                </video>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: { xs: "center", md: "flex-start" },
                  textAlign: { xs: "center", md: "left" },
                  gap: 2,
                }}
              >
                <Typography variant="h5" component="h3" fontWeight="medium">
                  {item.title}
                </Typography>

                <Typography variant="body1" color="text.secondary">
                  {item.description}
                </Typography>

                <Button
                  size="large"
                  variant="contained"
                  color="secondary"
                  href={withLocale(item.buttonLink, locale)}
                  endIcon={<PlayArrowIcon />}
                  onClick={handleCtaButtonClick}
                  sx={{
                    color: "var(--primary-color)",
                    backgroundColor: "var(--secondary-color)",
                    ":hover": {
                      color: "var(--white-color)",
                      backgroundColor: "var(--primary-color)",
                    },
                  }}
                >
                  {item.buttonText}
                </Button>
              </Box>
            </Grid>
          </Grid>
        ))}
      </Box>
    </Container>
  );
};

export default HowItWorks;

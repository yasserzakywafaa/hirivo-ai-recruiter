import { Avatar, Badge } from "@mui/material";
import { PersonOutlined } from "@mui/icons-material";

import { User } from "@/src/lib/types/user";
import { VerifiedBadge } from "./VerifiedBadge";
import { getUserAvatarInitials } from "@/src/lib/utils/getUserDisplayName";

export interface ProfileAvatarProps {
  user: User;
  avatarSize: { width: number; height: number };
  withBadge: boolean;
  verifiedBadgeSize: number;
}

const ProfileAvatar = (props: ProfileAvatarProps) => {
  const { user, avatarSize, withBadge = false, verifiedBadgeSize } = props;

  if (!user) return <></>;

  const initials = getUserAvatarInitials(user);

  return (
    <Badge
      overlap="circular"
      badgeContent={
        withBadge &&
        user.isPaidUser && <VerifiedBadge fontSize={verifiedBadgeSize} />
      }
    >
      {user.picture ? (
        <Avatar
          alt="User Picture"
          src={user.picture}
          sx={{
            width: avatarSize.width,
            height: avatarSize.height,
          }}
        />
      ) : (
        <Avatar
          sx={{
            width: avatarSize.width,
            height: avatarSize.height,
          }}
        >
          {initials || (
            <PersonOutlined
              sx={{ fontSize: Math.max(14, avatarSize.width * 0.55) }}
            />
          )}
        </Avatar>
      )}
    </Badge>
  );
};

export default ProfileAvatar;

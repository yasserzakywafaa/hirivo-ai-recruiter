import { Avatar, Badge } from "@mui/material";

import { User } from "@/src/lib/types/user";
import { VerifiedBadge } from "./VerifiedBadge";

export interface ProfileAvatarProps {
  user: User;
  avatarSize: { width: number; height: number };
  withBadge: boolean;
  verifiedBadgeSize: number;
}

const ProfileAvatar = (props: ProfileAvatarProps) => {
  const { user, avatarSize, withBadge = false, verifiedBadgeSize } = props;

  if (!user) return <></>;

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
          {user.name.givenName.charAt(0)}
          {user.name.familyName.charAt(0)}
        </Avatar>
      )}
    </Badge>
  );
};

export default ProfileAvatar;

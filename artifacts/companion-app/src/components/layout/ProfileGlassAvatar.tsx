import { Glass } from "glisse";

const profileImageUrl =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0510-5HYULA2Cc4SLuSe7TBneiT0C2qzymk.jpeg";

interface ProfileGlassAvatarProps {
  size: "tab" | "profile";
}

export function ProfileGlassAvatar({ size }: ProfileGlassAvatarProps) {
  if (size === "profile") {
    return (
      <img
        className="liquid-avatar__profile-photo"
        src={profileImageUrl}
        alt="Your profile photo"
        crossOrigin="anonymous"
      />
    );
  }

  return (
    <span className="liquid-avatar liquid-avatar--tab" aria-hidden="true">
      <img
        className="liquid-avatar__backdrop"
        src={profileImageUrl}
        alt=""
        crossOrigin="anonymous"
        data-glisse-backdrop=""
      />
      <Glass
        variant="clear"
        className="liquid-avatar__lens"
        aria-hidden="true"
      />
    </span>
  );
}

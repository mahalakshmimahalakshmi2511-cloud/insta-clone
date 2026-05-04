import React from "react";

/**
 * PostMedia Component
 * Renders either a video or image based on mediaType or URL
 * @param {string} src - The media source URL
 * @param {string} mediaType - The type of media ('image', 'video', or 'audio')
 * @param {string} alt - Alt text for images
 * @param {string} className - Additional CSS classes
 * @param {object} videoProps - Additional props for video tag (controls, autoPlay, etc.)
 * @param {object} imgProps - Additional props for img tag
 */
const PostMedia = ({
  src,
  mediaType,
  alt = "post media",
  className = "w-full h-full object-cover",
  videoProps = {},
  imgProps = {},
}) => {
  // Determine if it's a video based on mediaType or file extension
  const isVideo =
    mediaType === "video" ||
    src?.includes(".mp4") ||
    src?.includes("/video") ||
    src?.includes("resource_type=video");

  if (isVideo) {
    return (
      <video
        src={src}
        className={className}
        preload="metadata"
        playsInline
        controls
        {...videoProps}
      />
    );
  }

  return (
    <img src={src} alt={alt} className={className} {...imgProps} />
  );
};

export default PostMedia;

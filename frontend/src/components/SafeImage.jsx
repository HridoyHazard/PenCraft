import { useEffect, useState } from "react";

const SafeImage = ({
  src,
  alt = "",
  fallback = "/images/fallback-cover.svg",
  className = "",
  loading = "lazy",
  ...props
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const finalSrc = !src || failed ? fallback : src;

  return (
    <img
      src={finalSrc}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      {...props}
      onError={() => {
        if (finalSrc !== fallback) setFailed(true);
      }}
    />
  );
};

export default SafeImage;

import jwt from "jsonwebtoken";

const SESSION_DAYS = 7;

export const authCookieOptions = () => {
  const secureOverride = process.env.COOKIE_SECURE;
  const secure =
    secureOverride !== undefined
      ? secureOverride === "true"
      : process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  };
};

const generateToken = (res, userId) => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
  }

  const token = jwt.sign({ userId }, secret, {
    algorithm: "HS256",
    expiresIn: `${SESSION_DAYS}d`,
  });

  res.cookie("jwt", token, authCookieOptions());
};

export const clearAuthCookie = (res) => {
  const { maxAge: _maxAge, ...options } = authCookieOptions();
  res.clearCookie("jwt", options);
};

export default generateToken;

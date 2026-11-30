import {
  SESSION_COOKIE_NAME,
  parseCookies,
  signSessionToken,
  verifySessionToken,
} from "./_lib/authUtils.js";
import { authenticateUser } from "./_lib/usersController.js";
import { getPathSegments, parseBody, sendJson, setCorsHeaders } from "./_lib/http.js";

export default async function handler(req: any, res: any) {
  setCorsHeaders(res);
  if (req.method === "OPTIONS") return res.status(200).end();

  const segments = getPathSegments(req, "/api/auth");
  const route = segments[0] || "";

  // POST /api/auth/login
  if (route === "login" && req.method === "POST") {
    try {
      const body = parseBody(req);
      const user = await authenticateUser(body.email, body.password);
      if (!user) {
        return sendJson(res, 401, {
          error: "Invalid email or password. Please verify credentials.",
        });
      }
      const token = signSessionToken(user);
      res.setHeader(
        "Set-Cookie",
        `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`,
      );
      return sendJson(res, 200, { success: true, user });
    } catch (err: any) {
      return sendJson(res, 500, {
        error: err.message || "Authentication error",
      });
    }
  }

  // POST /api/auth/logout
  if (route === "logout" && req.method === "POST") {
    res.setHeader(
      "Set-Cookie",
      `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`,
    );
    return sendJson(res, 200, { success: true });
  }

  // GET /api/auth/me
  if (route === "me" && req.method === "GET") {
    const cookies = parseCookies(req.headers?.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    if (!session) {
      return sendJson(res, 401, {
        authenticated: false,
        error: "Not authenticated",
      });
    }
    return sendJson(res, 200, {
      authenticated: true,
      user: {
        id: session.id,
        email: session.email,
        name: session.name,
        roles: session.roles,
      },
    });
  }

  return sendJson(res, 404, { error: "Auth route not found" });
}


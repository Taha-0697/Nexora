import {
  SESSION_COOKIE_NAME,
  parseCookies,
  signSessionToken,
  verifySessionToken,
} from "../_lib/authUtils.js";
import { authenticateUser } from "../_lib/usersController.js";

function sendJson(res: any, status: number, data: any) {
  res.setHeader("Content-Type", "application/json");
  res.statusCode = status;
  res.end(JSON.stringify(data));
}

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, Cookie",
  );
  if (req.method === "OPTIONS") return res.status(200).end();

  const segments: string[] = Array.isArray(req.query.path)
    ? req.query.path
    : req.query.path
      ? [req.query.path]
      : [];
  const route = segments[0] || "";

  // POST /api/auth/login
  if (route === "login" && req.method === "POST") {
    try {
      const body =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body;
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


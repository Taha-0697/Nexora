import {
  getAllB2bLogos,
  createB2bLogo,
  updateB2bLogo,
  deleteB2bLogo,
  getAllB2bCaseStudies,
  createB2bCaseStudy,
  updateB2bCaseStudy,
  deleteB2bCaseStudy,
  getB2bMarqueeSettings,
  updateB2bMarqueeSettings,
} from "../_lib/b2bCmsController.js";
import {
  SESSION_COOKIE_NAME,
  parseCookies,
  verifySessionToken,
} from "../_lib/authUtils.js";

function sendJson(res: any, status: number, data: any) {
  res.setHeader("Content-Type", "application/json");
  res.statusCode = status;
  res.end(JSON.stringify(data));
}

function requireAuth(req: any, res: any, allowedRoles?: string[]) {
  const cookies = parseCookies(req.headers?.cookie);
  const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!session) {
    sendJson(res, 401, { error: "Authentication required." });
    return null;
  }
  if (allowedRoles?.length) {
    const roles = Array.isArray(session.roles) ? session.roles : [];
    if (
      !roles.includes("super_admin") &&
      !allowedRoles.some((r) => roles.includes(r))
    ) {
      sendJson(res, 403, { error: "Forbidden: insufficient permissions." });
      return null;
    }
  }
  return session;
}

const WRITE_ROLES = [
  "super_admin",
  "admin",
  "marketing_manager",
  "project_manager",
];

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const segments: string[] = Array.isArray(req.query.path)
    ? req.query.path
    : req.query.path
      ? [req.query.path]
      : [];
  const resource = segments[0] || "";
  const resourceId = segments[1] || "";

  // --- LOGOS ---
  if (resource === "logos") {
    if (!resourceId && req.method === "GET") {
      try {
        return sendJson(res, 200, await getAllB2bLogos());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch B2B logos",
          details: err.message,
        });
      }
    }
    if (!resourceId && req.method === "POST") {
      if (!requireAuth(req, res, WRITE_ROLES)) return;
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(res, 201, await createB2bLogo(body));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to create logo",
        });
      }
    }
    if (resourceId && (req.method === "PATCH" || req.method === "PUT")) {
      if (!requireAuth(req, res, WRITE_ROLES)) return;
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(res, 200, await updateB2bLogo(resourceId, body));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to update logo",
        });
      }
    }
    if (resourceId && req.method === "DELETE") {
      if (!requireAuth(req, res, WRITE_ROLES)) return;
      try {
        return sendJson(res, 200, await deleteB2bLogo(resourceId));
      } catch (err: any) {
        return sendJson(res, 500, {
          error: err.message || "Failed to delete logo",
        });
      }
    }
  }

  // --- CASE STUDIES ---
  if (resource === "casestudies") {
    if (!resourceId && req.method === "GET") {
      try {
        return sendJson(res, 200, await getAllB2bCaseStudies());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch case studies",
          details: err.message,
        });
      }
    }
    if (!resourceId && req.method === "POST") {
      if (!requireAuth(req, res, WRITE_ROLES)) return;
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(res, 201, await createB2bCaseStudy(body));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to create case study",
        });
      }
    }
    if (resourceId && (req.method === "PATCH" || req.method === "PUT")) {
      if (!requireAuth(req, res, WRITE_ROLES)) return;
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(
          res,
          200,
          await updateB2bCaseStudy(resourceId, body),
        );
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to update case study",
        });
      }
    }
    if (resourceId && req.method === "DELETE") {
      if (!requireAuth(req, res, WRITE_ROLES)) return;
      try {
        return sendJson(res, 200, await deleteB2bCaseStudy(resourceId));
      } catch (err: any) {
        return sendJson(res, 500, {
          error: err.message || "Failed to delete case study",
        });
      }
    }
  }

  // --- MARQUEE ---
  if (resource === "marquee") {
    if (req.method === "GET") {
      try {
        return sendJson(res, 200, await getB2bMarqueeSettings());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch marquee settings",
          details: err.message,
        });
      }
    }
    if (
      req.method === "POST" ||
      req.method === "PATCH" ||
      req.method === "PUT"
    ) {
      if (!requireAuth(req, res, WRITE_ROLES)) return;
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(res, 200, await updateB2bMarqueeSettings(body));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to update marquee settings",
        });
      }
    }
  }

  return sendJson(res, 404, { error: "B2B route not found" });
}


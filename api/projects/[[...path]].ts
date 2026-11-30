import {
  getAllProjects,
  createProjectRecord,
  deleteProjectRecord,
} from "../_lib/projectsController.js";
import { captureWebsiteScreenshots } from "../_lib/screenshotController.js";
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

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const segments: string[] = Array.isArray(req.query.path)
    ? req.query.path
    : req.query.path
      ? [req.query.path]
      : [];

  // POST /api/projects/capture-screenshot
  if (segments[0] === "capture-screenshot" && req.method === "POST") {
    if (!requireAuth(req, res, ["super_admin", "admin", "project_manager"]))
      return;
    try {
      const body =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!body?.url || typeof body.url !== "string") {
        return sendJson(res, 400, { error: "Missing or invalid url." });
      }
      const result = await captureWebsiteScreenshots(body.url);
      return sendJson(res, 200, result);
    } catch (err: any) {
      return sendJson(res, 400, {
        error: err?.message || "Failed to capture screenshots.",
      });
    }
  }

  // GET /api/projects — list all
  if (segments.length === 0 && req.method === "GET") {
    try {
      const projects = await getAllProjects();
      return sendJson(res, 200, projects);
    } catch (err: any) {
      return sendJson(res, 500, {
        error: "Database query failed",
        details: err.message,
      });
    }
  }

  // POST /api/projects — create
  if (segments.length === 0 && req.method === "POST") {
    if (!requireAuth(req, res, ["super_admin", "admin", "project_manager"]))
      return;
    try {
      const body =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const project = await createProjectRecord(body);
      return sendJson(res, 201, project);
    } catch (err: any) {
      return sendJson(res, 400, {
        error: "Failed to create project",
        details: err.message,
      });
    }
  }

  // DELETE /api/projects/:id
  if (segments.length === 1 && req.method === "DELETE") {
    if (!requireAuth(req, res, ["super_admin", "admin", "project_manager"]))
      return;
    try {
      const result = await deleteProjectRecord(segments[0]);
      return sendJson(res, 200, result);
    } catch (err: any) {
      return sendJson(res, 500, {
        error: "Failed to delete project",
        details: err.message,
      });
    }
  }

  res.setHeader("Allow", ["GET", "POST", "DELETE"]);
  return sendJson(res, 405, { error: `Method ${req.method} Not Allowed` });
}


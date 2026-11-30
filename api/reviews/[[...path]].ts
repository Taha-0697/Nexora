import {
  getAllReviews,
  createReviewRecord,
  updateReviewRecord,
  deleteReviewRecord,
} from "../_lib/reviewsController.js";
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
    "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const segments: string[] = Array.isArray(req.query.path)
    ? req.query.path
    : req.query.path
      ? [req.query.path]
      : [];

  // GET /api/reviews — list all
  if (segments.length === 0 && req.method === "GET") {
    try {
      const reviews = await getAllReviews();
      return sendJson(res, 200, reviews);
    } catch (err: any) {
      return sendJson(res, 500, {
        error: "Failed to fetch reviews",
        details: err.message,
      });
    }
  }

  // POST /api/reviews — create
  if (segments.length === 0 && req.method === "POST") {
    if (!requireAuth(req, res, ["super_admin", "admin", "review_manager"]))
      return;
    try {
      const body =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const review = await createReviewRecord(body);
      return sendJson(res, 201, review);
    } catch (err: any) {
      return sendJson(res, 400, {
        error: "Failed to create review",
        details: err.message,
      });
    }
  }

  // PATCH|PUT /api/reviews/:id — update
  if (
    segments.length === 1 &&
    (req.method === "PUT" || req.method === "PATCH")
  ) {
    if (!requireAuth(req, res, ["super_admin", "admin", "review_manager"]))
      return;
    try {
      const body =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const updated = await updateReviewRecord(segments[0], body);
      return sendJson(res, 200, updated);
    } catch (err: any) {
      return sendJson(res, 400, {
        error: "Failed to update review",
        details: err.message,
      });
    }
  }

  // DELETE /api/reviews/:id
  if (segments.length === 1 && req.method === "DELETE") {
    if (!requireAuth(req, res, ["super_admin", "admin", "review_manager"]))
      return;
    try {
      const result = await deleteReviewRecord(segments[0]);
      return sendJson(res, 200, result);
    } catch (err: any) {
      return sendJson(res, 500, {
        error: "Failed to delete review",
        details: err.message,
      });
    }
  }

  return sendJson(res, 405, { error: `Method ${req.method} Not Allowed` });
}


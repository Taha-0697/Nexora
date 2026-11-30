import {
  getAllMarketingCampaigns,
  createMarketingCampaign,
  updateMarketingCampaign,
  deleteMarketingCampaign,
  getAllMarketingPosts,
  createMarketingPost,
  updateMarketingPost,
  deleteMarketingPost,
  getAllAccountConnections,
  updateAccountConnection,
  getMarketingBannerPixel,
  updateMarketingBannerPixel,
} from "../_lib/marketingController.js";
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

function requireAuth(req: any, res: any) {
  const cookies = parseCookies(req.headers?.cookie);
  const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!session) {
    sendJson(res, 401, { error: "Authentication required." });
    return null;
  }
  const roles = Array.isArray(session.roles) ? session.roles : [];
  if (
    !roles.includes("super_admin") &&
    !roles.includes("admin") &&
    !roles.includes("marketing_manager")
  ) {
    sendJson(res, 403, { error: "Forbidden: insufficient permissions." });
    return null;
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
  const resource = segments[0] || "";
  const resourceId = segments[1] || "";

  // --- CAMPAIGNS ---
  if (resource === "campaigns") {
    if (!requireAuth(req, res)) return;
    if (!resourceId && req.method === "GET") {
      try {
        return sendJson(res, 200, await getAllMarketingCampaigns());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch campaigns",
          details: err.message,
        });
      }
    }
    if (!resourceId && req.method === "POST") {
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(res, 201, await createMarketingCampaign(body));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to create campaign",
        });
      }
    }
    if (resourceId && (req.method === "PATCH" || req.method === "PUT")) {
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(
          res,
          200,
          await updateMarketingCampaign(resourceId, body),
        );
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to update campaign",
        });
      }
    }
    if (resourceId && req.method === "DELETE") {
      try {
        return sendJson(
          res,
          200,
          await deleteMarketingCampaign(resourceId),
        );
      } catch (err: any) {
        return sendJson(res, 500, {
          error: err.message || "Failed to delete campaign",
        });
      }
    }
  }

  // --- POSTS ---
  if (resource === "posts") {
    if (!requireAuth(req, res)) return;
    if (!resourceId && req.method === "GET") {
      try {
        return sendJson(res, 200, await getAllMarketingPosts());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch posts",
          details: err.message,
        });
      }
    }
    if (!resourceId && req.method === "POST") {
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(res, 201, await createMarketingPost(body));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to create post",
        });
      }
    }
    if (resourceId && (req.method === "PATCH" || req.method === "PUT")) {
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(
          res,
          200,
          await updateMarketingPost(resourceId, body),
        );
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to update post",
        });
      }
    }
    if (resourceId && req.method === "DELETE") {
      try {
        return sendJson(res, 200, await deleteMarketingPost(resourceId));
      } catch (err: any) {
        return sendJson(res, 500, {
          error: err.message || "Failed to delete post",
        });
      }
    }
  }

  // --- CONNECTIONS ---
  if (resource === "connections") {
    if (!requireAuth(req, res)) return;
    if (req.method === "GET") {
      try {
        return sendJson(res, 200, await getAllAccountConnections());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch connections",
          details: err.message,
        });
      }
    }
    if (
      req.method === "POST" ||
      req.method === "PATCH" ||
      req.method === "PUT"
    ) {
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(
          res,
          200,
          await updateAccountConnection(body.platform, body),
        );
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to update connection",
        });
      }
    }
  }

  // --- BANNER & PIXEL ---
  if (resource === "banner-pixel") {
    if (req.method === "GET") {
      try {
        return sendJson(res, 200, await getMarketingBannerPixel());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch banner & pixel settings",
          details: err.message,
        });
      }
    }
    if (
      req.method === "POST" ||
      req.method === "PATCH" ||
      req.method === "PUT"
    ) {
      if (!requireAuth(req, res)) return;
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        return sendJson(res, 200, await updateMarketingBannerPixel(body));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to update banner & pixel settings",
        });
      }
    }
  }

  return sendJson(res, 404, { error: "Marketing route not found" });
}


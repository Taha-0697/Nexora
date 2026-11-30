import {
  getAllUsers,
  createUserRecord,
  updateUserRecord,
  deleteUserRecord,
} from "./_lib/usersController.js";
import { getAllTeamMembers } from "./_lib/teamController.js";
import {
  getAllInquiries,
  createInquiryRecord,
  updateInquiryStatus,
  deleteInquiryRecord,
} from "./_lib/inquiriesController.js";
import { uploadToNeonStorage } from "./_lib/storage.js";
import {
  SESSION_COOKIE_NAME,
  parseCookies,
  verifySessionToken,
} from "./_lib/authUtils.js";
import { getPathSegments, parseBody, sendJson, setCorsHeaders } from "./_lib/http.js";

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

const ADMIN_ROLES = ["super_admin", "admin"];
const LEAD_ROLES = [
  "super_admin",
  "admin",
  "marketing_manager",
  "project_manager",
];
const UPLOAD_ROLES = [
  "super_admin",
  "admin",
  "project_manager",
  "marketing_manager",
];

export default async function handler(req: any, res: any) {
  setCorsHeaders(res);
  if (req.method === "OPTIONS") return res.status(200).end();

  const segments = getPathSegments(req, "/api/admin");
  const resource = segments[0] || "";
  const resourceId = segments[1] || "";

  // --- USERS ---
  if (resource === "users") {
    if (!requireAuth(req, res, ADMIN_ROLES)) return;
    if (!resourceId && req.method === "GET") {
      try {
        return sendJson(res, 200, await getAllUsers());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch users",
          details: err.message,
        });
      }
    }
    if (!resourceId && req.method === "POST") {
      try {
        return sendJson(res, 201, await createUserRecord(parseBody(req)));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to create user",
        });
      }
    }
    if (resourceId && (req.method === "PATCH" || req.method === "PUT")) {
      try {
        return sendJson(
          res,
          200,
          await updateUserRecord(resourceId, parseBody(req)),
        );
      } catch (err: any) {
        const status =
          typeof err?.statusCode === "number" ? err.statusCode : 400;
        return sendJson(res, status, {
          error: err.message || "Failed to update user",
        });
      }
    }
    if (resourceId && req.method === "DELETE") {
      try {
        return sendJson(res, 200, await deleteUserRecord(resourceId));
      } catch (err: any) {
        const status =
          typeof err?.statusCode === "number" ? err.statusCode : 400;
        return sendJson(res, status, {
          error: err.message || "Failed to delete user",
        });
      }
    }
  }

  // --- TEAM ---
  if (resource === "team" && req.method === "GET") {
    try {
      return sendJson(res, 200, await getAllTeamMembers());
    } catch (err: any) {
      return sendJson(res, 500, {
        error: "Failed to fetch team members",
        details: err.message,
      });
    }
  }

  // --- INQUIRIES ---
  if (resource === "inquiries") {
    if (!resourceId && req.method === "POST") {
      try {
        return sendJson(res, 201, await createInquiryRecord(parseBody(req)));
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to create inquiry",
        });
      }
    }
    if (!requireAuth(req, res, LEAD_ROLES)) return;
    if (!resourceId && req.method === "GET") {
      try {
        return sendJson(res, 200, await getAllInquiries());
      } catch (err: any) {
        return sendJson(res, 500, {
          error: "Failed to fetch inquiries",
          details: err.message,
        });
      }
    }
    if (resourceId && (req.method === "PATCH" || req.method === "PUT")) {
      try {
        const body = parseBody(req);
        return sendJson(
          res,
          200,
          await updateInquiryStatus(resourceId, body.status, body.notes),
        );
      } catch (err: any) {
        return sendJson(res, 400, {
          error: err.message || "Failed to update inquiry",
        });
      }
    }
    if (resourceId && req.method === "DELETE") {
      try {
        return sendJson(res, 200, await deleteInquiryRecord(resourceId));
      } catch (err: any) {
        return sendJson(res, 500, {
          error: err.message || "Failed to delete inquiry",
        });
      }
    }
  }

  // --- UPLOAD ---
  if (resource === "upload" && req.method === "POST") {
    if (!requireAuth(req, res, UPLOAD_ROLES)) return;
    try {
      const body = parseBody(req);
      const { fileBase64, fileName, contentType } = body;
      if (!fileBase64 || !fileName) {
        return sendJson(res, 400, {
          error: "Missing fileBase64 or fileName in payload",
        });
      }
      const buffer = Buffer.from(fileBase64, "base64");
      const result = await uploadToNeonStorage(
        fileName,
        buffer as any,
        contentType || "application/octet-stream",
      );
      return sendJson(res, 200, result);
    } catch (err: any) {
      return sendJson(res, 500, {
        error: "Failed to upload file",
        details: err.message,
      });
    }
  }

  return sendJson(res, 404, { error: "Admin route not found" });
}


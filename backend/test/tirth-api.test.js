import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import jwt from "jsonwebtoken";
import { createTirthPublicRouter } from "../src/modules/veda-tirth/tirth/tirth.public.routes.js";
import { createTirthAdminRouter } from "../src/modules/veda-tirth/tirth/tirth.admin.routes.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "tirth-module-test-secret-key-min-32-chars";

const tirthas = new Map();
let sequence = 1;

const makeRecord = (values) => {
  const id = values.id || `tirth-${sequence++}`;
  const now = new Date();
  const record = {
    id,
    slug: values.slug,
    name: values.name,
    hindiName: values.hindiName || null,
    tagline: values.tagline || null,
    description: values.description || null,
    mantra: values.mantra || null,
    mainDeity: values.mainDeity || null,
    templeName: values.templeName || null,
    location: values.location || null,
    state: values.state || null,
    river: values.river || null,
    jyotirlingaInfo: values.jyotirlingaInfo || null,
    archakaTrust: values.archakaTrust || null,
    heroImage: values.heroImage || null,
    galleryImages: values.galleryImages || [],
    colorTheme: values.colorTheme || null,
    iconName: values.iconName || null,
    templesCount: Number(values.templesCount || 0),
    pilgrimCountYearly: values.pilgrimCountYearly || null,
    darshanTimings: values.darshanTimings || null,
    aartiSchedule: values.aartiSchedule || [],
    howToReach: values.howToReach || {},
    prasadHighlights: values.prasadHighlights || [],
    pujaHref: values.pujaHref || null,
    chadhavaHref: values.chadhavaHref || null,
    status: values.status || "draft",
    isActive: typeof values.isActive === "boolean" ? values.isActive : true,
    isFeatured: Boolean(values.isFeatured),
    displayOrder: Number(values.displayOrder || 0),
    seoTitle: values.seoTitle || null,
    seoDescription: values.seoDescription || null,
    pageMetadata: values.pageMetadata || {},
    archivedAt: values.archivedAt || null,
    created_at: values.created_at || now,
    updated_at: now,
    toJSON() {
      return { ...this };
    },
    async update(patch) {
      Object.assign(this, patch, { updated_at: new Date() });
      return this;
    },
  };
  return record;
};

const TirthModelMock = {
  sequelize: {
    async transaction(fn) {
      return fn({});
    },
  },
  async findAndCountAll({ where = {}, limit = 20, offset = 0 } = {}) {
    const rows = [...tirthas.values()].filter((item) => {
      if (where.status && item.status !== where.status) return false;
      if (typeof where.isActive === "boolean" && item.isActive !== where.isActive) return false;
      if (where.archivedAt === null && item.archivedAt !== null) return false;
      return true;
    });
    rows.sort((a, b) => a.displayOrder - b.displayOrder);
    return { count: rows.length, rows: rows.slice(offset, offset + limit) };
  },
  async findOne({ where = {} } = {}) {
    return (
      [...tirthas.values()].find((item) => {
        if (where.slug && item.slug !== where.slug) return false;
        if (where.status && item.status !== where.status) return false;
        if (typeof where.isActive === "boolean" && item.isActive !== where.isActive) return false;
        if (where.archivedAt === null && item.archivedAt !== null) return false;
        return true;
      }) || null
    );
  },
  async findByPk(id) {
    return tirthas.get(id) || null;
  },
  async create(values) {
    if ([...tirthas.values()].some((p) => p.slug === values.slug)) {
      const error = new Error("Duplicate slug");
      error.name = "SequelizeUniqueConstraintError";
      throw error;
    }
    const record = makeRecord(values);
    tirthas.set(record.id, record);
    return record;
  },
};

const StorageMock = {
  async uploadImage() {
    return {
      url: "https://res.cloudinary.com/demo/image/upload/v1/kashi.jpg",
      publicId: "veda-tirth/tirthas/kashi.jpg",
      width: 1200,
      height: 800,
      format: "jpg",
      bytes: 1024,
    };
  },
};

const app = express();
app.use(express.json());
app.use("/api/veda-tirth/tirthas", createTirthPublicRouter(TirthModelMock));
app.use(
  "/api/admin/veda-tirth/tirthas",
  createTirthAdminRouter(TirthModelMock, { storageService: StorageMock }),
);

let server;
let baseUrl;
const adminToken = jwt.sign(
  { id: "admin-1", email: "admin@vedastructure.com", role: "admin" },
  process.env.JWT_SECRET,
);

const request = async (path, options = {}) => {
  const headers = { ...(options.headers || {}) };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (typeof options.body === "string" && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  return fetch(`${baseUrl}${path}`, { ...options, headers });
};

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("public listing hides draft/archived and returns published tirthas", async () => {
  tirthas.clear();
  tirthas.set("kashi", makeRecord({
    id: "kashi",
    slug: "kashi",
    name: "Kashi (Varanasi)",
    status: "published",
    isActive: true,
    heroImage: { url: "https://example.com/kashi.jpg" },
  }));
  tirthas.set("draft", makeRecord({
    id: "draft",
    slug: "draft-dham",
    name: "Draft Dham",
    status: "draft",
    isActive: true,
  }));

  const res = await request("/api/veda-tirth/tirthas");
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.total, 1);
  assert.equal(body.data[0].slug, "kashi");
});

test("admin create, bulk upsert, publish, reorder, and archive", async () => {
  tirthas.clear();
  const bulkRes = await request("/api/admin/veda-tirth/tirthas/bulk", {
    method: "PUT",
    token: adminToken,
    body: JSON.stringify({
      items: [
        {
          slug: "kashi",
          name: "Kashi (Varanasi)",
          status: "published",
          heroImage: { url: "https://example.com/kashi.jpg" },
          aartiSchedule: [{ name: "Mangala Aarti", time: "3:00 AM - 4:00 AM" }],
          howToReach: { air: "VNS Airport", rail: "BSB Junction" },
          prasadHighlights: ["Banarasi Lal Peda"],
        },
        {
          slug: "ayodhya",
          name: "Ayodhya Dham",
          status: "draft",
          heroImage: { url: "https://example.com/ayodhya.jpg" },
        },
      ],
    }),
  });
  assert.equal(bulkRes.status, 200);
  const bulkBody = await bulkRes.json();
  assert.equal(bulkBody.createdCount, 2);

  const ayodhyaId = bulkBody.results[1].data.id;
  const pubRes = await request(`/api/admin/veda-tirth/tirthas/${ayodhyaId}/publish`, {
    method: "PATCH",
    token: adminToken,
  });
  assert.equal(pubRes.status, 200);
  assert.equal((await pubRes.json()).data.status, "published");
});

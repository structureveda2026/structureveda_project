import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import express from "express";
import jwt from "jsonwebtoken";
import { Op } from "sequelize";
import { User } from "../src/models/index.js";
import { createPrasadPublicRouter } from "../src/modules/veda-tirth/prasad/prasad.public.routes.js";
import { createPrasadAdminRouter } from "../src/modules/veda-tirth/prasad/prasad.admin.routes.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "prasad-module-test-secret";

const products = new Map();
let sequence = 0;
const makeRecord = (values) => ({
  id: values.id || `prasad-${++sequence}`,
  status: "draft",
  isActive: true,
  stock: 0,
  displayOrder: 0,
  isFeatured: false,
  archivedAt: null,
  galleryImages: [],
  inclusions: [],
  pageMetadata: {},
  price: "0.00",
  ...values,
  toJSON() {
    const record = {};
    for (const [key, value] of Object.entries(this)) {
      if (key !== "toJSON") record[key] = value;
    }
    return record;
  },
  async update(valuesToUpdate) {
    Object.assign(this, valuesToUpdate);
    return this;
  },
});

const matchesWhere = (product, where) => {
  for (const [field, value] of Object.entries(where)) {
    if (field === "OR") continue;
    if (product[field] !== value) return false;
  }
  const or = where[Op.or];
  if (or) {
    const matched = or.some((condition) => {
      const [field, operators] = Object.entries(condition)[0] || [];
      const pattern = operators?.[Op.iLike];
      if (!field || !pattern) return false;
      const term = pattern.slice(1, -1).replace(/\\([\\%_])/g, "$1").toLowerCase();
      return String(product[field] || "").toLowerCase().includes(term);
    });
    if (!matched) return false;
  }
  return true;
};

const ProductModel = {
  async findAndCountAll({ where, limit, offset, order }) {
    let rows = [...products.values()].filter((product) => matchesWhere(product, where));
    for (const [field, direction] of [...order].reverse()) {
      rows.sort((a, b) => {
        const left = a[field] ?? "";
        const right = b[field] ?? "";
        const comparison = String(left).localeCompare(String(right));
        return direction === "DESC" ? -comparison : comparison;
      });
    }
    return { count: rows.length, rows: rows.slice(offset, offset + limit) };
  },
  async findOne({ where }) {
    return [...products.values()].find((product) => matchesWhere(product, where)) || null;
  },
  async findByPk(id) {
    return products.get(id) || null;
  },
  async create(values) {
    if ([...products.values()].some((product) => product.slug === values.slug)) {
      const error = new Error("duplicate slug");
      error.name = "SequelizeUniqueConstraintError";
      throw error;
    }
    const product = makeRecord(values);
    products.set(product.id, product);
    return product;
  },
  async update(values, { where }) {
    const product = products.get(where.id);
    if (!product || (where.archivedAt === null && product.archivedAt !== null)) return [0];
    Object.assign(product, values);
    return [1];
  },
  sequelize: {
    async transaction(callback) {
      return callback({});
    },
  },
};

const adminToken = jwt.sign(
  { id: "prasad-admin", email: "admin@example.invalid", role: "admin" },
  process.env.JWT_SECRET,
);
const userToken = jwt.sign(
  { id: "prasad-user", email: "user@example.invalid", role: "user" },
  process.env.JWT_SECRET,
);
const originalFindByPk = User.findByPk;
let server;
let baseUrl;

before(async () => {
  User.findByPk = async (id) => ({
    id,
    role: id === "prasad-admin" ? "admin" : "user",
    email: `${id}@example.invalid`,
    isActive: true,
  });

  const app = express();
  app.use(express.json());
  app.use("/api/veda-tirth/prasad", createPrasadPublicRouter(ProductModel));
  app.use(
    "/api/admin/veda-tirth/prasad",
    createPrasadAdminRouter(ProductModel, {
      storageService: {
        async uploadImage(file) {
          return {
            url: "/uploads/veda-tirth/prasad/test-image.png",
            publicId: "veda-tirth/prasad/test-image.png",
            bytes: file.buffer.length,
          };
        },
      },
    }),
  );
  server = await new Promise((resolve) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  User.findByPk = originalFindByPk;
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

const request = (path, { token, ...options } = {}) =>
  fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { "content-type": "application/json" }
        : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

const publishablePayload = (overrides = {}) => ({
  name: "Kashi Mahaprasad Box",
  hindiName: "काशी महाप्रसाद",
  slug: "kashi-mahaprasad-box",
  shortDescription: "Temple prasad prepared for devotees.",
  fullDescription: "Product details supplied by the administrator.",
  price: 250,
  originalPrice: 300,
  stock: 12,
  category: "Prasad",
  destination: "kashi",
  templeName: "Kashi Vishwanath Temple",
  hindiTempleName: "श्री काशी विश्वनाथ मंदिर",
  deity: "Shiva",
  mainImage: {
    url: "https://images.example.invalid/prasad.jpg",
    altText: "Kashi Mahaprasad package",
  },
  galleryImages: [],
  inclusions: [{ title: "Prasad", desc: "Temple offering", icon: "flower" }],
  packageWeight: "250 g",
  shelfLifeDays: 14,
  spiritualSignificance: "Information entered by the administrator.",
  sourcingDetails: "Sourcing information entered by the administrator.",
  ...overrides,
});

test("public listing and detail hide drafts, inactive and archived products", async () => {
  products.clear();
  sequence = 0;
  products.set("visible", makeRecord({
    ...publishablePayload(),
    id: "visible",
    status: "published",
  }));
  products.set("draft", makeRecord({
    ...publishablePayload({ slug: "draft-product" }),
    id: "draft",
    status: "draft",
  }));
  products.set("inactive", makeRecord({
    ...publishablePayload({ slug: "inactive-product" }),
    id: "inactive",
    status: "published",
    isActive: false,
  }));
  products.set("archived", makeRecord({
    ...publishablePayload({ slug: "archived-product" }),
    id: "archived",
    status: "archived",
    isActive: false,
    archivedAt: new Date(),
  }));

  const list = await request("/api/veda-tirth/prasad");
  assert.equal(list.status, 200);
  const listBody = await list.json();
  assert.deepEqual(listBody.data.map((item) => item.slug), ["kashi-mahaprasad-box"]);
  assert.equal(listBody.data[0].inStock, true);
  assert.equal(listBody.data[0].shortDesc, listBody.data[0].shortDescription);
  assert.equal(listBody.data[0].originalPrice, 300);
  assert.deepEqual(listBody.data[0].images, ["https://images.example.invalid/prasad.jpg"]);
  assert.equal(Object.hasOwn(listBody.data[0], "rating"), false);

  const visibleDetail = await request("/api/veda-tirth/prasad/kashi-mahaprasad-box");
  assert.equal(visibleDetail.status, 200);
  assert.equal((await visibleDetail.json()).data.fullDescription, "Product details supplied by the administrator.");
  for (const slug of ["draft-product", "inactive-product", "archived-product"]) {
    const hiddenDetail = await request(`/api/veda-tirth/prasad/${slug}`);
    assert.equal(hiddenDetail.status, 404);
  }
});

test("public search, filters and pagination constrain the published catalogue", async () => {
  products.clear();
  for (const [id, values] of [
    ["one", { slug: "kashi-one", destination: "kashi", displayOrder: 1 }],
    ["two", { slug: "kashi-two", destination: "kashi", displayOrder: 2 }],
    ["three", { slug: "ayodhya-one", destination: "ayodhya", displayOrder: 3 }],
  ]) {
    products.set(id, makeRecord({
      ...publishablePayload(values),
      id,
      status: "published",
    }));
  }

  const response = await request(
    "/api/veda-tirth/prasad?search=Mahaprasad&destination=kashi&page=2&limit=1",
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.total, 2);
  assert.equal(body.page, 2);
  assert.equal(body.totalPages, 2);
  assert.equal(body.data[0].slug, "kashi-two");
  assert.equal((await request("/api/veda-tirth/prasad?limit=101")).status, 400);
});

test("admin writes require an admin token and support create, update, publish, feature and archive", async () => {
  products.clear();
  sequence = 0;
  const denied = await request("/api/admin/veda-tirth/prasad", { method: "GET" });
  assert.equal(denied.status, 401);
  const forbidden = await request("/api/admin/veda-tirth/prasad", {
    method: "GET",
    token: userToken,
  });
  assert.equal(forbidden.status, 403);

  const created = await request("/api/admin/veda-tirth/prasad", {
    method: "POST",
    token: adminToken,
    body: JSON.stringify({ name: "Kashi Mahaprasad Box" }),
  });
  assert.equal(created.status, 201);
  const createdProduct = (await created.json()).data;
  assert.equal(createdProduct.slug, "kashi-mahaprasad-box");
  assert.equal(createdProduct.status, "draft");
  const adminList = await request("/api/admin/veda-tirth/prasad?status=draft", {
    token: adminToken,
  });
  assert.equal(adminList.status, 200);
  assert.equal((await adminList.json()).total, 1);
  const adminDetail = await request(`/api/admin/veda-tirth/prasad/${createdProduct.id}`, {
    token: adminToken,
  });
  assert.equal(adminDetail.status, 200);

  const updated = await request(`/api/admin/veda-tirth/prasad/${createdProduct.id}`, {
    method: "PUT",
    token: adminToken,
    body: JSON.stringify(publishablePayload()),
  });
  assert.equal(updated.status, 200);
  const published = await request(
    `/api/admin/veda-tirth/prasad/${createdProduct.id}/publish`,
    { method: "PATCH", token: adminToken },
  );
  assert.equal(published.status, 200);
  assert.equal((await published.json()).data.status, "published");

  const featured = await request(
    `/api/admin/veda-tirth/prasad/${createdProduct.id}/feature`,
    {
      method: "PATCH",
      token: adminToken,
      body: JSON.stringify({ isFeatured: true }),
    },
  );
  assert.equal(featured.status, 200);
  assert.equal((await featured.json()).data.isFeatured, true);

  const unpublished = await request(
    `/api/admin/veda-tirth/prasad/${createdProduct.id}/unpublish`,
    { method: "PATCH", token: adminToken },
  );
  assert.equal(unpublished.status, 200);
  assert.equal((await request("/api/veda-tirth/prasad/kashi-mahaprasad-box")).status, 404);
  const republished = await request(
    `/api/admin/veda-tirth/prasad/${createdProduct.id}/publish`,
    { method: "PATCH", token: adminToken },
  );
  assert.equal(republished.status, 200);

  const archived = await request(
    `/api/admin/veda-tirth/prasad/${createdProduct.id}`,
    { method: "DELETE", token: adminToken },
  );
  assert.equal(archived.status, 200);
  assert.equal((await archived.json()).data.status, "archived");
  assert.equal((await request("/api/veda-tirth/prasad/kashi-mahaprasad-box")).status, 404);
});

test("validation and duplicate slug errors are explicit", async () => {
  products.clear();
  sequence = 0;
  const invalid = await request("/api/admin/veda-tirth/prasad", {
    method: "POST",
    token: adminToken,
    body: JSON.stringify(publishablePayload({ status: "published", price: -10 })),
  });
  assert.equal(invalid.status, 400);
  assert.ok((await invalid.json()).errors.length > 0);

  const first = await request("/api/admin/veda-tirth/prasad", {
    method: "POST",
    token: adminToken,
    body: JSON.stringify({ name: "Kashi Mahaprasad Box" }),
  });
  assert.equal(first.status, 201);
  const duplicate = await request("/api/admin/veda-tirth/prasad", {
    method: "POST",
    token: adminToken,
    body: JSON.stringify({ name: "Different Name", slug: "kashi-mahaprasad-box" }),
  });
  assert.equal(duplicate.status, 409);
});

test("admin bulk import creates and updates records by slug or id", async () => {
  products.clear();
  sequence = 0;
  const first = publishablePayload({ status: "draft", slug: "bulk-kashi" });
  const second = publishablePayload({ status: "draft", slug: "bulk-ayodhya", destination: "ayodhya" });
  const created = await request("/api/admin/veda-tirth/prasad/bulk", {
    method: "PUT",
    token: adminToken,
    body: JSON.stringify({ items: [first, second] }),
  });
  assert.equal(created.status, 200);
  const createdBody = await created.json();
  assert.equal(createdBody.created, 2);
  assert.equal(createdBody.updated, 0);

  const updateRows = createdBody.data.map((item) => ({
    ...publishablePayload({
      slug: item.slug,
      destination: item.destination,
      name: `${item.name} Updated`,
      status: "draft",
    }),
    id: item.id,
  }));
  const updated = await request("/api/admin/veda-tirth/prasad/bulk", {
    method: "PUT",
    token: adminToken,
    body: JSON.stringify({ items: updateRows }),
  });
  assert.equal(updated.status, 200);
  const updatedBody = await updated.json();
  assert.equal(updatedBody.created, 0);
  assert.equal(updatedBody.updated, 2);

  const duplicateBatch = await request("/api/admin/veda-tirth/prasad/bulk", {
    method: "PUT",
    token: adminToken,
    body: JSON.stringify({ items: [first, first] }),
  });
  assert.equal(duplicateBatch.status, 400);
});

test("admin image upload authorizes, rejects invalid files, and accepts an image signature", async () => {
  const path = "/api/admin/veda-tirth/prasad/images";
  const unauthorized = await request(path, { method: "POST" });
  assert.equal(unauthorized.status, 401);

  const invalidType = new FormData();
  invalidType.append("file", new Blob(["not an image"], { type: "application/pdf" }), "notes.pdf");
  const badTypeResponse = await request(path, {
    method: "POST",
    token: adminToken,
    body: invalidType,
  });
  assert.equal(badTypeResponse.status, 400);

  const invalidSignature = new FormData();
  invalidSignature.append(
    "file",
    new Blob([Buffer.alloc(16)], { type: "image/png" }),
    "fake.png",
  );
  const badContentResponse = await request(path, {
    method: "POST",
    token: adminToken,
    body: invalidSignature,
  });
  assert.equal(badContentResponse.status, 400);

  const oversized = new FormData();
  oversized.append(
    "file",
    new Blob([Buffer.alloc(10 * 1024 * 1024 + 1)], { type: "image/png" }),
    "large.png",
  );
  const oversizedResponse = await request(path, {
    method: "POST",
    token: adminToken,
    body: oversized,
  });
  assert.equal(oversizedResponse.status, 400);

  const validPng = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x00,
  ]);
  const validImage = new FormData();
  validImage.append("file", new Blob([validPng], { type: "image/png" }), "prasad.png");
  const uploadResponse = await request(path, {
    method: "POST",
    token: adminToken,
    body: validImage,
  });
  assert.equal(uploadResponse.status, 201);
  assert.equal((await uploadResponse.json()).data.publicId, "veda-tirth/prasad/test-image.png");

  const previousEnvironment = process.env.NODE_ENV;
  const previousProvider = process.env.STORAGE_PROVIDER;
  process.env.NODE_ENV = "production";
  process.env.STORAGE_PROVIDER = "local";
  const productionForm = new FormData();
  productionForm.append("file", new Blob([validPng], { type: "image/png" }), "prasad.png");
  const productionResponse = await request(path, {
    method: "POST",
    token: adminToken,
    body: productionForm,
  });
  assert.equal(productionResponse.status, 503);
  if (typeof previousEnvironment === "undefined") delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previousEnvironment;
  if (typeof previousProvider === "undefined") delete process.env.STORAGE_PROVIDER;
  else process.env.STORAGE_PROVIDER = previousProvider;
});

test("admin reorder updates display order atomically", async () => {
  products.clear();
  products.set("first", makeRecord({ id: "first", slug: "first", name: "First" }));
  products.set("second", makeRecord({ id: "second", slug: "second", name: "Second" }));
  const response = await request("/api/admin/veda-tirth/prasad/reorder", {
    method: "PUT",
    token: adminToken,
    body: JSON.stringify({
      items: [
        { id: "first", displayOrder: 2 },
        { id: "second", displayOrder: 1 },
      ],
    }),
  });
  assert.equal(response.status, 200);
  assert.equal(products.get("first").displayOrder, 2);
  assert.equal(products.get("second").displayOrder, 1);
});

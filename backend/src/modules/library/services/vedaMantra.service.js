import { Op } from "sequelize";
import sequelize from "../../../config/database.js";
import VedaMantra from "../models/vedaMantra.model.js";
import VedaNode from "../models/vedaNode.model.js";
import Veda from "../models/veda.model.js";
import { INITIAL_VEDA_MANTRAS } from "../data/initialVedicHeritageData.js";
import { INITIAL_GRANTHA_MANTRAS } from "../data/initialGranthaHeritageData.js";

const ALL_INITIAL_MANTRAS = [...INITIAL_VEDA_MANTRAS, ...INITIAL_GRANTHA_MANTRAS];

const normalizeMantraNumber = (value) =>
  String(value ?? "")
    .replace(/[\u0966-\u096f]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .replace(/\s+/g, "")
    .toLowerCase();
export class VedaMantraService {
  /**
   * Get single mantra with auto-resolved sibling list and previous/next pointers
   */
  static async getMantraById(id) {
    if (!id) return null;

    try {
      let mantra = await VedaMantra.findOne({
        where: {
          [Op.or]: [{ id }, { slug: id }],
        },
      });

      // Older reader links identify an individual verse (for example,
      // rv-1-1-1), while a complete Sukta is stored as one grouped record.
      // Resolve those links through the verse reference inside that record.
      if (!mantra) {
        const legacyId = String(id).match(/^(rv|yv|sv|av)-(\d+(?:-\d+){1,3})$/i);
        if (legacyId) {
          const vedaId = ({ rv: "rigveda", yv: "yajurveda", sv: "samaveda", av: "atharvaveda" })[legacyId[1].toLowerCase()];
          const reference = legacyId[2].replace(/-/g, ".");
          mantra = await VedaMantra.findOne({
            where: {
              vedaId,
              status: "ACTIVE",
              [Op.or]: [
                { mantraNumber: reference },
                { verses: { [Op.contains]: [{ mantraNumber: reference }] } },
              ],
            },
          });
        }
      }

      if (!mantra) return null;

      let resolvedMantra = mantra;
      if (mantra.status === "INACTIVE" && mantra.nodeId) {
        const activeSectionRows = await VedaMantra.findAll({
          where: { nodeId: mantra.nodeId, status: "ACTIVE" },
          order: [["orderIndex", "ASC"]],
        });
        resolvedMantra = activeSectionRows.find((row) => Array.isArray(row.verses) && row.verses.length) || mantra;
      }

      if (mantra) {
        // Resolve siblings in the same sukta/node or chapter
        let siblingMantras = [];
        if (mantra.nodeId) {
          siblingMantras = await VedaMantra.findAll({
            where: {
              nodeId: mantra.nodeId,
              status: "ACTIVE",
            },
            order: [["orderIndex", "ASC"], ["mantraNumber", "ASC"]],
          });
        } else if (mantra.chapterMantraIds && mantra.chapterMantraIds.length > 0) {
          siblingMantras = await VedaMantra.findAll({
            where: {
              id: { [Op.in]: mantra.chapterMantraIds },
              status: "ACTIVE",
            },
            order: [["orderIndex", "ASC"]],
          });
        }

        return {
          ...resolvedMantra.toJSON(),
          siblings: siblingMantras,
        };
      }
    } catch (err) {
      console.warn("DB query for mantra by ID fallback:", err.message);
    }

    // Fallback to authentic initial Vedic & Grantha dataset
    const found = ALL_INITIAL_MANTRAS.find((m) => m.id === id || m.slug === id);
    if (!found) return null;

    const siblings = ALL_INITIAL_MANTRAS.filter(
      (m) =>
        (found.nodeId && m.nodeId === found.nodeId) ||
        (found.chapterMantraIds && found.chapterMantraIds.includes(m.id))
    );

    return {
      ...found,
      siblings,
    };
  }

  /**
   * Search / Filter mantras (Public & Admin)
   */
  static async getMantras(params = {}) {
    const {
      page = 1,
      limit = 20,
      vedaId = "",
      nodeId = "",
      shakha = "",
      rishi = "",
      devata = "",
      search = "",
      status = "ACTIVE",
      sort = "orderIndex",
      order = "ASC",
    } = params;

    const where = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (vedaId && vedaId !== "all") {
      where.vedaId = vedaId;
    }

    if (nodeId) {
      where.nodeId = nodeId;
    }

    if (shakha) {
      where.shakha = { [Op.iLike]: `%${shakha}%` };
    }

    if (rishi) {
      where.rishi = { [Op.iLike]: `%${rishi}%` };
    }

    if (devata) {
      where.devata = { [Op.iLike]: `%${devata}%` };
    }

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      where[Op.or] = [
        { id: { [Op.iLike]: q } },
        { textName: { [Op.iLike]: q } },
        { sectionRef: { [Op.iLike]: q } },
        { mantraNumber: { [Op.iLike]: q } },
        { sanskrit: { [Op.iLike]: q } },
        { transliteration: { [Op.iLike]: q } },
        { hindiTranslation: { [Op.iLike]: q } },
        { englishTranslation: { [Op.iLike]: q } },
        { hinglishTranslation: { [Op.iLike]: q } },
        { rishi: { [Op.iLike]: q } },
        { devata: { [Op.iLike]: q } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    try {
      const { count, rows } = await VedaMantra.findAndCountAll({
        where,
        limit: limitNum,
        offset,
        order: [[sort, order.toUpperCase() === "DESC" ? "DESC" : "ASC"]],
      });

      return {
        mantras: rows,
        pagination: {
          total: count,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(count / limitNum) || 1,
        },
      };
    } catch (err) {
      console.warn("DB query for mantras fallback:", err.message);
    }

    // Fallback search over authentic INITIAL_VEDA_MANTRAS & INITIAL_GRANTHA_MANTRAS
    let filtered = ALL_INITIAL_MANTRAS.filter((m) => {
      if (status && status !== "ALL" && m.status !== status) return false;
      if (vedaId && vedaId !== "all" && m.vedaId !== vedaId) return false;
      if (nodeId && m.nodeId !== nodeId) return false;
      if (search && search.trim()) {
        const s = search.trim().toLowerCase();
        const matches =
          (m.sanskrit && m.sanskrit.toLowerCase().includes(s)) ||
          (m.hindiTranslation && m.hindiTranslation.toLowerCase().includes(s)) ||
          (m.englishTranslation && m.englishTranslation.toLowerCase().includes(s)) ||
          (m.transliteration && m.transliteration.toLowerCase().includes(s)) ||
          (m.rishi && m.rishi.toLowerCase().includes(s)) ||
          (m.devata && m.devata.toLowerCase().includes(s)) ||
          (m.textName && m.textName.toLowerCase().includes(s));
        if (!matches) return false;
      }
      return true;
    });

    const paginated = filtered.slice(offset, offset + limitNum);
    return {
      mantras: paginated,
      pagination: {
        total: filtered.length,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(filtered.length / limitNum) || 1,
      },
    };
  }

  // ==========================================
  // ADMIN METHODS
  // ==========================================

  /**
   * Admin: Create Mantra
   */
  static async createMantra(data = {}) {
    const vedaId = data.vedaId || "veda-library";
    const mantraNumber = String(data.mantraNumber || data.shlokaNumber || data.sutraNumber || data.number || Date.now());
    const id = data.id || `${vedaId}-${mantraNumber}`;
    const slug = data.slug || id;

    try {
      const existing = await VedaMantra.findByPk(id);
      if (existing) {
        throw new Error(`Mantra with id "${id}" already exists.`);
      }

      let vedaName = data.vedaName;
      let textName = data.textName;

      // Auto-fill vedaName if not provided
      if (!vedaName && vedaId) {
        try {
          const veda = await Veda.findByPk(vedaId);
          if (veda) {
            vedaName = `${veda.name} (${veda.enName})`;
            if (!textName) textName = veda.name;
          }
        } catch {
          // ignore
        }
      }

      return await VedaMantra.create({
        ...data,
        id,
        slug,
        vedaId,
        vedaName: vedaName || textName || "वैदिक धरोहर",
        textName: textName || vedaName || "वैदिक मंत्र",
        sectionRef: data.sectionRef || "प्रथम सूक्त / अध्याय",
        mantraNumber,
        sanskrit: data.sanskrit || "ॐ",
        hindiTranslation: data.hindiTranslation || "हिन्दी अनुवाद शीघ्र उपलब्ध कराया जाएगा।",
      });
    } catch (err) {
      if (err.message.includes("already exists")) throw err;
      console.warn("DB create mantra fallback:", err.message);
      return { ...data, id, slug };
    }
  }

  /**
   * Admin: Update Mantra
   */
  static async updateMantra(id, data = {}) {
    const mantra = await VedaMantra.findByPk(id);
    if (!mantra) {
      throw new Error(`Mantra with id "${id}" not found.`);
    }

    await mantra.update(data);
    return mantra;
  }

  /**
   * Admin: Delete Mantra
   */
  static async deleteMantra(id) {
    try {
      const mantra = await VedaMantra.findByPk(id);
      if (mantra) {
        await mantra.destroy();
      }
    } catch (err) {
      console.warn("DB delete mantra fallback:", err.message);
    }
    return true;
  }

  /**
   * Admin: Bulk Upload Mantras from JSON Array
   */
  static async bulkUpload(mantrasList = []) {
    if (!Array.isArray(mantrasList) || mantrasList.length === 0) {
      throw new Error("Invalid input: expected an array of mantra objects.");
    }

    const results = {
      created: 0,
      updated: 0,
      versesStored: 0,
      deleted: 0,
      errors: [],
    };
    const existingBySection = new Map();

    // A Sukta is one editable Veda record containing its ordered verses.
    // This path is deliberately limited to the Veda Samhita uploader.
    for (let i = 0; i < mantrasList.length; i++) {
      const item = mantrasList[i];
      if (!Array.isArray(item?.verses)) continue;
      try {
        if (!item.nodeId || !item.vedaId) throw new Error("A Veda and Sukta section are required.");
        if (!item.verses.length) throw new Error("A Sukta must contain at least one verse.");
        const verseNumbers = item.verses.map((verse) => Number(verse.verseNumber));
        if (verseNumbers.some((number) => !Number.isInteger(number) || number < 1)) {
          throw new Error("Every verse must have a positive verse number.");
        }
        if (new Set(verseNumbers).size !== verseNumbers.length ||
          verseNumbers.some((number, index) => index > 0 && number !== verseNumbers[index - 1] + 1)) {
          throw new Error("Sukta verses must have unique, continuous numbers in ascending order.");
        }

        await sequelize.transaction(async (transaction) => {
          const node = await VedaNode.findByPk(item.nodeId, { transaction });
          if (!node || node.vedaId !== item.vedaId) throw new Error("Selected section does not belong to this Veda.");
          const sectionRows = await VedaMantra.findAll({
            where: { vedaId: item.vedaId, nodeId: item.nodeId },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });
          const groupedId = item.id || `${item.vedaId}-${item.nodeId}-sukta`;
          const groupedExisting = sectionRows.find((row) => row.id === groupedId || Array.isArray(row.verses) && row.verses.length);
          const oldByNumber = new Map();
          for (const row of sectionRows) {
            const old = row.toJSON();
            if (Array.isArray(old.verses) && old.verses.length) {
              old.verses.forEach((verse) => oldByNumber.set(normalizeMantraNumber(verse.mantraNumber), verse));
            } else {
              oldByNumber.set(normalizeMantraNumber(old.mantraNumber), old);
            }
          }
          const incomingNumbers = new Set(item.verses.map((verse) => normalizeMantraNumber(verse.mantraNumber)));
          const missingExistingNumbers = [...oldByNumber.keys()].filter((number) => !incomingNumbers.has(number));
          if (missingExistingNumbers.length) {
            throw new Error(`Upload is missing ${missingExistingNumbers.length} existing verse(s); no existing records were changed.`);
          }
          const verses = item.verses.map((verse) => {
            const old = oldByNumber.get(normalizeMantraNumber(verse.mantraNumber));
            return {
              ...(old || {}),
              ...verse,
              verseNumber: Number(verse.verseNumber),
              mantraNumber: String(verse.mantraNumber),
              sanskrit: String(verse.sanskrit || "").trim(),
            };
          });
          if (verses.some((verse) => !verse.sanskrit)) throw new Error("Every verse needs Sanskrit text.");
          const payload = {
            ...item,
            id: groupedExisting?.id || groupedId,
            slug: groupedExisting?.slug || item.slug || groupedId,
            mantraNumber: String(verses[0].mantraNumber),
            verses,
            sanskrit: verses.map((verse) => verse.sanskrit).join("\n"),
            status: item.status || "ACTIVE",
          };
          if (groupedExisting) {
            await groupedExisting.update(payload, { transaction });
            results.updated += 1;
          } else {
            await VedaMantra.create(payload, { transaction });
            results.created += 1;
          }
          const legacyRows = sectionRows.filter((row) => row.id !== (groupedExisting?.id || groupedId));
          for (const row of legacyRows) await row.destroy({ transaction });
          results.deleted += legacyRows.length;
          results.versesStored += verses.length;
        });
      } catch (err) {
        results.errors.push({ index: i, item: item.id || item.sectionRef || `Sukta #${i + 1}`, error: err.message });
      }
    }

    const individualMantras = mantrasList.filter((item) => !Array.isArray(item?.verses));
    if (!individualMantras.length) return results;

    for (let i = 0; i < individualMantras.length; i++) {
      const item = individualMantras[i];
      try {
        const vedaId = item.vedaId || "veda-library";
        const mantraNumber = String(item.mantraNumber || item.shlokaNumber || item.sutraNumber || item.number || i + 1);
        const id = item.id || `${vedaId}-${mantraNumber.replace(/\./g, "-")}`;

        const payload = {
          ...item,
          id,
          slug: item.slug || id,
          vedaId,
          vedaName: item.vedaName || item.textName || "वैदिक धरोहर",
          textName: item.textName || item.vedaName || "वैदिक मंत्र",
          sectionRef: item.sectionRef || "प्रथम सूक्त",
          mantraNumber,
          sanskrit: item.sanskrit || "ॐ",
          hindiTranslation: item.hindiTranslation || "हिन्दी अनुवाद शीघ्र उपलब्ध कराया जाएगा।",
        };

        const sectionKey = `${vedaId}:${item.nodeId || item.sectionRef || ""}`;
        if (!existingBySection.has(sectionKey)) {
          const sectionWhere = { vedaId };
          if (item.nodeId) sectionWhere.nodeId = item.nodeId;
          else if (item.sectionRef) sectionWhere.sectionRef = item.sectionRef;
          else sectionWhere.nodeId = null;
          existingBySection.set(sectionKey, await VedaMantra.findAll({ where: sectionWhere }));
        }

        const sectionRows = existingBySection.get(sectionKey);
        const existingByReference = sectionRows.find(
          (row) => normalizeMantraNumber(row.mantraNumber) === normalizeMantraNumber(mantraNumber),
        );
        const existing = existingByReference || (await VedaMantra.findByPk(id));

        if (existing) {
          await existing.update({ ...payload, id: existing.id, slug: existing.slug || payload.slug });
          results.updated++;
        } else {
          sectionRows.push(await VedaMantra.create(payload));
          results.created++;
        }
      } catch (err) {
        results.errors.push({
          index: i,
          item: item.id || item.mantraNumber || `Item #${i + 1}`,
          error: err.message,
        });
      }
    }

    return results;
  }
}

export default VedaMantraService;

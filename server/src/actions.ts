import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { asc, eq } from "drizzle-orm";
import * as schema from "./schema";

const buttonShape = z.object({
  id: z.number(),
  label: z.string(),
  emoji: z.string(),
  color: z.string(),
  hasAudio: z.boolean(),
  audioUrl: z.string().nullable(),
  sortOrder: z.number(),
});

export const Actions = {
  listCustomButtons: defineAction({
    description: "Lista os botões personalizados da Denise com URL de áudio quando houver.",
    request: z.object({}),
    response: z.object({ buttons: z.array(buttonShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.customButtons).orderBy(asc(schema.customButtons.sortOrder), asc(schema.customButtons.id));
      const buttons = await Promise.all(rows.map(async (r) => {
        let audioUrl: string | null = null;
        if (r.audioBlobKey) {
          try { audioUrl = await ctx.blobs.getUrl(r.audioBlobKey); } catch { audioUrl = null; }
        }
        return { id: r.id, label: r.label, emoji: r.emoji, color: r.color, hasAudio: !!r.audioBlobKey, audioUrl, sortOrder: r.sortOrder };
      }));
      return { buttons };
    },
  }),

  addCustomButton: defineAction({
    description: "Cria um botão personalizado novo.",
    request: z.object({
      label: z.string().trim().min(1).max(80),
      emoji: z.string().min(1).max(8).default("💬"),
      color: z.string().min(4).max(20).default("#BC6C4A"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.customButtons);
      const result = await db.insert(schema.customButtons).values({
        label: args.label, emoji: args.emoji, color: args.color, sortOrder: existing.length,
      }).returning({ id: schema.customButtons.id });
      const row = result[0];
      if (!row) throw new Error("Não foi possível criar o botão.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  updateCustomButton: defineAction({
    description: "Edita o texto, emoji ou cor de um botão personalizado.",
    request: z.object({
      id: z.number().int(),
      label: z.string().trim().min(1).max(80),
      emoji: z.string().min(1).max(8),
      color: z.string().min(4).max(20),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db.update(schema.customButtons).set({ label: args.label, emoji: args.emoji, color: args.color }).where(eq(schema.customButtons.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteCustomButton: defineAction({
    description: "Apaga um botão personalizado e sua gravação.",
    request: z.object({ id: z.number().int() }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.customButtons).where(eq(schema.customButtons.id, args.id));
      const row = rows[0];
      if (row?.audioBlobKey) { try { await ctx.blobs.delete(row.audioBlobKey); } catch {} }
      await db.delete(schema.customButtons).where(eq(schema.customButtons.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  saveRecording: defineAction({
    description: "Salva a gravação de voz de um botão personalizado.",
    request: z.object({
      buttonId: z.number().int(),
      audioBase64: z.string().min(10),
      mimeType: z.string().min(3).max(60),
    }),
    response: z.object({ ok: z.literal(true), audioUrl: z.string() }),
    async handler(ctx, args): Promise<{ ok: true; audioUrl: string }> {
      const db = ctx.db<typeof schema>();
      const key = `aac/audio-${args.buttonId}-${Date.now()}.webm`;
      const binary = atob(args.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      // remove old
      const rows = await db.select().from(schema.customButtons).where(eq(schema.customButtons.id, args.buttonId));
      const old = rows[0]?.audioBlobKey;
      if (old && old !== key) { try { await ctx.blobs.delete(old); } catch {} }
      await db.update(schema.customButtons).set({ audioBlobKey: key }).where(eq(schema.customButtons.id, args.buttonId));
      const url = await ctx.blobs.getUrl(key);
      ctx.invalidateQueries();
      return { ok: true as const, audioUrl: url };
    },
  }),

  removeRecording: defineAction({
    description: "Remove a gravação de um botão, voltando para voz do aparelho.",
    request: z.object({ buttonId: z.number().int() }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.customButtons).where(eq(schema.customButtons.id, args.buttonId));
      const key = rows[0]?.audioBlobKey;
      if (key) { try { await ctx.blobs.delete(key); } catch {} }
      await db.update(schema.customButtons).set({ audioBlobKey: null }).where(eq(schema.customButtons.id, args.buttonId));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),
} satisfies ActionsModule;

import { z } from 'zod';
import { address, modes } from './model';
const http = z
  .string()
  .max(16384)
  .refine((v) => /^https?:\/\//i.test(v) && address(v) !== null);
const tab = z.number().int().nonnegative();
export const scanOptions = z
  .object({
    limit: z.number().int().min(1).max(2000),
    seconds: z.number().int().min(10).max(3600),
    scrolls: z.number().int().min(1).max(200),
    wait: z.number().int().min(200).max(5000),
    overlay: z.boolean(),
    adapters: z.boolean(),
    preserve: z.boolean(),
    disabledAdapters: z.array(z.string().max(60)).max(50).optional(),
  })
  .strict();
export const startSchema = z
  .object({
    type: z.literal('scan.start'),
    mode: z.enum(modes),
    options: scanOptions,
    tabIds: z.array(tab).min(1).max(30).optional(),
    url: http.optional(),
  })
  .strict();
export const stopSchema = z
  .object({
    type: z.literal('scan.control'),
    id: z.uuid(),
    action: z.enum(['stop', 'pause', 'resume']),
  })
  .strict();
const dim = z.number().int().positive().max(1000000);
const variant = z
  .object({
    url: z
      .string()
      .max(16384)
      .refine((v) => address(v) !== null),
    evidence: z.array(z.string().max(80)).min(1).max(24),
    width: dim.optional(),
    height: dim.optional(),
    state: z.enum(['decoded', 'unavailable']).optional(),
    mime: z.string().max(100).optional(),
    bytes: z.number().nonnegative().optional(),
    status: z.number().int().optional(),
    bitDepth: z.number().int().optional(),
    frames: z.number().int().nonnegative().optional(),
    alpha: z.boolean().optional(),
    profile: z.string().max(40).optional(),
    exif: z.boolean().optional(),
    sha256: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
  })
  .strict();
export const eventSchema = z.discriminatedUnion('kind', [
  z
    .object({ type: z.literal('scan.event'), kind: z.literal('network.active'), id: z.uuid() })
    .strict(),
  z
    .object({
      type: z.literal('scan.event'),
      kind: z.literal('batch'),
      id: z.uuid(),
      rows: z
        .array(
          z.object({
            page: http,
            name: z.string().max(160),
            adapter: z.string().max(80),
            variants: z.array(variant).min(1).max(40),
          }),
        )
        .min(1)
        .max(12),
    })
    .strict(),
  z
    .object({
      type: z.literal('scan.event'),
      kind: z.literal('done'),
      id: z.uuid(),
      error: z.string().max(500).optional(),
    })
    .strict(),
]);

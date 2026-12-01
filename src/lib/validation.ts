import { z } from "zod";

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(60, "Nama lengkap maksimal 60 karakter."),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username minimal 3 karakter.")
    .max(24, "Username maksimal 24 karakter.")
    .regex(/^[a-z0-9_]+$/, "Username hanya boleh berisi huruf kecil, angka, dan garis bawah."),
  email: z.string().trim().toLowerCase().email("Masukkan alamat email yang valid."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Masukkan alamat email yang valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const createQuoteSchema = z.object({
  content: z
    .string()
    .trim()
    .min(10, "Kutipan minimal 10 karakter agar memiliki makna utuh.")
    .max(500, "Kutipan maksimal 500 karakter."),
  sourceReference: z
    .string()
    .trim()
    .max(120, "Referensi sumber maksimal 120 karakter.")
    .optional()
    .default(""),
  tags: z
    .array(z.string().trim().min(1).max(32))
    .min(1, "Pilih minimal 1 topik.")
    .max(3, "Pilih maksimal 3 topik."),
});

export const updateQuoteSchema = z.object({
  quoteId: z.string().min(1),
  content: z
    .string()
    .trim()
    .min(10, "Kutipan minimal 10 karakter.")
    .max(500, "Kutipan maksimal 500 karakter."),
  sourceReference: z.string().trim().max(120).optional().default(""),
  tags: z.array(z.string().trim().min(1).max(32)).min(1, "Pilih minimal 1 topik.").max(3, "Maksimal 3 topik."),
});

export const reportQuoteSchema = z.object({
  quoteId: z.string().min(1),
  reason: z
    .string()
    .trim()
    .min(10, "Jelaskan alasan laporan minimal 10 karakter.")
    .max(300, "Alasan laporan maksimal 300 karakter."),
});

export const createFigureSchema = z.object({
  name: z.string().trim().min(2, "Nama tokoh minimal 2 karakter.").max(80),
  era: z.string().trim().min(2, "Pilih era tokoh."),
  lifespan: z.string().trim().min(3, "Isi masa hidup tokoh.").max(40),
  field: z.string().trim().min(2, "Isi bidang keilmuan.").max(60),
  shortBio: z.string().trim().min(15, "Biografi singkat minimal 15 karakter.").max(400),
});

export const createArchiveQuoteSchema = z.object({
  figureId: z.string().min(1, "Pilih tokoh arsip."),
  content: z
    .string()
    .trim()
    .min(10, "Kutipan minimal 10 karakter.")
    .max(500, "Kutipan maksimal 500 karakter."),
  sourceReference: z.string().trim().max(120).optional().default(""),
  tags: z.array(z.string().trim().min(1).max(32)).min(1, "Pilih minimal 1 topik.").max(3),
});

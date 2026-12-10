import { hash, verify } from "argon2";
import { z } from "zod";
import { getDb } from "../db/client";
import { Prisma } from "../db/generated/client";

export const credentialsSchema = z.object({
  email: z.email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(12).max(128),
});

export const registrationSchema = credentialsSchema.extend({
  name: z.string().trim().max(80).optional(),
});

export async function registerUser(input: z.infer<typeof registrationSchema>) {
  const { email, password, name } = input;
  try {
    return await getDb().user.create({
      data: { email, name: name || null, passwordHash: await hash(password) },
      select: { id: true, email: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return null;
    throw error;
  }
}

let dummyHash: Promise<string> | undefined;

export async function verifyCredentials({ email, password }: z.infer<typeof credentialsSchema>) {
  const user = await getDb().user.findUnique({ where: { email } });
  const passwordHash = user?.passwordHash ?? await (dummyHash ??= hash(crypto.randomUUID()));
  const valid = await verify(passwordHash, password);
  if (!valid || !user?.passwordHash) return null;
  return { id: user.id, email: user.email, name: user.name, isDemo: user.isDemo };
}

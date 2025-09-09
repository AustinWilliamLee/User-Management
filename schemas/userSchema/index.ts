import * as z from 'zod';

export const userSchema = z.object({
   name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  roleIds: z.array(z.number()).nonempty("Select at least one role"),
  status: z.enum(["ACTIVE", "INACTIVE"]),


});

export type UserSchema = z.infer<typeof userSchema>;
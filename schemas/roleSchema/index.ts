import * as z from 'zod';

export const roleSchema = z.object({
  name: z.string().min(1, "Role name is required"),
  permissionIds: z.array(z.number()).nonempty("Select at least one permission"),
});

export type RoleSchema = z.infer<typeof roleSchema>;

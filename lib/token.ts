import { db } from "@/lib/db";
import { randomUUID } from "crypto";

const ACCESS_EXPIRE = 60 * 15; // 15 minutes
const REFRESH_EXPIRE = 60 * 60 * 24 * 7; // 7 days

export async function generateTokens(userId: number, opts?: { onlyAccess?: boolean }) {
    const now = Math.floor(Date.now() / 1000);
    const accessToken = randomUUID();

    // Save access token
    await db.userToken.create({
        data: {
            userId,
            token_type: "ACCESS_TOKEN",
            token: accessToken,
            expires_at: now + ACCESS_EXPIRE,
        },
    });

    if (opts?.onlyAccess) {
        return {
            accessToken,
            accessTokenExpires: now + ACCESS_EXPIRE,
        };
    }

    // Save refresh token
    const refreshToken = randomUUID();

    await db.userToken.create({
        data: {
            userId,
            token_type: "REFRESH_TOKEN",
            token: refreshToken,
            expires_at: now + REFRESH_EXPIRE,
        },
    });

    return {
        accessToken,
        refreshToken,
        accessTokenExpires: now + ACCESS_EXPIRE,
        refreshTokenExpires: now + REFRESH_EXPIRE,
    };
}

export async function verifyRefreshToken(userId: number, token: string) {
    const dbToken = await db.userToken.findFirst({
        where: {
            userId,
            token,
            token_type: "REFRESH_TOKEN",
            revoked: false,
        },
    });

    if (!dbToken) return null;
    const now = Math.floor(Date.now() / 1000);
    if (dbToken.expires_at && now > dbToken.expires_at) {
        // Expired → revoke
        await db.userToken.update({
            where: { id: dbToken.id },
            data: { revoked: true },
        });
        return null;
    }
    return dbToken;
}

export async function revokeUserTokens(userId: number) {
    await db.userToken.updateMany({
        where: { userId },
        data: { revoked: true },
    });
}

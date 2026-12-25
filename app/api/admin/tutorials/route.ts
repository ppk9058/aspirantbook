import { NextResponse } from "next/server"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { listTutorialCoursesForUser } from "@/lib/tutorials/list-tutorial-courses"

export async function GET() {
    try {
        const user = await getCurrentUserContext()
        if (!user.isAuthenticated || (user.role !== "ADMIN" && user.role !== "TEACHER")) {
            return NextResponse.json(
                { error: "Access Denied: Only Teachers and Admins can list tutorials" },
                { status: 403 }
            )
        }

        const tutorials = await listTutorialCoursesForUser({
            role: user.role,
            userId: user.userId,
        })
        return NextResponse.json({ tutorials })
    } catch (err: any) {
        console.error("Failed to load tutorial list:", err)
        return NextResponse.json(
            { error: err?.message || "Failed to load tutorials" },
            { status: 500 }
        )
    }
}

import { dbConnect } from "@/lib/db/connect";
import { Notification } from "@/models/Notification";

export async function notify(input: {
  userId: string;
  title: string;
  body: string;
  type?: "booking" | "provider" | "subscription" | "admin" | "verification" | "system";
  link?: string;
  metadata?: Record<string, unknown>;
}) {
  await dbConnect();
  await Notification.create({
    user: input.userId,
    title: input.title,
    body: input.body,
    type: input.type ?? "system",
    link: input.link,
    metadata: input.metadata,
  });
}

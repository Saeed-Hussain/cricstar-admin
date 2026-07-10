import { getAnnouncements } from "@/lib/data";
import { NotificationsManager } from "./NotificationsManager";

export default async function NotificationsPage() {
  const announcements = await getAnnouncements();
  return <NotificationsManager initialAnnouncements={announcements} />;
}

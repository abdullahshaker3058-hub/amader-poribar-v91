আমাদের পরিবার — Version 31 Upgrade Checklist

RETAINED FROM VERSION 30
[OK] Existing login/local account flow
[OK] Supabase Auth/cloud JSON sync architecture
[OK] Admin Dashboard
[OK] Activity Log
[OK] Security/2FA UI
[OK] Family Members
[OK] Family Chat
[OK] Family Memories + Google Drive links
[OK] Islamic Corner
[OK] Islamic resources/direct links
[OK] Novels/Stories + Version 30 book links
[OK] Income/Expense/Transactions
[OK] Transaction edit history
[OK] Transaction recycle bin/restore
[OK] Reports/PDF flow
[OK] Stock/customer/due-book modules
[OK] Diary existing module
[OK] PWA manifest/service worker
[OK] Auto-update/update.json
[OK] Mobile navigation/back handling

NEW IN VERSION 31
[OK] Family Center dashboard
[OK] Family Calendar
[OK] Calendar event types/notes
[OK] Notification Center + read/unread
[OK] Family Tree view
[OK] Relationship records
[OK] Family Documents metadata/link vault
[OK] Family Diary collection
[OK] Global Search
[OK] Detailed Member Profiles
[OK] Favorites
[OK] Migration-safe data initialization
[OK] Versioned service-worker cache v31
[OK] Optional normalized Supabase tables/RLS

LIMITATIONS / FOLLOW-UP
[!] Actual file uploads are not yet moved into Supabase Storage; Documents currently store secure/external links and metadata.
[!] Browser push notifications are not implemented; the Notification Center stores in-app notifications.
[!] Family Tree currently uses member cards + saved relationships; graphical connector lines/automatic genealogy layout is a future UI enhancement.
[!] The app retains the existing member/admin role model; adding child/guest roles requires a coordinated auth/schema permission migration.

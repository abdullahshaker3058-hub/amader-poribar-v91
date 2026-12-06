আমাদের পরিবার — Version 57 Professional Responsive UI

সর্বশেষ UI-তে একই সফটওয়্যার মোবাইল ও কম্পিউটার—দুই জায়গায় ব্যবহারযোগ্যভাবে সাজানো হয়েছে। কম্পিউটারে বাম পাশের নেভিগেশন, মোবাইলে উপরের মেনু থেকে সোয়াইপ/ট্যাপ করে খোলা সাইড ড্রয়ার, উপরের প্রোফাইল বোতাম, ছবি যোগ/পরিবর্তন, প্রোফাইল থেকে সেটিংস এবং নতুন ড্যাশবোর্ড রয়েছে।

বিদ্যমান পরিবারের হিসাব, সদস্য, স্মৃতি, স্বাস্থ্য ও পারিবারিক টুলস, পারিবারিক কেন্দ্র, ইসলামিক কর্নার, বই, সেটিংস এবং অন্য রুট/ডেটা মডেল রাখা হয়েছে। বিস্তারিত: VERSION56_UI_REDESIGN_BN.txt

গুরুত্বপূর্ণ: বর্তমান Username/Password প্রবেশ Local Browser-এর প্রোটোটাইপ ব্যবস্থা। supabase-config.js-এ এখনও placeholder থাকলে অনলাইন login ও Cloud Sync কাজ করবে না। একই ডেটা একাধিক ডিভাইসে ভাগ করে ব্যবহার করতে হলে নিরাপদ backend ও database configuration সম্পন্ন করতে হবে। Service-role secret কখনো browser code-এ দেবেন না।

হোস্ট করার আগে DEPLOYMENT.md পড়ুন। এটি static hosting-এর জন্য প্রয়োজনীয় ফাইল অন্তর্ভুক্ত করে; প্যাকেজটি নিজে থেকে কোনো ওয়েবসাইটে প্রকাশিত হয় না।


Version 28 — Mobile UI + Navigation + Transaction Management
- Daily/monthly/custom transaction report
- PDF-friendly print/download flow with Bengali rendering via browser Print > Save as PDF
- Single transaction edit
- Edit history (before/after snapshot, timestamp, editor)
- Single delete with soft-delete/recycle bin recovery
- Delete all active transactions to recycle bin
- Restore one/all deleted transactions
- Permanent empty recycle bin option with confirmation
- Existing localStorage/cloud JSON data preserved; old transactions receive stable IDs automatically

UPDATE SYSTEM
- The app now checks ./update.json periodically and from Settings > আপডেট চেক করুন.
- For automatic updates, publish the app at a fixed HTTPS URL. Upload the new index.html, assets, sw.js and update.json to the same URL.
- Increment the version in index.html and update.json for each release.
- The service worker uses a versioned cache and refreshes the app shell when a new deployment is available.
- Local file:// use cannot perform service-worker updates; automatic update requires HTTPS (or localhost during development).


Version 28 UI/navigation
- Mobile-first card/grid layout inspired by the supplied mobile reference.
- Removed visible Forward button and global Back bar.
- Android hardware Back and browser Back use the app history state; inner pages also have a Back/Home control.
- Bottom navigation on mobile uses Home, Family, Islam, Misc.
- Islamic resource cards open the corresponding MuslimBangla page directly without showing a URL.


Version 29 update:
- Admin-only "সকল হিসাব রিসেট / ডিলিট" action added. It moves active income/expense records to Recycle Bin so they can be restored.
- Family members can use the accounting area, but cannot perform the destructive all-reset.
- For different phones/computers, a published build with shared backend/database is still required; local username/password accounts are browser-local in this package.

Version 30 update:
- উপন্যাস ও গল্প সেকশনে ব্যবহারকারীর দেওয়া ১০টি Naafiun, Tawhid Publications এবং Darus Saadat লিংক direct-link card হিসেবে যোগ করা হয়েছে।
- লিংকে ক্লিক করলে নতুন tab-এ সংশ্লিষ্ট ওয়েবসাইট খুলবে; অ্যাপের ভিতরে URL দেখানো হবে না।


Version 31 — Complete Family Center Upgrade
- Family Calendar with event types, notes and notification records
- Notification Center with unread/read state
- Family Tree view + relationship records
- Family Documents vault using secure/external document links
- Family Diary
- Global Search across members, transactions, memories, diary, documents and books
- Detailed member profile fields (birth date, education, job, address)
- Favorites
- New Family Center dashboard accessible from Home and Family হিসাব
- New data collections are migration-safe: existing local/cloud JSON data is preserved and missing collections are created automatically.
- Optional normalized Supabase tables are included in supabase-schema.sql for future migration without breaking the current JSON sync architecture.
- Existing Version 30 features are retained.

Version 33: 12-hour AM/PM clock, GPS/manual area selection, location-based prayer times.


Version 36 UI update (2026-10-13): professional responsive visual refresh. Existing features and navigation are retained.


VERSION 37 AUTO UPDATE
See AUTO_UPDATE_GUIDE_BN.txt. Online updates require HTTPS hosting and publishing all new release files; a local ZIP cannot publish itself.

Version 38 — Family Tools (2026-10-16)
- নতুন হোম কার্ড: 🧰 Family Tools
- বাজেট ও চার্ট: মাসিক খরচের সীমা, ৮০%/১০০% হলে Notification, খাতওয়ারি ও মাসওয়ারি চার্ট
- বাজারের তালিকা ও কাজের বোর্ড (সদস্যকে দায়িত্ব দেওয়া যায়)
- নামাজ ট্র্যাকার (প্রতি ইউজারের আলাদা, গত ৭ দিন) ও তাসবিহ কাউন্টার
- ব্যাকআপ ডাউনলোড/রিস্টোর (JSON) ও ডার্ক মোড
- নতুন ডেটা db.v38-এ থাকে, তাই আগের ডেটা অক্ষত থাকে এবং cloud sync-এর সাথে যায়

Version 39 — Reminders, Goals, Update button (2026-10-16)
- ⏰ রিমাইন্ডার: ওষুধ, ডাক্তার, বিল/কিস্তি, জন্মদিন (একবার/প্রতিদিন/মাসিক/বার্ষিক); সদস্য প্রোফাইলের জন্মতারিখ থেকে জন্মদিন নিজে আসে; আজ/আগামীকাল হলে Notification Center-এ জমা হয়
- 🎯 সঞ্চয়ের লক্ষ্য: লক্ষ্য, জমা/বাদ, প্রগতি বার
- 🔄 আপডেট বাটন: হোম ও Family Tools-এ; বর্তমান ভার্সন, চেক, এবং এক ক্লিকে আপডেট
- Fix: আপডেট প্রয়োগের সময় ক্যাশ পরিষ্কারের কোডে পুরোনো ক্যাশ নাম (v37) ধরা ছিল, ঠিক করা হয়েছে

Version 40 — Settings (2026-10-16)
- Settings-এ নতুন: থিম (লাইট/ডার্ক/ফোনের মতো), লেখার আকার, অ্যানিমেশন কমানো
- Settings-এ আপডেট (ভার্সন, চেক, এখনই আপডেট, নিজে থেকে খোঁজা চালু/বন্ধ)
- Settings-এ নোটিফিকেশন চালু/বন্ধ (রিমাইন্ডার, বাজেট সতর্কতা)
- Settings-এ ব্যাকআপ/রিস্টোর, ডেটার আকার, ক্যাশ পরিষ্কার
- আপডেট ও ডার্ক মোড Family Tools/হোম থেকে সরিয়ে Settings-এ আনা হয়েছে
- আপডেট প্রয়োগের ক্যাশ নাম এখন ভার্সন থেকে নিজে তৈরি হয়, ভবিষ্যতে হাতে বদলাতে হবে না (sw.js-এর CACHE নাম আগের মতো বদলাতে হবে)

Version 41 — শিশুর যত্ন ও খাবারের মেনু (2026-10-16)
- Family Tools → 👶 শিশুর যত্ন ও মেনু
- প্রতিটি শিশুর নাম, ছেলে/মেয়ে, জন্মতারিখ ও নোট (এলার্জি/যা খায় না); বয়স মাসে নিজে হিসাব হয়
- বয়স অনুযায়ী (০–৫, ৬–৮, ৯–১১, ১২–২৩ মাস, ২+ বছর) খাওয়ানোর নিয়ম, আজকের প্রস্তাবিত মেনু, যা দেবেন না, দমবন্ধের ঝুঁকি, যত্নের টিপস, জরুরি লক্ষণ
- বিষয়বস্তু সাধারণ নির্দেশিকা; ব্যবহারের আগে শিশু বিশেষজ্ঞ/স্বাস্থ্যকর্মীকে দেখিয়ে নেওয়া ভালো

Version 42 — শিশুর ওজন, বিকাশ ও রুটিন (2026-10-16)
- শিশুর পাতায় নতুন বাটন: ⚖️ ওজন ও গ্রোথ, 🚶 চলাচল ও বিকাশ, 🍽️ খাবারের রুটিন, 🏃 চলাচল-ঘুমের রুটিন, 🩺 ডাক্তারি পরামর্শ
- ওজন রেকর্ড করলে WHO Child Growth Standards (ওজন-বয়স, ০–৫ বছর, ছেলে/মেয়ে আলাদা, ৩য়–৯৭তম পার্সেন্টাইল) এর সাথে মিলিয়ে অবস্থা ও ওজন অনুযায়ী পরামর্শ দেখায়; ওজন কমলে সতর্কতা
- WHO টেবিলের মান who.int-এর simplified field tables থেকে নেওয়া (প্রথম বছর মাসওয়ারি, এরপর ৩ মাস পরপর; মাঝের মান interpolation)
- বয়স অনুযায়ী চলাচল ও বিকাশের মাইলস্টোন (CDC মাইলস্টোন অনুসারে সাধারণ নির্দেশিকা)
- সব তথ্য সাধারণ নির্দেশিকা; ডাক্তারের বিকল্প নয়; কোনো ওষুধের মাত্রা দেওয়া হয়নি

Version 43 — পরিবারের স্বাস্থ্য যত্ন (2026-10-16)
- Family Tools → 🏠 পরিবারের স্বাস্থ্য যত্ন: বাবা, মা, ভাই-বোন বা নিজেকে যোগ (নাম, সম্পর্ক, নারী/পুরুষ, জন্মতারিখ → বয়স নিজে হিসাব, ওজন, উচ্চতা → ১৯+ বছরে BMI)
- টিক অপশন (১৩+): উচ্চ রক্তচাপ, ডায়াবেটিস, হৃদরোগ, কিডনি, হাঁপানি, থাইরয়েড, জয়েন্ট ব্যথা, ধূমপান, গর্ভাবস্থা (নারী ১২–৫০)
- পূর্ণাঙ্গ গাইডলাইন: বয়স ধাপ (৫–১২, ১৩–১৭, ১৮–৩৯, ৪০–৫৯, ৬০+) অনুযায়ী ঘুম, নমুনা দৈনিক রুটিন, খাবার, চলাফেরা, মন, স্বাস্থ্য পরীক্ষা + টিক দেওয়া অবস্থা অনুযায়ী টিপস
- প্রেশার রেকর্ড (১৮+): AHA/ACC পরিসর অনুযায়ী অবস্থা দেখায়; সঠিকভাবে মাপার নিয়ম
- সমস্যা ও টিপস (৯টি বিষয়) ও জরুরি লক্ষণ (৯৯৯)
- শিশুর পাতায় নতুন: সমস্যা ও টিপস (৯টি), টিকার রিমাইন্ডার বাটন
- সবকিছু সাধারণ নির্দেশিকা; ডাক্তারের বিকল্প নয়। ওষুধের মাত্রা/ডায়েট প্ল্যান/ক্যালরি লক্ষ্য দেওয়া হয়নি


Version 44 — Islamic Corner update (2026-10-17)
- Removed Muslim Marriage link from Islamic Corner.
- Added MuslimBangla Prayer Education and Hisnul Muslim links.
- Kept Quran, Hadith, prayer times, Masail, Dua, Kitab, Articles, Zakat Calculator, date, products, Hajj/Umrah and MuslimBangla home links.
- No donation box / donation link was added.


Version 48 (2026-10-17)
- উচ্চতা ইনপুট/প্রদর্শন ফিট ও ইঞ্চিতে; পুরোনো সেমি ডেটা রূপান্তর করে দেখানো হয়।
- দৃশ্যমান তারিখ DD/MM/YYYY (দিন/মাস/বছর) বিন্যাসে দেখানোর ব্যবস্থা।
- ৫–১৯ বছরের জন্য ছেলে/মেয়ে অনুযায়ী WHO height-for-age reference-এর মধ্যম ও বিস্তৃত পারসেন্টাইল রেঞ্জ।
- ৫ বছরের নিচের তুলনা আনুমানিক; সঠিক মূল্যায়নে WHO গ্রোথ চার্ট/স্বাস্থ্যকর্মী দরকার।


VERSION 57 UPDATE: Reference UI sidebar options now include Diary, Education, Calendar, Task List, Reports, and Backup/Data as direct navigation. Added education record management, dedicated task and diary/calendar pages, reports, and backup/data hub. See VERSION57_FEATURES_BN.txt.


Version 58 UI update (2026-10-18): header/sidebar/dashboard were realigned to the approved reference screenshot, with SVG navigation icons, animated quick-access cards, a two-panel transactions/events row, and responsive mobile drawer behavior. See VERSION58_UI_REDESIGN_BN.txt.

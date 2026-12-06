# আমাদের পরিবার — Version 91 প্রকাশের গাইড

## বিনামূল্যের GitHub Pages সেটআপ

1. GitHub account খুলুন বা নিজের account-এ sign in করুন। Free Pages-এর জন্য repository public হতে হবে; এতে source files প্রকাশ্য থাকবে।
2. `95-v91-auto-deploy` repository তৈরি করে এই ফোল্ডারের সব ফাইল ও `.github/workflows/deploy.yml` `main` branch-এ পাঠান। GitHub Desktop ব্যবহার করলে hidden workflow ফাইলটিও থাকবে।
3. Repository → Settings → Pages → Build and deployment → Source-এ **GitHub Actions** বেছে নিন।
4. Actions-এর `Publish family app to GitHub Pages` workflow শেষ হলে GitHub Pages-এর URL খুলুন। `index.html` root-এ আছে।
5. পরের release-এ নতুন ফাইলসহ সম্পূর্ণ ফোল্ডার commit ও push করুন। `main` branch-এ push হলেই deploy workflow চলবে।

## Version আপডেট

প্রতিটি release-এ `index.html`-এর `app-version` এবং `APP_VERSION`, `update.json`-এর `version`/`versionName`/`releasedAt`/`notes`, এবং `sw.js`-এর `CACHE` নাম একই release-এ বাড়ান। `sw.js`-এর `SHELL` তালিকায় নতুন local asset যোগ করুন। সব referenced asset ও `update.json` একই hosting path-এ প্রকাশ করুন।

অ্যাপের service worker ও update checker নতুন hosted release নিতে পারে। এটি local ফোল্ডার থেকে নিজে সার্ভারে ফাইল পাঠায় না—GitHub-এ push করলেই deploy হয়। ব্যবহারকারীকে নতুন code পেতে ইন্টারনেটে এসে অ্যাপ খুলতে/রিলোড করতে হবে; Settings-এর update check-ও ব্যবহার করা যায়।

## ডেটা ও গোপনীয়তা

এই package-এর `supabase-config.js`-এ placeholder আছে। তাই শুধু Pages-এ host করলেই secure login বা একাধিক device-এ shared data sync চালু হবে না। বর্তমান README অনুযায়ী Username/Password ব্যবস্থা browser-local prototype। ব্যক্তিগত পরিবারের স্বাস্থ্য/অর্থের তথ্য দিয়ে ব্যবহার করার আগে authentication, database এবং Row Level Security configure করতে হবে। কোনো password, database password বা `service_role` secret web files-এ দেবেন না।

GitHub Free-তে Pages ব্যবহারের জন্য public repository দরকার; web app-টিও প্রকাশ্য URL-এ থাকবে। private data app-এ যোগ করার আগে access control সম্পন্ন করুন।

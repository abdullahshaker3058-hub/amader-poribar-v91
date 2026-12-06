আমাদের পরিবার — Version 25 Fix

এই সংস্করণে মূল সমস্যাটি ঠিক করা হয়েছে:
- Transaction PDF generator-এর HTML template-এর ভিতরে থাকা </script> এর কারণে browser মূল application JavaScript আগেই বন্ধ করে দিচ্ছিল। ফলে Home-এর পরের অপশনগুলো ফাঁকা/অকার্যকর দেখা যাচ্ছিল।
- PDF template থেকে ভুলভাবে ঢুকে থাকা extra style/script markup সরানো হয়েছে।
- মূল application script এখন সম্পূর্ণভাবে parse হয়।
- Username + Password direct login flow রাখা হয়েছে; Google Login UI আপাতত দেখানো হয় না।
- Islamic section-এর direct MuslimBangla buttons এবং section navigation/back/home controls রাখা হয়েছে।

নোট: বর্তমান direct username/password mode localStorage-ভিত্তিক prototype। অনলাইনে বহু ডিভাইস/ব্যবহারকারীর জন্য চালু করার আগে server-side authentication/database (যেমন Supabase Auth + DB) সংযুক্ত করতে হবে।

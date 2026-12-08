window.__ModuleLoader__.load({id:"dsh-gapcode",factory:require=>{
var module={exports:{}};var exports=module.exports;
/**
 * dsh-gapcode — browser client.
 * پنل مدیریت اتصال، ورود به حساب اشتراکی (OAuth) یا API Key، انتخاب مدل‌ها و تست GapCode در DSH
 */
const React = require('react')
const { useCallback, useEffect, useState } = React
/**
 * dsh-gapcode — دیکشنری رابط کاربری.
 *
 * کلید هر مدخل، خودِ رشتهٔ فارسی است؛ این کار مهاجرت را مکانیکی و بی‌خطر می‌کند.
 * - FA_DICT همانی است (key === value).
 * - EN_DICT ترجمهٔ انگلیسی.
 * - AR_DICT ترجمهٔ عربی فصیح (Modern Standard Arabic).
 * هر سه دقیقاً همان مجموعه کلید را دارند و جای‌نگهدارهایی مثل {count} / {status} /
 * {model} / {error} / {message} عیناً در مقادیر انگلیسی و عربی می‌مانند.
 */

const EN_DICT = {
  'مدل رسمی گپ‌کد (سرعت و کدنویسی متعادل)': 'Official GapCode model (balanced speed and coding)',
  'قوی‌ترین مدل استدلال و کدنویسی (OpenAI)': 'Strongest reasoning and coding model (OpenAI)',
  'جدیدترین نسخه بهینه‌شده سری Sol': 'Newest optimized release of the Sol series',
  'پیشرفته‌ترین ادیتور کد و تحلیل فنی': 'Most advanced code editor and technical analysis',
  'استدلال عمیق و حل مسائل پیچیده': 'Deep reasoning and complex problem solving',
  'جدیدترین نسل DeepSeek (فوق‌العاده سریع)': 'Latest DeepSeek generation (extremely fast)',
  'مدل استدلالی DeepSeek R1': 'DeepSeek R1 reasoning model',
  'هوش نسل چهارم Google Gemini': 'Fourth-generation Google Gemini intelligence',
  'مدل پرچمدار چندوجهی Gemini 4': 'Gemini 4 flagship multimodal model',
  'موتور تخصصی تولید کد Codex': 'Codex specialized code-generation engine',
  'مدل تخصصی متن‌باز کدنویسی علی‌بابا': 'Alibaba open-source coding model',
  'نسخه فوق‌سریع سری GPT-6': 'Ultra-fast GPT-6 series release',
  'مسیر دستی ذخیره‌شده': 'Manually saved path',
  'متغیر محیطی': 'Environment variable',
  'متغیر PATH': 'PATH variable',
  'مسیرهای رایج نصب': 'Common install paths',
  'پاسخ نامعتبر از سرور ({status})': 'Invalid response from the server ({status})',
  'ارتباط با سرور برقرار نشد': 'Could not connect to the server',
  'کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.': 'Automatic copy failed; select the text and copy it manually.',
  'لطفاً مسیر فایل اجرایی را وارد کنید.': 'Please enter the executable path.',
  'مسیر CLI ذخیره و تایید شد.': 'CLI path saved and verified.',
  'ذخیرهٔ مسیر ناموفق بود ({status})': 'Saving the path failed ({status})',
  '🧩 تشخیص CLI (GapCode)': '🧩 CLI detection (GapCode)',
  'نصب است ✓': 'Installed ✓',
  'نصب نیست ✗': 'Not installed ✗',
  'در حال بررسی...': 'Checking...',
  '🔄 بررسی دوباره': '🔄 Check again',
  'بررسی CLI ممکن نشد: {error}': 'CLI check failed: {error}',
  'در حال جست‌وجوی CLI روی این سیستم...': 'Searching for the CLI on this system...',
  'مسیر فایل اجرایی:': 'Executable path:',
  'نسخه:': 'Version:',
  'نامشخص': 'Unknown',
  'منبع تشخیص:': 'Detected via:',
  'CLI گپ‌کد روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.': 'GapCode CLI was not found on this system. You can copy the install command and run it yourself, or enter the executable path below.',
  'راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):': 'Install guide (display only — this panel runs no commands):',
  '✅ کپی شد': '✅ Copied',
  '📋 کپی دستور نصب': '📋 Copy install command',
  '📖 مستندات نصب': '📖 Install docs',
  '{count} مسیر بررسی شد': '{count} paths checked',
  'مسیرهای بررسی‌شده ({count})': 'Checked paths ({count})',
  'مسیر دستی فایل اجرایی CLI': 'Manual CLI executable path',
  'در حال ذخیره...': 'Saving...',
  'ذخیره': 'Save',
  'مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.': 'The path must be absolute and point to an existing executable. After saving, the status is checked again.',
  'سلام! وضعیت اتصال به گپ‌کد را بررسی کن.': 'Hello! Check the GapCode connection status.',
  'خطا در تغییر وضعیت': 'Failed to change the status',
  '✅ لینک ورود به حساب GapGPT آماده شد. روی دکمهٔ آبی کلیک کنید یا لینک را در مرورگر باز کنید.': '✅ The GapGPT sign-in link is ready. Click the blue button or open the link in your browser.',
  'خطا در ایجاد لینک ورود گپ‌کد': 'Failed to create the GapCode sign-in link',
  'لطفاً آدرس ریدایرکت شده یا کد دریافتی را وارد کنید.': 'Please enter the redirected URL or the received code.',
  'حساب اشتراکی گپ‌کد با موفقیت متصل شد!': 'The GapCode subscription account was connected successfully!',
  'خطا در احراز هویت کد ورودی': 'Failed to authenticate the entered code',
  'لطفاً کلید API یا توکن را وارد کنید.': 'Please enter the API key or token.',
  'اتصال با موفقیت برقرار شد!': 'Connected successfully!',
  'خطا در احراز هویت با GapCode': 'Failed to authenticate with GapCode',
  'آیا از قطع اتصال حساب GapCode اطمینان دارید؟': 'Are you sure you want to disconnect the GapCode account?',
  'اتصال حساب با موفقیت قطع شد.': 'The account was disconnected successfully.',
  'مدل پیش‌فرض با موفقیت روی {model} تنظیم شد.': 'Default model set to {model} successfully.',
  'خطا در ذخیره مدل پیش‌فرض': 'Failed to save the default model',
  'خطا: {message}': 'Error: {message}',
  'خطا در ارتباط: {message}': 'Connection error: {message}',
  'مدیریت اتصال GapCode (گپ‌کد)': 'GapCode connection management',
  'هوش برنامه‌نویسی و مدل‌های پرچمدار کدنویسی (GPT-6.1 Sol، GPT-6 Astra، Claude Sonnet 5.5، DeepSeek V4.1).': 'Programming intelligence and flagship coding models (GPT-6.1 Sol, GPT-6 Astra, Claude Sonnet 5.5, DeepSeek V4.1).',
  'بروزرسانی وضعیت': 'Refresh status',
  'وضعیت اتصال به گپ‌کد': 'GapCode connection status',
  '✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)': '✅ Enabled in the chat model menu (click to disable)',
  '⛔ غیرفعال در منوی چت (کلیک برای فعال)': '⛔ Disabled in the chat menu (click to enable)',
  'متصل به حساب GapGPT': 'Connected to GapGPT account',
  'متصل نیست': 'Not connected',
  'نوع احراز هویت:': 'Authentication type:',
  '🌟 اشتراک ماهانه گپ‌کد (بدون کسر توکن)': '🌟 GapCode monthly subscription (no token deduction)',
  'کلید اختصاصی API': 'Dedicated API key',
  'شناسه کلید / توکن فعال:': 'Active key / token ID:',
  'مدل پیش‌فرض:': 'Default model:',
  'تعداد مدل‌های در دسترس:': 'Available models:',
  '{count} مدل': '{count} models',
  'خروج از حساب / تغییر روش اتصال': 'Sign out / change connection method',
  '🔑 ورود به حساب کاربری گپ‌کد (OAuth Sign-In)': '🔑 Sign in to your GapCode account (OAuth Sign-In)',
  'بدون نیاز به وارد کردن API Key، کافیست با حساب کاربری GapGPT خود وارد شوید تا مدل‌های گپ‌کد فعال شوند:': 'No API key needed — just sign in with your GapGPT account to enable GapCode models:',
  'در حال ایجاد لینک ورود امن...': 'Creating a secure sign-in link...',
  '🔑 دریافت لینک ورود به حساب GapGPT': '🔑 Get the GapGPT sign-in link',
  '🔗 ۱. باز کردن صفحه ورود GapGPT در تب جدید': '🔗 1. Open the GapGPT sign-in page in a new tab',
  'کپی شد!': 'Copied!',
  '📋 کپی لینک ورود': '📋 Copy sign-in link',
  '💡 راهنما: پس از باز کردن لینک و تایید حساب در GapGPT، مرورگر شما به صفحه‌ای با آدرس ': '💡 Tip: after opening the link and approving the account in GapGPT, your browser goes to a page with the address ',
  ' هدایت می‌شود. کافیست کل آدرس موجود در نوار آدرس مرورگر (یا کد داخل آن) را کپی کرده و در کادر زیر قرار دهید:': ' . Copy the whole address from the browser address bar (or the code inside it) and paste it into the box below:',
  'http://127.0.0.1:1455/auth/callback?code=... یا کد دریافت شده': 'http://127.0.0.1:1455/auth/callback?code=... or the received code',
  'در حال تایید و ثبت حساب...': 'Verifying and registering the account...',
  '🚀 ۲. تایید و فعال‌سازی حساب اشتراکی': '🚀 2. Confirm and activate the subscription account',
  'انصراف': 'Cancel',
  'مدل‌های پرچمدار و پیش‌فرض گپ‌کد': 'GapCode flagship and default models',
  'پرچمدارهای کدنویسی ({count})': 'Coding flagships ({count})',
  'تمام مدل‌ها ({count})': 'All models ({count})',
  'جستجو در نام مدل‌ها (مثال: sol, astra, sonnet, deepseek)...': 'Search model names (e.g. sol, astra, sonnet, deepseek)...',
  'پیش‌فرض فعال': 'Active default',
  'انتخاب به عنوان پیش‌فرض': 'Set as default',
  'تست این مدل': 'Test this model',
  'تست زنده پرامپت با GapCode': 'Live prompt test with GapCode',
  'مدل انتخابی:': 'Selected model:',
  'پرامپت تستی را بنویسید...': 'Write a test prompt...',
  'در حال ارسال و تولید پاسخ...': 'Sending and generating a response...',
  'ارسال پرامپت تستی': 'Send test prompt',
  'GapCode: متصل': 'GapCode: connected',
  'GapCode: نیاز به اتصال (کلیک کنید)': 'GapCode: connection needed (click)',
  'اتصال GapCode': 'GapCode connection',
  'ویرایش': 'Edit',
  'dsh-gapcode: مدل‌ها از API گرفته نشد ({message})': 'dsh-gapcode: could not fetch models from the API ({message})',
  'خطای احراز هویت از GapCode (کد وضعیت {status})': 'Authentication with GapCode failed (status code {status})',
  'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. آن را از سرویس‌دهنده بگیر، سپس پوشهٔ bin آن را به PATH اضافه کن یا GAPCODE_HOME را روی ریشهٔ نصب بگذار.': 'GapCode ships as a standalone build, not an npm package. Download it from the provider, then either add its bin folder to PATH or set GAPCODE_HOME to the install root.',
  'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. نسخهٔ مخصوص سیستم‌عاملت را بگیر، باینری gapcode را روی PATH بگذار (یا GAPCODE_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x gapcode': 'GapCode ships as a standalone build, not an npm package. Download the build for your platform, put the gapcode binary on PATH (or set GAPCODE_HOME), and make it executable: chmod +x gapcode',
  'مسیر خالی است': 'The path is empty',
  'مسیر شامل کاراکتر غیرمجاز است': 'The path contains a disallowed character',
  'مسیر باید مطلق باشد': 'The path must be absolute',
  'فایل اجراپذیر پیدا نشد: {path}': 'Executable not found: {path}',
  'ذخیرهٔ مسیر ممکن نشد': 'Saving the path failed',
  'حساب اشتراکی GapGPT': 'GapGPT subscription account',
  'مدل‌های GapCode به‌صورت زنده فعال شدند و در لیست انتخابگر چت آماده هستند.': 'GapCode models were enabled live and are ready in the chat model picker.',
  'مدل‌های GapCode غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.': 'GapCode models were disabled and removed from the chat model picker.',
  'خطا در ارتباط با بریج گپ‌کد: {message}': 'Error communicating with the GapCode bridge: {message}',
  'خطا در ارسال کد احراز هویت: {message}': 'Error submitting the authentication code: {message}',
  'اتصال به GapCode با موفقیت برقرار شد!': 'Connected to GapCode successfully!',
  'اتصال GapCode قطع شد.': 'The GapCode connection was closed.',
  'نیاز به احراز هویت': 'Authentication required',
  'مدل مشخص نشده است.': 'No model was specified.',
  'مدل پیش‌فرض با موفقیت روی {model} از پرووایدر GapCode تنظیم شد.': 'Default model set to {model} from the GapCode provider successfully.',
  'مدل انتخاب شد اما برای اعمال دائمی نیاز به ری‌استارت سرویس است.': 'The model was selected, but the service must be restarted for it to apply permanently.',
  'سلام! پاسخ کوتاه بده: گپ‌کد فعال است.': 'Hello! Reply briefly: GapCode is active.',
  'ابتدا به حساب متصل شوید.': 'Please sign in to your account first.',
  'خطا در اجرای تست': 'Error while running the test',
  'پاسخ دریافت شد.': 'Response received.',
  'مسیر نامعتبر است.': 'Invalid route.',
}

const FA_DICT = {
  'مدل رسمی گپ‌کد (سرعت و کدنویسی متعادل)': 'مدل رسمی گپ‌کد (سرعت و کدنویسی متعادل)',
  'قوی‌ترین مدل استدلال و کدنویسی (OpenAI)': 'قوی‌ترین مدل استدلال و کدنویسی (OpenAI)',
  'جدیدترین نسخه بهینه‌شده سری Sol': 'جدیدترین نسخه بهینه‌شده سری Sol',
  'پیشرفته‌ترین ادیتور کد و تحلیل فنی': 'پیشرفته‌ترین ادیتور کد و تحلیل فنی',
  'استدلال عمیق و حل مسائل پیچیده': 'استدلال عمیق و حل مسائل پیچیده',
  'جدیدترین نسل DeepSeek (فوق‌العاده سریع)': 'جدیدترین نسل DeepSeek (فوق‌العاده سریع)',
  'مدل استدلالی DeepSeek R1': 'مدل استدلالی DeepSeek R1',
  'هوش نسل چهارم Google Gemini': 'هوش نسل چهارم Google Gemini',
  'مدل پرچمدار چندوجهی Gemini 4': 'مدل پرچمدار چندوجهی Gemini 4',
  'موتور تخصصی تولید کد Codex': 'موتور تخصصی تولید کد Codex',
  'مدل تخصصی متن‌باز کدنویسی علی‌بابا': 'مدل تخصصی متن‌باز کدنویسی علی‌بابا',
  'نسخه فوق‌سریع سری GPT-6': 'نسخه فوق‌سریع سری GPT-6',
  'مسیر دستی ذخیره‌شده': 'مسیر دستی ذخیره‌شده',
  'متغیر محیطی': 'متغیر محیطی',
  'متغیر PATH': 'متغیر PATH',
  'مسیرهای رایج نصب': 'مسیرهای رایج نصب',
  'پاسخ نامعتبر از سرور ({status})': 'پاسخ نامعتبر از سرور ({status})',
  'ارتباط با سرور برقرار نشد': 'ارتباط با سرور برقرار نشد',
  'کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.': 'کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.',
  'لطفاً مسیر فایل اجرایی را وارد کنید.': 'لطفاً مسیر فایل اجرایی را وارد کنید.',
  'مسیر CLI ذخیره و تایید شد.': 'مسیر CLI ذخیره و تایید شد.',
  'ذخیرهٔ مسیر ناموفق بود ({status})': 'ذخیرهٔ مسیر ناموفق بود ({status})',
  '🧩 تشخیص CLI (GapCode)': '🧩 تشخیص CLI (GapCode)',
  'نصب است ✓': 'نصب است ✓',
  'نصب نیست ✗': 'نصب نیست ✗',
  'در حال بررسی...': 'در حال بررسی...',
  '🔄 بررسی دوباره': '🔄 بررسی دوباره',
  'بررسی CLI ممکن نشد: {error}': 'بررسی CLI ممکن نشد: {error}',
  'در حال جست‌وجوی CLI روی این سیستم...': 'در حال جست‌وجوی CLI روی این سیستم...',
  'مسیر فایل اجرایی:': 'مسیر فایل اجرایی:',
  'نسخه:': 'نسخه:',
  'نامشخص': 'نامشخص',
  'منبع تشخیص:': 'منبع تشخیص:',
  'CLI گپ‌کد روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.': 'CLI گپ‌کد روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.',
  'راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):': 'راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):',
  '✅ کپی شد': '✅ کپی شد',
  '📋 کپی دستور نصب': '📋 کپی دستور نصب',
  '📖 مستندات نصب': '📖 مستندات نصب',
  '{count} مسیر بررسی شد': '{count} مسیر بررسی شد',
  'مسیرهای بررسی‌شده ({count})': 'مسیرهای بررسی‌شده ({count})',
  'مسیر دستی فایل اجرایی CLI': 'مسیر دستی فایل اجرایی CLI',
  'در حال ذخیره...': 'در حال ذخیره...',
  'ذخیره': 'ذخیره',
  'مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.': 'مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.',
  'سلام! وضعیت اتصال به گپ‌کد را بررسی کن.': 'سلام! وضعیت اتصال به گپ‌کد را بررسی کن.',
  'خطا در تغییر وضعیت': 'خطا در تغییر وضعیت',
  '✅ لینک ورود به حساب GapGPT آماده شد. روی دکمهٔ آبی کلیک کنید یا لینک را در مرورگر باز کنید.': '✅ لینک ورود به حساب GapGPT آماده شد. روی دکمهٔ آبی کلیک کنید یا لینک را در مرورگر باز کنید.',
  'خطا در ایجاد لینک ورود گپ‌کد': 'خطا در ایجاد لینک ورود گپ‌کد',
  'لطفاً آدرس ریدایرکت شده یا کد دریافتی را وارد کنید.': 'لطفاً آدرس ریدایرکت شده یا کد دریافتی را وارد کنید.',
  'حساب اشتراکی گپ‌کد با موفقیت متصل شد!': 'حساب اشتراکی گپ‌کد با موفقیت متصل شد!',
  'خطا در احراز هویت کد ورودی': 'خطا در احراز هویت کد ورودی',
  'لطفاً کلید API یا توکن را وارد کنید.': 'لطفاً کلید API یا توکن را وارد کنید.',
  'اتصال با موفقیت برقرار شد!': 'اتصال با موفقیت برقرار شد!',
  'خطا در احراز هویت با GapCode': 'خطا در احراز هویت با GapCode',
  'آیا از قطع اتصال حساب GapCode اطمینان دارید؟': 'آیا از قطع اتصال حساب GapCode اطمینان دارید؟',
  'اتصال حساب با موفقیت قطع شد.': 'اتصال حساب با موفقیت قطع شد.',
  'مدل پیش‌فرض با موفقیت روی {model} تنظیم شد.': 'مدل پیش‌فرض با موفقیت روی {model} تنظیم شد.',
  'خطا در ذخیره مدل پیش‌فرض': 'خطا در ذخیره مدل پیش‌فرض',
  'خطا: {message}': 'خطا: {message}',
  'خطا در ارتباط: {message}': 'خطا در ارتباط: {message}',
  'مدیریت اتصال GapCode (گپ‌کد)': 'مدیریت اتصال GapCode (گپ‌کد)',
  'هوش برنامه‌نویسی و مدل‌های پرچمدار کدنویسی (GPT-6.1 Sol، GPT-6 Astra، Claude Sonnet 5.5، DeepSeek V4.1).': 'هوش برنامه‌نویسی و مدل‌های پرچمدار کدنویسی (GPT-6.1 Sol، GPT-6 Astra، Claude Sonnet 5.5، DeepSeek V4.1).',
  'بروزرسانی وضعیت': 'بروزرسانی وضعیت',
  'وضعیت اتصال به گپ‌کد': 'وضعیت اتصال به گپ‌کد',
  '✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)': '✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)',
  '⛔ غیرفعال در منوی چت (کلیک برای فعال)': '⛔ غیرفعال در منوی چت (کلیک برای فعال)',
  'متصل به حساب GapGPT': 'متصل به حساب GapGPT',
  'متصل نیست': 'متصل نیست',
  'نوع احراز هویت:': 'نوع احراز هویت:',
  '🌟 اشتراک ماهانه گپ‌کد (بدون کسر توکن)': '🌟 اشتراک ماهانه گپ‌کد (بدون کسر توکن)',
  'کلید اختصاصی API': 'کلید اختصاصی API',
  'شناسه کلید / توکن فعال:': 'شناسه کلید / توکن فعال:',
  'مدل پیش‌فرض:': 'مدل پیش‌فرض:',
  'تعداد مدل‌های در دسترس:': 'تعداد مدل‌های در دسترس:',
  '{count} مدل': '{count} مدل',
  'خروج از حساب / تغییر روش اتصال': 'خروج از حساب / تغییر روش اتصال',
  '🔑 ورود به حساب کاربری گپ‌کد (OAuth Sign-In)': '🔑 ورود به حساب کاربری گپ‌کد (OAuth Sign-In)',
  'بدون نیاز به وارد کردن API Key، کافیست با حساب کاربری GapGPT خود وارد شوید تا مدل‌های گپ‌کد فعال شوند:': 'بدون نیاز به وارد کردن API Key، کافیست با حساب کاربری GapGPT خود وارد شوید تا مدل‌های گپ‌کد فعال شوند:',
  'در حال ایجاد لینک ورود امن...': 'در حال ایجاد لینک ورود امن...',
  '🔑 دریافت لینک ورود به حساب GapGPT': '🔑 دریافت لینک ورود به حساب GapGPT',
  '🔗 ۱. باز کردن صفحه ورود GapGPT در تب جدید': '🔗 ۱. باز کردن صفحه ورود GapGPT در تب جدید',
  'کپی شد!': 'کپی شد!',
  '📋 کپی لینک ورود': '📋 کپی لینک ورود',
  '💡 راهنما: پس از باز کردن لینک و تایید حساب در GapGPT، مرورگر شما به صفحه‌ای با آدرس ': '💡 راهنما: پس از باز کردن لینک و تایید حساب در GapGPT، مرورگر شما به صفحه‌ای با آدرس ',
  ' هدایت می‌شود. کافیست کل آدرس موجود در نوار آدرس مرورگر (یا کد داخل آن) را کپی کرده و در کادر زیر قرار دهید:': ' هدایت می‌شود. کافیست کل آدرس موجود در نوار آدرس مرورگر (یا کد داخل آن) را کپی کرده و در کادر زیر قرار دهید:',
  'http://127.0.0.1:1455/auth/callback?code=... یا کد دریافت شده': 'http://127.0.0.1:1455/auth/callback?code=... یا کد دریافت شده',
  'در حال تایید و ثبت حساب...': 'در حال تایید و ثبت حساب...',
  '🚀 ۲. تایید و فعال‌سازی حساب اشتراکی': '🚀 ۲. تایید و فعال‌سازی حساب اشتراکی',
  'انصراف': 'انصراف',
  'مدل‌های پرچمدار و پیش‌فرض گپ‌کد': 'مدل‌های پرچمدار و پیش‌فرض گپ‌کد',
  'پرچمدارهای کدنویسی ({count})': 'پرچمدارهای کدنویسی ({count})',
  'تمام مدل‌ها ({count})': 'تمام مدل‌ها ({count})',
  'جستجو در نام مدل‌ها (مثال: sol, astra, sonnet, deepseek)...': 'جستجو در نام مدل‌ها (مثال: sol, astra, sonnet, deepseek)...',
  'پیش‌فرض فعال': 'پیش‌فرض فعال',
  'انتخاب به عنوان پیش‌فرض': 'انتخاب به عنوان پیش‌فرض',
  'تست این مدل': 'تست این مدل',
  'تست زنده پرامپت با GapCode': 'تست زنده پرامپت با GapCode',
  'مدل انتخابی:': 'مدل انتخابی:',
  'پرامپت تستی را بنویسید...': 'پرامپت تستی را بنویسید...',
  'در حال ارسال و تولید پاسخ...': 'در حال ارسال و تولید پاسخ...',
  'ارسال پرامپت تستی': 'ارسال پرامپت تستی',
  'GapCode: متصل': 'GapCode: متصل',
  'GapCode: نیاز به اتصال (کلیک کنید)': 'GapCode: نیاز به اتصال (کلیک کنید)',
  'اتصال GapCode': 'اتصال GapCode',
  'ویرایش': 'ویرایش',
  'dsh-gapcode: مدل‌ها از API گرفته نشد ({message})': 'dsh-gapcode: مدل‌ها از API گرفته نشد ({message})',
  'خطای احراز هویت از GapCode (کد وضعیت {status})': 'خطای احراز هویت از GapCode (کد وضعیت {status})',
  'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. آن را از سرویس‌دهنده بگیر، سپس پوشهٔ bin آن را به PATH اضافه کن یا GAPCODE_HOME را روی ریشهٔ نصب بگذار.': 'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. آن را از سرویس‌دهنده بگیر، سپس پوشهٔ bin آن را به PATH اضافه کن یا GAPCODE_HOME را روی ریشهٔ نصب بگذار.',
  'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. نسخهٔ مخصوص سیستم‌عاملت را بگیر، باینری gapcode را روی PATH بگذار (یا GAPCODE_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x gapcode': 'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. نسخهٔ مخصوص سیستم‌عاملت را بگیر، باینری gapcode را روی PATH بگذار (یا GAPCODE_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x gapcode',
  'مسیر خالی است': 'مسیر خالی است',
  'مسیر شامل کاراکتر غیرمجاز است': 'مسیر شامل کاراکتر غیرمجاز است',
  'مسیر باید مطلق باشد': 'مسیر باید مطلق باشد',
  'فایل اجراپذیر پیدا نشد: {path}': 'فایل اجراپذیر پیدا نشد: {path}',
  'ذخیرهٔ مسیر ممکن نشد': 'ذخیرهٔ مسیر ممکن نشد',
  'حساب اشتراکی GapGPT': 'حساب اشتراکی GapGPT',
  'مدل‌های GapCode به‌صورت زنده فعال شدند و در لیست انتخابگر چت آماده هستند.': 'مدل‌های GapCode به‌صورت زنده فعال شدند و در لیست انتخابگر چت آماده هستند.',
  'مدل‌های GapCode غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.': 'مدل‌های GapCode غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.',
  'خطا در ارتباط با بریج گپ‌کد: {message}': 'خطا در ارتباط با بریج گپ‌کد: {message}',
  'خطا در ارسال کد احراز هویت: {message}': 'خطا در ارسال کد احراز هویت: {message}',
  'اتصال به GapCode با موفقیت برقرار شد!': 'اتصال به GapCode با موفقیت برقرار شد!',
  'اتصال GapCode قطع شد.': 'اتصال GapCode قطع شد.',
  'نیاز به احراز هویت': 'نیاز به احراز هویت',
  'مدل مشخص نشده است.': 'مدل مشخص نشده است.',
  'مدل پیش‌فرض با موفقیت روی {model} از پرووایدر GapCode تنظیم شد.': 'مدل پیش‌فرض با موفقیت روی {model} از پرووایدر GapCode تنظیم شد.',
  'مدل انتخاب شد اما برای اعمال دائمی نیاز به ری‌استارت سرویس است.': 'مدل انتخاب شد اما برای اعمال دائمی نیاز به ری‌استارت سرویس است.',
  'سلام! پاسخ کوتاه بده: گپ‌کد فعال است.': 'سلام! پاسخ کوتاه بده: گپ‌کد فعال است.',
  'ابتدا به حساب متصل شوید.': 'ابتدا به حساب متصل شوید.',
  'خطا در اجرای تست': 'خطا در اجرای تست',
  'پاسخ دریافت شد.': 'پاسخ دریافت شد.',
  'مسیر نامعتبر است.': 'مسیر نامعتبر است.',
}

const AR_DICT = {
  'مدل رسمی گپ‌کد (سرعت و کدنویسی متعادل)': 'نموذج GapCode الرسمي (سرعة وبرمجة متوازنة)',
  'قوی‌ترین مدل استدلال و کدنویسی (OpenAI)': 'أقوى نموذج للاستدلال والبرمجة (OpenAI)',
  'جدیدترین نسخه بهینه‌شده سری Sol': 'أحدث إصدار محسّن من سلسلة Sol',
  'پیشرفته‌ترین ادیتور کد و تحلیل فنی': 'أكثر محرر أكواد وتحليل تقني تقدمًا',
  'استدلال عمیق و حل مسائل پیچیده': 'استدلال عميق وحل للمسائل المعقدة',
  'جدیدترین نسل DeepSeek (فوق‌العاده سریع)': 'أحدث جيل من DeepSeek (سريع للغاية)',
  'مدل استدلالی DeepSeek R1': 'نموذج الاستدلال DeepSeek R1',
  'هوش نسل چهارم Google Gemini': 'ذكاء الجيل الرابع من Google Gemini',
  'مدل پرچمدار چندوجهی Gemini 4': 'نموذج Gemini 4 الرائد متعدد الوسائط',
  'موتور تخصصی تولید کد Codex': 'محرك Codex المتخصص في توليد الأكواد',
  'مدل تخصصی متن‌باز کدنویسی علی‌بابا': 'نموذج البرمجة مفتوح المصدر من علي بابا',
  'نسخه فوق‌سریع سری GPT-6': 'إصدار فائق السرعة من سلسلة GPT-6',
  'مسیر دستی ذخیره‌شده': 'مسار محفوظ يدويًا',
  'متغیر محیطی': 'متغير بيئي',
  'متغیر PATH': 'متغير PATH',
  'مسیرهای رایج نصب': 'مسارات التثبيت الشائعة',
  'پاسخ نامعتبر از سرور ({status})': 'استجابة غير صالحة من الخادم ({status})',
  'ارتباط با سرور برقرار نشد': 'تعذّر الاتصال بالخادم',
  'کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.': 'تعذّر النسخ التلقائي؛ حدّد النص وانسخه يدويًا.',
  'لطفاً مسیر فایل اجرایی را وارد کنید.': 'يُرجى إدخال مسار الملف التنفيذي.',
  'مسیر CLI ذخیره و تایید شد.': 'تم حفظ مسار CLI والتحقق منه.',
  'ذخیرهٔ مسیر ناموفق بود ({status})': 'فشل حفظ المسار ({status})',
  '🧩 تشخیص CLI (GapCode)': '🧩 اكتشاف CLI (GapCode)',
  'نصب است ✓': 'مثبّت ✓',
  'نصب نیست ✗': 'غير مثبّت ✗',
  'در حال بررسی...': 'جارٍ التحقق...',
  '🔄 بررسی دوباره': '🔄 إعادة التحقق',
  'بررسی CLI ممکن نشد: {error}': 'تعذّر التحقق من CLI: {error}',
  'در حال جست‌وجوی CLI روی این سیستم...': 'جارٍ البحث عن CLI على هذا النظام...',
  'مسیر فایل اجرایی:': 'مسار الملف التنفيذي:',
  'نسخه:': 'الإصدار:',
  'نامشخص': 'غير معروف',
  'منبع تشخیص:': 'مصدر الاكتشاف:',
  'CLI گپ‌کد روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.': 'لم يتم العثور على GapCode CLI على هذا النظام. يمكنك نسخ أمر التثبيت وتشغيله بنفسك، أو إدخال مسار الملف التنفيذي أدناه.',
  'راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):': 'دليل التثبيت (للعرض فقط — لا تشغّل هذه اللوحة أي أوامر):',
  '✅ کپی شد': '✅ تم النسخ',
  '📋 کپی دستور نصب': '📋 نسخ أمر التثبيت',
  '📖 مستندات نصب': '📖 وثائق التثبيت',
  '{count} مسیر بررسی شد': 'تم فحص {count} مسارًا',
  'مسیرهای بررسی‌شده ({count})': 'المسارات المفحوصة ({count})',
  'مسیر دستی فایل اجرایی CLI': 'مسار يدوي لملف CLI التنفيذي',
  'در حال ذخیره...': 'جارٍ الحفظ...',
  'ذخیره': 'حفظ',
  'مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.': 'يجب أن يكون المسار مطلقًا ويشير إلى ملف تنفيذي موجود. بعد الحفظ يُعاد التحقق من الحالة.',
  'سلام! وضعیت اتصال به گپ‌کد را بررسی کن.': 'مرحبًا! تحقّق من حالة الاتصال بـ GapCode.',
  'خطا در تغییر وضعیت': 'خطأ في تغيير الحالة',
  '✅ لینک ورود به حساب GapGPT آماده شد. روی دکمهٔ آبی کلیک کنید یا لینک را در مرورگر باز کنید.': '✅ رابط تسجيل الدخول إلى GapGPT جاهز. اضغط الزر الأزرق أو افتح الرابط في المتصفح.',
  'خطا در ایجاد لینک ورود گپ‌کد': 'خطأ في إنشاء رابط تسجيل الدخول إلى GapCode',
  'لطفاً آدرس ریدایرکت شده یا کد دریافتی را وارد کنید.': 'يُرجى إدخال عنوان URL بعد إعادة التوجيه أو الرمز المستلم.',
  'حساب اشتراکی گپ‌کد با موفقیت متصل شد!': 'تم ربط حساب اشتراك GapCode بنجاح!',
  'خطا در احراز هویت کد ورودی': 'خطأ في مصادقة الرمز المُدخل',
  'لطفاً کلید API یا توکن را وارد کنید.': 'يُرجى إدخال مفتاح API أو الرمز.',
  'اتصال با موفقیت برقرار شد!': 'تم الاتصال بنجاح!',
  'خطا در احراز هویت با GapCode': 'خطأ في المصادقة مع GapCode',
  'آیا از قطع اتصال حساب GapCode اطمینان دارید؟': 'هل أنت متأكد من قطع اتصال حساب GapCode؟',
  'اتصال حساب با موفقیت قطع شد.': 'تم قطع اتصال الحساب بنجاح.',
  'مدل پیش‌فرض با موفقیت روی {model} تنظیم شد.': 'تم تعيين النموذج الافتراضي على {model} بنجاح.',
  'خطا در ذخیره مدل پیش‌فرض': 'خطأ في حفظ النموذج الافتراضي',
  'خطا: {message}': 'خطأ: {message}',
  'خطا در ارتباط: {message}': 'خطأ في الاتصال: {message}',
  'مدیریت اتصال GapCode (گپ‌کد)': 'إدارة الاتصال بـ GapCode',
  'هوش برنامه‌نویسی و مدل‌های پرچمدار کدنویسی (GPT-6.1 Sol، GPT-6 Astra، Claude Sonnet 5.5، DeepSeek V4.1).': 'ذكاء البرمجة ونماذج البرمجة الرائدة (GPT-6.1 Sol، GPT-6 Astra، Claude Sonnet 5.5، DeepSeek V4.1).',
  'بروزرسانی وضعیت': 'تحديث الحالة',
  'وضعیت اتصال به گپ‌کد': 'حالة الاتصال بـ GapCode',
  '✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)': '✅ مفعّل في قائمة نماذج الدردشة (اضغط للتعطيل)',
  '⛔ غیرفعال در منوی چت (کلیک برای فعال)': '⛔ معطّل في قائمة الدردشة (اضغط للتفعيل)',
  'متصل به حساب GapGPT': 'متصل بحساب GapGPT',
  'متصل نیست': 'غير متصل',
  'نوع احراز هویت:': 'نوع المصادقة:',
  '🌟 اشتراک ماهانه گپ‌کد (بدون کسر توکن)': '🌟 اشتراك GapCode الشهري (دون خصم رموز)',
  'کلید اختصاصی API': 'مفتاح API مخصص',
  'شناسه کلید / توکن فعال:': 'معرّف المفتاح / الرمز النشط:',
  'مدل پیش‌فرض:': 'النموذج الافتراضي:',
  'تعداد مدل‌های در دسترس:': 'عدد النماذج المتاحة:',
  '{count} مدل': '{count} نموذج',
  'خروج از حساب / تغییر روش اتصال': 'تسجيل الخروج / تغيير طريقة الاتصال',
  '🔑 ورود به حساب کاربری گپ‌کد (OAuth Sign-In)': '🔑 تسجيل الدخول إلى حساب GapCode (OAuth Sign-In)',
  'بدون نیاز به وارد کردن API Key، کافیست با حساب کاربری GapGPT خود وارد شوید تا مدل‌های گپ‌کد فعال شوند:': 'دون الحاجة إلى إدخال API Key، يكفي تسجيل الدخول بحساب GapGPT الخاص بك لتفعيل نماذج GapCode:',
  'در حال ایجاد لینک ورود امن...': 'جارٍ إنشاء رابط دخول آمن...',
  '🔑 دریافت لینک ورود به حساب GapGPT': '🔑 الحصول على رابط تسجيل الدخول إلى GapGPT',
  '🔗 ۱. باز کردن صفحه ورود GapGPT در تب جدید': '🔗 ١. فتح صفحة تسجيل الدخول إلى GapGPT في تبويب جديد',
  'کپی شد!': 'تم النسخ!',
  '📋 کپی لینک ورود': '📋 نسخ رابط الدخول',
  '💡 راهنما: پس از باز کردن لینک و تایید حساب در GapGPT، مرورگر شما به صفحه‌ای با آدرس ': '💡 إرشاد: بعد فتح الرابط وتأكيد الحساب في GapGPT، ينتقل متصفحك إلى صفحة بالعنوان ',
  ' هدایت می‌شود. کافیست کل آدرس موجود در نوار آدرس مرورگر (یا کد داخل آن) را کپی کرده و در کادر زیر قرار دهید:': ' . انسخ العنوان كاملًا من شريط عنوان المتصفح (أو الرمز الذي بداخله) والصقه في الحقل أدناه:',
  'http://127.0.0.1:1455/auth/callback?code=... یا کد دریافت شده': 'http://127.0.0.1:1455/auth/callback?code=... أو الرمز المستلم',
  'در حال تایید و ثبت حساب...': 'جارٍ التحقق من الحساب وتسجيله...',
  '🚀 ۲. تایید و فعال‌سازی حساب اشتراکی': '🚀 ٢. تأكيد حساب الاشتراك وتفعيله',
  'انصراف': 'إلغاء',
  'مدل‌های پرچمدار و پیش‌فرض گپ‌کد': 'نماذج GapCode الرائدة والافتراضية',
  'پرچمدارهای کدنویسی ({count})': 'نماذج البرمجة الرائدة ({count})',
  'تمام مدل‌ها ({count})': 'جميع النماذج ({count})',
  'جستجو در نام مدل‌ها (مثال: sol, astra, sonnet, deepseek)...': 'البحث في أسماء النماذج (مثال: sol, astra, sonnet, deepseek)...',
  'پیش‌فرض فعال': 'الافتراضي النشط',
  'انتخاب به عنوان پیش‌فرض': 'تعيين كافتراضي',
  'تست این مدل': 'اختبار هذا النموذج',
  'تست زنده پرامپت با GapCode': 'اختبار فوري للـ prompt مع GapCode',
  'مدل انتخابی:': 'النموذج المحدد:',
  'پرامپت تستی را بنویسید...': 'اكتب prompt للاختبار...',
  'در حال ارسال و تولید پاسخ...': 'جارٍ الإرسال وتوليد الاستجابة...',
  'ارسال پرامپت تستی': 'إرسال prompt الاختبار',
  'GapCode: متصل': 'GapCode: متصل',
  'GapCode: نیاز به اتصال (کلیک کنید)': 'GapCode: يحتاج إلى اتصال (اضغط)',
  'اتصال GapCode': 'اتصال GapCode',
  'ویرایش': 'تحرير',
  'dsh-gapcode: مدل‌ها از API گرفته نشد ({message})': 'dsh-gapcode: تعذّر جلب النماذج من API ({message})',
  'خطای احراز هویت از GapCode (کد وضعیت {status})': 'فشل التحقق من الهوية مع GapCode (رمز الحالة {status})',
  'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. آن را از سرویس‌دهنده بگیر، سپس پوشهٔ bin آن را به PATH اضافه کن یا GAPCODE_HOME را روی ریشهٔ نصب بگذار.': 'يُوزَّع GapCode كبناء standalone وليس حزمة npm. نزّله من مزوّد الخدمة، ثم أضف مجلد bin الخاص به إلى PATH أو اضبط GAPCODE_HOME على جذر التثبيت.',
  'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. نسخهٔ مخصوص سیستم‌عاملت را بگیر، باینری gapcode را روی PATH بگذار (یا GAPCODE_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x gapcode': 'يُوزَّع GapCode كبناء standalone وليس حزمة npm. نزّل الإصدار الخاص بنظامك، وضع ملف gapcode التنفيذي في PATH (أو اضبط GAPCODE_HOME)، واجعله قابلًا للتنفيذ: chmod +x gapcode',
  'مسیر خالی است': 'المسار فارغ',
  'مسیر شامل کاراکتر غیرمجاز است': 'المسار يحتوي على حرف غير مسموح',
  'مسیر باید مطلق باشد': 'يجب أن يكون المسار مطلقًا',
  'فایل اجراپذیر پیدا نشد: {path}': 'لم يتم العثور على الملف التنفيذي: {path}',
  'ذخیرهٔ مسیر ممکن نشد': 'تعذّر حفظ المسار',
  'حساب اشتراکی GapGPT': 'حساب اشتراك GapGPT',
  'مدل‌های GapCode به‌صورت زنده فعال شدند و در لیست انتخابگر چت آماده هستند.': 'تم تفعيل نماذج GapCode مباشرةً وهي جاهزة في قائمة اختيار النماذج في الدردشة.',
  'مدل‌های GapCode غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.': 'تم تعطيل نماذج GapCode وإزالتها من قائمة اختيار النماذج في الدردشة.',
  'خطا در ارتباط با بریج گپ‌کد: {message}': 'خطأ في الاتصال بجسر GapCode: {message}',
  'خطا در ارسال کد احراز هویت: {message}': 'خطأ في إرسال رمز المصادقة: {message}',
  'اتصال به GapCode با موفقیت برقرار شد!': 'تم الاتصال بـ GapCode بنجاح!',
  'اتصال GapCode قطع شد.': 'تم قطع اتصال GapCode.',
  'نیاز به احراز هویت': 'المصادقة مطلوبة',
  'مدل مشخص نشده است.': 'لم يتم تحديد النموذج.',
  'مدل پیش‌فرض با موفقیت روی {model} از پرووایدر GapCode تنظیم شد.': 'تم تعيين النموذج الافتراضي على {model} من مزوّد GapCode بنجاح.',
  'مدل انتخاب شد اما برای اعمال دائمی نیاز به ری‌استارت سرویس است.': 'تم اختيار النموذج، لكن يلزم إعادة تشغيل الخدمة لتطبيقه بشكل دائم.',
  'سلام! پاسخ کوتاه بده: گپ‌کد فعال است.': 'مرحبًا! أجب بإيجاز: GapCode مفعّل.',
  'ابتدا به حساب متصل شوید.': 'يُرجى تسجيل الدخول إلى حسابك أولًا.',
  'خطا در اجرای تست': 'خطأ أثناء تنفيذ الاختبار',
  'پاسخ دریافت شد.': 'تم استلام الاستجابة.',
  'مسیر نامعتبر است.': 'المسار غير صالح.',
}

const h = React.createElement

/** namespace این پلاگین در سرویس locale. */
const NS = 'gapcode'

/** تا وقتی apply() اجرا نشده، کلید را همان‌طور برمی‌گردانیم (fallback امن). */
let t = (key) => key

/**
 * ترجمهٔ پیام‌هایی که از نیمهٔ هاست می‌آیند.
 *
 * هاست هیچ سرویس locale ندارد و همیشه رشتهٔ فارسی برمی‌گرداند؛ کلید دیکشنری هم
 * همان رشتهٔ فارسی است، پس t() برای پیام‌های ثابت کافی است. اما چند پیام هاست
 * مقدار تزریق‌شده دارند (مثل «... (کد وضعیت 401)») و با تطبیق دقیق پیدا
 * نمی‌شوند؛ برای آن‌ها همان کلیدهای جای‌نگهداردار را به‌صورت الگو تطبیق
 * می‌دهیم و مقدار را داخل ترجمه جای‌گذاری می‌کنیم.
 */
const HOST_TEMPLATES = Object.keys(EN_DICT)
  .filter((key) => /\{\w+\}/.test(key))
  .map((key) => ({
    key,
    names: [...key.matchAll(/\{(\w+)\}/g)].map((m) => m[1]),
    re: new RegExp(
      '^' + key
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\\\{(\w+)\\\}/g, '(.+?)') + '$'
    ),
  }))

function tHost(message) {
  if (typeof message !== 'string' || !message) return message
  const direct = t(message)
  if (direct !== message) return direct
  for (const { key, names, re } of HOST_TEMPLATES) {
    const match = message.match(re)
    if (!match) continue
    let out = t(key)
    names.forEach((name, i) => { out = out.split(`{${name}}`).join(match[i + 1]) })
    return out
  }
  return message
}

const PANEL_ID = 'gapcode'
const STYLE_ID = 'dsh-gapcode-style'

const CSS = `
.gpc-root {
  --gpc-bg: #fafafa; --gpc-card: #ffffff; --gpc-border: rgba(15,17,21,.12);
  --gpc-text: #15171c; --gpc-muted: #5d6272; --gpc-accent: #6366f1;
  --gpc-success: #0d8a4e; --gpc-danger: #d93025; --gpc-code: #f1f3f4;
  direction: rtl; font-family: "Vazirmatn", system-ui, sans-serif;
  height: 100%; overflow: auto; padding: 24px 28px 60px; color: var(--gpc-text);
}
body[data-ds-dark-theme] .gpc-root, html[data-theme="dark"] .gpc-root {
  --gpc-bg: #151517; --gpc-card: #1e1e22; --gpc-border: rgba(255,255,255,.12);
  --gpc-text: #e9e9ec; --gpc-muted: #9aa0a6; --gpc-accent: #818cf8;
  --gpc-success: #34a853; --gpc-danger: #ea4335; --gpc-code: #202124;
}
.gpc-wrap { max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
.gpc-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--gpc-border); padding-bottom: 16px; }
.gpc-title { font-size: 20px; font-weight: 700; margin: 0; display: flex; align-items: center; gap: 10px; }
.gpc-desc { font-size: 13px; color: var(--gpc-muted); margin: 6px 0 0; line-height: 1.8; }
.gpc-card { background: var(--gpc-card); border: 1px solid var(--gpc-border); border-radius: 14px; padding: 20px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 1px 3px rgba(0,0,0,.05); }
.gpc-card-title { font-size: 15px; font-weight: 600; margin: 0; display: flex; align-items: center; gap: 8px; }
.gpc-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 500; }
.gpc-status-badge--ok { background: color-mix(in srgb, var(--gpc-success) 15%, transparent); color: var(--gpc-success); border: 1px solid color-mix(in srgb, var(--gpc-success) 30%, transparent); }
.gpc-status-badge--err { background: color-mix(in srgb, var(--gpc-danger) 15%, transparent); color: var(--gpc-danger); border: 1px solid color-mix(in srgb, var(--gpc-danger) 30%, transparent); }
.gpc-dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
.gpc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid var(--gpc-border); background: var(--gpc-card); color: var(--gpc-text); padding: 9px 16px; border-radius: 10px; font-size: 13px; font-family: inherit; cursor: pointer; transition: all .15s; text-decoration: none; font-weight: 500; }
.gpc-btn:hover { border-color: var(--gpc-accent); filter: brightness(1.05); }
.gpc-btn--primary { background: var(--gpc-accent); color: #ffffff !important; border-color: transparent; }
.gpc-btn--primary:hover { background: color-mix(in srgb, var(--gpc-accent) 85%, black); }
.gpc-btn--success { background: var(--gpc-success); color: #ffffff !important; border-color: transparent; }
.gpc-btn--success:hover { filter: brightness(1.1); }
.gpc-btn--danger { color: var(--gpc-danger); border-color: color-mix(in srgb, var(--gpc-danger) 30%, transparent); }
.gpc-btn--danger:hover { background: color-mix(in srgb, var(--gpc-danger) 10%, transparent); }
.gpc-btn:disabled { opacity: .6; cursor: not-allowed; }
.gpc-input { width: 100%; border: 1px solid var(--gpc-border); background: var(--gpc-code); color: var(--gpc-text); padding: 10px 14px; border-radius: 10px; font-family: ui-monospace, monospace; font-size: 13px; outline: none; box-sizing: border-box; }
.gpc-input:focus { border-color: var(--gpc-accent); }
.gpc-alert { padding: 12px 14px; border-radius: 10px; font-size: 12.5px; line-height: 1.8; }
.gpc-alert--ok { background: color-mix(in srgb, var(--gpc-success) 12%, transparent); color: var(--gpc-success); border: 1px solid color-mix(in srgb, var(--gpc-success) 30%, transparent); }
.gpc-alert--err { background: color-mix(in srgb, var(--gpc-danger) 12%, transparent); color: var(--gpc-danger); border: 1px solid color-mix(in srgb, var(--gpc-danger) 30%, transparent); }
.gpc-alert--info { background: color-mix(in srgb, var(--gpc-accent) 12%, transparent); color: var(--gpc-accent); border: 1px solid color-mix(in srgb, var(--gpc-accent) 30%, transparent); }
.gpc-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
.gpc-item { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--gpc-border); padding-bottom: 8px; }
.gpc-label { color: var(--gpc-muted); }
.gpc-val { font-weight: 500; direction: ltr; }
.gpc-pill-btn { display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px; border-radius: 99px; font-size: 11.5px; border: 1px solid var(--gpc-border); background: transparent; color: var(--gpc-text); cursor: pointer; font-family: inherit; }
.gpc-pill-btn:hover { border-color: var(--gpc-accent); }
.gpc-model-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; max-height: 380px; overflow-y: auto; padding: 4px; }
.gpc-model-card { border: 1px solid var(--gpc-border); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 8px; background: var(--gpc-card); transition: all .15s; }
.gpc-model-card:hover { border-color: var(--gpc-accent); }
.gpc-model-card--active { border-color: var(--gpc-accent); background: color-mix(in srgb, var(--gpc-accent) 8%, var(--gpc-card)); }
.gpc-model-name { font-size: 13px; font-weight: 600; direction: ltr; text-align: left; word-break: break-all; }
.gpc-badge { display: inline-block; font-size: 11px; padding: 2px 7px; border-radius: 6px; background: color-mix(in srgb, var(--gpc-accent) 20%, transparent); color: var(--gpc-accent); width: fit-content; }
.gpc-filter-tabs { display: flex; gap: 8px; border-bottom: 1px solid var(--gpc-border); padding-bottom: 8px; }
.gpc-tab-btn { background: none; border: none; padding: 6px 12px; border-radius: 8px; font-family: inherit; font-size: 12.5px; cursor: pointer; color: var(--gpc-muted); font-weight: 500; }
.gpc-tab-btn--active { background: color-mix(in srgb, var(--gpc-accent) 15%, transparent); color: var(--gpc-accent); font-weight: 600; }
.gpc-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; background: var(--gpc-code); border: 1px solid var(--gpc-border); border-radius: 8px; padding: 3px 8px; direction: ltr; text-align: left; word-break: break-all; user-select: text; -webkit-user-select: text; }
.gpc-hint { background: var(--gpc-code); border: 1px solid var(--gpc-border); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
.gpc-details { border: 1px solid var(--gpc-border); border-radius: 10px; padding: 10px 14px; font-size: 12.5px; }
.gpc-details summary { cursor: pointer; color: var(--gpc-muted); font-weight: 500; }
@media (max-width: 640px) {
  .gpc-root { padding: 14px 12px 48px; }
  .gpc-head { flex-direction: column; align-items: flex-start; gap: 10px; }
  .gpc-card { padding: 14px; border-radius: 12px; }
  .gpc-item { flex-direction: column; align-items: flex-start; gap: 4px; }
  .gpc-model-grid { grid-template-columns: 1fr; }
  .gpc-pill-label { display: none; }
  .gpc-pill-btn { padding: 4px 7px !important; margin: 0 2px !important; }
}
`

function ensureStyle() {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  document.head.appendChild(style)
}

function CodeIcon({ size = 18 }) {
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round'
  },
    h('polyline', { points: '16 18 22 12 16 6' }),
    h('polyline', { points: '8 6 2 12 8 18' })
  )
}

// هر مقدار یک تابع است تا ترجمه در زمان رندر خوانده شود، نه در زمان import
// (پیش از آنکه apply() تابع t را به سرویس locale وصل کند).
const MODEL_BADGES = {
  'gpt-6.1-sol': () => t('مدل رسمی گپ‌کد (سرعت و کدنویسی متعادل)'),
  'gpt-6-astra': () => t('قوی‌ترین مدل استدلال و کدنویسی (OpenAI)'),
  'gpt-6.2-sol': () => t('جدیدترین نسخه بهینه‌شده سری Sol'),
  'claude-sonnet-5-5': () => t('پیشرفته‌ترین ادیتور کد و تحلیل فنی'),
  'claude-opus-5-5': () => t('استدلال عمیق و حل مسائل پیچیده'),
  'deepseek-v4.1-flash': () => t('جدیدترین نسل DeepSeek (فوق‌العاده سریع)'),
  'deepseek-reasoner': () => t('مدل استدلالی DeepSeek R1'),
  'gemini-4-carbon': () => t('هوش نسل چهارم Google Gemini'),
  'gemini-4-argon': () => t('مدل پرچمدار چندوجهی Gemini 4'),
  'gpt-5.3-codex': () => t('موتور تخصصی تولید کد Codex'),
  'qwen3-coder': () => t('مدل تخصصی متن‌باز کدنویسی علی‌بابا'),
  'gpt-6-luna': () => t('نسخه فوق‌سریع سری GPT-6')
}

// ══════════════════════════════════════════════════════════════════════════
// بخش «تشخیص CLI» — فقط نمایش و کپی؛ هیچ دستوری اینجا اجرا نمی‌شود.
// کلاینت تنها با GET/POST روی /gapcode/api/cli حرف می‌زند.
// ══════════════════════════════════════════════════════════════════════════
const CLI_SOURCE_LABELS = {
  user: () => t('مسیر دستی ذخیره‌شده'),
  env: () => t('متغیر محیطی'),
  path: () => t('متغیر PATH'),
  common: () => t('مسیرهای رایج نصب')
}

function CliSection() {
  const [cli, setCli] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(null)
  const [pathInput, setPathInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [copiedHint, setCopiedHint] = useState(false)

  const loadCli = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/gapcode/api/cli', { cache: 'no-store' })
      let data = null
      try { data = await res.json() } catch { data = null }
      if (!res.ok || !data) {
        throw new Error(tHost(data?.error) || t('پاسخ نامعتبر از سرور ({status})').replace('{status}', res.status))
      }
      setCli(data)
      if (typeof data.path === 'string' && data.path) setPathInput(data.path)
    } catch (err) {
      setCli(null)
      setError(err?.message || t('ارتباط با سرور برقرار نشد'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCli()
  }, [loadCli])

  const handleCopyHint = async () => {
    const text = cli?.installHintFa ? tHost(cli.installHintFa) : ''
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedHint(true)
      setTimeout(() => setCopiedHint(false), 2000)
    } catch {
      setNotice({ type: 'err', text: t('کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.') })
    }
  }

  const handleSavePath = async (e) => {
    e?.preventDefault()
    const value = pathInput.trim()
    if (!value) {
      setNotice({ type: 'err', text: t('لطفاً مسیر فایل اجرایی را وارد کنید.') })
      return
    }
    setSaving(true)
    setNotice(null)
    try {
      const res = await fetch('/gapcode/api/cli', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ path: value })
      })
      let data = null
      try { data = await res.json() } catch { data = null }
      if (res.ok && data?.ok) {
        setCli(data)
        setNotice({ type: 'ok', text: t('مسیر CLI ذخیره و تایید شد.') })
      } else {
        setNotice({ type: 'err', text: tHost(data?.error) || t('ذخیرهٔ مسیر ناموفق بود ({status})').replace('{status}', res.status) })
      }
    } catch (err) {
      setNotice({ type: 'err', text: err?.message || t('ارتباط با سرور برقرار نشد') })
    } finally {
      setSaving(false)
    }
  }

  const found = cli?.found === true
  const searched = Array.isArray(cli?.searched) ? cli.searched : []

  return h('div', { className: 'gpc-card' },
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 } },
      h('h2', { className: 'gpc-card-title' }, t('🧩 تشخیص CLI (GapCode)')),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
        cli ? h('span', { className: `gpc-status-badge gpc-status-badge--${found ? 'ok' : 'err'}` },
          h('span', { className: 'gpc-dot' }),
          found ? t('نصب است ✓') : t('نصب نیست ✗')
        ) : null,
        h('button', {
          type: 'button',
          className: 'gpc-btn',
          style: { padding: '5px 12px', fontSize: 12 },
          disabled: loading,
          onClick: loadCli
        }, loading ? t('در حال بررسی...') : t('🔄 بررسی دوباره'))
      )
    ),

    error ? h('div', { className: 'gpc-alert gpc-alert--err' }, t('بررسی CLI ممکن نشد: {error}').replace('{error}', error)) : null,
    notice ? h('div', { className: `gpc-alert gpc-alert--${notice.type}` }, notice.text) : null,
    !cli && loading && !error ? h('p', { className: 'gpc-desc', style: { margin: 0 } }, t('در حال جست‌وجوی CLI روی این سیستم...')) : null,

    cli && found ? h('ul', { className: 'gpc-list' },
      h('li', { className: 'gpc-item' },
        h('span', { className: 'gpc-label' }, t('مسیر فایل اجرایی:')),
        h('code', { className: 'gpc-mono' }, cli.path || '—')
      ),
      h('li', { className: 'gpc-item' },
        h('span', { className: 'gpc-label' }, t('نسخه:')),
        h('code', { className: 'gpc-mono' }, cli.version || t('نامشخص'))
      ),
      h('li', { className: 'gpc-item' },
        h('span', { className: 'gpc-label' }, t('منبع تشخیص:')),
        h('span', { className: 'gpc-val' }, CLI_SOURCE_LABELS[cli.source]?.() || cli.source || '—')
      )
    ) : null,

    cli && !found ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
      h('div', { className: 'gpc-alert gpc-alert--err' },
        t('CLI گپ‌کد روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.')
      ),
      cli.installHintFa ? h('div', { className: 'gpc-hint' },
        h('span', { style: { fontSize: 12, color: 'var(--gpc-muted)' } }, t('راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):')),
        h('code', { className: 'gpc-mono', style: { whiteSpace: 'pre-wrap', display: 'block' } }, tHost(cli.installHintFa))
      ) : null,
      h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } },
        h('button', {
          type: 'button',
          className: 'gpc-btn',
          disabled: !cli.installHintFa,
          onClick: handleCopyHint
        }, copiedHint ? t('✅ کپی شد') : t('📋 کپی دستور نصب')),
        cli.docs ? h('a', {
          href: cli.docs,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'gpc-btn',
          style: { textDecoration: 'none' }
        }, t('📖 مستندات نصب')) : null,
        typeof cli.checked === 'number'
          ? h('span', { style: { fontSize: 12, color: 'var(--gpc-muted)' } }, t('{count} مسیر بررسی شد').replace('{count}', cli.checked))
          : null
      ),
      searched.length ? h('details', { className: 'gpc-details' },
        h('summary', null, t('مسیرهای بررسی‌شده ({count})').replace('{count}', searched.length)),
        h('ul', { className: 'gpc-list', style: { marginTop: 10 } },
          searched.map((p, i) => h('li', { key: `${i}-${p}` },
            h('code', { className: 'gpc-mono' }, String(p))
          ))
        )
      ) : null
    ) : null,

    h('form', {
      onSubmit: handleSavePath,
      style: { display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--gpc-border)', paddingTop: 14 }
    },
      h('label', { style: { fontSize: 13, fontWeight: 600 } }, t('مسیر دستی فایل اجرایی CLI')),
      h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
        h('input', {
          type: 'text',
          className: 'gpc-input',
          dir: 'ltr',
          placeholder: cli?.platform === 'win32' ? 'C:\\\\gapcode\\\\bin\\\\gapcode.cmd' : '/usr/local/bin/gapcode',
          value: pathInput,
          onChange: (e) => setPathInput(e.target.value)
        }),
        h('button', {
          type: 'submit',
          className: 'gpc-btn gpc-btn--primary',
          disabled: saving || !pathInput.trim()
        }, saving ? t('در حال ذخیره...') : t('ذخیره'))
      ),
      h('p', { className: 'gpc-desc', style: { margin: 0 } },
        t('مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.')
      )
    )
  )
}

function GapCodeStudio() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(null)
  const [activeTab, setActiveTab] = useState('featured')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDefaultModel, setSelectedDefaultModel] = useState('')
  const [settingModel, setSettingModel] = useState(false)
  const [toggling, setToggling] = useState(false)

  // لاگین OAuth اشتراکی
  const [oauthStarting, setOauthStarting] = useState(false)
  const [authUrl, setAuthUrl] = useState('')
  const [callbackInput, setCallbackInput] = useState('')
  const [submittingOAuth, setSubmittingOAuth] = useState(false)
  const [copied, setCopied] = useState(false)

  // بخش تست پرامپت
  const [testModel, setTestModel] = useState('gpt-6.1-sol')
  const [testPrompt, setTestPrompt] = useState(t('سلام! وضعیت اتصال به گپ‌کد را بررسی کن.'))
  const [testReply, setTestReply] = useState('')
  const [testing, setTesting] = useState(false)

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/gapcode/api/status')
      const data = await res.json()
      setStatus(data)
      if (data.defaultModel) {
        setSelectedDefaultModel(data.defaultModel)
        setTestModel(data.defaultModel)
      }
    } catch (e) {
      setStatus({ authenticated: false, error: e.message })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatus()
  }, [fetchStatus])

  const handleToggleEnabled = async () => {
    const nextVal = !(status?.enabled !== false)
    setToggling(true)
    setNotice(null)
    try {
      const res = await fetch('/gapcode/api/toggle', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ enabled: nextVal })
      })
      const data = await res.json()
      if (data.ok) {
        setStatus(prev => ({ ...(prev || {}), enabled: data.enabled }))
        setNotice({ type: 'ok', text: tHost(data.message) })
      } else {
        setNotice({ type: 'err', text: tHost(data.error) || t('خطا در تغییر وضعیت') })
      }
    } catch (err) {
      setNotice({ type: 'err', text: err.message })
    } finally {
      setToggling(false)
    }
  }

  // شروع لاگین OAuth اشتراکی
  const handleStartOAuth = async () => {
    setOauthStarting(true)
    setNotice(null)
    setAuthUrl('')
    setCallbackInput('')
    try {
      const res = await fetch('/gapcode/api/oauth/start', { method: 'POST' })
      const data = await res.json()
      if (data.ok && data.authUrl) {
        setAuthUrl(data.authUrl)
        setNotice({
          type: 'info',
          text: t('✅ لینک ورود به حساب GapGPT آماده شد. روی دکمهٔ آبی کلیک کنید یا لینک را در مرورگر باز کنید.')
        })
      } else {
        setNotice({ type: 'err', text: tHost(data.error) || t('خطا در ایجاد لینک ورود گپ‌کد') })
      }
    } catch (err) {
      setNotice({ type: 'err', text: err.message })
    } finally {
      setOauthStarting(false)
    }
  }

  // تایید کد بازگشتی ریدایرکت
  const handleSubmitOAuth = async (e) => {
    e?.preventDefault()
    if (!callbackInput.trim()) {
      setNotice({ type: 'err', text: t('لطفاً آدرس ریدایرکت شده یا کد دریافتی را وارد کنید.') })
      return
    }

    setSubmittingOAuth(true)
    setNotice(null)
    try {
      const res = await fetch('/gapcode/api/oauth/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: callbackInput.trim() })
      })
      const data = await res.json()
      if (data.ok) {
        setNotice({ type: 'ok', text: tHost(data.message) || t('حساب اشتراکی گپ‌کد با موفقیت متصل شد!') })
        setAuthUrl('')
        setCallbackInput('')
        fetchStatus()
      } else {
        setNotice({ type: 'err', text: tHost(data.error) || t('خطا در احراز هویت کد ورودی') })
      }
    } catch (err) {
      setNotice({ type: 'err', text: err.message })
    } finally {
      setSubmittingOAuth(false)
    }
  }

  const handleCopyAuthUrl = () => {
    if (!authUrl) return
    navigator.clipboard.writeText(authUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // لاگین دستی با API Key
  const handleLoginKey = async (e) => {
    e?.preventDefault()
    if (!apiKeyInput.trim()) {
      setNotice({ type: 'err', text: t('لطفاً کلید API یا توکن را وارد کنید.') })
      return
    }

    setSubmittingKey(true)
    setNotice(null)
    try {
      const res = await fetch('/gapcode/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKeyInput.trim() })
      })
      const data = await res.json()
      if (data.ok) {
        setNotice({ type: 'ok', text: tHost(data.message) || t('اتصال با موفقیت برقرار شد!') })
        setApiKeyInput('')
        fetchStatus()
      } else {
        setNotice({ type: 'err', text: tHost(data.error) || t('خطا در احراز هویت با GapCode') })
      }
    } catch (err) {
      setNotice({ type: 'err', text: err.message })
    } finally {
      setSubmittingKey(false)
    }
  }

  const handleLogout = async () => {
    if (!confirm(t('آیا از قطع اتصال حساب GapCode اطمینان دارید؟'))) return
    try {
      await fetch('/gapcode/api/logout', { method: 'POST' })
      setNotice({ type: 'ok', text: t('اتصال حساب با موفقیت قطع شد.') })
      fetchStatus()
    } catch (err) {
      setNotice({ type: 'err', text: err.message })
    }
  }

  const handleSetDefaultModel = async (modelId) => {
    setSettingModel(true)
    setNotice(null)
    try {
      const res = await fetch('/gapcode/api/select-model', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model: modelId })
      })
      const data = await res.json()
      if (data.ok) {
        setSelectedDefaultModel(modelId)
        setTestModel(modelId)
        setNotice({ type: 'ok', text: t('مدل پیش‌فرض با موفقیت روی {model} تنظیم شد.').replace('{model}', modelId) })
        fetchStatus()
      } else {
        setNotice({ type: 'err', text: tHost(data.error) || t('خطا در ذخیره مدل پیش‌فرض') })
      }
    } catch (err) {
      setNotice({ type: 'err', text: err.message })
    } finally {
      setSettingModel(false)
    }
  }

  const handleRunTest = async () => {
    if (!testPrompt.trim()) return
    setTesting(true)
    setTestReply('')
    try {
      const res = await fetch('/gapcode/api/test', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model: testModel, prompt: testPrompt.trim() })
      })
      const data = await res.json()
      if (data.ok) {
        setTestReply(tHost(data.reply))
      } else {
        setTestReply(t('خطا: {message}').replace('{message}', tHost(data.error)))
      }
    } catch (err) {
      setTestReply(t('خطا در ارتباط: {message}').replace('{message}', err.message))
    } finally {
      setTesting(false)
    }
  }

  const isAuthed = status?.authenticated === true
  const authMode = status?.authMode || 'apikey'
  const modelsData = status?.models || { featured: [], all: [], total: 0 }
  
  const displayedModels = (activeTab === 'featured' ? modelsData.featured : modelsData.all)
    .filter(id => !searchQuery.trim() || id.toLowerCase().includes(searchQuery.toLowerCase()))

  return h('div', { className: 'gpc-root' },
    h('div', { className: 'gpc-wrap' },
      h('div', { className: 'gpc-head' },
        h('div', null,
          h('h1', { className: 'gpc-title' },
            h(CodeIcon, { size: 24 }),
            t('مدیریت اتصال GapCode (گپ‌کد)')
          ),
          h('p', { className: 'gpc-desc' },
            t('هوش برنامه‌نویسی و مدل‌های پرچمدار کدنویسی (GPT-6.1 Sol، GPT-6 Astra، Claude Sonnet 5.5، DeepSeek V4.1).')
          )
        ),
        h('div', null,
          h('button', { className: 'gpc-btn', onClick: fetchStatus, disabled: loading }, t('بروزرسانی وضعیت'))
        )
      ),

      notice ? h('div', { className: `gpc-alert gpc-alert--${notice.type}` }, notice.text) : null,

      // ۱. کارت وضعیت اتصال و فعال‌سازی
      h('div', { className: 'gpc-card' },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 } },
          h('h2', { className: 'gpc-card-title' }, t('وضعیت اتصال به گپ‌کد')),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
            h('button', {
              type: 'button',
              className: `gpc-btn ${status?.enabled !== false ? 'gpc-btn--success' : ''}`,
              style: { padding: '5px 12px', fontSize: 12 },
              disabled: toggling,
              onClick: handleToggleEnabled
            }, status?.enabled !== false ? t('✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)') : t('⛔ غیرفعال در منوی چت (کلیک برای فعال)')),
            h('span', {
              className: `gpc-status-badge gpc-status-badge--${isAuthed ? 'ok' : 'err'}`
            },
              h('span', { className: 'gpc-dot' }),
              isAuthed ? t('متصل به حساب GapGPT') : t('متصل نیست')
            )
          )
        ),

        isAuthed ? h('ul', { className: 'gpc-list' },
          h('li', { className: 'gpc-item' },
            h('span', { className: 'gpc-label' }, t('نوع احراز هویت:')),
            h('span', { className: 'gpc-val', style: { direction: 'rtl', color: authMode === 'oauth' ? 'var(--gpc-success)' : 'inherit' } },
              authMode === 'oauth' ? t('🌟 اشتراک ماهانه گپ‌کد (بدون کسر توکن)') : t('کلید اختصاصی API')
            )
          ),
          h('li', { className: 'gpc-item' },
            h('span', { className: 'gpc-label' }, t('شناسه کلید / توکن فعال:')),
            h('span', { className: 'gpc-val' }, tHost(status.keyMask) || '***')
          ),
          h('li', { className: 'gpc-item' },
            h('span', { className: 'gpc-label' }, t('مدل پیش‌فرض:')),
            h('span', { className: 'gpc-val' }, status.defaultModel || 'gpt-6.1-sol')
          ),
          h('li', { className: 'gpc-item' },
            h('span', { className: 'gpc-label' }, t('تعداد مدل‌های در دسترس:')),
            h('span', { className: 'gpc-val' }, t('{count} مدل').replace('{count}', modelsData.total || 0))
          ),
          h('li', { style: { marginTop: 8 } },
            h('button', { className: 'gpc-btn gpc-btn--danger', onClick: handleLogout }, t('خروج از حساب / تغییر روش اتصال'))
          )
        ) : null
      ),

      // ۱.۵ کارت تشخیص CLI — نصب بودن، مسیر، نسخه و راهنمای نصب
      h(CliSection),

      // ۲. کارت ورود به حساب اشتراکی (بدون نیاز به API Key)
      !isAuthed ? h('div', { className: 'gpc-card' },
        h('h2', { className: 'gpc-card-title' }, t('🔑 ورود به حساب کاربری گپ‌کد (OAuth Sign-In)')),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
          h('p', { style: { margin: 0, fontSize: 13, color: 'var(--gpc-muted)', lineHeight: 1.8 } },
            t('بدون نیاز به وارد کردن API Key، کافیست با حساب کاربری GapGPT خود وارد شوید تا مدل‌های گپ‌کد فعال شوند:')
          ),

          !authUrl ? h('div', null,
            h('button', {
              className: 'gpc-btn gpc-btn--primary',
              onClick: handleStartOAuth,
              disabled: oauthStarting
            }, oauthStarting ? t('در حال ایجاد لینک ورود امن...') : t('🔑 دریافت لینک ورود به حساب GapGPT'))
          ) : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
              h('a', {
                href: authUrl,
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'gpc-btn gpc-btn--primary',
                style: { textDecoration: 'none' }
              }, t('🔗 ۱. باز کردن صفحه ورود GapGPT در تب جدید')),
              h('button', {
                type: 'button',
                className: 'gpc-btn',
                onClick: handleCopyAuthUrl
              }, copied ? t('کپی شد!') : t('📋 کپی لینک ورود'))
            ),

            h('div', { className: 'gpc-alert gpc-alert--info' },
              t('💡 راهنما: پس از باز کردن لینک و تایید حساب در GapGPT، مرورگر شما به صفحه‌ای با آدرس '),
              h('code', { style: { direction: 'ltr', display: 'inline-block' } }, 'http://127.0.0.1:1455/auth/callback?code=...'),
              t(' هدایت می‌شود. کافیست کل آدرس موجود در نوار آدرس مرورگر (یا کد داخل آن) را کپی کرده و در کادر زیر قرار دهید:')
            ),

            h('form', { onSubmit: handleSubmitOAuth, style: { display: 'flex', flexDirection: 'column', gap: 10 } },
              h('input', {
                type: 'text',
                className: 'gpc-input',
                dir: 'ltr',
                placeholder: t('http://127.0.0.1:1455/auth/callback?code=... یا کد دریافت شده'),
                value: callbackInput,
                onChange: (e) => setCallbackInput(e.target.value)
              }),
              h('div', { style: { display: 'flex', gap: 10 } },
                h('button', {
                  type: 'submit',
                  className: 'gpc-btn gpc-btn--success',
                  disabled: submittingOAuth || !callbackInput.trim()
                }, submittingOAuth ? t('در حال تایید و ثبت حساب...') : t('🚀 ۲. تایید و فعال‌سازی حساب اشتراکی')),
                h('button', {
                  type: 'button',
                  className: 'gpc-btn',
                  onClick: () => setAuthUrl('')
                }, t('انصراف'))
              )
            )
          )
        )
      ) : null,

      // ۳. کاتالوگ و انتخاب مدل‌ها
      isAuthed ? h('div', { className: 'gpc-card' },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 } },
          h('h2', { className: 'gpc-card-title' }, t('مدل‌های پرچمدار و پیش‌فرض گپ‌کد')),
          h('div', { className: 'gpc-filter-tabs' },
            h('button', {
              className: `gpc-tab-btn ${activeTab === 'featured' ? 'gpc-tab-btn--active' : ''}`,
              onClick: () => setActiveTab('featured')
            }, t('پرچمدارهای کدنویسی ({count})').replace('{count}', modelsData.featured.length)),
            h('button', {
              className: `gpc-tab-btn ${activeTab === 'all' ? 'gpc-tab-btn--active' : ''}`,
              onClick: () => setActiveTab('all')
            }, t('تمام مدل‌ها ({count})').replace('{count}', modelsData.total || 0))
          )
        ),

        h('input', {
          type: 'text',
          className: 'gpc-input',
          placeholder: t('جستجو در نام مدل‌ها (مثال: sol, astra, sonnet, deepseek)...'),
          value: searchQuery,
          onChange: (e) => setSearchQuery(e.target.value)
        }),

        h('div', { className: 'gpc-model-grid' },
          displayedModels.map(id => {
            const isSelected = selectedDefaultModel === id
            const badge = MODEL_BADGES[id]?.()
            return h('div', {
              key: id,
              className: `gpc-model-card ${isSelected ? 'gpc-model-card--active' : ''}`
            },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 } },
                h('span', { className: 'gpc-model-name' }, id),
                isSelected ? h('span', { className: 'gpc-badge' }, t('پیش‌فرض فعال')) : null
              ),
              badge ? h('span', { style: { fontSize: 11.5, color: 'var(--gpc-muted)' } }, badge) : null,
              h('div', { style: { marginTop: 'auto', paddingTop: 8, display: 'flex', gap: 6 } },
                !isSelected ? h('button', {
                  className: 'gpc-pill-btn',
                  disabled: settingModel,
                  onClick: () => handleSetDefaultModel(id)
                }, t('انتخاب به عنوان پیش‌فرض')) : null,
                h('button', {
                  className: 'gpc-pill-btn',
                  onClick: () => setTestModel(id)
                }, t('تست این مدل'))
              )
            )
          })
        )
      ) : null,

      // ۴. کارت تست پرامپت
      isAuthed ? h('div', { className: 'gpc-card' },
        h('h2', { className: 'gpc-card-title' }, t('تست زنده پرامپت با GapCode')),
        h('div', { style: { display: 'flex', gap: 10, alignItems: 'center' } },
          h('span', { style: { fontSize: 13, color: 'var(--gpc-muted)' } }, t('مدل انتخابی:')),
          h('span', { style: { fontWeight: 600, direction: 'ltr' } }, testModel)
        ),
        h('input', {
          type: 'text',
          className: 'gpc-input',
          value: testPrompt,
          onChange: (e) => setTestPrompt(e.target.value),
          placeholder: t('پرامپت تستی را بنویسید...')
        }),
        h('div', null,
          h('button', {
            className: 'gpc-btn gpc-btn--primary',
            onClick: handleRunTest,
            disabled: testing || !testPrompt.trim()
          }, testing ? t('در حال ارسال و تولید پاسخ...') : t('ارسال پرامپت تستی'))
        ),
        testReply ? h('div', {
          style: {
            background: 'var(--gpc-code)',
            border: '1px solid var(--gpc-border)',
            borderRadius: 10,
            padding: 14,
            fontSize: 13,
            lineHeight: 1.8,
            whiteSpace: 'pre-wrap'
          }
        }, testReply) : null
      ) : null
    )
  )
}

function GapCodeNavIcon({ size = 18 }) {
  return h('span', { style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size } },
    h(CodeIcon, { size })
  )
}

function GapCodePill() {
  const [authed, setAuthed] = useState(null)

  useEffect(() => {
    let alive = true
    fetch('/gapcode/api/status')
      .then(r => r.json())
      .then(d => { if (alive) setAuthed(d?.authenticated === true) })
      .catch(() => { if (alive) setAuthed(false) })
    return () => { alive = false }
  }, [])

  return h('button', {
    className: 'gpc-pill-btn',
    style: { display: 'inline-flex', alignItems: 'center', gap: 6, margin: '0 4px', padding: '3px 8px', borderRadius: 99, border: '1px solid var(--gpc-border)', background: 'transparent', cursor: 'pointer', fontSize: 11.5 },
    title: authed === true ? t('GapCode: متصل') : t('GapCode: نیاز به اتصال (کلیک کنید)'),
    onClick: () => {
      const settingsBtn = document.querySelector('[aria-label*="تنظیمات"], [aria-label*="Settings"]')
      if (settingsBtn) settingsBtn.click()
      setTimeout(() => {
        const tab = Array.from(document.querySelectorAll('[role="dialog"] button, [role="dialog"] [role="tab"]'))
          .find(el => el.textContent?.includes('GapCode'))
        if (tab) tab.click()
      }, 150)
    }
  },
    h(CodeIcon, { size: 14 }),
    h('span', { className: 'gpc-pill-label' }, 'GapCode'),
    h('span', {
      style: {
        width: 6, height: 6, borderRadius: '50%',
        background: authed === true ? '#34a853' : (authed === false ? '#ea4335' : '#fbbc05')
      }
    })
  )
}

const inject = ['slots', 'locale']

function apply(ctx) {
  ensureStyle()

  // ثبت در نوار کناری پنجره تنظیمات
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: PANEL_ID,
    order: 36,
    label: () => t('اتصال GapCode')
  }, GapCodeStudio))

  // مخفی کردن ردیف GapCode از تب «مدل‌ها» تا فقط در تب اختصاصی خودش مدیریت شود
  if (typeof document !== 'undefined') {
    const hideInModels = () => {
      document.querySelectorAll('[role="dialog"] button').forEach(btn => {
        if (btn.textContent?.trim() === t('ویرایش') || btn.textContent?.trim() === 'Edit') {
          const row = btn.closest('div')?.parentElement
          if (row && row.textContent?.includes('GapCode')) {
            row.style.display = 'none'
          }
        }
      })
    }
    new MutationObserver(hideInModels).observe(document.body, { childList: true, subtree: true })
  }

  // دیکشنری‌های locale: متن پنل با زبان فعال DSH هماهنگ می‌شود (en / fa / ar)
  t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, 'en', EN_DICT), 'gapcode: en')
  ctx.effect(() => ctx.locale.register(NS, 'fa', FA_DICT), 'gapcode: fa')
  ctx.effect(() => ctx.locale.register(NS, 'ar', AR_DICT), 'gapcode: ar')
}

exports.inject=inject;
exports.apply=apply;
return module.exports}});
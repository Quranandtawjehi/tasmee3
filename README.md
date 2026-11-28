# تسميعي — متابعة التسميع مع الشيخ

صفحة لمتابعة حفظ القرآن: الشيخ بيسجّل كل جلسة تسميع برمز سري، والطالب بيشوف تقدّمه.

## الصفحات
| الصفحة | لمين | شو فيها |
|---|---|---|
| `index.html` | الطالب | نسبة الإنجاز من 604 صفحة، الباقي للختمة، موعد الختمة المتوقع حسب سرعة الأسبوع والشهر، الهدف، الواجب الجاي، خريطة الختمة، الرسوم، المراجعة، السجل |
| `sheikh.html` | الشيخ | تسجيل جلسة (حفظ جديد أو مراجعة): الصفحات، الإتقان، الأخطاء، الواجب الجاي. وفيها السجل والإعدادات |
| `setup.html` | مرة وحدة | بتقفل توكن GitHub برمز الشيخ |

## التشغيل (مرة وحدة)
1. **GitHub Pages:** من Settings ← Pages اختار `Deploy from a branch` ← `main` / `root`. الموقع رح يكون على `https://USERNAME.github.io/REPO/`.
2. **التوكن:** من GitHub ← Settings ← Developer settings ← Personal access tokens ← **Fine-grained tokens** ← Generate:
   - Repository access: **Only select repositories** ← هذا المستودع بس
   - Permissions ← Repository ← **Contents: Read and write**
   - المدة: سنة مثلاً
3. افتح `https://USERNAME.github.io/REPO/setup.html`، حط التوكن، وخلّي **الشيخ يكتب الرمز السري بإيده**. الصفحة بتحفظه مقفول بـ `config.js`.
4. ابعت للشيخ رابط `sheikh.html`.

## الـ APK
كل ما يتعدّل الكود، GitHub Actions بيبني APK لحاله. بتلاقيه بـ **Releases** ← `tasmee3.apk`. تقدر كمان تشغّله يدوياً من Actions ← Build APK ← Run workflow.

## ملاحظات
- البيانات محفوظة بـ `data.json` بالمستودع. المستودع عام، يعني أي حد معه الرابط بيقدر يشوف التسميع (بس ما بيقدر يكتب).
- التوكن مقفول بـ PBKDF2 (310,000 دورة) + AES-GCM. خلّي الرمز 8 خانات أو أكثر عشان يكون صعب يتخمّن.
- بما إنك صاحب المستودع، تقنياً بتقدر تعدّل `data.json` من GitHub مباشرة. الحماية بتمنع الكتابة من التطبيق بدون رمز الشيخ.
- بيانات الصفحات والسور والأجزاء من مكتبة [quran-meta](https://github.com/quran-center/quran-meta) (مصحف المدينة، رواية حفص).

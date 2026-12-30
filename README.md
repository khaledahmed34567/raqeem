<p align="center">
  <img src="banner.png" alt="Raqeem: the laptop-accessory store" width="100%">
</p>

<div dir="rtl">

# رقيم | Raqeem

متجر إلكتروني لإكسسوارات اللابتوب في مصر، بالعربي والإنجليزي.

**الموقع:** https://raqeem.qd.je

موقع ثابت: صفحة واحدة كبيرة تحمل المتجر كله، من غير خطوة build ومن غير إطار عمل.

</div>

<p align="center">
  <img src="how-it-fits.svg" alt="How Raqeem fits together: the page, Firestore, the Workers and delivery" width="100%">
</p>

<div dir="rtl">

## المميزات

- **كتالوج وأقسام:** منتجات وأقسام، بحث وفلاتر داخل الصفحة.
- **مقارنة:** شريط مقارنة يجمع المنتجات ويعرضها جنب لجنب.
- **سلة وكوبونات وهدايا:** السلة، أكواد الخصم، وتسجيل الهدايا.
- **طلبات:** تُحفظ في Firestore، ويُرسل بريد تأكيد للعميل عبر Worker.
- **عرض سعر:** طلب سعر مخصّص لمنتج أو مجموعة.
- **تقييمات:** تقييمات العملاء محفوظة ومعروضة.
- **دعم:** تذاكر تُحفظ في Firestore.
- **مساعد:** مساعد ذكي يعمل عبر Worker مستقل.
- **لغتان:** عربي وإنجليزي، مع اتجاه RTL وLTR.
- **صفحات مساندة:** الشروط والأحكام، الاستبدال والاسترجاع، وصفحة 404.

## البيانات (Firestore)

| المجموعة | ما فيها |
| --- | --- |
| `products` | المنتجات |
| `categories` | الأقسام |
| `orders` | الطلبات |
| `reviews` | التقييمات |
| `coupons` | أكواد الخصم |
| `tickets` | تذاكر الدعم |
| `giftLog` | سجل الهدايا |
| `settings` | إعدادات المتجر |

## العمال (Cloudflare Workers)

| Worker | وظيفته |
| --- | --- |
| `raqeem-bot` | بريد الطلب (`/order-mail`) والمخزون (`/stock`) |
| `raqeem-upload` | رفع الصور (`/upload`) |
| `raqeem-ai` | المساعد الذكي |

## الملفات

| الملف | الوظيفة |
| --- | --- |
| `index.html` | المتجر كامل: الواجهة والمنطق والبيانات |
| `terms.html` | الشروط والأحكام |
| `returns.html` | الاستبدال والاسترجاع |
| `404.html` | صفحة الخطأ |
| `vid/` | فيديوهات الشرح بالعربي والإنجليزي |
| `CNAME` | النطاق `raqeem.qd.je` |
| `robots.txt`، `sitemap.xml` | لمحركات البحث |

## التشغيل

موقع ثابت من غير خطوة build. شغّله من سيرفر محلي:

```bash
npx serve .
```

## مشاريع مرتبطة

- [raqeemadmin](https://github.com/khaledahmed34567/raqeemadmin): لوحة الإدارة

</div>

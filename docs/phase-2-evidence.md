# Faz 2 kanıt defteri — yerel veri sınırı

> Bu belge, Ekim 2026'da kaldırılmış bir özelliğin yerel kalıcılık çalışmasını anlatıyordu. İlgili kod depoda yoktur; güncel mimari için `docs/architecture-plan.md` ve `docs/privacy-policy.md` dosyalarına bakın.

Faz 2'den çıkarılan ve bugün de geçerli olan dersler: modül başına veri sahipliği, tek yönlü bağımlılık, yerel depolama ve silme/yedek sözleşmeleri `www/modules/` ve `www/kernel/storelib.js` içinde uygulanır. Uzak veritabanı, kullanıcı hesabı ve sunucu tarafı senkronizasyon yoktur; tüm kayıtlar kullanıcının telefonunda durur.

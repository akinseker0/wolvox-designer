-- sik-birimler (2026-12-30)
-- [MÜŞTERİ 2026-12-30] Sık kullanılan birimler, GİB birim koduyla (kodlar GİB'in UnitCodeList'inde var). Yalnız birimi olan
-- (kurulmuş) veritabanına eklenir; yeni kurulumda prisma/seed.ts ekler. Aynı adlı birim varsa (büyük / küçük harf fark
-- etmez) eklenmez; var olan birimlere dokunulmaz. Şema değişmez.
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-torba', 'Torba', 0, 1, 'BG' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` = 'Torba' OR `id` = 'birim-torba');
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-rulo', 'Rulo', 0, 1, 'RO' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` = 'Rulo' OR `id` = 'birim-rulo');
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-koli', 'Koli', 0, 1, 'CT' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` = 'Koli' OR `id` = 'birim-koli');
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-palet', 'Palet', 0, 1, 'PF' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` = 'Palet' OR `id` = 'birim-palet');
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-cift', 'Çift', 0, 1, 'PR' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` = 'Çift' OR `id` = 'birim-cift');
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-metrekup', 'Metreküp', 3, 1, 'MTQ' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` IN ('Metreküp', 'm³') OR `id` = 'birim-metrekup');
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-ton', 'Ton', 3, 1, 'TNE' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` = 'Ton' OR `id` = 'birim-ton');
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-bidon', 'Bidon', 0, 1, 'JR' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` = 'Bidon' OR `id` = 'birim-bidon');
INSERT INTO `Unit` (`id`, `name`, `decimals`, `isActive`, `code`) SELECT 'birim-sise', 'Şişe', 0, 1, 'BO' FROM DUAL WHERE EXISTS (SELECT 1 FROM `Unit`) AND NOT EXISTS (SELECT 1 FROM `Unit` WHERE `name` = 'Şişe' OR `id` = 'birim-sise');

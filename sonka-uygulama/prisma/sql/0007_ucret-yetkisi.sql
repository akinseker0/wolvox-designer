-- ucret-yetkisi (2026-12-25)
-- [MÜŞTERİ 2026-12-25] Teknisyen ücret / tutar / hakediş görmez. Yeni "prices.view" yetkisi: yerleşik teknisyen rolü dışındaki
-- bütün rollere verilir (bugün gördüklerini görmeye devam etsinler). Yerleşik teknisyen rolünden kendi kasası ve kendi
-- hakedişleri yetkisi alınır. Kişiye özel yetkilere ve kayıtlara dokunulmaz.
INSERT IGNORE INTO `RolePermission` (`roleId`, `permission`) SELECT `id`, 'prices.view' FROM `Role` WHERE `code` <> 'TECHNICIAN';
DELETE FROM `RolePermission` WHERE `permission` IN ('finance.ownCash', 'earnings.own') AND `roleId` IN (SELECT `id` FROM (SELECT `id` FROM `Role` WHERE `code` = 'TECHNICIAN') AS t);

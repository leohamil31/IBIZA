-- Catálogo inicial (28 produtos coletados da loja Shopee em 03/12/2026)

insert into public.categorias (slug,nome,imagem,descricao,ordem) values
('bbw','Bath & Body Works','bbw-butterfly.jpg','Body splashes, cremes e sabonetes perfumados.',1),
('rituals','Rituals','br-11134207-81ztc-mkhzk14mvojlbb','Espumas de banho para um ritual de autocuidado.',2),
('cabelos','Cabelos','truss-frizz.jpg','Tsubaki, Kerasys, Fino e Elizavecca.',3),
('skincare','Skincare','hl-skincare.png','Limpeza e hidratação para a pele.',4),
('maos','Mãos & Pés','br-11134201-820lq-mt8kqma15qtf8c','PocketBac, cremes para mãos e pés.',5)
on conflict (slug) do nothing;

insert into public.eventos (slug,nome,titulo,texto,inicio,fim,ativo,ordem) values
('natal','Natal','Sorteio de Natal · 15/11 a 15/12','Toda compra feita até 15/12 concorre automaticamente a uma cesta recheada de cosméticos. Não precisa fazer mais nada.','2026-11-15T00:00:00-03:00','2026-12-15T23:59:59-03:00',true,1)
on conflict (slug) do nothing;

insert into public.produtos (id,nome,marca,categoria,preco,imagem,tamanho,selo,eventos,ordem) values
('23799450705','Body Splash In The Stars Diamond Shimmer Mist','BATH & BODY WORKS','bbw',142.5,'br-11134207-820ln-mnx574vvlzwi4b','145 ml','','{natal}',0),
('22899134900','Body Splash Champagne Toast','BATH & BODY WORKS','bbw',142.5,'br-11134207-820l6-mt6xzl8u6yvaf1','236 ml','','{natal}',1),
('58254892750','Espuma de Banho Ritual of Sakura','RITUALS','rituals',161.5,'br-11134207-81ztc-mkhzk14mvojlbb','200 ml','','{}',2),
('23399198732','Gel de Banho Warm Vanilla Sugar','BATH & BODY WORKS','bbw',142.5,'br-11134207-81z1k-mhqkjqcind3a33','295 ml','','{natal}',3),
('23099204676','Espuma de Banho Rosa Indiana e Óleo de Amêndoas Doces','RITUALS','rituals',161.5,'br-11134207-820l5-mll0e9lpnkef80','200 ml','','{}',4),
('58204931090','Espuma de Banho Tulip & Japanese Yuzu','RITUALS','rituals',161.41,'br-11134207-81ztc-mkhzk14fckxv01','200 ml','','{}',5),
('58268332643','PocketBac Pink Peach Blossom – Gel Antibacteriano para as Mãos','BATH & BODY WORKS','maos',49.99,'br-11134201-820lq-mt8kqma15qtf8c','29 ml','Top 1','{}',6),
('23295176268','PocketBac Black Cherry Merlot – Gel Antibacteriano para as Mãos','BATH & BODY WORKS','maos',49.99,'br-11134201-820m0-mt8lrno4terne0','29 ml','Top 2','{natal}',7),
('22295296739','Creme para as Mãos Black Cherry Merlot com Manteiga de Karité','BATH & BODY WORKS','maos',69.99,'br-11134201-820m9-mte7cuejy0w034','29 ml','Top 3','{natal}',8),
('58265676041','Espuma de Limpeza Facial White Skin com Escova de Silicone','SKINCARE','skincare',85.5,'br-11134207-820lb-mrj5gduu8kjpea','100 ml','','{}',9),
('58268340880','Gingham Fresh Body Wash – Sabonete Líquido Corporal','BATH & BODY WORKS','bbw',142.41,'br-11134201-820lu-mt8lygvmyv43be','295 ml','','{}',10),
('23599340460','Creme Hidratante Butterfly','BATH & BODY WORKS','bbw',142.41,'br-11134207-820ln-mv6bq592jw8y5e','226 g','','{natal}',11),
('58265628380','Hidratante Corporal Costa Rica – Abacaxi e Flores','BATH & BODY WORKS','bbw',142.5,'br-11134207-820m0-mrizlly2aex03a','236 ml','','{}',12),
('58210143224','Creme Hidratante Mediterranean Mirage','BATH & BODY WORKS','bbw',142.5,'br-11134207-820ln-mnvlghgtiww430','226 g','','{}',13),
('58208444742','Body Splash Twisted Peppermint','BATH & BODY WORKS','bbw',142.5,'br-11134207-820m7-mmt4az71ecjk8a','145 ml','','{natal}',14),
('58268325486','CER-100 Collagen Ceramide Coating Protein Treatment','ELIZAVECCA','cabelos',161.41,'br-11134201-820m0-mt8h78mf356p95','100 ml','','{}',15),
('58268417021','147 Barrier Cream – Hidratante Reparador da Barreira da Pele','DR. ALTHEA','skincare',171.0,'br-11134201-820lq-mt9ujgpq89he4e','50 ml','','{}',16),
('58268334138','Gingham Fresh Body Cream – Hidratante Corporal','BATH & BODY WORKS','bbw',142.5,'br-11134201-820m3-mt8m4hrtu29uf2','226 g','','{}',17),
('58265648225','Máscara Capilar Premium Repair Mask','TSUBAKI','cabelos',189.91,'br-11134207-820l8-mrj5gdupk16s2b','180 g','','{}',18),
('58265644720','Máscara Capilar Premium EX Repair Mask','TSUBAKI','cabelos',189.91,'br-11134207-820le-mrizlly2n21056','180 g','','{}',19),
('58260290563','Shampoo Oriental Premium Red Camellia Oil EX','KERASYS','cabelos',170.91,'br-11134207-820lz-mnyn3qqpwoao35','600 ml','','{}',20),
('58259988230','Premium Touch Hair Oil','FINO','cabelos',171.0,'br-11134207-820mf-mnr7o6z3y6f533','70 ml','','{}',21),
('58222334844','Sabonete Corporal Gingham Fresh','BATH & BODY WORKS','bbw',142.5,'br-11134201-820m9-mv6cmfm2v75u75','295 ml','','{}',22),
('58218658736','True Blue Spa Foot Cream – Hidratante para os Pés','BATH & BODY WORKS','maos',171.0,'br-11134201-820m4-mte7vsm5d14ye4','226 g','','{}',23),
('58218233179','Espuma de Limpeza Facial Zero Pore SA Clear Capsule','SKINCARE','skincare',180.5,'br-11134207-820lj-mt6xzl8udzpi6e','120 g','','{}',24),
('23799668309','CER-100 Hair Muscle Essence Oil','ELIZAVECCA','cabelos',218.41,'br-11134201-820m5-mt8jaotrohz740','100 ml','','{}',25),
('22594647378','Body Splash Gingham','BATH & BODY WORKS','bbw',142.5,'br-11134201-820m9-muxs6q7m3lz6d5','236 ml','','{natal}',26),
('22299484739','Condicionador Red Camellia Oil EX','KERASYS','cabelos',170.91,'br-11134207-820l7-moef0dv67tom90','600 ml','','{}',27)
on conflict (id) do nothing;
